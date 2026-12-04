#!/bin/sh
cd "$1" && git checkout -- src/film-order.json && echo "lengths OFF (file restored)"
