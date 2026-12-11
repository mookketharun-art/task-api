import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  getProductBySku,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct
} from '../controllers/productController.js';
import {
  validateCreate,
  validateUpdate,
  validateFilters,
  validateIdParam,
  validateSkuParam
} from '../validators/productValidator.js';
import { catchAsync } from '../middleware/catchAsync.js';

const router = Router();

router.get('/', validateFilters, catchAsync(getAllProducts));
router.post('/', validateCreate, catchAsync(createProduct));
router.get('/sku/:sku', validateSkuParam, catchAsync(getProductBySku));
router.get('/:id', validateIdParam, catchAsync(getProductById));
router.patch('/:id', validateIdParam, validateUpdate, catchAsync(updateProduct));
router.delete('/:id/restore', validateIdParam, catchAsync(restoreProduct));
router.delete('/:id', validateIdParam, catchAsync(deleteProduct));

export default router;