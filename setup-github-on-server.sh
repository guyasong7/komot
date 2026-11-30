#!/bin/bash

# Initial Setup: Clone KOMOT Repository on Production Server
# Run this ONCE to set up the GitHub connection

KEY="/home/reconraven/Documents/projects/komot/komot-key.pem"
SERVER="ubuntu@3.80.78.2"
REPO_URL="https://github.com/guyasong7/komot.git"

echo "================================================"
echo "🔧 Setting Up GitHub on Production Server"
echo "================================================"
echo ""

echo "Step 1: Converting existing directory to git repository..."
ssh -i $KEY $SERVER << EOF
  cd /home/ubuntu/komot-backend

  # Initialize git if not already done
  if [ ! -d .git ]; then
    git init
    echo "✓ Git initialized"
  else
    echo "✓ Git already initialized"
  fi

  # Set up remote
  if git remote | grep -q origin; then
    git remote set-url origin $REPO_URL
    echo "✓ Remote URL updated"
  else
    git remote add origin $REPO_URL
    echo "✓ Remote origin added"
  fi

  # Configure git user
  git config user.name "KOMOT Production Server"
  git config user.email "server@komot.app"

  # Show current status
  echo ""
  echo "Current git status:"
  git remote -v
EOF

echo ""
echo "================================================"
echo "✅ Setup Complete!"
echo "================================================"
echo ""
echo "Next steps:"
echo "1. Push your code to GitHub from local machine"
echo "2. Run: ./deploy-from-github.sh to pull updates"
echo ""
