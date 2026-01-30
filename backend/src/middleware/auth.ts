import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * Middleware to require authentication
 */
export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  if (!req.session.accessToken) {
    logger.warn('Unauthorized access attempt');
    return res.status(401).json({ 
      error: 'Authentication required',
      message: 'Please log in to access this resource',
    });
  }

  next();
};

/**
 * Middleware to attach user info to request
 */
export const attachUser = (req: Request, res: Response, next: NextFunction) => {
  if (req.session.account) {
    (req as any).user = {
      username: req.session.account.username,
      name: req.session.account.name,
      homeAccountId: req.session.account.homeAccountId,
    };
  }

  next();
};
