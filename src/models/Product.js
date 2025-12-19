const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre es requerido'],
    trim: true,
    minlength: [3, 'El nombre debe tener al menos 3 caracteres'],
    maxlength: [150, 'El nombre no puede exceder 150 caracteres']
  },
  description: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'El precio es requerido'],
    min: [0, 'El precio debe ser mayor a 0']
  },
  stock: {
    type: Number,
    required: [true, 'El stock es requerido'],
    default: 0,
    min: [0, 'El stock no puede ser negativo']
  },
  category_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'La categoría es requerida']
  },
  image_url: {
    type: String,
    trim: true
  },
  sku: {
    type: String,
    required: [true, 'El SKU es requerido'],
    unique: true,
    trim: true,
    maxlength: [50, 'El SKU no puede exceder 50 caracteres']
  },
  is_active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
