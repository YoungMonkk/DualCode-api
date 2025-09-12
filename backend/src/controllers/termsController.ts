import { Request, Response } from 'express';
import { prisma } from '../db/prisma';

export async function getTerms(_req: Request, res: Response) {
  try {
    const terms = await prisma.namasteTerm.findMany({
      orderBy: { term: 'asc' }
    });
    res.json(terms);
  } catch (error: any) {
    console.error('Failed to fetch terms:', error);
    res.status(500).json({ error: 'Failed to fetch terms' });
  }
}


