const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'La cantidad debe ser mayor a 0']
  },
  unit_price: {
    type: Number,
    required: true,
    min: [0, 'El precio unitario debe ser mayor a 0']
  },
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'El subtotal debe ser mayor a 0']
  }
}, {
  timestamps: true
});

const orderSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'El usuario es requerido']
  },
  order_number: {
    type: String,
    required: true,
    unique: true
  },
  total_amount: {
    type: Number,
    required: [true, 'El total es requerido'],
    min: [0, 'El total debe ser mayor a 0']
  },
  status: {
    type: String,
    enum: ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'],
    default: 'pendiente'
  },
  payment_method: {
    type: String,
    required: [true, 'El método de pago es requerido'],
    enum: ['efectivo', 'tarjeta_credito', 'tarjeta_debito', 'transferencia']
  },
  shipping_address: {
    type: String,
    required: [true, 'La dirección de envío es requerida']
  },
  items: [orderItemSchema]
}, {
  timestamps: true
});

// generar numero de orden automaticamente
orderSchema.pre('save', async function(next) {
  if (!this.order_number) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Order').countDocuments();
    this.order_number = `ORD-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
