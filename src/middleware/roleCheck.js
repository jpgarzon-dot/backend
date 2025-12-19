// middleware para verificar roles de usuario
const checkRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No autenticado'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No tienes permisos para realizar esta acción'
      });
    }

    next();
  };
};

// middleware para verificar que el usuario sea admin o el propietario
const checkOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'No autenticado'
    });
  }

  const userId = req.params.id;

  if (req.user.role === 'administrador' || req.user._id.toString() === userId) {
    return next();
  }

  return res.status(403).json({
    error: 'Forbidden',
    message: 'No tienes permisos para realizar esta acción'
  });
};

module.exports = { checkRole, checkOwnerOrAdmin };
