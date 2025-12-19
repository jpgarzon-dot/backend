// Script para poblar la base de datos con datos de prueba
require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('./src/models/Category');
const Product = require('./src/models/Product');
const User = require('./src/models/User');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB');

    // limpiar datos existentes
    console.log('Limpiando datos existentes...');
    await Category.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});

    // crear usuario admin
    console.log('Creando usuario administrador...');
    const admin = new User({
      name: 'Administrador',
      email: 'admin@tienda.com',
      password: 'Admin123',
      role: 'administrador'
    });
    await admin.save();

    // crear usuario cliente
    console.log('Creando usuario cliente...');
    const cliente = new User({
      name: 'Cliente Prueba',
      email: 'cliente@test.com',
      password: 'Cliente123',
      role: 'cliente'
    });
    await cliente.save();

    // crear categorias
    console.log('Creando categorías...');
    const categorias = await Category.insertMany([
      { name: 'Electrónica', description: 'Dispositivos electrónicos y gadgets' },
      { name: 'Ropa', description: 'Ropa y accesorios' },
      { name: 'Hogar', description: 'Artículos para el hogar' },
      { name: 'Deportes', description: 'Equipamiento deportivo' },
      { name: 'Libros', description: 'Libros y material de lectura' }
    ]);

    // crear productos
    console.log('Creando productos...');
    const productos = [
      {
        name: 'Laptop HP 15',
        description: 'Laptop HP 15.6 pulgadas, Intel Core i5, 8GB RAM, 256GB SSD',
        price: 899.99,
        stock: 15,
        category_id: categorias[0]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Laptop+HP',
        sku: 'LAP-HP-001',
        is_active: true
      },
      {
        name: 'Mouse Logitech MX',
        description: 'Mouse inalámbrico Logitech MX Master 3',
        price: 99.99,
        stock: 50,
        category_id: categorias[0]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Mouse',
        sku: 'MOU-LOG-001',
        is_active: true
      },
      {
        name: 'Teclado Mecánico',
        description: 'Teclado mecánico RGB con switches Cherry MX',
        price: 149.99,
        stock: 30,
        category_id: categorias[0]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Teclado',
        sku: 'TEC-MEC-001',
        is_active: true
      },
      {
        name: 'Camiseta Nike',
        description: 'Camiseta deportiva Nike Dri-FIT',
        price: 29.99,
        stock: 100,
        category_id: categorias[1]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Camiseta',
        sku: 'CAM-NIK-001',
        is_active: true
      },
      {
        name: 'Jeans Levis',
        description: 'Jeans Levis 501 Original',
        price: 89.99,
        stock: 75,
        category_id: categorias[1]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Jeans',
        sku: 'JEA-LEV-001',
        is_active: true
      },
      {
        name: 'Aspiradora Robot',
        description: 'Aspiradora robot inteligente con mapeo láser',
        price: 299.99,
        stock: 20,
        category_id: categorias[2]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Aspiradora',
        sku: 'ASP-ROB-001',
        is_active: true
      },
      {
        name: 'Cafetera Nespresso',
        description: 'Cafetera Nespresso con espumador de leche',
        price: 199.99,
        stock: 40,
        category_id: categorias[2]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Cafetera',
        sku: 'CAF-NES-001',
        is_active: true
      },
      {
        name: 'Bicicleta Mountain Bike',
        description: 'Bicicleta de montaña 29" con suspensión',
        price: 599.99,
        stock: 10,
        category_id: categorias[3]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Bicicleta',
        sku: 'BIC-MTB-001',
        is_active: true
      },
      {
        name: 'Pesas ajustables',
        description: 'Set de pesas ajustables 5-25kg',
        price: 199.99,
        stock: 25,
        category_id: categorias[3]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Pesas',
        sku: 'PES-ADJ-001',
        is_active: true
      },
      {
        name: 'El Principito',
        description: 'Libro El Principito - Antoine de Saint-Exupéry',
        price: 14.99,
        stock: 200,
        category_id: categorias[4]._id,
        image_url: 'https://via.placeholder.com/300x300?text=Libro',
        sku: 'LIB-PRI-001',
        is_active: true
      }
    ];

    await Product.insertMany(productos);

    console.log('\n✓ Base de datos poblada exitosamente!');
    console.log('\nUsuarios creados:');
    console.log('- Admin: admin@tienda.com / Admin123');
    console.log('- Cliente: cliente@test.com / Cliente123');
    console.log('\nCategorías creadas: 5');
    console.log('Productos creados: 10');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

seedData();
