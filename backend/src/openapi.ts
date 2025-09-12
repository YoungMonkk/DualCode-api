export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'DualCode API',
    version: '0.1.0',
    description: 'Bridge AYUSH NAMASTE terms with ICD-11 and return FHIR Condition resources.'
  },
  servers: [
    { url: 'http://localhost:4000' }
  ],
  tags: [
    { name: 'health' },
    { name: 'terms' },
    { name: 'mapping' },
    { name: 'debug' }
  ],
  components: {
    schemas: {
      NamasteTerm: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          term: { type: 'string' },
          description: { type: 'string', nullable: true },
          system: { type: 'string' }
        },
        required: ['id', 'term', 'system']
      },
      Mapping: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          namasteTermId: { type: 'integer' },
          icdCode: { type: 'string' }
        },
        required: ['id', 'namasteTermId', 'icdCode']
      },
      MapDiagnosisRequest: {
        type: 'object',
        properties: { term: { type: 'string' } },
        required: ['term']
      },
      FhirCoding: {
        type: 'object',
        properties: {
          system: { type: 'string' },
          code: { type: 'string' },
          display: { type: 'string' }
        },
        required: ['system', 'code']
      },
      FhirCondition: {
        type: 'object',
        properties: {
          resourceType: { type: 'string', example: 'Condition' },
          id: { type: 'string' },
          code: {
            type: 'object',
            properties: {
              coding: { type: 'array', items: { $ref: '#/components/schemas/FhirCoding' } }
            },
            required: ['coding']
          },
          verificationStatus: { type: 'string', example: 'confirmed' }
        },
        required: ['resourceType', 'id', 'code', 'verificationStatus']
      },
      ErrorResponse: {
        type: 'object',
        properties: { error: { type: 'string' } },
        required: ['error']
      }
    }
  },
  paths: {
    '/health': {
      get: {
        tags: ['health'],
        summary: 'Health check',
        responses: {
          '200': {
            description: 'OK',
            content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string' } } } } }
          }
        }
      }
    },
    '/terms': {
      get: {
        tags: ['terms'],
        summary: 'List NAMASTE terms',
        responses: {
          '200': {
            description: 'List of terms',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/NamasteTerm' } } } }
          }
        }
      }
    },
    '/map-diagnosis': {
      post: {
        tags: ['mapping'],
        summary: 'Map a NAMASTE term to ICD-11 and return a FHIR Condition',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/MapDiagnosisRequest' } }
          }
        },
        responses: {
          '200': {
            description: 'FHIR Condition',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/FhirCondition' } } }
          },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '404': { description: 'Not Found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '500': { description: 'Server Error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/debug/icd': {
      get: {
        tags: ['debug'],
        summary: 'Debug WHO fetch with cache/fallback info',
        parameters: [
          { name: 'icdCode', in: 'query', required: true, schema: { type: 'string' } }
        ],
        responses: {
          '200': { description: 'Debug info', content: { 'application/json': { schema: { type: 'object' } } } },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/debug/icd/raw': {
      get: {
        tags: ['debug'],
        summary: 'Fetch raw WHO entity JSON for a code',
        parameters: [
          { name: 'icdCode', in: 'query', required: true, schema: { type: 'string' } }
        ],
        responses: {
          '200': { description: 'Raw WHO entity JSON', content: { 'application/json': { schema: { type: 'object' } } } },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    }
  }
} as const;


