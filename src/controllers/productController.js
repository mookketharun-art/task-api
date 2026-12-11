import {
  findAll,
  findById,
  findBySku,
  create,
  update,
  remove,
  restore
} from '../models/product.js';
import { catchAsync } from '../middleware/catchAsync.js';

const buildEnvelope = (success, data, error = null) => ({
  success,
  data,
  error
});

const getAllProducts = async (req, res) => {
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
};

const getProductById = async (req, res) => {
  const product = findById(req.params.id);
  if (!product) {
    return res.status(404).json(buildEnvelope(false, null, { message: 'Product not found', code: 'NOT_FOUND' }));
  }
  res.json(buildEnvelope(true, product));
};

const getProductBySku = async (req, res) => {
  const product = findBySku(req.params.sku);
  if (!product) {
    return res.status(404).json(buildEnvelope(false, null, { message: 'Product not found', code: 'NOT_FOUND' }));
  }
  res.json(buildEnvelope(true, product));
};

const createProduct = async (req, res) => {
  const product = create(req.body);
  res.status(201).json(buildEnvelope(true, product));
};

const updateProduct = async (req, res) => {
  const product = update(req.params.id, req.body);
  res.json(buildEnvelope(true, product));
};

const deleteProduct = async (req, res) => {
  remove(req.params.id);
  res.status(204).send();
};

const restoreProduct = async (req, res) => {
  const product = restore(req.params.id);
  res.json(buildEnvelope(true, product));
};

export { getAllProducts, getProductById, getProductBySku, createProduct, updateProduct, deleteProduct, restoreProduct };