const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { User } = require('../models');
const { asyncHandler, AppError } = require('../middleware/errorHandler');

const generateToken = (userId) => jwt.sign({ userId }, config.app.jwtSecret, { expiresIn: config.app.jwtExpiration });

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Email et mot de passe requis', 400);

  const user = await User.findOne({ where: { email: email.toLowerCase() } });
  if (!user || !user.isActive) throw new AppError('Identifiants invalides', 401);

  const isValid = await user.validatePassword(password);
  if (!isValid) throw new AppError('Identifiants invalides', 401);

  await user.update({ lastLogin: new Date() });
  res.json({ success: true, data: { user: user.toJSON(), token: generateToken(user.id) } });
});

const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName } = req.body;
  if (!email || !password || !firstName || !lastName) throw new AppError('Tous les champs requis', 400);

  const existing = await User.findOne({ where: { email: email.toLowerCase() } });
  if (existing) throw new AppError('Email déjà utilisé', 400);

  const user = await User.create({ email: email.toLowerCase(), password, firstName, lastName, role: 'viewer' });
  res.status(201).json({ success: true, data: { user: user.toJSON(), token: generateToken(user.id) } });
});

const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user.toJSON() });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName } = req.body;
  await req.user.update({ firstName: firstName || req.user.firstName, lastName: lastName || req.user.lastName });
  res.json({ success: true, data: req.user.toJSON() });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Mots de passe requis', 400);

  const isValid = await req.user.validatePassword(currentPassword);
  if (!isValid) throw new AppError('Mot de passe actuel incorrect', 401);

  await req.user.update({ password: newPassword });
  res.json({ success: true, message: 'Mot de passe modifié' });
});

module.exports = { login, register, getProfile, updateProfile, changePassword };
