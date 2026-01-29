const path = require('path');

module.exports = {
  app: {
    name: 'Gestion Formateurs Université',
    version: '1.0.0',
    port: process.env.PORT || 3001,
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'votre_secret_jwt_super_securise_2024',
    jwtExpiration: process.env.JWT_EXPIRATION || '24h',
    uploadDir: path.join(__dirname, '../../uploads'),
    backupDir: path.join(__dirname, '../../backups'),
    maxFileSize: 10 * 1024 * 1024,
  },
  database: {
    host: process.env.DB_HOST || 'db',
    port: process.env.DB_PORT || 3306,
    name: process.env.DB_NAME || 'formateurs_db',
    user: process.env.DB_USER || 'formateurs_user',
    password: process.env.DB_PASSWORD || 'formateurs_password_2024',
    dialect: 'mysql',
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
    logging: process.env.NODE_ENV === 'development' ? console.log : false
  },
  ldap: {
    enabled: process.env.LDAP_ENABLED === 'true',
    url: process.env.LDAP_URL || 'ldap://ldap.example.com:389',
    baseDN: process.env.LDAP_BASE_DN || 'dc=example,dc=com',
    bindDN: process.env.LDAP_BIND_DN || '',
    bindPassword: process.env.LDAP_BIND_PASSWORD || '',
    searchFilter: process.env.LDAP_SEARCH_FILTER || '(uid={{username}})'
  },
  pagination: { defaultLimit: 20, maxLimit: 100 },
  rateLimit: { windowMs: 15 * 60 * 1000, max: 100 }
};
