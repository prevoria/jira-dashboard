#!/bin/bash

# Jira Dashboard Deployment Script
# For deployment to prevoria.com

echo "🚀 Starting Jira Dashboard Deployment..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
npx prisma generate

# Build the application
echo "🔨 Building application..."
npm run build

# Start the application
echo "🌐 Starting application..."
npm start

echo "✅ Deployment complete! Application running on port 3000"
