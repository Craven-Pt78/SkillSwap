const router = require('express').Router();
const User = require('../models/User');
const Skill = require('../models/Skill');
const Feedback = require('../models/Feedback');
const httpError = require('../utils/httpError');
const { requireAuth } = require('../middleware/auth');
const { withRatings } = require('../utils/ratings');

const PUBLIC_FIELDS = 'name bio skillsOffered skillsWanted';

router.use(requireAuth);

router.get('/me', async (req, res) => {
  await req.user.populate('skillsOffered skillsWanted', 'name');
  res.json(req.user);
});

router.put('/me', async (req, res) => {
  const { name, bio, skillsOffered, skillsWanted } = req.body || {};

  for (const list of [skillsOffered, skillsWanted]) {
    if (!Array.isArray(list)) throw httpError(400, 'Skills must be lists');
  }
  if (skillsOffered.some((id) => skillsWanted.includes(id))) {
    throw httpError(400, 'A skill cannot be both offered and wanted');
  }
  const ids = [...new Set([...skillsOffered, ...skillsWanted])];
  if ((await Skill.countDocuments({ _id: { $in: ids } })) !== ids.length) {
    throw httpError(400, 'Unknown skill selected');
  }

  req.user.set({
    name,
    bio,
    skillsOffered: [...new Set(skillsOffered)],
    skillsWanted: [...new Set(skillsWanted)],
  });
  await req.user.save();
  await req.user.populate('skillsOffered skillsWanted', 'name');
  res.json(req.user);
});

// UNIQUE TWIST: people who offer what I want AND want what I offer
router.get('/matches', async (req, res) => {
  const me = req.user;
  const matches = await User.find({
    _id: { $ne: me._id },
    role: 'user',
    skillsOffered: { $in: me.skillsWanted },
    skillsWanted: { $in: me.skillsOffered },
  })
    .select(PUBLIC_FIELDS)
    .populate('skillsOffered skillsWanted', 'name');

  res.json(await withRatings(matches));
});

// Search people by the skill they offer: /api/users/search?skill=gui
router.get('/search', async (req, res) => {
  const text = typeof req.query.skill === 'string' ? req.query.skill.trim() : '';
  const filter = { _id: { $ne: req.user._id }, role: 'user' };

  if (text) {
    // escape special characters so the input is treated as plain text
    const safe = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const skills = await Skill.find({ name: new RegExp(safe, 'i') }).select('_id');
    filter.skillsOffered = { $in: skills.map((s) => s._id) };
  }

  const users = await User.find(filter)
    .select(PUBLIC_FIELDS)
    .populate('skillsOffered skillsWanted', 'name')
    .sort('name')
    .limit(50);

  res.json(await withRatings(users));
});

// Keep this last, otherwise "/:id" would capture "/matches" and "/search"
router.get('/:id', async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'user' })
    .select(PUBLIC_FIELDS)
    .populate('skillsOffered skillsWanted', 'name');
  if (!user) throw httpError(404, 'User not found');

  const [withStats] = await withRatings([user]);
  const feedback = await Feedback.find({ to: user._id })
    .populate('from', 'name')
    .sort('-createdAt');
  res.json({ user: withStats, feedback });
});

module.exports = router;
