#!/bin/bash

# This file controls how the project is built on the CI/CD server.
# Arguments:
#   $1 - Artifactory Password: The password used to upload to SD Artifactory.

# Set build to fail if anything below fails.
set -e

# Get the branch name
BRANCH_NAME=$(git rev-parse --abbrev-ref HEAD)
SAFE_BRANCH_NAME=${BRANCH_NAME//\//-}

# Get a unique identifier for the vistool-ui-build container
HASH=$(git rev-parse HEAD)

# Run UI tests and export JUnit results
docker build -t vistool-ui-test-$HASH -f ./docker/test.Dockerfile .
if docker ps -a --format '{{.Names}}' | grep -q "^vistool-ui-test-$HASH$"; then
  docker rm -f vistool-ui-test-$HASH
fi
set +e
docker run \
  --name vistool-ui-test-$HASH \
  vistool-ui-test-$HASH
TEST_EXIT_CODE=$?
set -e

# Always copy test results from the test container when available.
mkdir -p ./test-results/karma
docker cp vistool-ui-test-$HASH:/usr/src/app/test-results/karma/. ./test-results/karma || true
docker rm -f vistool-ui-test-$HASH

if [ $TEST_EXIT_CODE -ne 0 ]; then
  echo "UI test container failed with exit code $TEST_EXIT_CODE"
  exit $TEST_EXIT_CODE
fi


# Build the UI. Build artifacts should output to `./dist`, due to volume mount.
docker build -t vistool-ui-build-$HASH -f docker/build.Dockerfile .
docker run --name vistool-ui-build-$HASH vistool-ui-build-$HASH

# Copy the dist file out of the container
docker cp vistool-ui-build-$HASH://usr/src/app/dist ./dist

# Archive dist so Bamboo can collect it as a build artifact.
ARTIFACT_NAME="dist-${SAFE_BRANCH_NAME}-${HASH:0:8}.tar.gz"
tar -czf "$ARTIFACT_NAME" -C "$PWD/dist" vistool-ui
echo "Created build artifact: $ARTIFACT_NAME"

# Remove existing container
docker rm vistool-ui-build-$HASH

# Upload to Artifactory.
# NB: For some reason, Docker doesn't detect the `sig-arm` host correctly, so it must be mapped to its IP address.
docker build -t vistool-ui-artifact-upload-$HASH -f ./docker/artifact-upload.Dockerfile .
docker run \
  --rm \
  --name vistool-ui-artifact-upload-$HASH \
  --add-host sd-artifactory:128.244.106.23 \
  vistool-ui-artifact-upload-$HASH \
  mvn -s /root/.m2/settings.xml -U clean deploy -Drepo.password=$1

# Clean up images
docker rmi vistool-ui-build-$HASH vistool-ui-artifact-upload-$HASH
