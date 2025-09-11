const { Card, AuditLog } = require('../models');

exports.createCard = async (req, res) => {
  try {
    const cardData = {
      title: req.body.title,
      description: req.body.description,
      labels: req.body.labels || [],
      dueDate: req.body.dueDate,
      order: req.body.order || 0,
      columnId: req.body.columnId,
      assigneeId: req.body.assigneeId,
    };

    const card = await Card.create(cardData);
    
    // Create audit log entry
    await AuditLog.create({ 
      eventType: 'CardCreated', 
      details: { cardId: card.id, title: card.title }, 
      userId: req.user.id, 
      boardId: req.body.boardId 
    });
    
    res.status(201).json(card);
  } catch (err) {
    console.error('Error creating card:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateCard = async (req, res) => {
  try {
    const card = await Card.findByPk(req.params.id);
    
    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    const updatedCard = await card.update(req.body);
    
    await AuditLog.create({
      eventType: 'CardUpdated',
      details: { cardId: card.id, updates: req.body },
      userId: req.user.id
    });

    res.json(updatedCard);
  } catch (err) {
    console.error('Error updating card:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteCard = async (req, res) => {
  try {
    const card = await Card.findByPk(req.params.id);
    
    if (!card) {
      return res.status(404).json({ error: 'Card not found' });
    }

    await card.destroy();
    
    await AuditLog.create({
      eventType: 'CardDeleted',
      details: { cardId: card.id },
      userId: req.user.id
    });

    res.json({ message: 'Card deleted successfully' });
  } catch (err) {
    console.error('Error deleting card:', err);
    res.status(500).json({ error: err.message });
  }
};