# API Documentation

Base URL: `http://localhost:3001` (development) or your production URL

## Authentication

All API endpoints (except `/auth/*`) require authentication. The API uses session-based authentication with cookies.

### Auth Endpoints

#### `GET /auth/login`
Initiates OAuth 2.0 login flow with Microsoft.

**Response:** Redirects to Microsoft login page

---

#### `GET /auth/callback`
OAuth callback endpoint. Handles the authorization code exchange.

**Query Parameters:**
- `code` - Authorization code from Microsoft

**Response:** Redirects to frontend dashboard

---

#### `GET /auth/me`
Get current authenticated user information.

**Response:**
```json
{
  "user": {
    "username": "user@example.com",
    "name": "John Doe",
    "homeAccountId": "abc123"
  },
  "isAuthenticated": true
}
```

---

#### `GET /auth/status`
Check authentication status.

**Response:**
```json
{
  "isAuthenticated": true,
  "user": {
    "username": "user@example.com",
    "name": "John Doe"
  }
}
```

---

#### `GET /auth/logout`
End the current session.

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

---

## Task Endpoints

#### `GET /api/tasks`
Get all tasks for the authenticated user.

**Response:**
```json
{
  "success": true,
  "count": 5,
  "tasks": [
    {
      "id": "task-123",
      "title": "Complete project proposal",
      "body": {
        "content": "Create a comprehensive proposal for the new project"
      },
      "importance": "high",
      "status": "inProgress",
      "dueDateTime": {
        "dateTime": "2026-02-15T17:00:00Z",
        "timeZone": "UTC"
      },
      "listId": "list-456",
      "listName": "Work Tasks"
    }
  ]
}
```

---

#### `POST /api/tasks`
Create a new task.

**Request Body:**
```json
{
  "title": "New task title",
  "body": "Task description (optional)",
  "importance": "normal",
  "dueDateTime": "2026-02-20T10:00:00Z"
}
```

**Validation:**
- `title` (required): 1-255 characters
- `body` (optional): Any string
- `importance` (optional): "low" | "normal" | "high"
- `dueDateTime` (optional): ISO 8601 date string

**Response:**
```json
{
  "success": true,
  "task": {
    "id": "new-task-789",
    "title": "New task title",
    "importance": "normal",
    "status": "notStarted"
  }
}
```

**Error Response:**
```json
{
  "error": "Validation failed",
  "details": [
    {
      "message": "\"title\" is required",
      "path": ["title"]
    }
  ]
}
```

---

#### `PUT /api/tasks/:listId/:taskId`
Update an existing task.

**URL Parameters:**
- `listId` - The list ID containing the task
- `taskId` - The task ID to update

**Request Body:**
```json
{
  "title": "Updated title",
  "importance": "high",
  "status": "inProgress"
}
```

**Validation:**
- `title` (optional): 1-255 characters
- `body` (optional): Any string
- `importance` (optional): "low" | "normal" | "high"
- `status` (optional): "notStarted" | "inProgress" | "completed"
- `dueDateTime` (optional): ISO 8601 date string

**Response:**
```json
{
  "success": true,
  "task": {
    "id": "task-123",
    "title": "Updated title",
    "importance": "high",
    "status": "inProgress"
  }
}
```

---

#### `DELETE /api/tasks/:listId/:taskId`
Delete a task.

**URL Parameters:**
- `listId` - The list ID containing the task
- `taskId` - The task ID to delete

**Response:**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

---

#### `POST /api/tasks/:listId/:taskId/complete`
Mark a task as completed.

**URL Parameters:**
- `listId` - The list ID containing the task
- `taskId` - The task ID to complete

**Response:**
```json
{
  "success": true,
  "task": {
    "id": "task-123",
    "status": "completed"
  }
}
```

---

#### `GET /api/tasks/stats`
Get task statistics for the authenticated user.

**Response:**
```json
{
  "success": true,
  "stats": {
    "total": 15,
    "completed": 8,
    "inProgress": 4,
    "notStarted": 3,
    "overdue": 2,
    "byImportance": {
      "high": 5,
      "normal": 8,
      "low": 2
    }
  }
}
```

---

## Teams Endpoints

#### `GET /api/teams`
Get all teams the user is a member of.

**Response:**
```json
{
  "success": true,
  "count": 3,
  "teams": [
    {
      "id": "team-123",
      "displayName": "Engineering Team",
      "description": "Our engineering team"
    }
  ]
}
```

---

#### `GET /api/teams/:teamId/channels`
Get all channels for a specific team.

**URL Parameters:**
- `teamId` - The team ID

**Response:**
```json
{
  "success": true,
  "count": 5,
  "channels": [
    {
      "id": "channel-456",
      "displayName": "General",
      "description": "General discussion"
    }
  ]
}
```

---

#### `GET /api/teams/:teamId/members`
Get all members of a specific team.

**URL Parameters:**
- `teamId` - The team ID

**Response:**
```json
{
  "success": true,
  "count": 10,
  "members": [
    {
      "id": "member-789",
      "displayName": "John Doe",
      "email": "john@example.com",
      "roles": ["owner"]
    }
  ]
}
```

---

#### `POST /api/teams/:teamId/channels/:channelId/notify`
Send a notification to a Teams channel.

**URL Parameters:**
- `teamId` - The team ID
- `channelId` - The channel ID

**Request Body:**

Option 1 - Simple message:
```json
{
  "message": "New task has been created!"
}
```

Option 2 - Task notification with Adaptive Card:
```json
{
  "task": {
    "id": "task-123",
    "title": "Review document",
    "importance": "high",
    "dueDateTime": {
      "dateTime": "2026-02-15T17:00:00Z"
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Notification sent successfully",
  "result": {
    "id": "message-id-123"
  }
}
```

---

## WebSocket Events

Connect to WebSocket at the same host as the API (ws:// or wss://)

### Events from Server

#### `TASK_CREATED`
```json
{
  "type": "TASK_CREATED",
  "task": {
    "id": "task-123",
    "title": "New task",
    "importance": "normal"
  }
}
```

#### `TASK_UPDATED`
```json
{
  "type": "TASK_UPDATED",
  "task": {
    "id": "task-123",
    "title": "Updated task",
    "status": "completed"
  }
}
```

#### `TASK_DELETED`
```json
{
  "type": "TASK_DELETED",
  "taskId": "task-123",
  "listId": "list-456"
}
```

---

## Error Responses

All endpoints return consistent error responses:

### 400 Bad Request
```json
{
  "error": "Validation failed",
  "details": [...]
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required",
  "message": "Please log in to access this resource"
}
```

### 500 Internal Server Error
```json
{
  "error": "Failed to create task",
  "message": "Detailed error message"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. For production, consider implementing rate limiting based on user/session.

---

## CORS

CORS is configured to allow requests from:
- Development: `http://localhost:3000`
- Production: Configure via `FRONTEND_URL` environment variable

Credentials (cookies) are allowed for authenticated requests.

---

## Microsoft Graph API Integration

The backend proxies requests to Microsoft Graph API with the following scopes:
- `User.Read` - Read user profile
- `Tasks.ReadWrite` - Manage user's tasks
- `Group.Read.All` - Read team information
- `Channel.ReadBasic.All` - Read channel information
- `ChatMessage.Send` - Send messages to channels

All Graph API calls are authenticated with the user's access token stored in their session.
