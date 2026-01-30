import React, { useEffect, useState } from 'react';
import {
  Button,
  Input,
  Card,
  Text,
  Badge,
  makeStyles,
  tokens,
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Field,
  Textarea,
  Select,
} from '@fluentui/react-components';
import {
  Add24Regular,
  Delete24Regular,
  Checkmark24Regular,
  ArrowLeft24Regular,
} from '@fluentui/react-icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const useStyles = makeStyles({
  container: {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  taskCard: {
    padding: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    '&:hover': {
      boxShadow: tokens.shadow8,
    },
  },
  taskHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  taskActions: {
    display: 'flex',
    gap: '8px',
  },
  formField: {
    marginBottom: '16px',
  },
});

interface Task {
  id: string;
  title: string;
  body?: { content: string };
  importance: 'low' | 'normal' | 'high';
  status: string;
  dueDateTime?: { dateTime: string };
  listId: string;
}

const TaskList: React.FC = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    body: '',
    importance: 'normal' as 'low' | 'normal' | 'high',
    dueDateTime: '',
  });

  useEffect(() => {
    fetchTasks();
    setupWebSocket();
  }, []);

  const setupWebSocket = () => {
    const wsUrl = API_URL.replace('http', 'ws');
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'TASK_CREATED' || data.type === 'TASK_UPDATED') {
        fetchTasks();
      } else if (data.type === 'TASK_DELETED') {
        setTasks(prev => prev.filter(t => t.id !== data.taskId));
      }
    };

    return () => ws.close();
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/tasks`, {
        withCredentials: true,
      });
      setTasks(response.data.tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async () => {
    try {
      await axios.post(`${API_URL}/api/tasks`, newTask, {
        withCredentials: true,
      });
      
      setCreateDialogOpen(false);
      setNewTask({
        title: '',
        body: '',
        importance: 'normal',
        dueDateTime: '',
      });
      fetchTasks();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const deleteTask = async (listId: string, taskId: string) => {
    try {
      await axios.delete(`${API_URL}/api/tasks/${listId}/${taskId}`, {
        withCredentials: true,
      });
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const completeTask = async (listId: string, taskId: string) => {
    try {
      await axios.post(`${API_URL}/api/tasks/${listId}/${taskId}/complete`, {}, {
        withCredentials: true,
      });
      fetchTasks();
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const getPriorityBadge = (importance: string) => {
    const colors = {
      high: 'danger' as const,
      normal: 'warning' as const,
      low: 'informative' as const,
    };
    return <Badge color={colors[importance as keyof typeof colors]}>{importance}</Badge>;
  };

  if (loading) {
    return <div>Loading tasks...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button icon={<ArrowLeft24Regular />} onClick={() => navigate('/dashboard')} />
          <Text size={900} weight="bold">My Tasks</Text>
        </div>
        
        <Dialog open={createDialogOpen} onOpenChange={(_, data) => setCreateDialogOpen(data.open)}>
          <DialogTrigger>
            <Button appearance="primary" icon={<Add24Regular />}>
              New Task
            </Button>
          </DialogTrigger>
          <DialogSurface>
            <DialogBody>
              <DialogTitle>Create New Task</DialogTitle>
              <DialogContent>
                <Field label="Title" required className={styles.formField}>
                  <Input
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="Enter task title"
                  />
                </Field>

                <Field label="Description" className={styles.formField}>
                  <Textarea
                    value={newTask.body}
                    onChange={(e) => setNewTask({ ...newTask, body: e.target.value })}
                    placeholder="Enter task description"
                    rows={4}
                  />
                </Field>

                <Field label="Priority" className={styles.formField}>
                  <Select
                    value={newTask.importance}
                    onChange={(e) => setNewTask({ ...newTask, importance: e.target.value as any })}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </Select>
                </Field>

                <Field label="Due Date" className={styles.formField}>
                  <Input
                    type="datetime-local"
                    value={newTask.dueDateTime}
                    onChange={(e) => setNewTask({ ...newTask, dueDateTime: e.target.value })}
                  />
                </Field>
              </DialogContent>
              <DialogActions>
                <DialogTrigger>
                  <Button appearance="secondary">Cancel</Button>
                </DialogTrigger>
                <Button appearance="primary" onClick={createTask}>
                  Create Task
                </Button>
              </DialogActions>
            </DialogBody>
          </DialogSurface>
        </Dialog>
      </div>

      <div className={styles.taskList}>
        {tasks.length === 0 ? (
          <Card>
            <div style={{ padding: '32px', textAlign: 'center' }}>
              <Text>No tasks yet. Create your first task!</Text>
            </div>
          </Card>
        ) : (
          tasks.map((task) => (
            <Card key={task.id} className={styles.taskCard}>
              <div className={styles.taskHeader}>
                <div>
                  <Text weight="semibold" size={400}>{task.title}</Text>
                  <div style={{ marginTop: '4px' }}>
                    {getPriorityBadge(task.importance)}
                    {task.status === 'completed' && (
                      <Badge color="success" style={{ marginLeft: '8px' }}>Completed</Badge>
                    )}
                  </div>
                </div>
                <div className={styles.taskActions}>
                  {task.status !== 'completed' && (
                    <Button
                      icon={<Checkmark24Regular />}
                      size="small"
                      onClick={() => completeTask(task.listId, task.id)}
                    >
                      Complete
                    </Button>
                  )}
                  <Button
                    icon={<Delete24Regular />}
                    size="small"
                    appearance="subtle"
                    onClick={() => deleteTask(task.listId, task.id)}
                  />
                </div>
              </div>
              
              {task.body?.content && (
                <Text size={300} style={{ display: 'block', marginTop: '8px' }}>
                  {task.body.content}
                </Text>
              )}
              
              {task.dueDateTime && (
                <Text size={200} style={{ display: 'block', marginTop: '8px', color: tokens.colorNeutralForeground3 }}>
                  Due: {format(new Date(task.dueDateTime.dateTime), 'PPP p')}
                </Text>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskList;
