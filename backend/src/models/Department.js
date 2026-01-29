const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Department = sequelize.define('Department', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  faculty: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  headName: {
    type: DataTypes.STRING(200),
    allowNull: true,
    field: 'head_name'
  },
  headEmail: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'head_email'
  },
  budgetAllocated: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    field: 'budget_allocated'
  },
  budgetUsed: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    field: 'budget_used'
  },
  color: {
    type: DataTypes.STRING(7),
    defaultValue: '#6366F1'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'sort_order'
  }
}, {
  tableName: 'departments'
});

module.exports = Department;
