#!/bin/bash

# Pull Latest Changes from GitHub to Production Server

KEY="/home/reconraven/Documents/projects/komot/komot-key.pem"
SERVER="ubuntu@3.80.78.2"

echo "================================================"
echo "📥 Pulling Latest Changes from GitHub"
echo "================================================"
echo ""

ssh -i $KEY $SERVER << 'EOF'
  cd /home/ubuntu/komot-backend

  echo "→ Fetching latest changes..."
  git fetch origin main

  echo "→ Pulling changes..."
  git pull origin main

  echo ""
  echo "→ Installing dependencies..."
  source venv/bin/activate
  pip install -r requirements.txt --quiet

  echo "→ Running migrations..."
  python manage.py migrate --noinput

  echo "→ Collecting static files..."
  python manage.py collectstatic --noinput

  echo "→ Restarting Gunicorn..."
  sudo systemctl restart komot-gunicorn

  echo ""
  echo "✅ Deployment complete!"
  echo ""
  echo "Latest commit:"
  git log -1 --oneline
EOF

echo ""
echo "================================================"
echo "✅ Server Updated Successfully!"
echo "================================================"
echo ""
