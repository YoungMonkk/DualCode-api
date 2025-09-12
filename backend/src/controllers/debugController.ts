import { Request, Response } from 'express';
import { debugFetchIcd, fetchIcdEntityRaw } from '../services/icdService';

export async function debugIcd(req: Request, res: Response) {
  try {
    const icdCode = String(req.query.icdCode || '').trim();
    if (!icdCode) {
      return res.status(400).json({ error: 'icdCode query param is required' });
    }
    const result = await debugFetchIcd(icdCode);
    return res.json(result);
  } catch (e: any) {
    console.error('[debug/icd] failed:', e);
    return res.status(500).json({ error: 'debug failed' });
  }
}

export async function debugIcdRaw(req: Request, res: Response) {
  try {
    const icdCode = String(req.query.icdCode || '').trim();
    if (!icdCode) {
      return res.status(400).json({ error: 'icdCode query param is required' });
    }
    const data = await fetchIcdEntityRaw(icdCode);
    return res.json(data);
  } catch (e: any) {
    console.error('[debug/icd/raw] failed:', e?.response?.data || e);
    return res.status(500).json({ error: 'raw fetch failed' });
  }
}


