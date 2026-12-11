import { v4 as uuidv4 } from 'uuid';

const VALID_CATEGORIES = ['electronics', 'clothing', 'food', 'books', 'other'];
const VALID_STATUSES = ['active', 'inactive', 'discontinued'];

const products = [];

const isValidPrice = (price) => {
  if (typeof price !== 'number' || price <= 0) return false;
  const decimalPlaces = (price.toString().split('.')[1] || '').length;
  return decimalPlaces <= 2;
};

const isValidStock = (stock) => {
  return Number.isInteger(stock) && stock >= 0;
};

const validateProduct = (data, isUpdate = false) => {
  const errors = [];

  if (!isUpdate) {
    if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
      errors.push('name is required and must be a non-empty string');
    }
    if (!data.sku || typeof data.sku !== 'string' || data.sku.trim() === '') {
      errors.push('sku is required and must be a non-empty string');
    }
  }

  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.trim() === '') {
      errors.push('name must be a non-empty string');
    }
  }

  if (data.sku !== undefined) {
    if (typeof data.sku !== 'string' || data.sku.trim() === '') {
      errors.push('sku must be a non-empty string');
    }
  }

  if (data.description !== undefined && data.description !== null) {
    if (typeof data.description !== 'string') {
      errors.push('description must be a string');
    }
  }

  if (data.category !== undefined) {
    if (!VALID_CATEGORIES.includes(data.category)) {
      errors.push(`category must be one of: ${VALID_CATEGORIES.join(', ')}`);
    }
  }

  if (data.price !== undefined) {
    if (!isValidPrice(data.price)) {
      errors.push('price must be a positive number with up to 2 decimal places');
    }
  }

  if (data.stock !== undefined) {
    if (!isValidStock(data.stock)) {
      errors.push('stock must be a non-negative integer');
    }
  }

  if (data.status !== undefined) {
    if (!VALID_STATUSES.includes(data.status)) {
      errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    }
  }

  return errors;
};

export const findAll = (filters = {}) => {
  let filtered = [...products].filter(p => p.archivedAt === null);

  if (filters.category) {
    filtered = filtered.filter(p => p.category === filters.category);
  }
  if (filters.status) {
    filtered = filtered.filter(p => p.status === filters.status);
  }
  if (filters.minPrice !== undefined) {
    filtered = filtered.filter(p => p.price >= filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    filtered = filtered.filter(p => p.price <= filters.maxPrice);
  }
  if (filters.inStock !== undefined) {
    filtered = filtered.filter(p => filters.inStock ? p.stock > 0 : p.stock === 0);
  }
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(searchLower) ||
      p.sku.toLowerCase().includes(searchLower) ||
      (p.description && p.description.toLowerCase().includes(searchLower))
    );
  }

  return filtered;
};

export const findById = (id) => {
  const product = products.find(p => p.id === id);
  return product && product.archivedAt === null ? product : undefined;
};

export const findBySku = (sku) => {
  const product = products.find(p => p.sku === sku && p.archivedAt === null);
  return product;
};

const findBySkuIncludingArchived = (sku) => {
  return products.find(p => p.sku === sku);
};

export const create = (data) => {
  const validationErrors = validateProduct(data);
  if (validationErrors.length > 0) {
    const error = new Error('Validation failed');
    error.statusCode = 400;
    error.details = validationErrors;
    throw error;
  }

  if (findBySkuIncludingArchived(data.sku)) {
    const error = new Error('SKU already exists');
    error.statusCode = 409;
    throw error;
  }

  const product = {
    id: uuidv4(),
    name: data.name.trim(),
    sku: data.sku.trim(),
    description: (data.description || '').trim(),
    category: data.category || 'other',
    price: Number(data.price.toFixed(2)),
    stock: data.stock || 0,
    status: data.status || 'active',
    createdAt: new Date(),
    archivedAt: null
  };

  products.push(product);
  return product;
};

export const update = (id, patch) => {
  const product = findById(id);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }

  const validationErrors = validateProduct(patch, true);
  if (validationErrors.length > 0) {
    const error = new Error('Validation failed');
    error.statusCode = 400;
    error.details = validationErrors;
    throw error;
  }

  if (patch.sku && patch.sku !== product.sku) {
    const existingSku = findBySkuIncludingArchived(patch.sku);
    if (existingSku) {
      const error = new Error('SKU already exists');
      error.statusCode = 409;
      throw error;
    }
  }

  if (patch.name !== undefined) product.name = patch.name.trim();
  if (patch.sku !== undefined) product.sku = patch.sku.trim();
  if (patch.description !== undefined) product.description = patch.description.trim();
  if (patch.category !== undefined) product.category = patch.category;
  if (patch.price !== undefined) product.price = Number(patch.price.toFixed(2));
  if (patch.stock !== undefined) product.stock = patch.stock;
  if (patch.status !== undefined) product.status = patch.status;

  return product;
};

export const remove = (id) => {
  const product = products.find(p => p.id === id);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }
  if (product.archivedAt !== null) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }
  product.archivedAt = new Date();
  return true;
};

export const restore = (id) => {
  const product = products.find(p => p.id === id);
  if (!product) {
    const error = new Error('Product not found');
    error.statusCode = 404;
    throw error;
  }
  if (product.archivedAt === null) {
    const error = new Error('Product is not archived');
    error.statusCode = 400;
    throw error;
  }
  product.archivedAt = null;
  return product;
};

export const clearAll = () => {
  products.length = 0;
};