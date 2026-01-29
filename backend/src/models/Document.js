const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Document = sequelize.define('Document', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  trainerId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'trainer_id'
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  originalName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'original_name'
  },
  type: {
    type: DataTypes.ENUM('contract', 'cv', 'diploma', 'id', 'other'),
    defaultValue: 'contract'
  },
  mimeType: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'mime_type'
  },
  size: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  path: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  uploadedById: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'uploaded_by_id'
  }
}, {
  tableName: 'documents'
});

module.exports = Document;
