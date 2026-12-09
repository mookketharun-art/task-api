import {
  findAll,
  findById,
  findBySku,
  create,
  update,
  remove
} from '../models/product.js';

const buildEnvelope = (success, data, error = null) => ({
  success,
  data,
  error
});

export const getAllProducts = async (req, res, next) => {
  try {
    const filters = {
      category: req.query.category,
      status: req.query.status,
      minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
      maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
      inStock: req.query.inStock !== undefined ? req.query.inStock === 'true' : undefined,
      search: req.query.search
    };

    const products = findAll(filters);
    res.json(buildEnvelope(true, products));
  } catch (err) {
    next(err);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = findById(req.params.id);
    if (!product) {
      return res.status(404).json(buildEnvelope(false, null, { message: 'Product not found', code: 'NOT_FOUND' }));
    }
    res.json(buildEnvelope(true, product));
  } catch (err) {
    next(err);
  }
};

export const getProductBySku = async (req, res, next) => {
  try {
    const product = findBySku(req.params.sku);
    if (!product) {
      return res.status(404).json(buildEnvelope(false, null, { message: 'Product not found', code: 'NOT_FOUND' }));
    }
    res.json(buildEnvelope(true, product));
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const product = create(req.body);
    res.status(201).json(buildEnvelope(true, product));
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = update(req.params.id, req.body);
    res.json(buildEnvelope(true, product));
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};