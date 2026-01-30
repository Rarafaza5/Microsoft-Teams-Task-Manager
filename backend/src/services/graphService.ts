import { Client } from '@microsoft/microsoft-graph-client';
import { ConfidentialClientApplication } from '@azure/msal-node';
import { logger } from '../utils/logger';

interface GraphConfig {
  clientId: string;
  clientSecret: string;
  tenantId: string;
}

class GraphService {
  private msalClient: ConfidentialClientApplication;
  private config: GraphConfig;

  constructor() {
    this.config = {
      clientId: process.env.AZURE_CLIENT_ID!,
      clientSecret: process.env.AZURE_CLIENT_SECRET!,
      tenantId: process.env.AZURE_TENANT_ID!,
    };

    this.msalClient = new ConfidentialClientApplication({
      auth: {
        clientId: this.config.clientId,
        authority: `https://login.microsoftonline.com/${this.config.tenantId}`,
        clientSecret: this.config.clientSecret,
      },
    });
  }

  /**
   * Get authenticated Graph client for user
   */
  getClient(accessToken: string): Client {
    return Client.init({
      authProvider: (done) => {
        done(null, accessToken);
      },
    });
  }

  /**
   * Get user profile from Microsoft Graph
   */
  async getUserProfile(accessToken: string) {
    try {
      const client = this.getClient(accessToken);
      const user = await client.api('/me').get();
      
      logger.info(`Retrieved profile for user: ${user.displayName}`);
      return user;
    } catch (error) {
      logger.error('Error fetching user profile:', error);
      throw error;
    }
  }

  /**
   * Get user's tasks from Microsoft To Do
   */
  async getUserTasks(accessToken: string) {
    try {
      const client = this.getClient(accessToken);
      const lists = await client.api('/me/todo/lists').get();
      
      if (!lists.value || lists.value.length === 0) {
        return [];
      }

      // Get tasks from all lists
      const allTasks = await Promise.all(
        lists.value.map(async (list: any) => {
          const tasks = await client.api(`/me/todo/lists/${list.id}/tasks`).get();
          return tasks.value.map((task: any) => ({
            ...task,
            listId: list.id,
            listName: list.displayName,
          }));
        })
      );

      return allTasks.flat();
    } catch (error) {
      logger.error('Error fetching tasks:', error);
      throw error;
    }
  }

  /**
   * Create a new task in Microsoft To Do
   */
  async createTask(accessToken: string, taskData: {
    title: string;
    dueDateTime?: string;
    importance?: 'low' | 'normal' | 'high';
    body?: string;
  }) {
    try {
      const client = this.getClient(accessToken);
      
      // Get or create default list
      const lists = await client.api('/me/todo/lists').get();
      let listId = lists.value[0]?.id;

      if (!listId) {
        const newList = await client.api('/me/todo/lists').post({
          displayName: 'Tasks',
        });
        listId = newList.id;
      }

      const task = await client.api(`/me/todo/lists/${listId}/tasks`).post({
        title: taskData.title,
        dueDateTime: taskData.dueDateTime ? {
          dateTime: taskData.dueDateTime,
          timeZone: 'UTC',
        } : undefined,
        importance: taskData.importance || 'normal',
        body: taskData.body ? {
          content: taskData.body,
          contentType: 'text',
        } : undefined,
      });

      logger.info(`Created task: ${task.title}`);
      return task;
    } catch (error) {
      logger.error('Error creating task:', error);
      throw error;
    }
  }

  /**
   * Update a task
   */
  async updateTask(accessToken: string, listId: string, taskId: string, updates: any) {
    try {
      const client = this.getClient(accessToken);
      const task = await client.api(`/me/todo/lists/${listId}/tasks/${taskId}`).patch(updates);
      
      logger.info(`Updated task: ${taskId}`);
      return task;
    } catch (error) {
      logger.error('Error updating task:', error);
      throw error;
    }
  }

  /**
   * Delete a task
   */
  async deleteTask(accessToken: string, listId: string, taskId: string) {
    try {
      const client = this.getClient(accessToken);
      await client.api(`/me/todo/lists/${listId}/tasks/${taskId}`).delete();
      
      logger.info(`Deleted task: ${taskId}`);
      return { success: true };
    } catch (error) {
      logger.error('Error deleting task:', error);
      throw error;
    }
  }

  /**
   * Get user's teams
   */
  async getUserTeams(accessToken: string) {
    try {
      const client = this.getClient(accessToken);
      const teams = await client.api('/me/joinedTeams').get();
      
      return teams.value;
    } catch (error) {
      logger.error('Error fetching teams:', error);
      throw error;
    }
  }

  /**
   * Get channels for a team
   */
  async getTeamChannels(accessToken: string, teamId: string) {
    try {
      const client = this.getClient(accessToken);
      const channels = await client.api(`/teams/${teamId}/channels`).get();
      
      return channels.value;
    } catch (error) {
      logger.error('Error fetching channels:', error);
      throw error;
    }
  }

  /**
   * Send a message to a Teams channel
   */
  async sendChannelMessage(accessToken: string, teamId: string, channelId: string, message: string) {
    try {
      const client = this.getClient(accessToken);
      
      const chatMessage = await client.api(`/teams/${teamId}/channels/${channelId}/messages`).post({
        body: {
          content: message,
        },
      });

      logger.info(`Sent message to channel: ${channelId}`);
      return chatMessage;
    } catch (error) {
      logger.error('Error sending channel message:', error);
      throw error;
    }
  }

  /**
   * Get team members
   */
  async getTeamMembers(accessToken: string, teamId: string) {
    try {
      const client = this.getClient(accessToken);
      const members = await client.api(`/teams/${teamId}/members`).get();
      
      return members.value;
    } catch (error) {
      logger.error('Error fetching team members:', error);
      throw error;
    }
  }

  /**
   * Create an Adaptive Card for task notification
   */
  createTaskAdaptiveCard(task: any) {
    return {
      type: 'message',
      attachments: [
        {
          contentType: 'application/vnd.microsoft.card.adaptive',
          content: {
            $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
            type: 'AdaptiveCard',
            version: '1.4',
            body: [
              {
                type: 'TextBlock',
                text: '📋 New Task Created',
                weight: 'bolder',
                size: 'large',
              },
              {
                type: 'FactSet',
                facts: [
                  {
                    title: 'Title:',
                    value: task.title,
                  },
                  {
                    title: 'Priority:',
                    value: task.importance || 'Normal',
                  },
                  {
                    title: 'Due Date:',
                    value: task.dueDateTime ? new Date(task.dueDateTime.dateTime).toLocaleDateString() : 'Not set',
                  },
                ],
              },
            ],
            actions: [
              {
                type: 'Action.OpenUrl',
                title: 'View Task',
                url: `https://to-do.office.com/tasks/id/${task.id}`,
              },
            ],
          },
        },
      ],
    };
  }
}

export default new GraphService();
