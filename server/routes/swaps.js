const router = require('express').Router();
const User = require('../models/User');
const SwapRequest = require('../models/SwapRequest');
const Feedback = require('../models/Feedback');
const httpError = require('../utils/httpError');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('user'));

// All requests I sent or received
router.get('/', async (req, res) => {
  const me = req.user._id;
  const swaps = await SwapRequest.find({ $or: [{ from: me }, { to: me }] })
    .populate('from to', 'name email')
    .populate('skillOffered skillWanted', 'name')
    .sort('-createdAt');

  const mine = await Feedback.find({ from: me }).select('swap');
  const reviewed = new Set(mine.map((f) => f.swap.toString()));

  res.json(
    swaps.map((swap) => {
      const data = swap.toObject();
      // Emails are shared only after a request is accepted
      if (!['accepted', 'completed'].includes(data.status)) {
        if (data.from) delete data.from.email;
        if (data.to) delete data.to.email;
      }
      data.feedbackGiven = reviewed.has(swap._id.toString());
      return data;
    })
  );
});

router.post('/', async (req, res) => {
  const { to, skillOffered, skillWanted, message } = req.body || {};
  if (![to, skillOffered, skillWanted].every((v) => typeof v === 'string' && v)) {
    throw httpError(400, 'Choose a person and both skills');
  }
  if (to === req.user._id.toString()) throw httpError(400, 'You cannot swap with yourself');

  const target = await User.findOne({ _id: to, role: 'user' });
  if (!target) throw httpError(404, 'User not found');

  const has = (list, id) => list.some((item) => item.toString() === id);
  if (!has(req.user.skillsOffered, skillOffered)) {
    throw httpError(400, 'Add that skill to your offered skills first');
  }
  if (!has(target.skillsOffered, skillWanted)) {
    throw httpError(400, 'This person does not offer that skill');
  }

  const swap = await SwapRequest.create({
    from: req.user._id,
    to,
    skillOffered,
    skillWanted,
    message,
  });
  res.status(201).json(swap);
});

// Changes status only if the current status and the user are both allowed.
// Doing it in one query prevents two clicks from clashing.
async function changeStatus(id, filter, update) {
  const swap = await SwapRequest.findOneAndUpdate({ _id: id, ...filter }, update, { new: true });
  if (!swap) throw httpError(409, 'This action is not allowed for this request');
  return swap;
}

router.patch('/:id/accept', async (req, res) => {
  const filter = { to: req.user._id, status: 'pending' };
  res.json(await changeStatus(req.params.id, filter, { status: 'accepted' }));
});

router.patch('/:id/reject', async (req, res) => {
  const filter = { to: req.user._id, status: 'pending' };
  res.json(await changeStatus(req.params.id, filter, { status: 'rejected' }));
});

router.patch('/:id/complete', async (req, res) => {
  const filter = { $or: [{ from: req.user._id }, { to: req.user._id }], status: 'accepted' };
  const update = { status: 'completed', completedAt: new Date() };
  res.json(await changeStatus(req.params.id, filter, update));
});

module.exports = router;
