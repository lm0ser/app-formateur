const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ContractType = sequelize.define('ContractType', {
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
  maxHoursAllowed: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'max_hours_allowed'
  },
  defaultHourlyRate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'default_hourly_rate'
  },
  color: {
    type: DataTypes.STRING(7),
    defaultValue: '#3B82F6'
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
  tableName: 'contract_types'
});

module.exports = ContractType;
