FROM node:18.10

WORKDIR /usr/src/app

# Install APL Root CA cert to system CA store. (Required for `npm i`.)
COPY docker/assets/apl-certs/* /usr/local/share/ca-certificates/
RUN apt-get update && apt-get install ca-certificates -y
RUN update-ca-certificates

RUN npm config set cafile="/etc/ssl/certs/ca-certificates.crt" -g
ENV NODE_EXTRA_CA_CERTS="/etc/ssl/certs/ca-certificates.crt"

# Install Chromium - used for running the tests.
RUN apt-get update && apt-get install -y --no-install-recommends chromium
ENV CHROME_BIN=chromium

## Start UI dev server:
# Port 49153 needed for hot reloading
EXPOSE 4200 49153

# CMD npm i && npm run test:docker && npm start
CMD npm i && npm start