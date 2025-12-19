const { validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const mongoose = require('mongoose');

// listar ordenes
exports.getOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // filtros
    const filter = {};

    // si es cliente, solo sus ordenes
    if (req.user.role !== 'administrador') {
      filter.user_id = req.user._id;
    } else if (req.query.user_id) {
      filter.user_id = req.query.user_id;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate('user_id', 'name email')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Order.countDocuments(filter);

    // formatear respuesta
    const formattedOrders = orders.map(o => ({
      id: o._id,
      order_number: o.order_number,
      user: {
        id: o.user_id._id,
        name: o.user_id.name,
        email: o.user_id.email
      },
      total_amount: o.total_amount,
      status: o.status,
      payment_method: o.payment_method,
      items_count: o.items.length,
      created_at: o.createdAt
    }));

    res.json({
      data: formattedOrders,
      pagination: {
        current_page: page,
        total_pages: Math.ceil(total / limit),
        total_records: total,
        per_page: limit
      }
    });
  } catch (error) {
    console.error('Error en getOrders:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener órdenes'
    });
  }
};

// obtener orden por ID
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user_id', 'name email')
      .populate('items.product_id', 'name sku');

    if (!order) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Orden no encontrada'
      });
    }

    // verificar permisos
    if (req.user.role !== 'administrador' && order.user_id._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No tienes permisos para ver esta orden'
      });
    }

    // formatear items
    const formattedItems = order.items.map(item => ({
      id: item._id,
      product: {
        id: item.product_id._id,
        name: item.product_id.name,
        sku: item.product_id.sku
      },
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: item.subtotal
    }));

    res.json({
      id: order._id,
      order_number: order.order_number,
      user: {
        id: order.user_id._id,
        name: order.user_id.name,
        email: order.user_id.email
      },
      items: formattedItems,
      total_amount: order.total_amount,
      status: order.status,
      payment_method: order.payment_method,
      shipping_address: order.shipping_address,
      created_at: order.createdAt,
      updated_at: order.updatedAt
    });
  } catch (error) {
    console.error('Error en getOrderById:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener orden'
    });
  }
};

// crear orden
exports.createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await session.abortTransaction();
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Los datos proporcionados no son válidos',
        errors: errors.mapped()
      });
    }

    const { items, payment_method, shipping_address } = req.body;

    if (!items || items.length === 0) {
      await session.abortTransaction();
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Debe incluir al menos un producto'
      });
    }

    // validar metodo de pago
    const validPaymentMethods = ['efectivo', 'tarjeta_credito', 'tarjeta_debito', 'transferencia'];
    if (!validPaymentMethods.includes(payment_method)) {
      await session.abortTransaction();
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Método de pago inválido'
      });
    }

    // procesar items y verificar stock
    const processedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = await Product.findById(item.product_id);

      if (!product) {
        await session.abortTransaction();
        return res.status(400).json({
          error: 'Validation Error',
          message: `Producto ${item.product_id} no encontrado`
        });
      }

      if (!product.is_active) {
        await session.abortTransaction();
        return res.status(400).json({
          error: 'Validation Error',
          message: `Producto ${product.name} no está disponible`
        });
      }

      if (product.stock < item.quantity) {
        await session.abortTransaction();
        return res.status(400).json({
          error: 'Validation Error',
          message: `Stock insuficiente para ${product.name}. Disponible: ${product.stock}`
        });
      }

      // reducir stock
      product.stock -= item.quantity;
      await product.save({ session });

      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;

      processedItems.push({
        product_id: product._id,
        quantity: item.quantity,
        unit_price: product.price,
        subtotal
      });
    }

    // crear orden
    const order = new Order({
      user_id: req.user._id,
      items: processedItems,
      total_amount: totalAmount,
      payment_method,
      shipping_address,
      status: 'pendiente'
    });

    await order.save({ session });
    await session.commitTransaction();

    res.status(201).json({
      message: 'Orden creada exitosamente',
      order: {
        id: order._id,
        order_number: order.order_number,
        total_amount: order.total_amount,
        status: order.status,
        items_count: order.items.length
      }
    });
  } catch (error) {
    await session.abortTransaction();
    console.error('Error en createOrder:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al crear orden'
    });
  } finally {
    session.endSession();
  }
};

// actualizar estado de orden
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Orden no encontrada'
      });
    }

    const validStatuses = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Estado inválido'
      });
    }

    const previousStatus = order.status;

    // si se cancela, devolver stock
    if (status === 'cancelado' && order.status !== 'cancelado') {
      for (const item of order.items) {
        const product = await Product.findById(item.product_id);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }
    }

    order.status = status;
    await order.save();

    res.json({
      message: 'Estado de orden actualizado exitosamente',
      order: {
        id: order._id,
        order_number: order.order_number,
        status: order.status,
        previous_status: previousStatus
      }
    });
  } catch (error) {
    console.error('Error en updateOrderStatus:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al actualizar estado'
    });
  }
};

// cancelar orden
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Orden no encontrada'
      });
    }

    // verificar permisos
    if (req.user.role !== 'administrador' && order.user_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'No tienes permisos para cancelar esta orden'
      });
    }

    // cliente solo puede cancelar si esta pendiente
    if (req.user.role !== 'administrador' && order.status !== 'pendiente') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Solo puedes cancelar órdenes en estado pendiente'
      });
    }

    // no cancelar si ya esta cancelada o entregada
    if (order.status === 'cancelado') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'La orden ya está cancelada'
      });
    }

    if (order.status === 'entregado') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'No se puede cancelar una orden entregada'
      });
    }

    // devolver stock
    for (const item of order.items) {
      const product = await Product.findById(item.product_id);
      if (product) {
        product.stock += item.quantity;
        await product.save();
      }
    }

    order.status = 'cancelado';
    await order.save();

    res.json({
      message: 'Orden cancelada exitosamente',
      order: {
        id: order._id,
        order_number: order.order_number,
        status: order.status
      }
    });
  } catch (error) {
    console.error('Error en cancelOrder:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al cancelar orden'
    });
  }
};
