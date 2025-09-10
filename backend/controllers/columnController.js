const { Column, AuditLog } = require('../models');

exports.createColumn = async (req, res) => {
  try {
    const column = await Column.create({ title: req.body.title, boardId: req.body.boardId, order: req.body.order });
    await AuditLog.create({ eventType: 'ColumnCreated', details: { columnId: column.id }, userId: req.user.id, boardId: req.body.boardId });
    res.json(column);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};