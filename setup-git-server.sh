#!/bin/bash

# One-time setup: Initialize Git on Production Server

KEY="/home/reconraven/Documents/projects/komot/komot-key.pem"
SERVER="ubuntu@3.80.78.2"

echo "================================================"
echo "🔧 Setting Up Git on Production Server"
echo "================================================"
echo ""

ssh -i $KEY $SERVER << 'EOF'
  cd /home/ubuntu/komot-backend

  # Check if already a git repo
  if [ -d .git ]; then
    echo "✓ Git repository already exists"
  else
    echo "→ Initializing git repository..."
    git init
    echo "✓ Git initialized"
  fi

  # Add remote if not exists
  if git remote | grep -q origin; then
    echo "✓ Remote 'origin' already configured"
    git remote -v
  else
    echo "→ Adding GitHub remote..."
    git remote add origin https://github.com/guyasong7/komot.git
    echo "✓ Remote added"
    git remote -v
  fi

  # Fetch from GitHub
  echo ""
  echo "→ Fetching from GitHub..."
  git fetch origin main

  # Reset to match GitHub
  echo "→ Resetting to match GitHub repository..."
  git reset --hard origin/main

  echo ""
  echo "✅ Git setup complete!"
  echo ""
  echo "Current branch:"
  git branch
  echo ""
  echo "Latest commit:"
  git log -1 --oneline
EOF

echo ""
echo "================================================"
echo "✅ Setup Complete!"
echo "================================================"
echo ""
echo "You can now use ./pull-from-github.sh to deploy updates"
echo ""
