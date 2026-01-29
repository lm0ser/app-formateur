const { Op, fn, col, literal } = require('sequelize');
const { Trainer, ContractType, Department, Skill, Session, sequelize } = require('../models');
const { asyncHandler } = require('../middleware/errorHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const trainerStats = await Trainer.findAll({
    attributes: [
      [fn('COUNT', col('id')), 'total'],
      [fn('SUM', literal("CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END")), 'active'],
      [fn('SUM', literal("CASE WHEN status = 'INACTIVE' THEN 1 ELSE 0 END")), 'inactive'],
      [fn('SUM', literal("CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END")), 'pending']
    ],
    raw: true
  });

  const hoursStats = await Trainer.findAll({
    attributes: [
      [fn('SUM', col('totalHoursAllocated')), 'totalAllocated'],
      [fn('SUM', col('hoursUsed')), 'totalUsed'],
      [fn('AVG', col('hourlyRate')), 'avgHourlyRate']
    ],
    where: { status: 'ACTIVE' },
    raw: true
  });

  const contractTypeStats = await Trainer.findAll({
    attributes: ['contractTypeId', [fn('COUNT', col('Trainer.id')), 'count']],
    include: [{ model: ContractType, as: 'contractType', attributes: ['code', 'name', 'color'] }],
    group: ['contractTypeId', 'contractType.id'],
    raw: true, nest: true
  });

  const departmentStats = await sequelize.query(`
    SELECT d.id, d.code, d.name, d.color, COUNT(DISTINCT td.trainer_id) as trainerCount,
    COALESCE(SUM(td.hours_allocated), 0) as hoursAllocated, COALESCE(SUM(td.hours_used), 0) as hoursUsed
    FROM departments d LEFT JOIN trainer_departments td ON d.id = td.department_id
    GROUP BY d.id ORDER BY trainerCount DESC
  `, { type: sequelize.QueryTypes.SELECT });

  const topSkills = await sequelize.query(`
    SELECT s.id, s.name, s.category, s.color, COUNT(ts.trainer_id) as trainerCount
    FROM skills s LEFT JOIN trainer_skills ts ON s.id = ts.skill_id
    GROUP BY s.id ORDER BY trainerCount DESC LIMIT 10
  `, { type: sequelize.QueryTypes.SELECT });

  const monthlyTrend = await sequelize.query(`
    SELECT DATE_FORMAT(date, '%Y-%m') as month, SUM(hours) as totalHours, COUNT(*) as sessionCount
    FROM sessions WHERE date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) AND status = 'completed'
    GROUP BY month ORDER BY month ASC
  `, { type: sequelize.QueryTypes.SELECT });

  res.json({
    success: true,
    data: {
      trainers: {
        total: parseInt(trainerStats[0]?.total) || 0,
        active: parseInt(trainerStats[0]?.active) || 0,
        inactive: parseInt(trainerStats[0]?.inactive) || 0,
        pending: parseInt(trainerStats[0]?.pending) || 0
      },
      hours: {
        totalAllocated: parseFloat(hoursStats[0]?.totalAllocated) || 0,
        totalUsed: parseFloat(hoursStats[0]?.totalUsed) || 0,
        avgHourlyRate: parseFloat(hoursStats[0]?.avgHourlyRate) || 0
      },
      sessions: { total: 0, totalHours: 0 },
      byContractType: contractTypeStats,
      byDepartment: departmentStats,
      topSkills,
      monthlyTrend
    }
  });
});

const getTrainerStats = asyncHandler(async (req, res) => {
  const trainer = await Trainer.findByPk(req.params.id, {
    include: [{ model: ContractType, as: 'contractType' }, { model: Department, as: 'departments' }, { model: Skill, as: 'skills' }]
  });
  if (!trainer) return res.status(404).json({ success: false, message: 'Formateur non trouvé' });

  const hoursPercent = trainer.totalHoursAllocated > 0 ? Math.round((trainer.hoursUsed / trainer.totalHoursAllocated) * 100) : 0;

  res.json({
    success: true,
    data: {
      trainer,
      stats: {
        hoursAllocated: parseFloat(trainer.totalHoursAllocated) || 0,
        hoursUsed: parseFloat(trainer.hoursUsed) || 0,
        hoursRemaining: (parseFloat(trainer.totalHoursAllocated) || 0) - (parseFloat(trainer.hoursUsed) || 0),
        hoursUsagePercent: hoursPercent,
        totalEarnings: parseFloat(trainer.hoursUsed) * parseFloat(trainer.hourlyRate || 0)
      }
    }
  });
});

module.exports = { getDashboardStats, getTrainerStats };
