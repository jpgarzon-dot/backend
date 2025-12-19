const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/roleCheck');

// validaciones para crear producto
const createProductValidation = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage('El nombre debe tener entre 3 y 150 caracteres'),
  body('price')
    .isFloat({ min: 0.01 })
    .withMessage('El precio debe ser mayor a 0'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('El stock debe ser mayor o igual a 0'),
  body('category_id')
    .notEmpty()
    .withMessage('La categoría es requerida'),
  body('sku')
    .trim()
    .notEmpty()
    .withMessage('El SKU es requerido')
];

// rutas publicas
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

// rutas protegidas (solo admin)
router.post('/', auth, checkRole(['administrador']), createProductValidation, productController.createProduct);
router.put('/:id', auth, checkRole(['administrador']), productController.updateProduct);
router.delete('/:id', auth, checkRole(['administrador']), productController.deleteProduct);
router.patch('/:id/stock', auth, checkRole(['administrador']), productController.updateStock);

module.exports = router;
