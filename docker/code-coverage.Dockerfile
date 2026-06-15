FROM trion/ng-cli

WORKDIR /usr/src/app
USER root

COPY ./ ./

RUN apt-get update && apt-get install ca-certificates -y

RUN update-ca-certificates

RUN npm config set cafile="/etc/ssl/certs/ca-certificates.crt" -g

RUN apt-get update && apt-get install -y --no-install-recommends chromium
ENV CHROME_BIN=chromium

RUN npm config set strict-ssl false

RUN npm install --legacy-peer-deps

ENTRYPOINT ng test --no-watch --code-coverage --browsers=ChromeHeadlessDocker
