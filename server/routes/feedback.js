const router = require('express').Router();
const SwapRequest = require('../models/SwapRequest');
const Feedback = require('../models/Feedback');
const httpError = require('../utils/httpError');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('user'));

router.post('/', async (req, res) => {
  const { swapId, rating, comment } = req.body || {};
  if (typeof swapId !== 'string' || !swapId) throw httpError(400, 'Session id is required');

  const swap = await SwapRequest.findById(swapId);
  if (!swap) throw httpError(404, 'Session not found');

  const me = req.user._id.toString();
  const isSender = swap.from.toString() === me;
  const isReceiver = swap.to.toString() === me;
  if (!isSender && !isReceiver) throw httpError(403, 'You were not part of this session');
  if (swap.status !== 'completed') throw httpError(400, 'Complete the session first');

  // The receiver of the feedback is worked out on the server
  const feedback = await Feedback.create({
    swap: swap._id,
    from: req.user._id,
    to: isSender ? swap.to : swap.from,
    rating,
    comment,
  });
  res.status(201).json(feedback);
});

module.exports = router;
