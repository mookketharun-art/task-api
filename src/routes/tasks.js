const { Router } = require('express');
const { body, query, validationResult } = require('express-validator');
const { getAllTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');

const router = Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }
  next();
};

const createTaskValidation = [
  body('title')
    .exists().withMessage('title is required')
    .isString().withMessage('title must be a string')
    .isLength({ max: 120 }).withMessage('title must be at most 120 characters')
    .trim(),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done']).withMessage('status must be one of: todo, in-progress, done'),
  body('dueDate')
    .optional()
    .isISO8601().withMessage('dueDate must be a valid ISO 8601 date')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      if (date < now) {
        throw new Error('dueDate cannot be in the past');
      }
      return true;
    }),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('priority must be one of: low, medium, high'),
  validate,
];

const getTasksValidation = [
  query('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done']).withMessage('status must be one of: todo, in-progress, done'),
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('priority must be one of: low, medium, high'),
  query('dueBefore')
    .optional()
    .isISO8601().withMessage('dueBefore must be a valid ISO 8601 date'),
  validate,
];

router.get('/', getTasksValidation, getAllTasks);
router.post('/', createTaskValidation, createTask);
router.get('/:id', getTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
