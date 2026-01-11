const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profilePhoto: { type: String }, // Optional - stores file path
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
