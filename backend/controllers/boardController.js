const { Board, Column, Card, User, AuditLog } = require('../models');

exports.createBoard = async (req, res) => {
  try {
    const board = await Board.create({ title: req.body.title });
    await AuditLog.create({ eventType: 'BoardCreated', details: { boardId: board.id }, userId: req.user.id });
    res.json(board);
  } catch (err) {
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
            attributes: ['id', 'username']
          }]
        }]
      }]
    });
    if (!board) return res.status(404).json({ error: 'Board not found' });
    res.json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};