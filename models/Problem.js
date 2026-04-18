const mongoose = require('mongoose');

const ProblemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  topic: {
    type: String,
    trim: true,
  },
  difficulty: {
    type: String,
    lowercase: true,
  },
  solvedDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Problem', ProblemSchema);
