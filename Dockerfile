# Build from the unpacked release archive.
FROM alpine:3.23
RUN apk add --no-cache nginx nginx-mod-http-brotli
COPY site/ /var/www/cofob.dev/current/
COPY --chmod=0644 deploy/cofob-dev-cache.conf deploy/cofob-dev-site.conf deploy/nginx-container.conf /etc/nginx/
COPY --chmod=0644 LICENSE /usr/share/licenses/cofob.dev/LICENSE
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["/usr/sbin/nginx", "-e", "stderr", "-c", "/etc/nginx/nginx-container.conf", "-g", "daemon off;"]
