const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');
const { checkRole } = require('../middleware/roleCheck');

// validaciones
const createOrderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Debe incluir al menos un producto'),
  body('items.*.product_id')
    .notEmpty()
    .withMessage('El ID del producto es requerido'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('La cantidad debe ser mayor a 0'),
  body('payment_method')
    .notEmpty()
    .withMessage('El método de pago es requerido'),
  body('shipping_address')
    .trim()
    .notEmpty()
    .withMessage('La dirección de envío es requerida')
];

// todas las rutas requieren autenticacion
router.use(auth);

// rutas
router.get('/', orderController.getOrders);
router.get('/:id', orderController.getOrderById);
router.post('/', createOrderValidation, orderController.createOrder);
router.patch('/:id/status', checkRole(['administrador']), orderController.updateOrderStatus);
router.post('/:id/cancel', orderController.cancelOrder);

module.exports = router;
