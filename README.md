# Microsoft 365 Teams Task Manager

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)

A full-stack task management application integrated with Microsoft Teams and Microsoft Graph API. Create, manage, and sync tasks directly within Teams channels with real-time notifications.

## 🚀 Features

- **Microsoft Teams Integration**: Native Teams app with tab and bot capabilities
- **Graph API Integration**: Sync with Microsoft To Do and Planner
- **Real-time Updates**: WebSocket notifications for task changes
- **Team Collaboration**: Assign tasks to team members
- **Rich UI**: React-based interface with Fluent UI components
- **Authentication**: Secure OAuth 2.0 with Microsoft Identity Platform
- **Adaptive Cards**: Interactive task cards in Teams conversations
- **Analytics Dashboard**: Track team productivity and task completion

## 📋 Prerequisites

- Node.js 18+ and npm
- Microsoft 365 Developer Account
- Azure subscription (free tier works)
- ngrok or similar tunneling tool (for local development)

## 🏗️ Architecture

```
┌─────────────────┐
│  Microsoft Teams│
│     Client      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌──────────────┐
│   React Frontend│────▶│  Express API │
│   (Teams Tab)   │     │   Backend    │
└─────────────────┘     └──────┬───────┘
                               │
                               ▼
                    ┌──────────────────┐
                    │ Microsoft Graph  │
                    │   API Services   │
                    └──────────────────┘
```

## 🔧 Installation

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/m365-teams-task-manager.git
cd m365-teams-task-manager
```

### 2. Install dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Azure AD App Registration

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** → **App registrations** → **New registration**
3. Configure:
   - **Name**: Teams Task Manager
   - **Supported account types**: Accounts in any organizational directory
   - **Redirect URI**: `https://your-ngrok-url.ngrok.io/auth/callback`
4. Note the **Application (client) ID** and **Directory (tenant) ID**
5. Create a **Client Secret** under **Certificates & secrets**
6. Add API permissions:
   - Microsoft Graph → Delegated:
     - `User.Read`
     - `Tasks.ReadWrite`
     - `Group.Read.All`
     - `Channel.ReadBasic.All`
     - `ChatMessage.Send`

### 4. Teams App Configuration

1. Go to [Teams Developer Portal](https://dev.teams.microsoft.com)
2. Create a new app
3. Configure app details (name, description, icons)
4. Add a **Tab** capability:
   - Content URL: `https://your-ngrok-url.ngrok.io`
   - Scopes: Team, GroupChat
5. Add a **Bot** capability (optional for notifications)
6. Download the app package

### 5. Environment Setup

Create `.env` files:

**backend/.env**
```env
# Azure AD
AZURE_CLIENT_ID=your-client-id
AZURE_CLIENT_SECRET=your-client-secret
AZURE_TENANT_ID=your-tenant-id
REDIRECT_URI=https://your-ngrok-url.ngrok.io/auth/callback

# Application
PORT=3001
NODE_ENV=development
SESSION_SECRET=your-random-secret-key

# Database (optional - uses in-memory store by default)
DATABASE_URL=postgresql://user:password@localhost:5432/taskmanager

# Teams
TEAMS_APP_ID=your-teams-app-id
```

**frontend/.env**
```env
REACT_APP_API_URL=https://your-ngrok-url.ngrok.io
REACT_APP_CLIENT_ID=your-client-id
```

## 🚀 Running the Application

### Development Mode

1. Start the backend server:
```bash
cd backend
npm run dev
```

2. Start the frontend (in another terminal):
```bash
cd frontend
npm start
```

3. Start ngrok tunnel:
```bash
ngrok http 3000
```

4. Update your Azure AD redirect URI with the ngrok URL

5. Upload the Teams app package in Teams:
   - Teams → Apps → **Upload a custom app**
   - Select your app package zip file

### Production Deployment

```bash
# Build frontend
cd frontend
npm run build

# Deploy to Azure App Service, AWS, or your preferred hosting
```

## 📁 Project Structure

```
m365-teams-task-manager/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── tasksController.ts
│   │   │   └── teamsController.ts
│   │   ├── services/
│   │   │   ├── graphService.ts
│   │   │   ├── taskService.ts
│   │   │   └── notificationService.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── errorHandler.ts
│   │   ├── models/
│   │   │   └── task.ts
│   │   ├── routes/
│   │   │   ├── auth.ts
│   │   │   ├── tasks.ts
│   │   │   └── teams.ts
│   │   ├── utils/
│   │   │   └── logger.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   │   ├── manifest.json
│   │   └── icons/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskList.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── CreateTask.tsx
│   │   │   └── Dashboard.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── auth.ts
│   │   ├── hooks/
│   │   │   └── useAuth.ts
│   │   ├── context/
│   │   │   └── AuthContext.tsx
│   │   ├── App.tsx
│   │   └── index.tsx
│   ├── package.json
│   └── tsconfig.json
├── teams-app/
│   ├── manifest.json
│   ├── color.png
│   └── outline.png
├── docs/
│   ├── API.md
│   ├── DEPLOYMENT.md
│   └── CONTRIBUTING.md
├── .gitignore
├── LICENSE
└── README.md
```

## 🔐 Authentication Flow

1. User opens Teams app
2. Frontend redirects to Microsoft login
3. User authenticates with Microsoft
4. Azure AD returns authorization code
5. Backend exchanges code for access token
6. Token stored in session
7. API calls include token for Graph API access

## 📊 API Endpoints

### Authentication
- `GET /auth/login` - Initiate OAuth flow
- `GET /auth/callback` - OAuth callback
- `GET /auth/logout` - End session
- `GET /auth/me` - Get current user

### Tasks
- `GET /api/tasks` - List all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/assign` - Assign task to user

### Teams
- `GET /api/teams/channels` - List team channels
- `POST /api/teams/notify` - Send notification
- `GET /api/teams/members` - List team members

## 🧪 Testing

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test

# E2E tests
npm run test:e2e
```

## 📝 Graph API Usage Examples

The application demonstrates:
- **User Management**: Fetch user profiles and team members
- **Tasks API**: Create and manage tasks in Microsoft To Do
- **Teams API**: Send messages and notifications
- **Planner API**: Integrate with Microsoft Planner
- **Calendar API**: Schedule task deadlines

## 🎨 Screenshots

(Add screenshots of your app here)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Microsoft Graph API Documentation
- Teams Platform Documentation
- Fluent UI Components
- React and TypeScript communities

## 📞 Support

- Issues: [GitHub Issues](https://github.com/yourusername/m365-teams-task-manager/issues)
- Discussions: [GitHub Discussions](https://github.com/yourusername/m365-teams-task-manager/discussions)

## 🗺️ Roadmap

- [ ] Mobile app support
- [ ] Offline mode with sync
- [ ] Advanced analytics
- [ ] AI-powered task suggestions
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Export to Excel/PDF

---

**Built with ❤️ for Microsoft 365 Developer Program**
