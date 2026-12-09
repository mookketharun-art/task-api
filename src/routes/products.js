import { Router } from 'express';
import {
  body,
  query,
  param,
  validationResult
} from 'express-validator';
import {
  getAllProducts,
  getProductById,
  getProductBySku,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';

const router = Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      data: null,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errors.array()
      }
    });
  }
  next();
};

const productValidation = [
  body('name')
    .exists().withMessage('name is required')
    .isString().withMessage('name must be a string')
    .isLength({ min: 1, max: 200 }).withMessage('name must be between 1 and 200 characters')
    .trim(),
  body('sku')
    .exists().withMessage('sku is required')
    .isString().withMessage('sku must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('sku must be between 1 and 50 characters')
    .trim(),
  body('description')
    .optional()
    .isString().withMessage('description must be a string')
    .isLength({ max: 1000 }).withMessage('description must be at most 1000 characters')
    .trim(),
  body('category')
    .optional()
    .isIn(['electronics', 'clothing', 'food', 'books', 'other'])
    .withMessage('category must be one of: electronics, clothing, food, books, other'),
  body('price')
    .exists().withMessage('price is required')
    .isFloat({ gt: 0 }).withMessage('price must be a positive number')
    .custom((value) => {
      const decimalPlaces = (value.toString().split('.')[1] || '').length;
      if (decimalPlaces > 2) {
        throw new Error('price must have at most 2 decimal places');
      }
      return true;
    }),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('stock must be a non-negative integer'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'discontinued'])
    .withMessage('status must be one of: active, inactive, discontinued'),
  validate
];

const productUpdateValidation = [
  body('name')
    .optional()
    .isString().withMessage('name must be a string')
    .isLength({ min: 1, max: 200 }).withMessage('name must be between 1 and 200 characters')
    .trim(),
  body('sku')
    .optional()
    .isString().withMessage('sku must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('sku must be between 1 and 50 characters')
    .trim(),
  body('description')
    .optional()
    .isString().withMessage('description must be a string')
    .isLength({ max: 1000 }).withMessage('description must be at most 1000 characters')
    .trim(),
  body('category')
    .optional()
    .isIn(['electronics', 'clothing', 'food', 'books', 'other'])
    .withMessage('category must be one of: electronics, clothing, food, books, other'),
  body('price')
    .optional()
    .isFloat({ gt: 0 }).withMessage('price must be a positive number')
    .custom((value) => {
      const decimalPlaces = (value.toString().split('.')[1] || '').length;
      if (decimalPlaces > 2) {
        throw new Error('price must have at most 2 decimal places');
      }
      return true;
    }),
  body('stock')
    .optional()
    .isInt({ min: 0 }).withMessage('stock must be a non-negative integer'),
  body('status')
    .optional()
    .isIn(['active', 'inactive', 'discontinued'])
    .withMessage('status must be one of: active, inactive, discontinued'),
  validate
];

const idParamValidation = [
  param('id')
    .isUUID(4).withMessage('id must be a valid UUID v4'),
  validate
];

const skuParamValidation = [
  param('sku')
    .isString().withMessage('sku must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('sku must be between 1 and 50 characters')
    .trim(),
  validate
];

const queryValidation = [
  query('category')
    .optional()
    .isIn(['electronics', 'clothing', 'food', 'books', 'other'])
    .withMessage('category must be one of: electronics, clothing, food, books, other'),
  query('status')
    .optional()
    .isIn(['active', 'inactive', 'discontinued'])
    .withMessage('status must be one of: active, inactive, discontinued'),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('minPrice must be a non-negative number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 }).withMessage('maxPrice must be a non-negative number'),
  query('inStock')
    .optional()
    .isBoolean().withMessage('inStock must be a boolean'),
  query('search')
    .optional()
    .isString().withMessage('search must be a string')
    .isLength({ max: 100 }).withMessage('search must be at most 100 characters')
    .trim(),
  validate
];

router.get('/', queryValidation, getAllProducts);
router.post('/', productValidation, createProduct);
router.get('/sku/:sku', skuParamValidation, getProductBySku);
router.get('/:id', idParamValidation, getProductById);
router.patch('/:id', idParamValidation, productUpdateValidation, updateProduct);
router.delete('/:id', idParamValidation, deleteProduct);

export default router;