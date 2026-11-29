const mongoose = require('mongoose');

const { ObjectId } = mongoose.Schema.Types;

const swapSchema = new mongoose.Schema(
  {
    from: { type: ObjectId, ref: 'User', required: true },
    to: { type: ObjectId, ref: 'User', required: true },
    skillOffered: { type: ObjectId, ref: 'Skill', required: true }, // sender teaches
    skillWanted: { type: ObjectId, ref: 'Skill', required: true }, // sender learns
    message: { type: String, trim: true, maxlength: 300, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed'],
      default: 'pending',
    },
    completedAt: Date,
  },
  { timestamps: true }
);

// The database itself blocks duplicate pending requests
swapSchema.index(
  { from: 1, to: 1, skillOffered: 1, skillWanted: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);

module.exports = mongoose.model('SwapRequest', swapSchema);
