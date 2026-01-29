const { User, ContractType, Department, Skill, sequelize } = require('../models');

const seedData = async () => {
  console.log('🌱 Seed des données...');

  // Admin
  const [admin] = await User.findOrCreate({
    where: { email: 'admin@universite.fr' },
    defaults: { email: 'admin@universite.fr', password: 'Admin123!', firstName: 'Admin', lastName: 'Système', role: 'admin' }
  });

  // Contract Types
  const contractTypes = [
    { code: 'CDI', name: 'CDI', maxHoursAllowed: null, defaultHourlyRate: 45, color: '#10B981', sortOrder: 1 },
    { code: 'CDD', name: 'CDD', maxHoursAllowed: 1607, defaultHourlyRate: 42, color: '#3B82F6', sortOrder: 2 },
    { code: 'CDDU', name: 'CDDU', maxHoursAllowed: 700, defaultHourlyRate: 50, color: '#8B5CF6', sortOrder: 3 },
    { code: 'VACATION', name: 'Vacataire', maxHoursAllowed: 187, defaultHourlyRate: 55, color: '#F59E0B', sortOrder: 4 },
    { code: 'AUTO', name: 'Auto-entrepreneur', maxHoursAllowed: null, defaultHourlyRate: 60, color: '#EC4899', sortOrder: 5 }
  ];
  for (const ct of contractTypes) await ContractType.findOrCreate({ where: { code: ct.code }, defaults: ct });

  // Departments
  const departments = [
    { code: 'INFO', name: 'Informatique', faculty: 'Sciences', color: '#3B82F6' },
    { code: 'MATH', name: 'Mathématiques', faculty: 'Sciences', color: '#10B981' },
    { code: 'PHYS', name: 'Physique', faculty: 'Sciences', color: '#6366F1' },
    { code: 'ECO', name: 'Économie', faculty: 'Économie', color: '#EF4444' },
    { code: 'DROIT', name: 'Droit', faculty: 'Droit', color: '#8B5CF6' },
    { code: 'LANG', name: 'Langues', faculty: 'Lettres', color: '#EC4899' }
  ];
  for (const [i, d] of departments.entries()) await Department.findOrCreate({ where: { code: d.code }, defaults: { ...d, budgetAllocated: 50000, sortOrder: i } });

  // Skills
  const skills = [
    { name: 'JavaScript', category: 'Informatique', color: '#F7DF1E' },
    { name: 'Python', category: 'Informatique', color: '#3776AB' },
    { name: 'Java', category: 'Informatique', color: '#ED8B00' },
    { name: 'SQL', category: 'Informatique', color: '#4479A1' },
    { name: 'React', category: 'Informatique', color: '#61DAFB' },
    { name: 'Anglais', category: 'Langues', color: '#012169' },
    { name: 'Espagnol', category: 'Langues', color: '#C60B1E' },
    { name: 'Gestion de projet', category: 'Management', color: '#9333EA' },
    { name: 'Communication', category: 'Management', color: '#A855F7' },
    { name: 'Statistiques', category: 'Sciences', color: '#059669' }
  ];
  for (const s of skills) await Skill.findOrCreate({ where: { name: s.name, category: s.category }, defaults: s });

  console.log('✅ Seed terminé!');
  console.log('📧 Login: admin@universite.fr / Admin123!');
};

if (require.main === module) {
  const { testConnection } = require('../config/database');
  (async () => {
    await testConnection();
    await sequelize.sync({ alter: true });
    await seedData();
    process.exit(0);
  })().catch(e => { console.error(e); process.exit(1); });
}

module.exports = seedData;
