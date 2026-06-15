FROM mcr.microsoft.com/playwright:v1.33.0

WORKDIR /usr/src/app
USER root

# ENV LIBGL_ALWAYS_INDIRECT 1
RUN apt-get update && apt-get install -y xvfb && rm -rf /var/lib/apt/lists/* /var/cache/apt/*
ENV DISPLAY=:1

RUN apt-get update && apt-get -y install libnss3 libnss3-tools p11-kit p11-kit-modules libatk-bridge2.0-0 libdrm-dev libxkbcommon-dev libgbm-dev libasound-dev libatspi2.0-0 libxshmfence-dev


ENV SOMETHING $(id -u)
# RUN apt-get update && apt-get install -y libpci-utils
ENV XDG_RUNTIME_DIR="/run/user/${SOMETHING}"

# Install APL Root CA cert to system CA store. (Required for `npm i`.)
COPY docker/assets/apl-certs/* /usr/local/share/ca-certificates/
# COPY src/assets/ssl/* /usr/local/share/ca-certificates/
RUN apt-get update && apt-get install ca-certificates -y
# RUN echo docker/assets/apl-certs/JHUAPL-MS-Root-CA-05-21-2038-B64-text.crt >> /etc/ca-certificates.conf

RUN mkdir -p $HOME/.pki/nssdb  && chmod -R 0700 $HOME/.pki && certutil -d sql:$HOME/.pki/nssdb -N
RUN certutil -d sql:$HOME/.pki/nssdb -A -t "C,," -n JHUAPL-MS-Root-CA-05-21-2038-B64-text.crt -i /usr/local/share/ca-certificates/JHUAPL-MS-Root-CA-05-21-2038-B64-text.crt
# RUN mv /usr/lib/x86_64-linux-gnu/libnssckbi.so /usr/lib/x86_64-linux-gnu/nss/libnssckbi.so.bak


RUN update-ca-certificates

RUN apt-get update && apt-get install -y dbus
RUN apt-get update && apt-get install -y dbus-user-session
RUN mkdir -p /run/dbus && dbus-daemon --config-file=/usr/share/dbus-1/system.conf --print-address
# RUN apt-get update && apt-get install libpam-systemd
ENV DBUS_SYSTEM_BUS_ADDRESS="unix:path=/run/dbus/system_bus_socket"
ENV DBUS_SESSION_BUS_ADDRESS="unix:path=${XDG_RUNTIME_DIR}/bus"


# RUN rm -rf /var/run /var/lock
# RUN ln -s /run /var/run && ln -s /run/lock /var/lock

RUN service dbus start
# RUN /etc/init.d/dbus start

RUN npm config set cafile="/etc/ssl/certs/ca-certificates.crt" -g
ENV NODE_EXTRA_CA_CERTS="/etc/ssl/certs/ca-certificates.crt"

# set the environmental PATH
ENV PATH ./node_modules/.bin:$PATH
ENV LD_LIBRARY_PATH /nonexistent
ENV MOZ_REMOTE_SETTINGS_DEVTOOLS=1

 # for debugging; comment out if not debugging
ENV DEBUG="pw:browser"
# ENV DEBUG "pw:api"

COPY . .

EXPOSE 3000 4200 49153 9323

RUN npm i && npx playwright install
RUN npx playwright install-deps 

# RUN ln -s /usr/lib/x86_64-linux-gnu/pkcs11/p11-kit-trust.so /usr/lib/x86_64-linux-gnu/nss/libnssckbi.so
# RUN Xvfb :1 -screen 0 1024x768x24 +extension RANDR &

CMD npm start & xvfb-run --auto-servernum --server-num=1 --server-args='-screen 0, 1024x768x24' npm run playwright:docker