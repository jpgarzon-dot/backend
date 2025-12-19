# Backend Tienda Online

API REST hecha con Node.js, Express y MongoDB para el proyecto final de Desarrollo de Aplicaciones Web.

## Requisitos

- Node.js
- MongoDB (local o Atlas)
- npm

## Instalación

```bash
npm install
```

Crear archivo `.env`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tienda_online
JWT_SECRET=mi_super_secreto_jwt_123456789
JWT_EXPIRES_IN=1h
NODE_ENV=development
```

## Ejecución

```bash
npm run dev
```

El servidor corre en `http://localhost:5000`

## Poblar Base de Datos

```bash
npm run seed
```

Esto crea usuarios y productos de prueba:
- Admin: admin@tienda.com / Admin123
- Cliente: cliente@test.com / Cliente123

## Endpoints Principales

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

### Usuarios (admin)
- GET /api/users
- PUT /api/users/:id
- DELETE /api/users/:id

### Categorías
- GET /api/categories
- POST /api/categories (admin)
- PUT /api/categories/:id (admin)
- DELETE /api/categories/:id (admin)

### Productos
- GET /api/products
- GET /api/products/:id
- POST /api/products (admin)
- PUT /api/products/:id (admin)
- DELETE /api/products/:id (admin)
- PATCH /api/products/:id/stock (admin)

### Órdenes
- GET /api/orders
- GET /api/orders/:id
- POST /api/orders
- PATCH /api/orders/:id/status (admin)
- POST /api/orders/:id/cancel

## Probar API

Importar `Tienda_Online_API.postman_collection.json` en Postman.

## Tecnologías

- Express 5.2.1
- Mongoose 9.0.2
- JWT
- bcryptjs
- express-validator

## Estructura

```
backend/
├── src/
│   ├── config/db.js
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   └── index.js
├── .env
├── package.json
└── seed.js
```
