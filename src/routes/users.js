const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const { checkRole, checkOwnerOrAdmin } = require('../middleware/roleCheck');

// validaciones
const updateValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('El nombre debe tener entre 3 y 100 caracteres'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Email inválido'),
  body('password')
    .optional()
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres')
    .matches(/[A-Z]/)
    .withMessage('La contraseña debe contener al menos una mayúscula')
    .matches(/[a-z]/)
    .withMessage('La contraseña debe contener al menos una minúscula')
    .matches(/[0-9]/)
    .withMessage('La contraseña debe contener al menos un número')
];

// rutas
router.get('/', auth, checkRole(['administrador']), userController.getUsers);
router.get('/:id', auth, checkOwnerOrAdmin, userController.getUserById);
router.put('/:id', auth, checkOwnerOrAdmin, updateValidation, userController.updateUser);
router.delete('/:id', auth, checkRole(['administrador']), userController.deleteUser);

module.exports = router;
