#!/bin/bash

# Microsoft 365 Teams Task Manager - Quick Setup Script

echo "🚀 Setting up Microsoft 365 Teams Task Manager..."
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node.js version
echo "📦 Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js 18 or higher is required. Please upgrade.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js version OK${NC}"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install backend dependencies${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Backend dependencies installed${NC}"
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
echo ""

cd ..

# Setup environment files
echo "⚙️  Setting up environment files..."

if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo -e "${YELLOW}⚠️  Created backend/.env - Please configure with your Azure credentials${NC}"
else
    echo -e "${GREEN}✅ backend/.env already exists${NC}"
fi

if [ ! -f frontend/.env ]; then
    cp frontend/.env.example frontend/.env
    echo -e "${YELLOW}⚠️  Created frontend/.env - Please configure with your settings${NC}"
else
    echo -e "${GREEN}✅ frontend/.env already exists${NC}"
fi

echo ""

# Create logs directory
mkdir -p backend/logs
echo -e "${GREEN}✅ Created logs directory${NC}"
echo ""

echo "✨ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Configure backend/.env with your Azure AD credentials"
echo "2. Configure frontend/.env with your API URL"
echo "3. Register your app in Azure AD Portal"
echo "4. Run 'npm run dev' in the backend directory"
echo "5. Run 'npm start' in the frontend directory"
echo "6. Start ngrok: 'ngrok http 3000'"
echo ""
echo "📚 See README.md for detailed setup instructions"
echo ""
echo -e "${GREEN}Happy coding! 🎉${NC}"
