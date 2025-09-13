import { Request, Response, NextFunction } from 'express';
import { prisma } from '../db/prisma';

export async function validateApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'API key required. Use: Authorization: Bearer <key>' });
    }

    const apiKey = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!apiKey || apiKey.length < 10) {
      return res.status(401).json({ error: 'Invalid API key format' });
    }

    const keyRecord = await prisma.apiKey.findUnique({
      where: { key: apiKey }
    });

    if (!keyRecord || !keyRecord.isActive) {
      return res.status(401).json({ error: 'Invalid or inactive API key' });
    }

    // Update last used timestamp
    await prisma.apiKey.update({
      where: { id: keyRecord.id },
      data: { lastUsed: new Date() }
    });

    // Add key info to request for logging
    (req as any).apiKey = keyRecord;
    next();
  } catch (error) {
    console.error('API key validation failed:', error);
    res.status(500).json({ error: 'Authentication service unavailable' });
  }
}
