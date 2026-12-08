const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');

const DB_FILE = path.join(__dirname, '..', '.virtual-db.json');

const isVirtualMode = () => mongoose.connection.readyState !== 1;

const genId = () => crypto.randomBytes(12).toString('hex');

const defaultData = () => ({
  users: [],
  projects: [],
  tasks: [],
  teams: [],
});

const readDB = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return defaultData();
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return { ...defaultData(), ...JSON.parse(raw) };
  } catch {
    return defaultData();
  }
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
};

module.exports = {
  isVirtualMode,
  genId,
  readDB,
  writeDB,
};
