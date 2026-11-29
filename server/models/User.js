const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'],
    },
    // select: false keeps these out of query results unless asked for
    passwordHash: { type: String, required: true, select: false },
    refreshTokenHash: { type: String, default: null, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    bio: { type: String, trim: true, maxlength: 300, default: '' },
    skillsOffered: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
    skillsWanted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
  },
  { timestamps: true }
);

// Indexes make "search by skill" and "perfect matches" faster
userSchema.index({ skillsOffered: 1 });
userSchema.index({ skillsWanted: 1 });

module.exports = mongoose.model('User', userSchema);
