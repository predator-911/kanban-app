const { Card, AuditLog } = require('../models');

exports.createCard = async (req, res) => {
  try {
    const card = await Card.create({
      title: req.body.title,
      description: req.body.description,
      labels: req.body.labels,
      dueDate: req.body.dueDate,
      order: req.body.order,
      columnId: req.body.columnId,
      assigneeId: req.body.assigneeId,
    });
    await AuditLog.create({ eventType: 'CardCreated', details: { cardId: card.id }, userId: req.user.id, boardId: req.body.boardId });
    res.json(card);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};