const Team = require('../models/Team');
const User = require('../models/User');
const { isVirtualMode, genId, readDB, writeDB } = require('../utils/virtualStore');

// @desc    Get all teams for logged-in user
// @route   GET /api/teams
const getTeams = async (req, res, next) => {
  try {
    if (isVirtualMode()) {
      const db = readDB();
      const teams = db.teams.filter((t) => t.owner === req.user._id);
      return res.json(teams);
    }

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

    if (isVirtualMode()) {
      const db = readDB();
      if (name && email) {
        const cleanEmail = email.toLowerCase().trim();
        const matchedUser = db.users.find((u) => u.email === cleanEmail);
        const newMember = {
          _id: genId(),
          user: matchedUser ? matchedUser._id : null,
          name: name.trim(),
          email: cleanEmail,
          role: role || 'Developer',
        };

        let team = db.teams.find((t) => t.owner === req.user._id);
        if (!team) {
          team = {
            _id: genId(),
            teamName: teamName || 'My Project Team',
            owner: req.user._id,
            members: [newMember],
            createdAt: new Date().toISOString(),
          };
          db.teams.unshift(team);
        } else {
          team.members.push(newMember);
        }
        writeDB(db);
        return res.status(201).json(team);
      }

      if (!teamName) {
        res.status(400);
        throw new Error('Team name or member details are required');
      }

      const team = {
        _id: genId(),
        teamName: teamName.trim(),
        owner: req.user._id,
        members: Array.isArray(members) ? members : [],
        createdAt: new Date().toISOString(),
      };
      db.teams.unshift(team);
      writeDB(db);
      return res.status(201).json(team);
    }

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
