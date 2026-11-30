# Docker configuration
IMAGE_NAME = tepthean/cloud-docs
TAG ?= latest
PLATFORM ?= linux/amd64
BUILDER ?= cloud-docs-builder

# Without this, `make build` is a no-op: the react-router output directory is
# also named `build`, so make considers the target already up to date.
.PHONY: stats build run run-prod push release

stats:
	docker stats cloud-docs

# Build the Docker image
build:
	docker build --platform $(PLATFORM) -t $(IMAGE_NAME):$(TAG) .

# Run the container locally
run:
	docker run -p 3000:3000 $(IMAGE_NAME):$(TAG)

run-prod:
	docker compose -f docker/docker-compose-prod.yml up

# Push to DockerHub
push:
	docker push $(IMAGE_NAME):$(TAG)

# Build and push in one step. Preferred over `make build && make push` on a
# flaky uplink: buildkit retries a failed blob instead of aborting the push.
# Needs the docker-container driver — the default `docker` driver cannot
# export straight to a registry.
release:
	docker buildx inspect $(BUILDER) >/dev/null 2>&1 || \
		docker buildx create --name $(BUILDER) --driver docker-container
	docker buildx build --builder $(BUILDER) --platform $(PLATFORM) \
		-t $(IMAGE_NAME):$(TAG) --push .


