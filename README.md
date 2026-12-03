# Reporting System board portal

Readers browse latest editions by period, revision history and authenticated Excel and PowerPoint downloads. Operators start and look up runs, see missing inputs and resume using the current manifest hash. The merged RS-09 API owns authorization and idempotent job dispatch.

## Feature structure

The reference is the [Angular orders feature](https://github.com/MichalBoczula/ecommerce-store-web/tree/79616eb1f5f8366b4866df0cd06256b79fbbfec4/src/app/features/orders). Both editions and runs live under src/app/features and follow that layout.

| Folder | Responsibility |
|---|---|
| domain/model, domain/interfaces | UI-facing models and repository ports |
| infrastructure/api, infrastructure/mappers | Implement ports through the shared typed API client and map transport DTOs |
| state | RTK Query endpoints, caching, commands and invalidation |
| application | React facade hooks expose feature state and actions to pages |
| presentation | Feature pages and their colocated styles |
| src/app/shared | MSAL session, same-origin client, generated contract types, shared reporting periods and portal shell |

The reviewed API contract comes from [RS-09](https://github.com/MichalBoczula/reporting-system-api/blob/dece8a67fd79a644bf64d43db775f1f71e02d213/contracts/v1/openapi.json). Run npm run generate:api after updating contracts/upstream/reporting-v1.json. CI compares the vendored contract with that API revision and checks regeneration drift.

## Run locally

Use Node 24, npm ci and npm start. Vite serves http://127.0.0.1:4200 and forwards /api/v1 to REPORTING_API_ORIGIN (default http://127.0.0.1:8080). In public/config.json, set tenantId, clientId and apiScope to the single-tenant SPA registration and delegated reporting scope, for example api://API-CLIENT-ID/access_as_user. Register the portal origin with a trailing slash as a SPA redirect URI. The production container reads the same configuration at runtime. These are public client settings. Sign-in uses MSAL redirect and requests the API access token silently on calls. The portal uses access-token roles to display navigation and RS-09 authorizes every API operation.

## Verification

Run npm run typecheck, npm run format:check, npm run build, npx playwright install chromium and npm run test:e2e. Playwright replaces the identity adapter only in the acceptance dev server; production builds always use MSAL. Contract scenarios exercise signed-out, reader, operator, empty, loading, forbidden, failed, blocked and published states. CI also runs a Chromium flow against the pinned FastAPI implementation, real MongoDB, Azurite, the four specialist packages and the frozen H1 workbooks. A local signer and inference selector stand in for tenant sign-in and the model. CI retains the browser report and desktop/mobile screenshots.
