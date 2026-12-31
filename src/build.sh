#!/bin/sh
cd "$(dirname "$0")" && { sed -e '/EHRUNG_CSS/{r ehrung.css' -e 'd;}' head.html; cat cards.js ehrung.js app.js; } > ../index.html
