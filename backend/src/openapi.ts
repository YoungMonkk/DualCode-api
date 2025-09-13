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
    { name: 'debug' },
    { name: 'api-keys' }
  ],
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'API Key',
        description: 'API key in Authorization header as Bearer token'
      }
    },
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
      },
      ApiKey: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          key: { type: 'string' },
          name: { type: 'string' },
          description: { type: 'string', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          lastUsed: { type: 'string', format: 'date-time', nullable: true },
          isActive: { type: 'boolean' }
        },
        required: ['id', 'key', 'name', 'createdAt', 'isActive']
      },
      CreateApiKeyRequest: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' }
        },
        required: ['name']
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
        security: [{ ApiKeyAuth: [] }],
        responses: {
          '200': {
            description: 'List of terms',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/NamasteTerm' } } } }
          },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/map-diagnosis': {
      post: {
        tags: ['mapping'],
        summary: 'Map a NAMASTE term to ICD-11 and return a FHIR Condition',
        security: [{ ApiKeyAuth: [] }],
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
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '404': { description: 'Not Found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '500': { description: 'Server Error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/debug/icd': {
      get: {
        tags: ['debug'],
        summary: 'Debug WHO fetch with cache/fallback info',
        security: [{ ApiKeyAuth: [] }],
        parameters: [
          { name: 'icdCode', in: 'query', required: true, schema: { type: 'string' } }
        ],
        responses: {
          '200': { description: 'Debug info', content: { 'application/json': { schema: { type: 'object' } } } },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/debug/icd/raw': {
      get: {
        tags: ['debug'],
        summary: 'Fetch raw WHO entity JSON for a code',
        security: [{ ApiKeyAuth: [] }],
        parameters: [
          { name: 'icdCode', in: 'query', required: true, schema: { type: 'string' } }
        ],
        responses: {
          '200': { description: 'Raw WHO entity JSON', content: { 'application/json': { schema: { type: 'object' } } } },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    },
    '/api-keys': {
      post: {
        tags: ['api-keys'],
        summary: 'Create a new API key',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/CreateApiKeyRequest' } }
          }
        },
        responses: {
          '201': {
            description: 'API key created',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiKey' } } }
          },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      get: {
        tags: ['api-keys'],
        summary: 'List all API keys',
        responses: {
          '200': {
            description: 'List of API keys',
            content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/ApiKey' } } } }
          }
        }
      }
    },
    '/api-keys/{id}': {
      put: {
        tags: ['api-keys'],
        summary: 'Update an API key',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  description: { type: 'string' },
                  isActive: { type: 'boolean' }
                }
              }
            }
          }
        },
        responses: {
          '200': {
            description: 'API key updated',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiKey' } } }
          },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '404': { description: 'Not Found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      },
      delete: {
        tags: ['api-keys'],
        summary: 'Delete an API key',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'integer' } }
        ],
        responses: {
          '204': { description: 'API key deleted' },
          '400': { description: 'Bad Request', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
          '404': { description: 'Not Found', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } }
        }
      }
    }
  }
} as const;


