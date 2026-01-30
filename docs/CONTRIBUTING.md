# Contributing to Microsoft 365 Teams Task Manager

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Code of Conduct

Please be respectful and constructive in all interactions. We're all here to learn and build something great together.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/yourusername/m365-teams-task-manager/issues)
2. If not, create a new issue with:
   - Clear title describing the bug
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, Node version, etc.)

### Suggesting Features

1. Check existing [Issues](https://github.com/yourusername/m365-teams-task-manager/issues) for similar suggestions
2. Create a new issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Possible implementation approach
   - Any mockups or examples

### Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/m365-teams-task-manager.git
   cd m365-teams-task-manager
   ```

2. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

3. **Make your changes**
   - Follow the coding standards below
   - Write clear commit messages
   - Add tests if applicable
   - Update documentation

4. **Test your changes**
   ```bash
   # Backend tests
   cd backend
   npm test
   
   # Frontend tests
   cd frontend
   npm test
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add task filtering functionality"
   ```

   Commit message format:
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation changes
   - `style:` Code style changes (formatting, etc.)
   - `refactor:` Code refactoring
   - `test:` Adding or updating tests
   - `chore:` Maintenance tasks

6. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```
   Then create a Pull Request on GitHub.

## Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Microsoft 365 Developer Account
- ngrok or similar tool

### Local Setup

1. **Install dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd frontend
   npm install
   ```

2. **Configure environment**
   ```bash
   # Copy example files
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   
   # Edit with your values
   ```

3. **Run development servers**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm run dev
   
   # Terminal 2 - Frontend
   cd frontend
   npm start
   
   # Terminal 3 - ngrok
   ngrok http 3000
   ```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Enable strict mode
- Avoid `any` types where possible
- Use interfaces for object shapes
- Export types alongside implementations

Example:
```typescript
interface Task {
  id: string;
  title: string;
  status: 'notStarted' | 'inProgress' | 'completed';
}

export const createTask = (data: Omit<Task, 'id'>): Task => {
  return {
    id: generateId(),
    ...data,
  };
};
```

### React Components

- Use functional components with hooks
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks
- Use TypeScript for props

Example:
```typescript
interface TaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onComplete }) => {
  return (
    <Card>
      <Text>{task.title}</Text>
      <Button onClick={() => onComplete(task.id)}>Complete</Button>
    </Card>
  );
};
```

### API Routes

- Use async/await for asynchronous operations
- Validate input with Joi
- Handle errors gracefully
- Return consistent response formats

Example:
```typescript
router.post('/tasks', requireAuth, async (req, res) => {
  try {
    const { error, value } = taskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: 'Validation failed', details: error.details });
    }
    
    const task = await taskService.create(value);
    res.status(201).json({ success: true, task });
  } catch (error) {
    logger.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});
```

### File Organization

```
src/
├── components/     # React components
├── context/        # React context providers
├── services/       # API and business logic
├── hooks/          # Custom React hooks
├── utils/          # Utility functions
├── types/          # TypeScript type definitions
└── constants/      # Constants and configuration
```

### Naming Conventions

- **Files**: `PascalCase` for components, `camelCase` for others
- **Components**: `PascalCase`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Interfaces/Types**: `PascalCase`

### Comments

- Write self-documenting code when possible
- Add comments for complex logic
- Use JSDoc for public APIs

```typescript
/**
 * Creates a new task and syncs with Microsoft To Do
 * @param taskData - The task data to create
 * @returns Promise resolving to the created task
 * @throws Error if Graph API call fails
 */
async function createTask(taskData: TaskInput): Promise<Task> {
  // Implementation
}
```

## Testing

### Unit Tests

```typescript
describe('TaskService', () => {
  it('should create a task', async () => {
    const task = await taskService.create({
      title: 'Test task',
      importance: 'normal',
    });
    
    expect(task.id).toBeDefined();
    expect(task.title).toBe('Test task');
  });
});
```

### Integration Tests

Test API endpoints with supertest:

```typescript
describe('POST /api/tasks', () => {
  it('should create a task when authenticated', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .set('Cookie', authCookie)
      .send({ title: 'New task' })
      .expect(201);
    
    expect(response.body.success).toBe(true);
    expect(response.body.task.title).toBe('New task');
  });
});
```

## Documentation

- Update README.md for user-facing changes
- Update API.md for API changes
- Add JSDoc comments for new functions
- Include examples in documentation

## Performance Considerations

- Minimize API calls to Microsoft Graph
- Use pagination for large data sets
- Implement caching where appropriate
- Optimize bundle size (code splitting, lazy loading)

## Security Best Practices

- Never commit secrets or API keys
- Validate all user input
- Use parameterized queries for databases
- Implement proper authentication checks
- Follow OWASP guidelines

## Accessibility

- Use semantic HTML
- Provide alt text for images
- Ensure keyboard navigation works
- Test with screen readers
- Follow WCAG 2.1 AA guidelines

## Questions?

Feel free to:
- Open an issue for questions
- Join our discussions
- Reach out to maintainers

Thank you for contributing! 🎉
