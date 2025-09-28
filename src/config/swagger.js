const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Agenda de Contactos',
      version: '1.0.0',
      description: 'Documentación de la API para la gestión de contactos',
      contact: {
        name: 'Soporte',
        url: 'https://tudominio.com/soporte',
        email: 'soporte@tudominio.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001/api',
        description: 'Servidor de desarrollo',
      },
      {
        url: 'https://api.tudominio.com/v1',
        description: 'Servidor de producción',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Contacto: {
          type: 'object',
          required: ['nombre', 'telefono'],
          properties: {
            _id: {
              type: 'string',
              description: 'ID único del contacto',
              example: '507f1f77bcf86cd799439011',
            },
            nombre: {
              type: 'string',
              description: 'Nombre completo del contacto',
              example: 'Juan Pérez',
            },
            telefono: {
              type: 'string',
              description: 'Número de teléfono del contacto',
              example: '+502 1234 5678',
            },
            correo: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico del contacto',
              example: 'juan.perez@ejemplo.com',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación del contacto',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de la última actualización del contacto',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Descripción del error',
              example: 'Error de validación',
            },
            detalles: {
              type: 'array',
              items: {
                type: 'string',
              },
              description: 'Lista de mensajes de error detallados',
              example: ['El nombre es obligatorio', 'El teléfono es obligatorio'],
            },
          },
        },
      },
      responses: {
        NotFound: {
          description: 'El recurso solicitado no fue encontrado',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'No encontrado',
                mensaje: 'El recurso solicitado no existe',
              },
            },
          },
        },
        BadRequest: {
          description: 'Solicitud incorrecta',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Error de validación',
                detalles: ['El nombre es obligatorio'],
              },
            },
          },
        },
        ServerError: {
          description: 'Error interno del servidor',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error',
              },
              example: {
                error: 'Error interno del servidor',
                mensaje: 'Ha ocurrido un error inesperado',
              },
            },
          },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, '../routes/*.js'),
    path.join(__dirname, '../models/*.js'),
  ],
};

const specs = swaggerJsdoc(options);

module.exports = specs;
