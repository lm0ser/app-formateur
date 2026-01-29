const path = require('path');
const fs = require('fs');
const { Document, Trainer } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { deleteFile, uploadDir } = require('../middleware/upload');

const getDocuments = asyncHandler(async (req, res) => {
  const { type } = req.query;
  const where = { trainerId: req.params.trainerId };
  if (type) where.type = type;
  const documents = await Document.findAll({ where, order: [['createdAt', 'DESC']] });
  res.json({ success: true, data: documents });
});

const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('Aucun fichier', 400);
  
  const trainer = await Trainer.findByPk(req.params.trainerId);
  if (!trainer) { await deleteFile(req.file.path); throw new AppError('Formateur non trouvé', 404); }

  const document = await Document.create({
    trainerId: req.params.trainerId,
    name: req.body.name || req.file.originalname,
    originalName: req.file.originalname,
    type: req.body.type || 'contract',
    mimeType: req.file.mimetype,
    size: req.file.size,
    path: `contracts/${req.file.filename}`,
    description: req.body.description,
    uploadedById: req.userId
  });

  res.status(201).json({ success: true, data: document });
});

const deleteDocument = asyncHandler(async (req, res) => {
  const document = await Document.findByPk(req.params.id);
  if (!document) throw new AppError('Document non trouvé', 404);
  await deleteFile(document.path);
  await document.destroy();
  res.json({ success: true, message: 'Document supprimé' });
});

const downloadDocument = asyncHandler(async (req, res) => {
  const document = await Document.findByPk(req.params.id);
  if (!document) throw new AppError('Document non trouvé', 404);
  const filePath = path.join(uploadDir, document.path);
  if (!fs.existsSync(filePath)) throw new AppError('Fichier non trouvé', 404);
  res.download(filePath, document.originalName);
});

module.exports = { getDocuments, uploadDocument, deleteDocument, downloadDocument };
