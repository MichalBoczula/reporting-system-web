# Build and release

CI builds the image and smoke-tests it on every PR. A push to main publishes the tested local image to GHCR using its commit SHA. The image-reference artifact records the registry digest and source commit for Terraform promotion.

The portal serves its production build on port 8080.
