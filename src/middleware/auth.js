const jwt = require('jsonwebtoken');
const User = require('../models/User');

// middleware para verificar el token JWT
const auth = async (req, res, next) => {
  try {
    // obtener el token del header
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No se proporcionó token de autenticación'
      });
    }

    // verificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // buscar el usuario
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Usuario no encontrado'
      });
    }

    // adjuntar el usuario al request
    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Token inválido'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Token expirado'
      });
    }
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al verificar token'
    });
  }
};

module.exports = auth;
