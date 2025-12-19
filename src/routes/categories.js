const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const categoryController = require('../controllers/categoryController');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/roleCheck');

// validaciones
const categoryValidation = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('El nombre debe tener entre 3 y 50 caracteres')
];

// rutas publicas
router.get('/', categoryController.getCategories);

// rutas protegidas (solo admin)
router.post('/', auth, checkRole(['administrador']), categoryValidation, categoryController.createCategory);
router.put('/:id', auth, checkRole(['administrador']), categoryController.updateCategory);
router.delete('/:id', auth, checkRole(['administrador']), categoryController.deleteCategory);

module.exports = router;
