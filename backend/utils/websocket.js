const socketIo = require('socket.io');
const redis = require('./redisClient');
const jwt = require('jsonwebtoken');
const { AuditLog, Notification, sequelize } = require('../models');
const sendEmail = require('./sendEmail');

module.exports = (server) => {
  const io = socketIo(server, { cors: { origin: '*' } });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) return next(new Error('Authentication error'));
      socket.user = user;
      next();
    });
  });

  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.user.id}`);

    socket.on('joinBoard', async (boardId) => {
      socket.join(`board:${boardId}`);
      await redis.sadd(`online:${boardId}`, `${socket.user.id}:${socket.user.username}`);
      const members = await redis.smembers(`online:${boardId}`);
      const onlineUsers = members.map(m => {
        const [id, username] = m.split(':');
        return { id: parseInt(id), username };
      });
      io.to(`board:${boardId}`).emit('onlineUsers', onlineUsers);

      socket.on('editingCard', (cardId) => {
        socket.to(`board:${boardId}`).emit('editingCard', { userId: socket.user.id, username: socket.user.username, cardId });
      });

      socket.on('stopEditingCard', (cardId) => {
        socket.to(`board:${boardId}`).emit('stopEditingCard', { userId: socket.user.id, username: socket.user.username, cardId });
      });
    });

    socket.on('updateCard', async ({ boardId, cardId, updates, clientUpdatedAt }) => {
      const transaction = await sequelize.transaction();
      try {
        const card = await sequelize.models.Card.findByPk(cardId, { transaction });
        if (!card) throw new Error('Card not found');

        if (new Date(card.updatedAt) > new Date(clientUpdatedAt)) {
          socket.emit('conflict', { cardId, serverData: card });
          await transaction.rollback();
          return;
        }

        const lockKey = `lock:card:${cardId}`;
        const lock = await redis.set(lockKey, socket.user.id, 'NX', 'EX', 10);
        if (!lock) {
          socket.emit('conflict', { message: 'Card is being edited by another user' });
          await transaction.rollback();
          return;
        }

        await card.update(updates, { transaction });
        await AuditLog.create({ eventType: 'CardUpdated', details: { cardId, updates }, userId: socket.user.id, boardId }, { transaction });

        if (updates.assigneeId && updates.assigneeId !== card.assigneeId) {
          await Notification.create({ message: `Assigned to card ${card.title}`, userId: updates.assigneeId });
          io.to(`user:${updates.assigneeId}`).emit('notification', { message: `Assigned to card ${card.title}` });
          const assignee = await sequelize.models.User.findByPk(updates.assigneeId);
          if (assignee) sendEmail(assignee.email, 'Card Assigned', `You have been assigned to card ${card.title}`);
        }

        io.to(`board:${boardId}`).emit('cardUpdated', { cardId, updates });

        await redis.del(lockKey);
        await transaction.commit();
      } catch (err) {
        await transaction.rollback();
        socket.emit('error', err.message);
      }
    });

    socket.on('moveCard', async ({ boardId, cardId, newColumnId, newOrder, clientUpdatedAt }) => {
      const transaction = await sequelize.transaction();
      try {
        const card = await sequelize.models.Card.findByPk(cardId, { transaction });
        if (!card) throw new Error('Card not found');

        if (new Date(card.updatedAt) > new Date(clientUpdatedAt)) {
          socket.emit('conflict', { cardId, serverData: card });
          await transaction.rollback();
          return;
        }

        const lockKey = `lock:card:${cardId}`;
        const lock = await redis.set(lockKey, socket.user.id, 'NX', 'EX', 10);
        if (!lock) {
          socket.emit('conflict', { message: 'Card is being edited by another user' });
          await transaction.rollback();
          return;
        }

        await card.update({ columnId: newColumnId, order: newOrder }, { transaction });
        await AuditLog.create({ eventType: 'CardMoved', details: { cardId, newColumnId, newOrder }, userId: socket.user.id, boardId }, { transaction });

        io.to(`board:${boardId}`).emit('cardMoved', { cardId, newColumnId, newOrder });

        await redis.del(lockKey);
        await transaction.commit();
      } catch (err) {
        await transaction.rollback();
        socket.emit('error', err.message);
      }
    });

    socket.on('disconnect', async () => {
      const keys = await redis.keys('online:*');
      for (const key of keys) {
        await redis.srem(key, `${socket.user.id}:${socket.user.username}`);
        const boardId = key.split(':')[1];
        const members = await redis.smembers(key);
        const onlineUsers = members.map(m => {
          const [id, username] = m.split(':');
          return { id: parseInt(id), username };
        });
        io.to(`board:${boardId}`).emit('onlineUsers', onlineUsers);
      }
    });
  });

  return io;
};