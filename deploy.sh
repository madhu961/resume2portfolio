#!/bin/bash

# Resume2Portfolio Deployment Script for DigitalOcean
# Usage: ./deploy.sh [your-domain.com]

set -e

DOMAIN=${1:-""}
EMAIL=${2:-"admin@$DOMAIN"}

echo "========================================"
echo "Resume2Portfolio Deployment Script"
echo "========================================"

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo "Please run as root (use sudo)"
    exit 1
fi

# Update system
echo "\n[1/6] Updating system..."
apt-get update && apt-get upgrade -y

# Install Docker if not installed
if ! command -v docker &> /dev/null; then
    echo "\n[2/6] Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    systemctl enable docker
    systemctl start docker
else
    echo "\n[2/6] Docker already installed"
fi

# Install Docker Compose if not installed
if ! command -v docker-compose &> /dev/null; then
    echo "\n[3/6] Installing Docker Compose..."
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
else
    echo "\n[3/6] Docker Compose already installed"
fi

# Create .env file if not exists
if [ ! -f .env ]; then
    echo "\n[4/6] Creating .env file..."
    cp .env.production .env
    
    # Generate secrets
    JWT_SECRET=$(openssl rand -base64 32)
    NEXTAUTH_SECRET=$(openssl rand -base64 32)
    
    sed -i "s|your-super-secret-jwt-key-change-this|$JWT_SECRET|g" .env
    sed -i "s|your-super-secret-nextauth-key-change-this|$NEXTAUTH_SECRET|g" .env
    
    if [ -n "$DOMAIN" ]; then
        sed -i "s|yourdomain.com|$DOMAIN|g" .env
    fi
    
    echo "\n⚠️  IMPORTANT: Edit .env file and add your OPENAI_API_KEY!"
    echo "   nano .env"
else
    echo "\n[4/6] .env file already exists"
fi

# Build and start (simple mode without SSL first)
echo "\n[5/6] Building and starting containers..."
if [ -z "$DOMAIN" ]; then
    echo "No domain provided, using simple deployment (HTTP only)"
    docker-compose -f docker-compose.simple.yml up -d --build
else
    echo "Domain: $DOMAIN"
    echo "Starting with nginx reverse proxy..."
    
    # Use simple nginx first
    cp nginx-simple.conf nginx.conf
    docker-compose up -d --build
    
    echo "\n[6/6] Setting up SSL with Let's Encrypt..."
    # Get SSL certificate
    docker-compose run --rm certbot certonly --webroot -w /var/www/certbot \
        --email $EMAIL --agree-tos --no-eff-email \
        -d $DOMAIN -d www.$DOMAIN
    
    # Update nginx config for SSL
    cat > nginx.conf << 'NGINXEOF'
events {
    worker_connections 1024;
}

http {
    upstream nextjs {
        server app:3000;
    }

    server {
        listen 80;
        server_name DOMAIN_PLACEHOLDER www.DOMAIN_PLACEHOLDER;
        
        location /.well-known/acme-challenge/ {
            root /var/www/certbot;
        }
        
        location / {
            return 301 https://$host$request_uri;
        }
    }

    server {
        listen 443 ssl;
        server_name DOMAIN_PLACEHOLDER www.DOMAIN_PLACEHOLDER;

        ssl_certificate /etc/letsencrypt/live/DOMAIN_PLACEHOLDER/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/DOMAIN_PLACEHOLDER/privkey.pem;
        
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
        ssl_prefer_server_ciphers off;

        client_max_body_size 20M;

        location / {
            proxy_pass http://nextjs;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }
    }
}
NGINXEOF
    
    sed -i "s|DOMAIN_PLACEHOLDER|$DOMAIN|g" nginx.conf
    
    # Restart nginx with SSL config
    docker-compose restart nginx
fi

echo "\n========================================"
echo "✅ Deployment Complete!"
echo "========================================"
if [ -z "$DOMAIN" ]; then
    echo "Your app is running at: http://YOUR_DROPLET_IP"
else
    echo "Your app is running at: https://$DOMAIN"
fi
echo "\nNext steps:"
echo "1. Edit .env and add your OPENAI_API_KEY"
echo "2. Restart: docker-compose restart app"
echo "3. View logs: docker-compose logs -f"
echo "========================================"
