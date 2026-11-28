const router = require('express').Router();
const Skill = require('../models/Skill');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, async (req, res) => {
  res.json(await Skill.find().sort('name'));
});

module.exports = router;
