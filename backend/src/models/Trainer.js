const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Trainer = sequelize.define('Trainer', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  firstName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'first_name'
  },
  lastName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'last_name'
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: { isEmail: true }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  mobilePhone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    field: 'mobile_phone'
  },
  address: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  postalCode: {
    type: DataTypes.STRING(10),
    allowNull: true,
    field: 'postal_code'
  },
  country: {
    type: DataTypes.STRING(100),
    defaultValue: 'France'
  },
  photo: {
    type: DataTypes.STRING(500),
    allowNull: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  biography: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  contractTypeId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'contract_type_id'
  },
  hourlyRate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'hourly_rate'
  },
  totalHoursAllocated: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'total_hours_allocated'
  },
  hoursUsed: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'hours_used'
  },
  maxHoursAllowed: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'max_hours_allowed'
  },
  contractStartDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'contract_start_date'
  },
  contractEndDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'contract_end_date'
  },
  status: {
    type: DataTypes.ENUM('ACTIVE', 'INACTIVE', 'PENDING', 'SUSPENDED'),
    defaultValue: 'ACTIVE'
  },
  siret: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdById: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'created_by_id'
  }
}, {
  tableName: 'trainers'
});

module.exports = Trainer;
