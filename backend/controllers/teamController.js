const Team = require('../models/Team');
const User = require('../models/User');

// @desc    Get all teams for logged-in user
// @route   GET /api/teams
const getTeams = async (req, res, next) => {
  try {
    const teams = await Team.find({ owner: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(teams);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a team or add a member to the default team
// @route   POST /api/teams
const createOrAddTeamMember = async (req, res, next) => {
  try {
    const { teamName, members, name, email, role } = req.body;

    // Support adding a single member directly from the Team UI
    if (name && email) {
      const matchedUser = await User.findOne({ email: email.toLowerCase() });
      const newMember = {
        user: matchedUser ? matchedUser._id : null,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        role: role || 'Developer',
      };

      let team = await Team.findOne({ owner: req.user._id });
      if (!team) {
        team = await Team.create({
          teamName: teamName || 'My Project Team',
          owner: req.user._id,
          members: [newMember],
        });
      } else {
        team.members.push(newMember);
        await team.save();
      }

      return res.status(201).json(team);
    }

    if (!teamName) {
      res.status(400);
      throw new Error('Team name or member details are required');
    }

    const team = await Team.create({
      teamName: teamName.trim(),
      owner: req.user._id,
      members: Array.isArray(members) ? members : [],
    });

    res.status(201).json(team);
  } catch (error) {
    next(error);
  }
};

module.exports = { getTeams, createOrAddTeamMember };
