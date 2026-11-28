// Adds skills, one admin and three demo students. Safe to run more than once.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Skill = require('./models/Skill');

const skills = [
  ['JavaScript', 'Programming'],
  ['Python', 'Programming'],
  ['Guitar', 'Music'],
  ['Photography', 'Creative'],
  ['Public Speaking', 'Communication'],
  ['Spanish', 'Language'],
  ['Graphic Design', 'Creative'],
  ['Cooking', 'Life Skills'],
];

async function upsertUser({ email, password, ...rest }) {
  if (await User.exists({ email: email.toLowerCase() })) return;
  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ email, passwordHash, ...rest });
}

async function seed() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');

  await connectDB();

  const id = {};
  for (const [name, category] of skills) {
    const key = name.toLowerCase();
    const skill = (await Skill.findOne({ key })) || (await Skill.create({ name, category }));
    id[name] = skill._id;
  }

  await upsertUser({ name: 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });

  // Asha and Ravi are a perfect match. Meera is not a match for either.
  await upsertUser({
    name: 'Asha', email: 'asha@skillswap.test', password: 'Student@123',
    bio: 'Second year student who loves web development.',
    skillsOffered: [id.JavaScript], skillsWanted: [id.Guitar],
  });
  await upsertUser({
    name: 'Ravi', email: 'ravi@skillswap.test', password: 'Student@123',
    bio: 'Guitarist, trying to learn to code.',
    skillsOffered: [id.Guitar], skillsWanted: [id.JavaScript],
  });
  await upsertUser({
    name: 'Meera', email: 'meera@skillswap.test', password: 'Student@123',
    bio: 'Photography club member.',
    skillsOffered: [id.Photography], skillsWanted: [id.Spanish],
  });

  console.log('Seed complete');
}

seed()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
