const fs = require('fs');
const csv = require('csv-parser');
const { Parser } = require('json2csv');
const { Trainer, ContractType, Department, Skill, TrainerDepartment, TrainerSkill, sequelize } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { deleteFile } = require('../middleware/upload');

const importTrainers = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Fichier CSV requis', 400);

  const results = [];
  const contractTypes = await ContractType.findAll();
  const ctMap = new Map(contractTypes.map(ct => [ct.code.toUpperCase(), ct.id]));

  await new Promise((resolve, reject) => {
    fs.createReadStream(req.file.path)
      .pipe(csv({ separator: ';' }))
      .on('data', (row) => results.push(row))
      .on('end', resolve)
      .on('error', reject);
  });

  const imported = [], skipped = [];

  for (const [i, data] of results.entries()) {
    try {
      if (!data.firstName || !data.lastName || !data.email) {
        skipped.push({ line: i + 2, reason: 'Champs obligatoires manquants' });
        continue;
      }
      const existing = await Trainer.findOne({ where: { email: data.email } });
      if (existing) { skipped.push({ line: i + 2, reason: 'Email existe' }); continue; }

      await Trainer.create({
        firstName: data.firstName, lastName: data.lastName, email: data.email,
        phone: data.phone, city: data.city, postalCode: data.postalCode,
        contractTypeId: data.contractType ? ctMap.get(data.contractType.toUpperCase()) : null,
        hourlyRate: data.hourlyRate ? parseFloat(data.hourlyRate) : null,
        totalHoursAllocated: data.totalHoursAllocated ? parseFloat(data.totalHoursAllocated) : 0,
        status: data.status || 'ACTIVE', createdById: req.userId
      });
      imported.push({ line: i + 2, name: `${data.firstName} ${data.lastName}` });
    } catch (e) {
      skipped.push({ line: i + 2, reason: e.message });
    }
  }

  await deleteFile(req.file.path);
  res.json({ success: true, data: { total: results.length, imported: imported.length, skipped: skipped.length, details: { imported, skipped } } });
});

const exportTrainers = asyncHandler(async (req, res) => {
  const trainers = await Trainer.findAll({
    include: [{ model: ContractType, as: 'contractType', attributes: ['code'] }],
    order: [['lastName', 'ASC']]
  });

  const data = trainers.map(t => ({
    firstName: t.firstName, lastName: t.lastName, email: t.email, phone: t.phone || '',
    city: t.city || '', postalCode: t.postalCode || '', contractType: t.contractType?.code || '',
    hourlyRate: t.hourlyRate || '', totalHoursAllocated: t.totalHoursAllocated || 0,
    hoursUsed: t.hoursUsed || 0, status: t.status
  }));

  const parser = new Parser({ delimiter: ';' });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename=formateurs_${new Date().toISOString().split('T')[0]}.csv`);
  res.send('\ufeff' + parser.parse(data));
});

const getImportTemplate = asyncHandler(async (req, res) => {
  const template = [{ firstName: 'Jean', lastName: 'Dupont', email: 'jean@exemple.fr', phone: '0123456789', city: 'Paris', postalCode: '75001', contractType: 'CDDU', hourlyRate: '50', totalHoursAllocated: '100', status: 'ACTIVE' }];
  const parser = new Parser({ delimiter: ';' });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename=template_import.csv');
  res.send('\ufeff' + parser.parse(template));
});

module.exports = { importTrainers, exportTrainers, getImportTemplate };
