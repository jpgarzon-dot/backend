const { validationResult } = require('express-validator');
const User = require('../models/User');

// listar usuarios con paginacion
exports.getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const role = req.query.role;

    // filtro por rol si se proporciona
    const filter = role ? { role } : {};

    const users = await User.find(filter)
      .select('-password')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.json({
      data: users,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(total / limit),
        total_records: total,
        per_page: limit
      }
    });
  } catch (error) {
    console.error('Error en getUsers:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener usuarios'
    });
  }
};

// obtener un usuario por ID
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Usuario no encontrado'
      });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener usuario'
    });
  }
};

// actualizar usuario
exports.updateUser = async (req, res) => {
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
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Usuario no encontrado'
      });
    }

    // no permitir cambio de rol a si mismo
    if (req.user._id.toString() === req.params.id && req.body.role) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No puedes cambiar tu propio rol'
      });
    }

    // actualizar campos
    if (name) user.name = name;
    if (email) {
      // verificar que el email no este en uso
      const existingUser = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (existingUser) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'El email ya está en uso'
        });
      }
      user.email = email;
    }
    if (password) user.password = password;

    await user.save();

    res.json({
      message: 'Usuario actualizado exitosamente',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error en updateUser:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al actualizar usuario'
    });
  }
};

// eliminar usuario
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Usuario no encontrado'
      });
    }

    // no puede eliminarse a si mismo
    if (req.user._id.toString() === req.params.id) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No puedes eliminarte a ti mismo'
      });
    }

    // verificar que quede al menos 1 admin
    if (user.role === 'administrador') {
      const adminCount = await User.countDocuments({ role: 'administrador' });
      if (adminCount <= 1) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'Debe haber al menos un administrador en el sistema'
        });
      }
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error en deleteUser:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al eliminar usuario'
    });
  }
};
