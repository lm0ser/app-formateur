const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const authController = require('../controllers/authController');
const trainerController = require('../controllers/trainerController');
const documentController = require('../controllers/documentController');
const statsController = require('../controllers/statsController');
const crudController = require('../controllers/crudController');
const importExportController = require('../controllers/importExportController');

// Auth
router.post('/auth/login', authController.login);
router.post('/auth/register', authController.register);
router.get('/auth/profile', authenticate, authController.getProfile);
router.put('/auth/profile', authenticate, authController.updateProfile);
router.put('/auth/password', authenticate, authController.changePassword);

// Trainers
router.get('/trainers', authenticate, trainerController.getTrainers);
router.get('/trainers/:id', authenticate, trainerController.getTrainerById);
router.post('/trainers', authenticate, authorize('admin', 'manager'), trainerController.createTrainer);
router.put('/trainers/:id', authenticate, authorize('admin', 'manager'), trainerController.updateTrainer);
router.delete('/trainers/:id', authenticate, authorize('admin'), trainerController.deleteTrainer);
router.post('/trainers/:id/photo', authenticate, authorize('admin', 'manager'), upload.single('photo'), trainerController.uploadPhoto);

// Documents
router.get('/trainers/:trainerId/documents', authenticate, documentController.getDocuments);
router.post('/trainers/:trainerId/documents', authenticate, authorize('admin', 'manager'), upload.single('document'), documentController.uploadDocument);
router.delete('/documents/:id', authenticate, authorize('admin', 'manager'), documentController.deleteDocument);
router.get('/documents/:id/download', authenticate, documentController.downloadDocument);

// Contract Types
router.get('/contract-types', authenticate, crudController.getContractTypes);
router.post('/contract-types', authenticate, authorize('admin'), crudController.createContractType);
router.put('/contract-types/:id', authenticate, authorize('admin'), crudController.updateContractType);
router.delete('/contract-types/:id', authenticate, authorize('admin'), crudController.deleteContractType);

// Departments
router.get('/departments', authenticate, crudController.getDepartments);
router.post('/departments', authenticate, authorize('admin'), crudController.createDepartment);
router.put('/departments/:id', authenticate, authorize('admin'), crudController.updateDepartment);
router.delete('/departments/:id', authenticate, authorize('admin'), crudController.deleteDepartment);

// Skills
router.get('/skills', authenticate, crudController.getSkills);
router.get('/skills/categories', authenticate, crudController.getSkillCategories);
router.post('/skills', authenticate, authorize('admin', 'manager'), crudController.createSkill);
router.put('/skills/:id', authenticate, authorize('admin', 'manager'), crudController.updateSkill);
router.delete('/skills/:id', authenticate, authorize('admin'), crudController.deleteSkill);

// Users
router.get('/users', authenticate, authorize('admin'), crudController.getUsers);
router.post('/users', authenticate, authorize('admin'), crudController.createUser);
router.put('/users/:id', authenticate, authorize('admin'), crudController.updateUser);
router.delete('/users/:id', authenticate, authorize('admin'), crudController.deleteUser);

// Stats
router.get('/stats/dashboard', authenticate, statsController.getDashboardStats);
router.get('/stats/trainers/:id', authenticate, statsController.getTrainerStats);

// Import/Export
router.post('/data/import/trainers', authenticate, authorize('admin', 'manager'), upload.single('file'), importExportController.importTrainers);
router.get('/data/export/trainers', authenticate, importExportController.exportTrainers);
router.get('/data/import/template', authenticate, importExportController.getImportTemplate);

// Health
router.get('/health', (req, res) => res.json({ success: true, message: 'API OK', timestamp: new Date().toISOString() }));

module.exports = router;
