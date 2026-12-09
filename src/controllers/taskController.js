const { tasks, findById } = require('../data/store');

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

const getAllTasks = async (req, res) => {
  const { status, priority, dueBefore } = req.query;
  let filtered = tasks;

  if (status) {
    filtered = filtered.filter((t) => t.status === status);
  }
  if (priority) {
    filtered = filtered.filter((t) => t.priority === priority);
  }
  if (dueBefore) {
    const beforeDate = new Date(dueBefore);
    filtered = filtered.filter((t) => t.dueDate && new Date(t.dueDate) < beforeDate);
  }

  res.json(filtered);
};

const getTask = async (req, res) => {
  const task = findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
};

const VALID_PRIORITIES = ['low', 'medium', 'high'];

const createTask = async (req, res) => {
  const { title, description = '', priority = 'medium', status = 'todo', dueDate = null } = req.body;

  const now = new Date().toISOString();
  const task = { id: generateId(), title, description, completed: false, priority, status, dueDate, createdAt: now, updatedAt: now };
  tasks.push(task);
  res.status(201).json(task);
};

const updateTask = async (req, res) => {
  const task = findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { title, description, completed, priority } = req.body;
  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (completed !== undefined) task.completed = completed;
  if (priority !== undefined) {
    if (!VALID_PRIORITIES.includes(priority)) {
      return res.status(400).json({ error: 'priority must be one of: low, medium, high' });
    }
    task.priority = priority;
  }
  task.updatedAt = new Date().toISOString();

  res.json(task);
};

const deleteTask = async (req, res) => {
  const index = tasks.findIndex((t) => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Task not found' });

  tasks.splice(index, 1);
  res.status(204).send();
};

module.exports = { getAllTasks, getTask, createTask, updateTask, deleteTask };
