#!/bin/sh
cd "$(dirname "$0")" && cat head.html cards.js app.js > ../index.html
