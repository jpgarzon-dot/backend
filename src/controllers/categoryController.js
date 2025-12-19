const { validationResult } = require('express-validator');
const Category = require('../models/Category');
const Product = require('../models/Product');

// listar categorias
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });

    // contar productos por categoria
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const productCount = await Product.countDocuments({ category_id: category._id });
        return {
          id: category._id,
          name: category.name,
          description: category.description,
          products_count: productCount
        };
      })
    );

    res.json({
      data: categoriesWithCount
    });
  } catch (error) {
    console.error('Error en getCategories:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al obtener categorías'
    });
  }
};

// crear categoria
exports.createCategory = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Los datos proporcionados no son válidos',
        errors: errors.mapped()
      });
    }

    const { name, description } = req.body;

    // verificar si ya existe
    const existing = await Category.findOne({ name });
    if (existing) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Ya existe una categoría con ese nombre'
      });
    }

    const category = new Category({ name, description });
    await category.save();

    res.status(201).json({
      message: 'Categoría creada exitosamente',
      category: {
        id: category._id,
        name: category.name,
        description: category.description
      }
    });
  } catch (error) {
    console.error('Error en createCategory:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al crear categoría'
    });
  }
};

// actualizar categoria
exports.updateCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Categoría no encontrada'
      });
    }

    // verificar nombre unico
    if (name) {
      const existing = await Category.findOne({ name, _id: { $ne: req.params.id } });
      if (existing) {
        return res.status(400).json({
          error: 'Validation Error',
          message: 'Ya existe una categoría con ese nombre'
        });
      }
      category.name = name;
    }

    if (description !== undefined) category.description = description;

    await category.save();

    res.json({
      message: 'Categoría actualizada exitosamente',
      category: {
        id: category._id,
        name: category.name,
        description: category.description
      }
    });
  } catch (error) {
    console.error('Error en updateCategory:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al actualizar categoría'
    });
  }
};

// eliminar categoria
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Categoría no encontrada'
      });
    }

    // verificar que no tenga productos asociados
    const productCount = await Product.countDocuments({ category_id: category._id });
    if (productCount > 0) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'No se puede eliminar una categoría con productos asociados'
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Categoría eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error en deleteCategory:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error al eliminar categoría'
    });
  }
};
