#!/bin/sh
set -euo pipefail
# Deploy Expo mobile app (build and publish)

if ! command -v expo >/dev/null 2>&1; then
  echo "Expo CLI not found. Install with: npm i -g expo-cli"
  exit 1
fi

cd "$(dirname "$0")"
expo publish
