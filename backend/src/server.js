require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

const config = require('./config/config');
const { testConnection } = require('./config/database');
const { syncDatabase } = require('./models');
const routes = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');
const seedData = require('./utils/seed');

const app = express();

// Security
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CORS_ORIGIN || '*', credentials: true }));
app.use(compression());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(config.app.uploadDir));

// Routes
app.use('/api', routes);

// Error handling
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await testConnection();
    await syncDatabase(process.env.DB_FORCE_SYNC === 'true');
    if (process.env.DB_SEED === 'true') await seedData();

    app.listen(config.app.port, '0.0.0.0', () => {
      console.log(`
╔═══════════════════════════════════════════════════╗
║  🎓 GESTION FORMATEURS - UNIVERSITÉ               ║
║  🚀 Serveur démarré sur le port ${config.app.port}              ║
║  🔗 API: http://localhost:${config.app.port}/api                ║
╚═══════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  }
};

startServer();
module.exports = app;
