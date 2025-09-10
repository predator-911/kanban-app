module.exports = (sequelize, DataTypes) => {
  return sequelize.define('AuditLog', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    eventType: { type: DataTypes.STRING, allowNull: false },
    details: { type: DataTypes.JSON, allowNull: false },
    userId: { type: DataTypes.INTEGER },
    boardId: { type: DataTypes.INTEGER },
    createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, { timestamps: false });
};