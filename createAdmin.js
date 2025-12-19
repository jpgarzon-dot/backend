// Script para crear un usuario administrador
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// funcion para hacer preguntas
const question = (query) => {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
};

const createAdmin = async () => {
  try {
    // conectar a mongodb
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Conectado a MongoDB');

    // verificar cuantos admins hay
    const adminCount = await User.countDocuments({ role: 'administrador' });
    if (adminCount >= 2) {
      console.log('Ya existen 2 administradores en el sistema. No se pueden crear más.');
      process.exit(0);
    }

    // pedir datos
    const name = await question('Nombre del administrador: ');
    const email = await question('Email: ');
    const password = await question('Contraseña (min 8 caracteres, 1 mayúscula, 1 minúscula, 1 número): ');

    // validar
    if (!name || !email || !password) {
      console.log('Todos los campos son requeridos');
      process.exit(1);
    }

    if (password.length < 8) {
      console.log('La contraseña debe tener al menos 8 caracteres');
      process.exit(1);
    }

    // verificar si el email ya existe
    const existing = await User.findOne({ email });
    if (existing) {
      console.log('Ya existe un usuario con ese email');
      process.exit(1);
    }

    // crear admin
    const admin = new User({
      name,
      email,
      password,
      role: 'administrador'
    });

    await admin.save();
    console.log('\n✓ Administrador creado exitosamente!');
    console.log(`Email: ${email}`);
    console.log(`Contraseña: ${password}`);
    console.log('\nPuedes usar estas credenciales para iniciar sesión.');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
};

createAdmin();
