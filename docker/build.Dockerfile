FROM node:18.10
WORKDIR /usr/src/app

# Install APL Root CA cert to system CA store. (Required for package installation.)
COPY ./docker/assets/apl-certs/* /usr/local/share/ca-certificates/
RUN apt-get update && apt-get install ca-certificates -y
RUN update-ca-certificates
RUN npm config set cafile /etc/ssl/certs/ca-certificates.crt

ENV NODE_EXTRA_CA_CERTS="/etc/ssl/certs/ca-certificates.crt"

ENV NG_CLI_ANALYTICS=ci
ARG PROFILE=local-dev-secure
ENV PROFILE=$PROFILE

# Copy source code into /usr/src/app
COPY . .

# Build
CMD npm ci  && npx ng build --configuration ${PROFILE}
