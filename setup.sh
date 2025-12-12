#!/bin/bash

# NMIET Event Platform - Setup Script

set -e

echo "========================================"
echo "NMIET Event Platform - Setup"
echo "========================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"
echo "✓ npm version: $(npm --version)"
echo ""

# Check if docker is available
if command -v docker &> /dev/null; then
    echo "✓ Docker is available"
    echo ""
    read -p "Do you want to start PostgreSQL with Docker? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Starting PostgreSQL container..."
        docker-compose up -d
        echo "✓ PostgreSQL started"
        sleep 3
    fi
else
    echo "⚠ Docker is not available. Make sure PostgreSQL is running locally."
    echo ""
fi

# Install dependencies
echo "Installing dependencies..."
npm install
echo "✓ Dependencies installed"
echo ""

# Setup backend
echo "Setting up backend..."
cd backend

# Generate Prisma client
echo "Generating Prisma client..."
npm run generate

# Run migrations
echo "Running database migrations..."
npm run migrate

# Seed database
echo "Seeding database..."
npm run seed

cd ..
echo "✓ Backend setup complete"
echo ""

echo "========================================"
echo "✓ Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Start development servers:"
echo "   npm run dev"
echo ""
echo "2. Open http://localhost:5173 in your browser"
echo ""
echo "3. Login with demo credentials:"
echo "   Admin:    admin@example.com / admin123"
echo "   Customer: customer1@example.com / customer123"
echo ""
echo "For more details, see INSTALL.md"
echo ""
