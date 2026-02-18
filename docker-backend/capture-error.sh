#!/bin/bash

# Diagnostic script to capture backend error
# This runs the backend and captures any errors

echo "Starting backend with error capture..."
echo "======================================="

cd /app/backend

# Run backend and capture ALL output
node server.js 2>&1 | tee /tmp/backend-error.log

# If we get here, backend crashed
echo ""
echo "Backend crashed! Error saved to /tmp/backend-error.log"
echo "Last 50 lines:"
tail -50 /tmp/backend-error.log
