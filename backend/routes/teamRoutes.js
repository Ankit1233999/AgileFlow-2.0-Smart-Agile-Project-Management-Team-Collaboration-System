const express = require('express');
const router = express.Router();
const { getTeams, createOrAddTeamMember } = require('../controllers/teamController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getTeams).post(createOrAddTeamMember);

module.exports = router;
