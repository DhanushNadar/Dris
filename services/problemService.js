const Problem = require('../models/Problem');
const Revision = require('../models/Revision');
const { addDays, startOfDay } = require('date-fns');

const REVISION_INTERVALS = [0, 1, 3, 7, 21];

/**
 * Adds a new problem and schedules its revisions.
 * @param {Object} problemData - { name, topic, difficulty }
 * @returns {Object} The created problem
 */
const addProblem = async (problemData) => {
  const problem = new Problem({
    name: problemData.name,
    topic: problemData.topic,
    difficulty: problemData.difficulty,
  });

  await problem.save();

  // Generate revision schedule
  const today = startOfDay(new Date());
  
  const revisions = REVISION_INTERVALS.map((interval) => ({
    problemId: problem._id,
    revisionDate: addDays(today, interval),
    status: 'PENDING',
  }));

  await Revision.insertMany(revisions);

  return problem;
};

module.exports = {
  addProblem,
};
