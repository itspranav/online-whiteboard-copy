#!/bin/bash
cd "$(dirname "$0")"
npm run dev -- --port ${APPLICATION_PORT:-3000}
