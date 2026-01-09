#!/bin/bash
export NVM_DIR="$HOME/.nvm"
if [ -s "$NVM_DIR/nvm.sh" ]; then
    source "$NVM_DIR/nvm.sh"
else
    echo "NVM not found"
    exit 1
fi

# Try to use version 20, install if missing
nvm use 20 || nvm install 20

# Run the app
npm run dev
