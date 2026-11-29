const router = require('express').Router();
const User = require('../models/User');
const Skill = require('../models/Skill');
const SwapRequest = require('../models/SwapRequest');
const Feedback = require('../models/Feedback');
const httpError = require('../utils/httpError');
const { requireAuth, requireRole } = require('../middleware/auth');

// RBAC: every route in this file needs a logged-in admin
router.use(requireAuth, requireRole('admin'));

router.get('/stats', async (req, res) => {
  const [users, skills, swaps, completed, feedback] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Skill.countDocuments(),
    SwapRequest.countDocuments(),
    SwapRequest.countDocuments({ status: 'completed' }),
    Feedback.countDocuments(),
  ]);
  res.json({ users, skills, swaps, completed, feedback });
});

router.get('/users', async (req, res) => {
  res.json(await User.find().select('name email role createdAt').sort('name'));
});

router.delete('/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw httpError(404, 'User not found');
  if (user.role === 'admin') throw httpError(400, 'Admin accounts cannot be deleted');

  const involved = { $or: [{ from: user._id }, { to: user._id }] };
  await Feedback.deleteMany(involved);
  await SwapRequest.deleteMany(involved);
  await user.deleteOne();
  res.json({ message: 'User deleted' });
});

router.post('/skills', async (req, res) => {
  const { name, category } = req.body || {};
  if (typeof name !== 'string' || !name.trim()) throw httpError(400, 'Skill name is required');
  const skill = await Skill.create({ name, category: category || undefined });
  res.status(201).json(skill);
});

router.delete('/skills/:id', async (req, res) => {
  const skill = await Skill.findById(req.params.id);
  if (!skill) throw httpError(404, 'Skill not found');

  const used = await SwapRequest.exists({
    $or: [{ skillOffered: skill._id }, { skillWanted: skill._id }],
  });
  if (used) throw httpError(409, 'Skill is used in swap requests and cannot be deleted');

  await User.updateMany({}, { $pull: { skillsOffered: skill._id, skillsWanted: skill._id } });
  await skill.deleteOne();
  res.json({ message: 'Skill deleted' });
});

module.exports = router;
