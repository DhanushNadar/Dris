const mongoose = require('mongoose');

const BotStateSchema = new mongoose.Schema({
  userId: {
    type: String, // Telegram user ID
    required: true,
    unique: true,
  },
  step: {
    type: String,
    enum: ['WAITING_NAME', 'WAITING_TOPIC', 'WAITING_DIFFICULTY', 'IDLE'],
    default: 'IDLE',
  },
  tempData: {
    type: Object,
    default: {},
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Auto-delete state if it gets stuck for more than 1 hour (Optional but good practice)
BotStateSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 3600 });

module.exports = mongoose.model('BotState', BotStateSchema);
