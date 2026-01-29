const { ContractType, Department, Skill, User, Trainer, TrainerDepartment, TrainerSkill } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { fn, col } = require('sequelize');

// Contract Types
const getContractTypes = asyncHandler(async (req, res) => {
  const types = await ContractType.findAll({ where: { isActive: true }, order: [['sortOrder', 'ASC']] });
  res.json({ success: true, data: types });
});

const createContractType = asyncHandler(async (req, res) => {
  const type = await ContractType.create(req.body);
  res.status(201).json({ success: true, data: type });
});

const updateContractType = asyncHandler(async (req, res) => {
  const type = await ContractType.findByPk(req.params.id);
  if (!type) throw new AppError('Type non trouvé', 404);
  await type.update(req.body);
  res.json({ success: true, data: type });
});

const deleteContractType = asyncHandler(async (req, res) => {
  const type = await ContractType.findByPk(req.params.id);
  if (!type) throw new AppError('Type non trouvé', 404);
  const count = await Trainer.count({ where: { contractTypeId: req.params.id } });
  if (count > 0) throw new AppError(`${count} formateur(s) utilisent ce type`, 400);
  await type.destroy();
  res.json({ success: true, message: 'Type supprimé' });
});

// Departments
const getDepartments = asyncHandler(async (req, res) => {
  const depts = await Department.findAll({ where: { isActive: true }, order: [['sortOrder', 'ASC']] });
  res.json({ success: true, data: depts });
});

const createDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.create(req.body);
  res.status(201).json({ success: true, data: dept });
});

const updateDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByPk(req.params.id);
  if (!dept) throw new AppError('Filière non trouvée', 404);
  await dept.update(req.body);
  res.json({ success: true, data: dept });
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByPk(req.params.id);
  if (!dept) throw new AppError('Filière non trouvée', 404);
  const count = await TrainerDepartment.count({ where: { departmentId: req.params.id } });
  if (count > 0) throw new AppError(`${count} formateur(s) dans cette filière`, 400);
  await dept.destroy();
  res.json({ success: true, message: 'Filière supprimée' });
});

// Skills
const getSkills = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const where = { isActive: true };
  if (category) where.category = category;
  const skills = await Skill.findAll({ where, order: [['category', 'ASC'], ['name', 'ASC']] });
  res.json({ success: true, data: skills });
});

const getSkillCategories = asyncHandler(async (req, res) => {
  const cats = await Skill.findAll({ attributes: [[fn('DISTINCT', col('category')), 'category']], raw: true });
  res.json({ success: true, data: cats.map(c => c.category).filter(Boolean) });
});

const createSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.create(req.body);
  res.status(201).json({ success: true, data: skill });
});

const updateSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findByPk(req.params.id);
  if (!skill) throw new AppError('Compétence non trouvée', 404);
  await skill.update(req.body);
  res.json({ success: true, data: skill });
});

const deleteSkill = asyncHandler(async (req, res) => {
  const skill = await Skill.findByPk(req.params.id);
  if (!skill) throw new AppError('Compétence non trouvée', 404);
  const count = await TrainerSkill.count({ where: { skillId: req.params.id } });
  if (count > 0) throw new AppError(`${count} formateur(s) ont cette compétence`, 400);
  await skill.destroy();
  res.json({ success: true, message: 'Compétence supprimée' });
});

// Users
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.findAll({ attributes: { exclude: ['password'] }, order: [['lastName', 'ASC']] });
  res.json({ success: true, data: users });
});

const createUser = asyncHandler(async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json({ success: true, data: user.toJSON() });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw new AppError('Utilisateur non trouvé', 404);
  const { password, ...data } = req.body;
  await user.update(data);
  res.json({ success: true, data: user.toJSON() });
});

const deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.userId) throw new AppError('Impossible de supprimer votre compte', 400);
  const user = await User.findByPk(req.params.id);
  if (!user) throw new AppError('Utilisateur non trouvé', 404);
  await user.destroy();
  res.json({ success: true, message: 'Utilisateur supprimé' });
});

module.exports = {
  getContractTypes, createContractType, updateContractType, deleteContractType,
  getDepartments, createDepartment, updateDepartment, deleteDepartment,
  getSkills, getSkillCategories, createSkill, updateSkill, deleteSkill,
  getUsers, createUser, updateUser, deleteUser
};
