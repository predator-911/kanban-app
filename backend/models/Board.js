module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Board', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  });
};