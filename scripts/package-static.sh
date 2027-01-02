#!/usr/bin/env bash
set -euo pipefail

version=${1:?Pass a version such as 0.1.0 or 0.1.0-rc.1}
destination=${2:?Pass an output directory}
if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+(-rc\.[1-9][0-9]*)?$ ]]; then
	printf 'Invalid release version: %s\n' "$version" >&2
	exit 1
fi

name="cofob.dev-$version"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/$name" "$destination"
cp -r build "$work/$name/site"
cp -r deploy LICENSE "$work/$name/"
chmod -R a+rX "$work/$name"
tar -czf "$destination/$name.tar.gz" -C "$work" "$name"
