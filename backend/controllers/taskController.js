const Task = require('../models/Task');
const { getRedisClient } = require('../config/redis');

exports.createTask = async (req, res) => {
  try {
    const { title, inputText, operation } = req.body;
    
    // Create Task with status Pending
    const task = new Task({
      userId: req.user.id,
      title,
      inputText,
      operation,
      status: 'Pending',
    });
    await task.save();

    // Push JSON job onto Redis list
    const redisClient = getRedisClient();
    const job = {
      taskId: task._id.toString(),
      operation: task.operation,
      inputText: task.inputText,
    };
    await redisClient.lPush('task_queue', JSON.stringify(job));

    // Return created task immediately
    res.status(201).json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Check if user owns the task
    if (task.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this task' });
    }

    res.json(task);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(500).send('Server Error');
  }
};
