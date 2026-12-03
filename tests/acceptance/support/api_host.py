"""Loopback integration fixture for the pinned RS-09 API. Launched from the API checkout."""

import json
import os
import time
from contextlib import contextmanager
from pathlib import Path
from threading import Event, Thread
from uuid import uuid4
from zipfile import ZipFile

import jwt
import uvicorn
from azure.storage.blob import BlobServiceClient
from cryptography.hazmat.primitives.asymmetric import rsa
from pymongo import MongoClient
from reporting_system_api.app import create_app
from reporting_system_api.auth import Access
from reporting_system_api.catalog import Catalog
from reporting_system_api.commands import Commands
from reporting_system_api.runtime import Manifests, dispatch_loop
from reporting_system_supervisor.graph import Supervisor


@contextmanager
def resources():
    tenant, audience = str(uuid4()), str(uuid4())
    access = Access(tenant, audience)
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)

    class FixtureKeys:
        def get_signing_key_from_jwt(self, token):
            return jwt.PyJWK(
                json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(key.public_key()))
            )

    access.keys = FixtureKeys()
    now = int(time.time())
    token = jwt.encode(
        dict(
            iss=access.issuer,
            aud=audience,
            tid=tenant,
            oid="test-operator",
            ver="2.0",
            roles=["Reports.Read", "Reports.Generate"],
            scp="access_as_user",
            nbf=now - 5,
            exp=now + 1200,
        ),
        key,
        algorithm="RS256",
    )
    Path(os.environ["RS_TOKEN_FILE"]).write_text(token)
    name = "portal" + uuid4().hex
    with (
        MongoClient(os.environ["RS_MONGO"]) as mongo,
        BlobServiceClient.from_connection_string(
            os.environ["RS_BLOB"], api_version="2023-11-03"
        ) as blobs,
    ):
        db = mongo[name]
        container = blobs.create_container(name)
        archive = Path(os.environ["RS_REFERENCE_ARCHIVE"])
        with ZipFile(archive) as z:
            files = json.loads(z.read("manifests/complete.json"))

        def pin(name):
            return {"blob": name, "version_id": "frozen-v1"}

        manifest = {
            "kind": "half_year",
            "period": {"from_month": "2026-01", "through_month": "2026-06"},
            "comparison": {"from_month": "2025-01", "through_month": "2025-06"},
            "products": pin(files["products"]),
            **{
                d: [pin(p) for p in files["workbooks"] if p.startswith(d.title() + "/")]
                for d in ("sales", "production")
            },
        }
        container.upload_blob(
            "manifests/half_year/2026-01_2026-06_2025-01_2025-06.json",
            json.dumps(manifest).encode(),
        )

        def read(name, version):
            assert version == "frozen-v1"
            with ZipFile(archive) as z:
                return z.read(name)

        def launch(run_id):
            Supervisor(
                commands.store,
                read,
                container,
                lambda q, fs: {"index": 1, "finding": fs[0]},
            ).run(run_id)

        commands = Commands(db, Manifests(container), launch)
        stop = Event()
        worker = Thread(target=dispatch_loop, args=(commands, stop), daemon=True)
        worker.start()
        try:
            yield access, commands, Catalog(db.report_runs, container)
        finally:
            stop.set()
            worker.join()
            container.delete_container()
            mongo.drop_database(name)


if __name__ == "__main__":
    uvicorn.run(create_app(resources), host="127.0.0.1", port=8080, log_level="warning")
