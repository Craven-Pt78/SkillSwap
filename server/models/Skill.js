const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    // lowercase copy, so "Guitar" and "guitar" cannot both exist
    key: { type: String, required: true, unique: true },
    category: { type: String, trim: true, maxlength: 40, default: 'General' },
  },
  { timestamps: true }
);

skillSchema.pre('validate', function () {
  if (this.name) this.key = this.name.trim().toLowerCase();
});

module.exports = mongoose.model('Skill', skillSchema);
