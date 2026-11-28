const mongoose = require('mongoose');

const { ObjectId } = mongoose.Schema.Types;

const feedbackSchema = new mongoose.Schema(
  {
    swap: { type: ObjectId, ref: 'SwapRequest', required: true },
    from: { type: ObjectId, ref: 'User', required: true },
    to: { type: ObjectId, ref: 'User', required: true },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: { validator: Number.isInteger, message: 'Rating must be a whole number' },
    },
    comment: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

// One feedback per person per session
feedbackSchema.index({ swap: 1, from: 1 }, { unique: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
