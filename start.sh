#!/bin/sh
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then
  echo "Installing the server piece (once)..."
  npm install
fi
node server.js
