import { Router } from 'express';
import { getTerms } from '../controllers/termsController';
import { mapDiagnosis } from '../controllers/mapController';
import { debugIcd, debugIcdRaw } from '../controllers/debugController';
import { createApiKey, listApiKeys, updateApiKey, deleteApiKey } from '../controllers/apiKeyController';
import { validateApiKey } from '../middleware/auth';

export const router = Router();

// Public endpoints (no auth required)
router.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Protected endpoints (require API key)
router.get('/terms', validateApiKey, getTerms);
router.post('/map-diagnosis', validateApiKey, mapDiagnosis);
router.get('/debug/icd', validateApiKey, debugIcd);
router.get('/debug/icd/raw', validateApiKey, debugIcdRaw);

// API key management endpoints (no auth required for key creation)
router.post('/api-keys', createApiKey);
router.get('/api-keys', listApiKeys);
router.put('/api-keys/:id', updateApiKey);
router.delete('/api-keys/:id', deleteApiKey);


