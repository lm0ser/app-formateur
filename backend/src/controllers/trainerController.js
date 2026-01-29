const { Op } = require('sequelize');
const { Trainer, ContractType, Department, Skill, Document, TrainerDepartment, TrainerSkill, sequelize } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { deleteFile } = require('../middleware/upload');
const config = require('../config/config');

const getTrainers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, status, contractTypeId, departmentId, sortBy = 'lastName', sortOrder = 'ASC' } = req.query;
  const offset = (page - 1) * Math.min(limit, 100);
  const where = {};

  if (search) {
    where[Op.or] = [
      { firstName: { [Op.like]: `%${search}%` } },
      { lastName: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } }
    ];
  }
  if (status) where.status = status;
  if (contractTypeId) where.contractTypeId = contractTypeId;

  const include = [
    { model: ContractType, as: 'contractType', attributes: ['id', 'code', 'name', 'color'] },
    { model: Department, as: 'departments', attributes: ['id', 'code', 'name', 'color'], through: { attributes: ['hoursAllocated', 'hoursUsed'] } },
    { model: Skill, as: 'skills', attributes: ['id', 'name', 'category', 'color'], through: { attributes: ['level'] } }
  ];

  if (departmentId) include[1].where = { id: departmentId };

  const { count, rows } = await Trainer.findAndCountAll({
    where, include, limit: parseInt(limit), offset, order: [[sortBy, sortOrder]], distinct: true
  });

  res.json({
    success: true,
    data: { trainers: rows, pagination: { total: count, page: parseInt(page), limit: parseInt(limit), totalPages: Math.ceil(count / limit) } }
  });
});

const getTrainerById = asyncHandler(async (req, res) => {
  const trainer = await Trainer.findByPk(req.params.id, {
    include: [
      { model: ContractType, as: 'contractType' },
      { model: Department, as: 'departments', through: { attributes: ['hoursAllocated', 'hoursUsed'] } },
      { model: Skill, as: 'skills', through: { attributes: ['level', 'yearsExperience'] } },
      { model: Document, as: 'documents', where: { isActive: true }, required: false }
    ]
  });
  if (!trainer) throw new AppError('Formateur non trouvé', 404);
  res.json({ success: true, data: trainer });
});

const createTrainer = asyncHandler(async (req, res) => {
  const { departments, skills, ...data } = req.body;
  
  const existing = await Trainer.findOne({ where: { email: data.email } });
  if (existing) throw new AppError('Email déjà utilisé', 400);

  const result = await sequelize.transaction(async (t) => {
    const trainer = await Trainer.create({ ...data, createdById: req.userId }, { transaction: t });

    if (departments?.length) {
      await TrainerDepartment.bulkCreate(
        departments.map(d => ({ trainerId: trainer.id, departmentId: d.id || d, hoursAllocated: d.hoursAllocated || 0 })),
        { transaction: t }
      );
    }
    if (skills?.length) {
      await TrainerSkill.bulkCreate(
        skills.map(s => ({ trainerId: trainer.id, skillId: s.id || s, level: s.level || 'intermediate' })),
        { transaction: t }
      );
    }
    return trainer;
  });

  const trainer = await Trainer.findByPk(result.id, {
    include: [{ model: ContractType, as: 'contractType' }, { model: Department, as: 'departments' }, { model: Skill, as: 'skills' }]
  });
  res.status(201).json({ success: true, data: trainer });
});

const updateTrainer = asyncHandler(async (req, res) => {
  const { departments, skills, ...data } = req.body;
  const trainer = await Trainer.findByPk(req.params.id);
  if (!trainer) throw new AppError('Formateur non trouvé', 404);

  if (data.email && data.email !== trainer.email) {
    const existing = await Trainer.findOne({ where: { email: data.email } });
    if (existing) throw new AppError('Email déjà utilisé', 400);
  }

  await sequelize.transaction(async (t) => {
    await trainer.update(data, { transaction: t });

    if (departments !== undefined) {
      await TrainerDepartment.destroy({ where: { trainerId: trainer.id }, transaction: t });
      if (departments.length) {
        await TrainerDepartment.bulkCreate(
          departments.map(d => ({ trainerId: trainer.id, departmentId: d.id || d, hoursAllocated: d.hoursAllocated || 0, hoursUsed: d.hoursUsed || 0 })),
          { transaction: t }
        );
      }
    }
    if (skills !== undefined) {
      await TrainerSkill.destroy({ where: { trainerId: trainer.id }, transaction: t });
      if (skills.length) {
        await TrainerSkill.bulkCreate(
          skills.map(s => ({ trainerId: trainer.id, skillId: s.id || s, level: s.level || 'intermediate' })),
          { transaction: t }
        );
      }
    }
  });

  const updated = await Trainer.findByPk(trainer.id, {
    include: [{ model: ContractType, as: 'contractType' }, { model: Department, as: 'departments' }, { model: Skill, as: 'skills' }]
  });
  res.json({ success: true, data: updated });
});

const deleteTrainer = asyncHandler(async (req, res) => {
  const trainer = await Trainer.findByPk(req.params.id, { include: [{ model: Document, as: 'documents' }] });
  if (!trainer) throw new AppError('Formateur non trouvé', 404);

  if (trainer.documents) {
    for (const doc of trainer.documents) await deleteFile(doc.path);
  }
  if (trainer.photo) await deleteFile(trainer.photo);

  await trainer.destroy();
  res.json({ success: true, message: 'Formateur supprimé' });
});

const uploadPhoto = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Aucun fichier', 400);
  const trainer = await Trainer.findByPk(req.params.id);
  if (!trainer) { await deleteFile(req.file.path); throw new AppError('Formateur non trouvé', 404); }

  if (trainer.photo) await deleteFile(trainer.photo);
  const photoPath = `photos/${req.file.filename}`;
  await trainer.update({ photo: photoPath });
  res.json({ success: true, data: { photo: photoPath } });
});

module.exports = { getTrainers, getTrainerById, createTrainer, updateTrainer, deleteTrainer, uploadPhoto };
