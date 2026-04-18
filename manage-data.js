require('dotenv').config();
require('dns').setServers(['8.8.8.8', '8.8.4.4']); // Keep DNS fix active for script as well
const mongoose = require('mongoose');
const Problem = require('./models/Problem');
const Revision = require('./models/Revision');
const BotState = require('./models/BotState');
const { addProblem } = require('./services/problemService');
const { subDays } = require('date-fns');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected.');

    const command = process.argv[2];

    if (command === 'clear') {
      await Problem.deleteMany({});
      await Revision.deleteMany({});
      await BotState.deleteMany({});
      console.log('🗑️  All data (problems, revisions, and bot states) have been cleared successfully!');
    } else if (command === 'seed') {
      console.log('Seeding data...');
      // 1. Add sample problems
      await addProblem({ name: 'Two Sum', topic: 'Arrays', difficulty: 'easy' });
      await addProblem({ name: 'Merge Intervals', topic: 'Arrays', difficulty: 'medium' });
      await addProblem({ name: 'Alien Dictionary', topic: 'Graphs', difficulty: 'hard' });

      // 2. Manipulate some revision dates so they act as "Carried Forward"
      // Grab 2 arbitrary revisions
      const revisions = await Revision.find().limit(2);
      for (const rev of revisions) {
        rev.revisionDate = subDays(new Date(), 2); // Fake that it was due 2 days ago
        await rev.save();
      }

      console.log('✅ Sample data seeded successfully!');
      console.log('Added 3 problems. Simulated carry-forward revisions to demonstrate bot behavior.');
    } else {
      console.log('⚠️ Usage: node manage-data.js [clear | seed]');
    }
  } catch (error) {
    console.error('Error running script:', error);
  } finally {
    process.exit();
  }
};

run();
