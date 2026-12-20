const express = require('express');
const Task = require('../models/taskModel');
const { validateTask } = require('../validation/taskValidation');

const router = express.Router();

router.post('/', async (req, res, next) => {
  try {
    const { errors, fields } = validateTask(req.body);
    if (errors.length) return res.status(400).json({ error: 'Validation failed', details: errors });
    const created = await Task.create(req.user.id, fields);
    return res.status(201).json(created);
  } catch (error) { return next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    let completed;
    if (req.query.completed !== undefined) {
      if (!['true', 'false'].includes(req.query.completed)) {
        return res.status(400).json({ error: 'Query parameter completed must be true or false.' });
      }
      completed = req.query.completed === 'true';
    }
    const tasks = await Task.all(req.user.id, completed);
    return res.status(200).json(tasks);
  } catch (error) { return next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.find(req.user.id, req.params.id);
    return task ? res.status(200).json(task) : res.status(404).json({ error: 'Task not found.' });
  } catch (error) { return next(error); }
});

async function updateTask(req, res, next, requireTitle) {
  try {
    const { errors, fields } = validateTask(req.body, { partial: !requireTitle });
    if (errors.length) return res.status(400).json({ error: 'Validation failed', details: errors });
    const updates = requireTitle
      ? { description: null, isCompleted: false, dueDate: null, ...fields }
      : fields;
    const task = await Task.update(req.user.id, req.params.id, updates);
    return task ? res.status(200).json(task) : res.status(404).json({ error: 'Task not found.' });
  } catch (error) { return next(error); }
}

router.put('/:id', (req, res, next) => updateTask(req, res, next, true));
router.patch('/:id', (req, res, next) => updateTask(req, res, next, false));

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Task.delete(req.user.id, req.params.id);
    return deleted
      ? res.status(204).end()
      : res.status(404).json({ error: 'Task not found.' });
  } catch (error) { return next(error); }
});

module.exports = router;
