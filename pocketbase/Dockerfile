FROM alpine:3.20
ARG PB_VERSION
RUN apk add --no-cache ca-certificates unzip wget
RUN ARCH=$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/') \
 && wget -q https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${ARCH}.zip \
 && unzip pocketbase_*.zip -d /pb && rm pocketbase_*.zip
EXPOSE 8090
CMD ["/pb/pocketbase","serve","--http=0.0.0.0:8090","--dir=/pb_data","--migrationsDir=/pb_migrations"]
