const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

const generateToken = (userId) => {
  return jwt.sign(
    { sub: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
};

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Los datos proporcionados no son válidos',
        errors: errors.mapped()
      });
    }

    const { name, email, password } = req.body;

    console.log('Intentando registrar usuario:', email);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'El email ya está registrado'
      });
    }

    const user = new User({
      name,
      email,
      password,
      role: 'cliente'
    });

    await user.save();

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al registrar usuario'
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Credenciales inválidas'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Credenciales inválidas'
      });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Inicio de sesión exitoso',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token,
      expires_in: 3600
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al iniciar sesión'
    });
  }
};

exports.logout = async (req, res) => {
  try {
    res.json({
      message: 'Sesión cerrada exitosamente'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al cerrar sesión'
    });
  }
};

exports.me = async (req, res) => {
  try {
    res.json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      created_at: req.user.createdAt
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener usuario'
    });
  }
};
