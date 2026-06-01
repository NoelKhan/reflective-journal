#!/bin/sh
set -euo pipefail
# Deploy Next.js web app to Vercel (or similar)

if ! command -v vercel >/dev/null 2>&1; then
  echo "Vercel CLI not found. Install with: npm i -g vercel"
  exit 1
fi

cd "$(dirname "$0")"
vercel --prod
