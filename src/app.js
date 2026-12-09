import express from 'express';
import productRoutes from './routes/products.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      message: 'Product API is running',
      timestamp: new Date().toISOString()
    },
    error: null
  });
});

app.use('/products', productRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;