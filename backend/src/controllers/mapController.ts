import { Request, Response } from 'express';
import { prisma } from '../db/prisma';
import { fetchIcdEntityDisplayWithFallback, MOCK_MAPPINGS } from '../services/icdService';
import { randomUUID } from 'crypto';

type MapDiagnosisBody = {
  term: string;
};

export async function mapDiagnosis(req: Request<unknown, unknown, MapDiagnosisBody>, res: Response) {
  try {
    const inputTerm = (req.body?.term || '').trim();
    if (!inputTerm) {
      return res.status(400).json({ error: 'term is required' });
    }

    const namaste = await prisma.namasteTerm.findUnique({
      where: { term: inputTerm }
    });

    if (!namaste) {
      return res.status(404).json({ error: 'NAMASTE term not found' });
    }

    const mapping = await prisma.mapping.findFirst({
      where: { namasteTermId: namaste.id }
    });

    if (!mapping) {
      return res.status(404).json({ error: 'No ICD-11 mapping available for this term' });
    }

    const icdCode = mapping.icdCode;

    const display = await fetchIcdEntityDisplayWithFallback(icdCode, namaste.term);

    const condition = {
      resourceType: 'Condition',
      id: randomUUID(),
      code: {
        coding: [
          { system: 'NAMASTE', code: namaste.term },
          { system: 'ICD-11', code: icdCode, display }
        ]
      },
      verificationStatus: 'confirmed'
    };

    res.json(condition);
  } catch (error: any) {
    console.error('map-diagnosis failed:', error?.response?.data || error);
    res.status(500).json({ error: 'Failed to map diagnosis' });
  }
}


