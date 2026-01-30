import express, { Request, Response } from 'express';
import graphService from '../services/graphService';
import { requireAuth } from '../middleware/auth';
import { logger } from '../utils/logger';
import Joi from 'joi';

const router = express.Router();

// Validation schemas
const createTaskSchema = Joi.object({
  title: Joi.string().required().min(1).max(255),
  body: Joi.string().optional().allow(''),
  dueDateTime: Joi.string().isoDate().optional(),
  importance: Joi.string().valid('low', 'normal', 'high').optional(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().optional().min(1).max(255),
  body: Joi.string().optional().allow(''),
  dueDateTime: Joi.string().isoDate().optional(),
  importance: Joi.string().valid('low', 'normal', 'high').optional(),
  status: Joi.string().valid('notStarted', 'inProgress', 'completed').optional(),
});

/**
 * Get all tasks for the authenticated user
 */
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const accessToken = req.session.accessToken!;
    const tasks = await graphService.getUserTasks(accessToken);

    res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error: any) {
    logger.error('Error fetching tasks:', error);
    res.status(500).json({ 
      error: 'Failed to fetch tasks',
      message: error.message,
    });
  }
});

/**
 * Create a new task
 */
router.post('/', requireAuth, async (req: Request, res: Response) => {
  try {
    // Validate request body
    const { error, value } = createTaskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: error.details,
      });
    }

    const accessToken = req.session.accessToken!;
    const task = await graphService.createTask(accessToken, value);

    // Broadcast to WebSocket clients
    const wss = req.app.get('wss');
    if (wss) {
      wss.clients.forEach((client: any) => {
        if (client.readyState === 1) { // OPEN
          client.send(JSON.stringify({
            type: 'TASK_CREATED',
            task,
          }));
        }
      });
    }

    logger.info(`Task created: ${task.id}`);
    res.status(201).json({
      success: true,
      task,
    });
  } catch (error: any) {
    logger.error('Error creating task:', error);
    res.status(500).json({ 
      error: 'Failed to create task',
      message: error.message,
    });
  }
});

/**
 * Update a task
 */
router.put('/:listId/:taskId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { listId, taskId } = req.params;

    // Validate request body
    const { error, value } = updateTaskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: error.details,
      });
    }

    const accessToken = req.session.accessToken!;
    const task = await graphService.updateTask(accessToken, listId, taskId, value);

    // Broadcast to WebSocket clients
    const wss = req.app.get('wss');
    if (wss) {
      wss.clients.forEach((client: any) => {
        if (client.readyState === 1) {
          client.send(JSON.stringify({
            type: 'TASK_UPDATED',
            task,
          }));
        }
      });
    }

    logger.info(`Task updated: ${taskId}`);
    res.json({
      success: true,
      task,
    });
  } catch (error: any) {
    logger.error('Error updating task:', error);
    res.status(500).json({ 
      error: 'Failed to update task',
      message: error.message,
    });
  }
});

/**
 * Delete a task
 */
router.delete('/:listId/:taskId', requireAuth, async (req: Request, res: Response) => {
  try {
    const { listId, taskId } = req.params;
    const accessToken = req.session.accessToken!;
    
    await graphService.deleteTask(accessToken, listId, taskId);

    // Broadcast to WebSocket clients
    const wss = req.app.get('wss');
    if (wss) {
      wss.clients.forEach((client: any) => {
        if (client.readyState === 1) {
          client.send(JSON.stringify({
            type: 'TASK_DELETED',
            taskId,
            listId,
          }));
        }
      });
    }

    logger.info(`Task deleted: ${taskId}`);
    res.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error: any) {
    logger.error('Error deleting task:', error);
    res.status(500).json({ 
      error: 'Failed to delete task',
      message: error.message,
    });
  }
});

/**
 * Mark task as complete
 */
router.post('/:listId/:taskId/complete', requireAuth, async (req: Request, res: Response) => {
  try {
    const { listId, taskId } = req.params;
    const accessToken = req.session.accessToken!;
    
    const task = await graphService.updateTask(accessToken, listId, taskId, {
      status: 'completed',
    });

    logger.info(`Task completed: ${taskId}`);
    res.json({
      success: true,
      task,
    });
  } catch (error: any) {
    logger.error('Error completing task:', error);
    res.status(500).json({ 
      error: 'Failed to complete task',
      message: error.message,
    });
  }
});

/**
 * Get task statistics
 */
router.get('/stats', requireAuth, async (req: Request, res: Response) => {
  try {
    const accessToken = req.session.accessToken!;
    const tasks = await graphService.getUserTasks(accessToken);

    const stats = {
      total: tasks.length,
      completed: tasks.filter((t: any) => t.status === 'completed').length,
      inProgress: tasks.filter((t: any) => t.status === 'inProgress').length,
      notStarted: tasks.filter((t: any) => t.status === 'notStarted').length,
      overdue: tasks.filter((t: any) => {
        if (!t.dueDateTime) return false;
        return new Date(t.dueDateTime.dateTime) < new Date() && t.status !== 'completed';
      }).length,
      byImportance: {
        high: tasks.filter((t: any) => t.importance === 'high').length,
        normal: tasks.filter((t: any) => t.importance === 'normal').length,
        low: tasks.filter((t: any) => t.importance === 'low').length,
      },
    };

    res.json({
      success: true,
      stats,
    });
  } catch (error: any) {
    logger.error('Error fetching task stats:', error);
    res.status(500).json({ 
      error: 'Failed to fetch task statistics',
      message: error.message,
    });
  }
});

export default router;
