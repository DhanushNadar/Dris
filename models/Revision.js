const mongoose = require('mongoose');

const RevisionSchema = new mongoose.Schema({
  problemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true,
  },
  revisionDate: {
    type: Date,
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['PENDING', 'DONE'],
    default: 'PENDING',
    index: true,
  },
  lastNotifiedDate: {
    type: Date,
  },
});

module.exports = mongoose.model('Revision', RevisionSchema);
