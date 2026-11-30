const Task = require('../models/Task');

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch tasks' });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'medium',
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Could not create task' });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not allowed to update another user task' });
    }

    if (typeof req.body.title === 'string' && req.body.title.trim()) {
      task.title = req.body.title.trim();
    }
    if (typeof req.body.description === 'string') {
      task.description = req.body.description.trim();
    }
    if (typeof req.body.completed === 'boolean') {
      task.completed = req.body.completed;
    }
    if (['low', 'medium', 'high'].includes(req.body.priority)) {
      task.priority = req.body.priority;
    }

    const updated = await task.save();
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Could not update task' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not allowed to delete another user task' });
    }

    await task.deleteOne();
    res.status(200).json({ message: 'Task removed', id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: 'Could not delete task' });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };