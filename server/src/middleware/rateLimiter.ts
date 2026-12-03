import { Request, Response, NextFunction } from 'express';

// Simple in-memory rate limiter for auth endpoints
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function authRateLimiter(limit = 10, windowMs = 60 * 1000) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = rateLimitMap.get(ip);

    if (!record || now > record.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
      return next();
    }

    if (record.count >= limit) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please wait a minute before trying again.',
        error: { code: 429, message: 'Rate limit exceeded' },
        meta: { timestamp: new Date().toISOString() },
      });
    }

    record.count++;
    next();
  };
}
