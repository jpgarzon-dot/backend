const { validationResult } = require('express-validator');
const Product = require('../models/Product');
const Category = require('../models/Category');

exports.getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let filter = {};

    if (req.user?.role !== 'administrador') {
      filter.is_active = true;
    }

    if (req.query.category_id) {
      filter.category_id = req.query.category_id;
    }

    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    if (req.query.min_price) {
      filter.price = { ...filter.price, $gte: parseFloat(req.query.min_price) };
    }

    if (req.query.max_price) {
      filter.price = { ...filter.price, $lte: parseFloat(req.query.max_price) };
    }

    let sort = { createdAt: -1 };
    if (req.query.sort) {
      const order = req.query.order === 'asc' ? 1 : -1;
      sort = { [req.query.sort]: order };
    }

    const products = await Product.find(filter)
      .populate('category_id', 'name')
      .limit(limit)
      .skip(skip)
      .sort(sort);

    const total = await Product.countDocuments(filter);

    const formattedProducts = products.map(p => ({
      id: p._id,
      name: p.name,
      description: p.description,
      price: p.price,
      stock: p.stock,
      category: {
        id: p.category_id._id,
        name: p.category_id.name
      },
      image_url: p.image_url,
      sku: p.sku,
      is_active: p.is_active
    }));

    res.json({
      data: formattedProducts,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(total / limit),
        total_records: total,
        per_page: limit
      }
    });
  } catch (error) {
    console.error('Error en getProducts:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener productos'
    });
  }
};

// obtener producto por ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('category_id', 'name');

    if (!product) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Producto no encontrado'
      });
    }

    // solo admin puede ver productos inactivos
    if (!product.is_active && req.user?.role !== 'administrador') {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Producto no encontrado'
      });
    }

    res.json({
      id: product._id,
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: {
        id: product.category_id._id,
        name: product.category_id.name
      },
      image_url: product.image_url,
      sku: product.sku,
      is_active: product.is_active,
      created_at: product.createdAt,
      updated_at: product.updatedAt
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener producto'
    });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Los datos proporcionados no son válidos',
        errors: errors.mapped()
      });
    }

    const { name, description, price, stock, category_id, image_url, sku, is_active } = req.body;
    console.log('Creando producto:', sku);

    const category = await Category.findById(category_id);
    if (!category) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'La categoría no existe'
      });
    }

    const existingSku = await Product.findOne({ sku });
    if (existingSku) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'El SKU ya está en uso'
      });
    }

    const product = new Product({
      name,
      description,
      price,
      stock,
      category_id,
      image_url,
      sku,
      is_active
    });

    await product.save();

    res.status(201).json({
      message: 'Producto creado exitosamente',
      product: {
        id: product._id,
        name: product.name,
        price: product.price,
        stock: product.stock,
        sku: product.sku
      }
    });
  } catch (error) {
    console.error('Error en createProduct:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al crear producto'
    });
  }
};

// actualizar producto
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Producto no encontrado'
      });
    }

    const { name, description, price, stock, category_id, image_url, sku, is_active } = req.body;

    // verificar SKU unico si se actualiza
    if (sku && sku !== product.sku) {
      const existingSku = await Product.findOne({ sku, _id: { $ne: req.params.id } });
      if (existingSku) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'El SKU ya está en uso'
        });
      }
      product.sku = sku;
    }

    // verificar categoria si se actualiza
    if (category_id && category_id !== product.category_id.toString()) {
      const category = await Category.findById(category_id);
      if (!category) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'La categoría no existe'
        });
      }
      product.category_id = category_id;
    }

    // actualizar campos
    if (name) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (stock !== undefined) product.stock = stock;
    if (image_url !== undefined) product.image_url = image_url;
    if (is_active !== undefined) product.is_active = is_active;

    await product.save();

    res.json({
      message: 'Producto actualizado exitosamente',
      product: {
        id: product._id,
        name: product.name,
        price: product.price,
        stock: product.stock
      }
    });
  } catch (error) {
    console.error('Error en updateProduct:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al actualizar producto'
    });
  }
};

// eliminar producto (soft delete)
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Producto no encontrado'
      });
    }

    // soft delete
    product.is_active = false;
    await product.save();

    res.json({
      message: 'Producto eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error en deleteProduct:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al eliminar producto'
    });
  }
};

// actualizar stock del producto
exports.updateStock = async (req, res) => {
  try {
    const { quantity, operation } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Producto no encontrado'
      });
    }

    const previousStock = product.stock;

    if (operation === 'set') {
      product.stock = quantity;
    } else if (operation === 'add') {
      product.stock += quantity;
    } else {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Operación inválida. Use "add" o "set"'
      });
    }

    // verificar que no sea negativo
    if (product.stock < 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'El stock no puede ser negativo'
      });
    }

    await product.save();

    res.json({
      message: 'Stock actualizado exitosamente',
      product: {
        id: product._id,
        name: product.name,
        stock: product.stock,
        previous_stock: previousStock
      }
    });
  } catch (error) {
    console.error('Error en updateStock:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al actualizar stock'
    });
  }
};
