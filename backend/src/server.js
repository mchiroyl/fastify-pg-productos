import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import { query } from './db.js';

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

// Swagger (OpenAPI)
await app.register(swagger, {
  openapi: {
    info: { title: 'Productos API', version: '1.0.0' },
    servers: [{ url: 'http://localhost:3000' }],
    tags: [{ name: 'Productos', description: 'Gestión de productos' }]
  }
});

await app.register(swaggerUI, {
  routePrefix: '/docs',
  uiConfig: { docExpansion: 'list' },
  exposeRoute: true
});

const Producto = {
  type: 'object',
  properties: {
    id: { type: 'integer' },
    nombre: { type: 'string' },
    precio: { type: 'number' },
    creado_en: { type: 'string', format: 'date-time' }
  }
};

app.get('/productos', {
  schema: {
    tags: ['Productos'],
    summary: 'Listar productos',
    response: { 200: { type: 'array', items: Producto } }
  }
}, async () => {
  const { rows } = await query('SELECT id, nombre, precio, creado_en FROM productos ORDER BY id DESC');
  return rows;
});

app.post('/productos', {
  schema: {
    tags: ['Productos'],
    summary: 'Crear producto',
    body: {
      type: 'object',
      required: ['nombre', 'precio'],
      properties: {
        nombre: { type: 'string' },
        precio: { type: 'number' }
      }
    },
    response: {
      201: Producto,
      400: { type: 'object', properties: { error: { type: 'string' } } }
    }
  }
}, async (request, reply) => {
  const { nombre, precio } = request.body || {};
  if (!nombre || typeof precio !== 'number') {
    return reply.code(400).send({ error: 'Datos inválidos. Se requiere nombre (string) y precio (number).' });
  }
  const { rows } = await query(
    'INSERT INTO productos (nombre, precio) VALUES ($1, $2) RETURNING id, nombre, precio, creado_en',
    [nombre, precio]
  );
  reply.code(201).send(rows[0]);
});

app.delete('/productos/:id', {
  schema: {
    tags: ['Productos'],
    summary: 'Eliminar producto por ID',
    params: { type: 'object', required: ['id'], properties: { id: { type: 'integer' } } },
    response: {
      200: { type: 'object', properties: { ok: { type: 'boolean' } } },
      400: { type: 'object', properties: { error: { type: 'string' } } },
      404: { type: 'object', properties: { error: { type: 'string' } } }
    }
  }
}, async (request, reply) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return reply.code(400).send({ error: 'ID inválido.' });
  }
  const { rowCount } = await query('DELETE FROM productos WHERE id = $1', [id]);
  if (rowCount === 0) {
    return reply.code(404).send({ error: 'Producto no encontrado.' });
  }
  reply.send({ ok: true });
});

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';

app.listen({ port, host })
  .then(() => {
    app.log.info(`API escuchando en http://${host}:${port}`);
    app.log.info('Swagger UI en /docs');
  })
  .catch(err => {
    app.log.error(err);
    process.exit(1);
  });
