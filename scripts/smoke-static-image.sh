#!/usr/bin/env bash
set -euo pipefail

image=${1:?Pass the nginx image to test}
shift
container=$(docker run -d --read-only --tmpfs /tmp -p 127.0.0.1::8080 "$image")
cleanup() {
	local result=$?
	if (( result != 0 )); then docker logs "$container" >&2; fi
	docker rm -f "$container" >/dev/null
}
trap cleanup EXIT

address=$(docker port "$container" 8080/tcp)
origin="http://$address"
health=$(curl -fsS --retry 10 --retry-delay 1 --retry-all-errors "$origin/healthz")
[[ "$health" == ok ]]
[[ "$(docker exec "$container" id -u):$(docker exec "$container" id -g)" == 10001:10001 ]]
page=$(curl -fsS "$origin/blog/")
[[ "$page" == *'Writing and notes from cofob.'* ]]

for encoding in gzip br; do
	headers=$(curl -fsSI -H "Accept-Encoding: $encoding" "$origin/atom.xml")
	grep -iq "^Content-Encoding: $encoding" <<< "$headers"
done

if (( $# > 0 )); then STATIC_ORIGIN="$origin" STATIC_TEST_ORIGIN="$origin" "$@"; fi

docker stop --signal SIGTERM --time 10 "$container" >/dev/null
[[ "$(docker inspect --format '{{.State.ExitCode}}' "$container")" == 0 ]]
docker image inspect --format 'Image size is {{.Size}} bytes' "$image"
