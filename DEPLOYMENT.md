# DigitalOcean Deployment Guide

This guide will help you deploy Resume2Portfolio on a DigitalOcean Droplet.

## Prerequisites

- A DigitalOcean account
- A domain name (optional, but recommended for SSL)
- An OpenAI API key

## Quick Start (5 minutes)

### Step 1: Create a Droplet

1. Log in to DigitalOcean
2. Create a new Droplet:
   - **Image**: Ubuntu 22.04 LTS
   - **Size**: Basic $6/mo (1GB RAM) or higher recommended
   - **Region**: Choose closest to your users
   - **Authentication**: SSH keys (recommended) or password

### Step 2: Connect to Your Droplet

```bash
ssh root@YOUR_DROPLET_IP
```

### Step 3: Upload the Code

On your local machine, upload the code:
```bash
scp -r resume2portfolio-export root@YOUR_DROPLET_IP:/root/resume2portfolio
```

Or clone from your git repository:
```bash
git clone https://github.com/yourusername/resume2portfolio.git
cd resume2portfolio
```

### Step 4: Run Deployment Script

```bash
cd /root/resume2portfolio
chmod +x deploy.sh

# Without domain (HTTP only):
./deploy.sh

# With domain (HTTPS):
./deploy.sh yourdomain.com your@email.com
```

### Step 5: Configure Environment

```bash
nano .env
```

Update these values:
```env
OPENAI_API_KEY=sk-your-actual-openai-key
NEXT_PUBLIC_BASE_URL=http://YOUR_DROPLET_IP  # or https://yourdomain.com
```

Restart the app:
```bash
docker-compose restart app
```

## Manual Deployment

If you prefer manual control:

### Install Docker

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

### Install Docker Compose

```bash
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose
```

### Configure Environment

```bash
cp .env.production .env
nano .env
```

### Build and Run

```bash
# Simple (no SSL):
docker-compose -f docker-compose.simple.yml up -d --build

# With nginx + SSL:
docker-compose up -d --build
```

## Managing Your Deployment

### View Logs

```bash
# All services
docker-compose logs -f

# Just the app
docker-compose logs -f app

# Just MongoDB
docker-compose logs -f mongo
```

### Restart Services

```bash
# Restart everything
docker-compose restart

# Restart just the app
docker-compose restart app
```

### Update the App

```bash
git pull  # or upload new code
docker-compose up -d --build
```

### Stop Everything

```bash
docker-compose down
```

### Backup MongoDB

```bash
docker-compose exec mongo mongodump --out /data/backup
docker cp $(docker-compose ps -q mongo):/data/backup ./backup
```

## Setting Up a Domain

### DNS Configuration

1. Go to your domain registrar
2. Add an A record:
   - **Host**: @ (or leave blank)
   - **Value**: YOUR_DROPLET_IP
   - **TTL**: 300 (or default)
3. Optionally add www:
   - **Host**: www
   - **Value**: YOUR_DROPLET_IP

### Get SSL Certificate

If you ran deploy.sh with a domain, SSL is automatic.

Manual SSL setup:
```bash
docker-compose run --rm certbot certonly --webroot -w /var/www/certbot \
    --email your@email.com --agree-tos --no-eff-email \
    -d yourdomain.com -d www.yourdomain.com

# Update nginx.conf with your domain
nano nginx.conf

# Restart nginx
docker-compose restart nginx
```

## Troubleshooting

### App not starting

```bash
docker-compose logs app
```

Common issues:
- Missing OPENAI_API_KEY
- MongoDB connection failed

### MongoDB connection issues

```bash
docker-compose logs mongo
docker-compose exec mongo mongosh --eval "db.adminCommand('ping')"
```

### Port 80 already in use

```bash
sudo lsof -i :80
sudo systemctl stop apache2  # if Apache is running
sudo systemctl stop nginx    # if system nginx is running
```

### Check disk space

```bash
df -h
docker system prune -a  # Remove unused images
```

## Security Recommendations

1. **Enable UFW firewall**:
   ```bash
   ufw allow 22
   ufw allow 80
   ufw allow 443
   ufw enable
   ```

2. **Create a non-root user**:
   ```bash
   adduser deployuser
   usermod -aG docker deployuser
   ```

3. **Set up automatic security updates**:
   ```bash
   apt install unattended-upgrades
   dpkg-reconfigure unattended-upgrades
   ```

## Cost Estimate

- **Droplet**: $6-12/mo (Basic 1-2GB RAM)
- **Domain**: $10-15/year
- **OpenAI API**: ~$0.01-0.05 per resume processed

Total: ~$7-15/month
