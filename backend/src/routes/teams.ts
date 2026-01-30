import express, { Request, Response } from 'express';
import graphService from '../services/graphService';
import { requireAuth } from '../middleware/auth';
import { logger } from '../utils/logger';

const router = express.Router();

/**
 * Get all teams the user is a member of
 */
router.get('/', requireAuth, async (req: Request, res: Response) => {
  try {
    const accessToken = req.session.accessToken!;
    const teams = await graphService.getUserTeams(accessToken);

    res.json({
      success: true,
      count: teams.length,
      teams,
    });
  } catch (error: any) {
    logger.error('Error fetching teams:', error);
    res.status(500).json({ 
      error: 'Failed to fetch teams',
      message: error.message,
    });
  }
});

/**
 * Get channels for a specific team
 */
router.get('/:teamId/channels', requireAuth, async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const accessToken = req.session.accessToken!;
    
    const channels = await graphService.getTeamChannels(accessToken, teamId);

    res.json({
      success: true,
      count: channels.length,
      channels,
    });
  } catch (error: any) {
    logger.error('Error fetching channels:', error);
    res.status(500).json({ 
      error: 'Failed to fetch channels',
      message: error.message,
    });
  }
});

/**
 * Get members of a specific team
 */
router.get('/:teamId/members', requireAuth, async (req: Request, res: Response) => {
  try {
    const { teamId } = req.params;
    const accessToken = req.session.accessToken!;
    
    const members = await graphService.getTeamMembers(accessToken, teamId);

    res.json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error: any) {
    logger.error('Error fetching team members:', error);
    res.status(500).json({ 
      error: 'Failed to fetch team members',
      message: error.message,
    });
  }
});

/**
 * Send a notification to a Teams channel
 */
router.post('/:teamId/channels/:channelId/notify', requireAuth, async (req: Request, res: Response) => {
  try {
    const { teamId, channelId } = req.params;
    const { message, task } = req.body;

    if (!message && !task) {
      return res.status(400).json({ 
        error: 'Either message or task data is required',
      });
    }

    const accessToken = req.session.accessToken!;
    
    let messageContent;
    if (task) {
      // Create adaptive card for task
      messageContent = graphService.createTaskAdaptiveCard(task);
    } else {
      messageContent = message;
    }

    const result = await graphService.sendChannelMessage(
      accessToken, 
      teamId, 
      channelId, 
      typeof messageContent === 'string' ? messageContent : JSON.stringify(messageContent)
    );

    logger.info(`Notification sent to channel: ${channelId}`);
    res.json({
      success: true,
      message: 'Notification sent successfully',
      result,
    });
  } catch (error: any) {
    logger.error('Error sending notification:', error);
    res.status(500).json({ 
      error: 'Failed to send notification',
      message: error.message,
    });
  }
});

export default router;
