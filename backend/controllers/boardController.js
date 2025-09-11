const { Board, Column, Card, User, AuditLog } = require('../models');

exports.createBoard = async (req, res) => {
  try {
    const board = await Board.create({ 
      title: req.body.title || 'New Board' 
    });
    
    await AuditLog.create({ 
      eventType: 'BoardCreated', 
      details: { boardId: board.id }, 
      userId: req.user.id 
    });
    
    res.status(201).json(board);
  } catch (err) {
    console.error('Error creating board:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.getBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id, {
      include: [{
        model: Column,
        include: [{
          model: Card,
          include: [{
            model: User,
            as: 'assignee',
            attributes: ['id', 'username'],
            required: false
          }],
          order: [['order', 'ASC']]
        }],
        order: [['order', 'ASC']]
      }]
    });
    
    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }
    
    // Ensure cards array exists for each column
    if (board.columns) {
      board.columns.forEach(column => {
        if (!column.cards) {
          column.cards = [];
        }
      });
    }
    
    res.json(board);
  } catch (err) {
    console.error('Error fetching board:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAllBoards = async (req, res) => {
  try {
    const boards = await Board.findAll({
      attributes: ['id', 'title', 'updatedAt'],
      order: [['updatedAt', 'DESC']]
    });
    
    res.json(boards);
  } catch (err) {
    console.error('Error fetching boards:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id);
    
    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }
    
    await board.update(req.body);
    
    await AuditLog.create({
      eventType: 'BoardUpdated',
      details: { boardId: board.id, updates: req.body },
      userId: req.user.id
    });
    
    res.json(board);
  } catch (err) {
    console.error('Error updating board:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteBoard = async (req, res) => {
  try {
    const board = await Board.findByPk(req.params.id);
    
    if (!board) {
      return res.status(404).json({ error: 'Board not found' });
    }
    
    await board.destroy();
    
    await AuditLog.create({
      eventType: 'BoardDeleted',
      details: { boardId: board.id },
      userId: req.user.id
    });
    
    res.json({ message: 'Board deleted successfully' });
  } catch (err) {
    console.error('Error deleting board:', err);
    res.status(500).json({ error: err.message });
  }
};