# ============================================
# Backend API Dockerfile
# Includes LibreOffice + Python for processing
# ============================================

FROM node:20-slim AS base

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libreoffice-impress \
    libreoffice-common \
    python3 \
    python3-pip \
    python3-opencv \
    ghostscript \
    graphicsmagick \
    openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies
COPY apps/api/package.json apps/api/package-lock.json* ./
RUN npm install --production=false

# Copy prisma schema and generate client
COPY apps/api/prisma ./prisma
RUN npx prisma generate

# Copy source
COPY apps/api/ .

# Install Python dependencies for Instagram publisher
RUN pip3 install --no-cache-dir --break-system-packages -r scripts/requirements.txt

# Build
RUN npm run build

# Create uploads directory
RUN mkdir -p /app/uploads

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
