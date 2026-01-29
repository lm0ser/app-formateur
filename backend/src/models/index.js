const { sequelize } = require('../config/database');
const { DataTypes } = require('sequelize');
const User = require('./User');
const Trainer = require('./Trainer');
const ContractType = require('./ContractType');
const Department = require('./Department');
const Skill = require('./Skill');
const Document = require('./Document');
const Session = require('./Session');

// Tables de liaison
const TrainerDepartment = sequelize.define('TrainerDepartment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  hoursAllocated: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'hours_allocated' },
  hoursUsed: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0, field: 'hours_used' }
}, { tableName: 'trainer_departments', timestamps: true });

const TrainerSkill = sequelize.define('TrainerSkill', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  level: { type: DataTypes.ENUM('basic', 'intermediate', 'advanced', 'expert'), defaultValue: 'intermediate' },
  yearsExperience: { type: DataTypes.INTEGER, allowNull: true, field: 'years_experience' }
}, { tableName: 'trainer_skills', timestamps: true });

// Associations
Trainer.belongsTo(ContractType, { foreignKey: 'contractTypeId', as: 'contractType' });
ContractType.hasMany(Trainer, { foreignKey: 'contractTypeId', as: 'trainers' });

Trainer.belongsTo(User, { foreignKey: 'createdById', as: 'createdBy' });

Trainer.belongsToMany(Department, { through: TrainerDepartment, foreignKey: 'trainerId', otherKey: 'departmentId', as: 'departments' });
Department.belongsToMany(Trainer, { through: TrainerDepartment, foreignKey: 'departmentId', otherKey: 'trainerId', as: 'trainers' });

Trainer.belongsToMany(Skill, { through: TrainerSkill, foreignKey: 'trainerId', otherKey: 'skillId', as: 'skills' });
Skill.belongsToMany(Trainer, { through: TrainerSkill, foreignKey: 'skillId', otherKey: 'trainerId', as: 'trainers' });

Trainer.hasMany(Document, { foreignKey: 'trainerId', as: 'documents' });
Document.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });
Document.belongsTo(User, { foreignKey: 'uploadedById', as: 'uploadedBy' });

Trainer.hasMany(Session, { foreignKey: 'trainerId', as: 'sessions' });
Session.belongsTo(Trainer, { foreignKey: 'trainerId', as: 'trainer' });
Department.hasMany(Session, { foreignKey: 'departmentId', as: 'sessions' });
Session.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force, alter: !force });
    console.log('✅ Base de données synchronisée.');
  } catch (error) {
    console.error('❌ Erreur sync DB:', error);
    throw error;
  }
};

module.exports = {
  sequelize, User, Trainer, ContractType, Department, Skill, Document, Session,
  TrainerDepartment, TrainerSkill, syncDatabase
};
