const Feedback = require('../models/Feedback');

// Adds averageRating and ratingCount to a list of users
async function withRatings(users) {
  const stats = await Feedback.aggregate([
    { $match: { to: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$to', average: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const byId = new Map(stats.map((s) => [s._id.toString(), s]));

  return users.map((user) => {
    const s = byId.get(user._id.toString());
    return {
      ...user.toObject(),
      averageRating: s ? Math.round(s.average * 10) / 10 : null,
      ratingCount: s ? s.count : 0,
    };
  });
}

module.exports = { withRatings };
