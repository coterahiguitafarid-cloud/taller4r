import swaggerJSDoc from 'swagger-jsdoc'

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Administrador de Finanzas Personales API',
      version: '1.0.0',
      description: 'API base para el taller de finanzas personales. Endpoints CRUD/JWT se completarán en el hito 2.',
    },
    servers: [{ url: process.env.API_URL || 'http://localhost:4000', description: 'API server' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/modules/**/*.js', './src/index.js'],
}

export const swaggerSpec = swaggerJSDoc(options)
