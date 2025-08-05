#!/bin/bash
# Enhanced build script with database migration
# This ensures database is ready before building the application

echo "🚀 Starting enhanced build process with database setup..."

# Step 1: Setup database
echo "📊 Setting up database..."
node deploy-db-setup.js
if [ $? -ne 0 ]; then
    echo "❌ Database setup failed, aborting build"
    exit 1
fi

# Step 2: Build frontend
echo "🎨 Building frontend..."
npx vite build
if [ $? -ne 0 ]; then
    echo "❌ Frontend build failed"
    exit 1
fi

# Step 3: Build backend
echo "⚙️ Building backend..."
npx esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist
if [ $? -ne 0 ]; then
    echo "❌ Backend build failed"
    exit 1
fi

echo "✅ Enhanced build complete - database and application ready for deployment!"