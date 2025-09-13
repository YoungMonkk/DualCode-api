import { Request, Response } from 'express';
import { prisma } from '../db/prisma';
import { randomBytes } from 'crypto';

type CreateApiKeyBody = {
  name: string;
  description?: string;
};

type UpdateApiKeyBody = {
  name?: string;
  description?: string;
  isActive?: boolean;
};

export async function createApiKey(req: Request<unknown, unknown, CreateApiKeyBody>, res: Response) {
  try {
    const { name, description } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'name is required' });
    }

    // Generate a secure API key
    const key = `dc_${randomBytes(32).toString('hex')}`;

    const apiKey = await prisma.apiKey.create({
      data: {
        key,
        name: name.trim(),
        description: description?.trim() || null
      }
    });

    res.status(201).json({
      id: apiKey.id,
      key: apiKey.key,
      name: apiKey.name,
      description: apiKey.description,
      createdAt: apiKey.createdAt,
      isActive: apiKey.isActive
    });
  } catch (error: any) {
    console.error('Failed to create API key:', error);
    res.status(500).json({ error: 'Failed to create API key' });
  }
}

export async function listApiKeys(req: Request, res: Response) {
  try {
    const keys = await prisma.apiKey.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        lastUsed: true,
        isActive: true
        // Don't return the actual key for security
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(keys);
  } catch (error: any) {
    console.error('Failed to list API keys:', error);
    res.status(500).json({ error: 'Failed to list API keys' });
  }
}

export async function updateApiKey(req: Request<{ id: string }, unknown, UpdateApiKeyBody>, res: Response) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid API key ID' });
    }

    const { name, description, isActive } = req.body;

    const updateData: any = {};
    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (isActive !== undefined) updateData.isActive = isActive;

    const apiKey = await prisma.apiKey.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        lastUsed: true,
        isActive: true
      }
    });

    res.json(apiKey);
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'API key not found' });
    }
    console.error('Failed to update API key:', error);
    res.status(500).json({ error: 'Failed to update API key' });
  }
}

export async function deleteApiKey(req: Request<{ id: string }>, res: Response) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid API key ID' });
    }

    await prisma.apiKey.delete({
      where: { id }
    });

    res.status(204).send();
  } catch (error: any) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'API key not found' });
    }
    console.error('Failed to delete API key:', error);
    res.status(500).json({ error: 'Failed to delete API key' });
  }
}
