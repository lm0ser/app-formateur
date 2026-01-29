const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const config = require('../config/config');

const uploadDir = config.app.uploadDir;
['contracts', 'photos', 'documents', 'temp'].forEach(dir => {
  const fullPath = path.join(uploadDir, dir);
  if (!fs.existsSync(fullPath)) fs.mkdirSync(fullPath, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let subDir = 'documents';
    if (file.fieldname === 'photo') subDir = 'photos';
    else if (file.fieldname === 'contract' || file.fieldname === 'document') subDir = 'contracts';
    cb(null, path.join(uploadDir, subDir));
  },
  filename: (req, file, cb) => {
    cb(null, `${uuidv4()}${path.extname(file.originalname)}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'text/csv'];
  cb(null, allowed.includes(file.mimetype));
};

const upload = multer({ storage, fileFilter, limits: { fileSize: config.app.maxFileSize } });

const deleteFile = (filePath) => {
  return new Promise((resolve) => {
    if (!filePath) return resolve(true);
    const fullPath = path.isAbsolute(filePath) ? filePath : path.join(uploadDir, filePath);
    fs.unlink(fullPath, () => resolve(true));
  });
};

module.exports = { upload, deleteFile, uploadDir };
