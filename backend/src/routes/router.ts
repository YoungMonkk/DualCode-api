import { Router } from 'express';
import { getTerms } from '../controllers/termsController';
import { mapDiagnosis } from '../controllers/mapController';
import { debugIcd, debugIcdRaw } from '../controllers/debugController';

export const router = Router();

router.get('/terms', getTerms);
router.post('/map-diagnosis', mapDiagnosis);
router.get('/debug/icd', debugIcd);
router.get('/debug/icd/raw', debugIcdRaw);


