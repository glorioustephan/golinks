import { Request, Response, NextFunction, RequestHandler } from 'express';

// Interface for the extended Request with user property
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
    roles: string[];
  };
}

// Mock user for development purposes
const MOCK_USER = {
  id: '1',
  email: 'user@example.com',
  name: 'Test User',
  roles: ['user']
};

/**
 * Authentication middleware
 * This is a placeholder that will be replaced with OKTA authentication
 */
export const authenticate: RequestHandler<any, any, any, any> = (req, res, next) => {
  // In development mode, we'll use a mock user
  if (process.env.NODE_ENV === 'development') {
    (req as AuthRequest).user = MOCK_USER;
    return next();
  }

  // For production, this would be replaced with OKTA authentication
  // Example OKTA implementation would go here
  // const token = req.headers.authorization?.split(' ')[1];
  // if (!token) {
  //   return res.status(401).json({ error: 'Authentication required' });
  // }
  
  // Verify the token with OKTA
  // oktaJwtVerifier.verifyAccessToken(token, 'api://default')
  //   .then(jwt => {
  //     (req as AuthRequest).user = {
  //       id: jwt.claims.sub,
  //       email: jwt.claims.email,
  //       name: jwt.claims.name,
  //       roles: jwt.claims.groups || []
  //     };
  //     next();
  //   })
  //   .catch(err => {
  //     res.status(401).json({ error: 'Invalid token' });
  //   });

  // For now, just pass through
  next();
};

/**
 * Authorization middleware
 * Checks if the user has the required roles
 */
export const authorize = (requiredRoles: string[]) => {
  return ((req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthRequest).user;
    
    // If no user or no roles required, allow access
    if (!requiredRoles.length || !user) {
      return next();
    }
    
    // Check if user has any of the required roles
    const hasRole = user.roles.some(role => requiredRoles.includes(role));
    
    if (!hasRole) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }
    
    next();
  }) as RequestHandler<any, any, any, any>;
};
