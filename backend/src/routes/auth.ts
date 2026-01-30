import express, { Request, Response } from 'express';
import { ConfidentialClientApplication } from '@azure/msal-node';
import { logger } from '../utils/logger';

const router = express.Router();

const msalConfig = {
  auth: {
    clientId: process.env.AZURE_CLIENT_ID!,
    authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
    clientSecret: process.env.AZURE_CLIENT_SECRET!,
  },
};

const msalClient = new ConfidentialClientApplication(msalConfig);

const REDIRECT_URI = process.env.REDIRECT_URI || 'http://localhost:3001/auth/callback';
const SCOPES = [
  'User.Read',
  'Tasks.ReadWrite',
  'Group.Read.All',
  'Channel.ReadBasic.All',
  'ChatMessage.Send',
];

/**
 * Initiate OAuth login flow
 */
router.get('/login', (req: Request, res: Response) => {
  try {
    const authCodeUrlParameters = {
      scopes: SCOPES,
      redirectUri: REDIRECT_URI,
    };

    msalClient.getAuthCodeUrl(authCodeUrlParameters).then((authUrl) => {
      logger.info('Redirecting to Microsoft login');
      res.redirect(authUrl);
    }).catch((error) => {
      logger.error('Error generating auth URL:', error);
      res.status(500).json({ error: 'Failed to generate login URL' });
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * OAuth callback handler
 */
router.get('/callback', async (req: Request, res: Response) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'No authorization code provided' });
    }

    const tokenRequest = {
      code: code as string,
      scopes: SCOPES,
      redirectUri: REDIRECT_URI,
    };

    const response = await msalClient.acquireTokenByCode(tokenRequest);

    if (!response) {
      return res.status(401).json({ error: 'Failed to acquire token' });
    }

    // Store tokens in session
    req.session.accessToken = response.accessToken;
    req.session.refreshToken = response.refreshToken;
    req.session.account = response.account;

    logger.info(`User authenticated: ${response.account?.username}`);

    // Redirect to frontend
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/dashboard`);
  } catch (error) {
    logger.error('Callback error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

/**
 * Get current user info
 */
router.get('/me', (req: Request, res: Response) => {
  try {
    if (!req.session.account) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    res.json({
      user: {
        username: req.session.account.username,
        name: req.session.account.name,
        homeAccountId: req.session.account.homeAccountId,
      },
      isAuthenticated: true,
    });
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user info' });
  }
});

/**
 * Refresh access token
 */
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    if (!req.session.refreshToken || !req.session.account) {
      return res.status(401).json({ error: 'No refresh token available' });
    }

    const refreshTokenRequest = {
      refreshToken: req.session.refreshToken,
      scopes: SCOPES,
      account: req.session.account,
    };

    const response = await msalClient.acquireTokenByRefreshToken(refreshTokenRequest);

    if (!response) {
      return res.status(401).json({ error: 'Failed to refresh token' });
    }

    // Update tokens in session
    req.session.accessToken = response.accessToken;
    req.session.refreshToken = response.refreshToken;

    logger.info('Token refreshed successfully');
    res.json({ message: 'Token refreshed' });
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(500).json({ error: 'Failed to refresh token' });
  }
});

/**
 * Logout
 */
router.get('/logout', (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      logger.error('Logout error:', err);
      return res.status(500).json({ error: 'Failed to logout' });
    }

    logger.info('User logged out');
    res.json({ message: 'Logged out successfully' });
  });
});

/**
 * Check authentication status
 */
router.get('/status', (req: Request, res: Response) => {
  const isAuthenticated = !!req.session.accessToken;
  res.json({ 
    isAuthenticated,
    user: isAuthenticated ? req.session.account : null,
  });
});

export default router;
