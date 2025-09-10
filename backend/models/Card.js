module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Card', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    labels: { type: DataTypes.ARRAY(DataTypes.STRING) },
    dueDate: { type: DataTypes.DATE },
    order: { type: DataTypes.INTEGER, allowNull: false },
    columnId: { type: DataTypes.INTEGER, allowNull: false },
    assigneeId: { type: DataTypes.INTEGER },
    updatedAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  });
};