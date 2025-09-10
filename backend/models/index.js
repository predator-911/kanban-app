const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

db.Board = require('./Board')(sequelize, Sequelize.DataTypes);
db.Column = require('./Column')(sequelize, Sequelize.DataTypes);
db.Card = require('./Card')(sequelize, Sequelize.DataTypes);
db.User = require('./User')(sequelize, Sequelize.DataTypes);
db.AuditLog = require('./AuditLog')(sequelize, Sequelize.DataTypes);
db.Notification = require('./Notification')(sequelize, Sequelize.DataTypes);

db.Board.hasMany(db.Column);
db.Column.belongsTo(db.Board);
db.Column.hasMany(db.Card);
db.Card.belongsTo(db.Column);
db.User.hasMany(db.Card, { as: 'assignedCards', foreignKey: 'assigneeId' });
db.Card.belongsTo(db.User, { as: 'assignee', foreignKey: 'assigneeId' });

module.exports = db;