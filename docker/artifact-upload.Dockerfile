FROM node:18.10
WORKDIR /workspace
ENV JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64
ENV PATH="${JAVA_HOME}/bin:${PATH}"

# Install APL Root CA cert to system CA store. (Required for package installation.)
COPY ./docker/assets/apl-certs/* /usr/local/share/ca-certificates/
RUN apt-get update && \
    apt-get install -y --no-install-recommends ca-certificates maven openjdk-11-jdk-headless && \
    update-ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Copy artifacts and Maven upload config.
COPY . .

# Copy remote repo settings.
RUN mkdir -p /root/.m2
COPY ./docker/assets/artifact-upload-settings.xml /root/.m2/settings.xml

# No CMD, because we need the password, and it's hard to override only CMD/runtime args in Docker.

# TODO: Consider migrating from Maven to using the Artifactory CLI.
