const Revision = require('../models/Revision');
const { startOfDay } = require('date-fns');

/**
 * Get all pending revisions due today or earlier (Carry forward logic)
 * @returns {Array} List of revisions populated with problem details
 */
const getPendingRevisions = async () => {
  const today = startOfDay(new Date());
  
  // Rule: status != DONE AND revisionDate <= TODAY
  // This automatically carries forward ignored tasks without changing their revisionDate
  const revisions = await Revision.find({
    status: 'PENDING',
    revisionDate: { $lte: today },
  }).populate('problemId').sort({ revisionDate: 1 });

  return revisions;
};

/**
 * Mark a list of revision IDs as DONE
 * @param {Array<String>} revisionIds - Array of revision ObjectIds
 */
const markRevisionsAsDone = async (revisionIds) => {
  if (!revisionIds || revisionIds.length === 0) return { modifiedCount: 0 };
  
  const result = await Revision.updateMany(
    { _id: { $in: revisionIds } },
    { $set: { status: 'DONE' } }
  );

  return result;
};

module.exports = {
  getPendingRevisions,
  markRevisionsAsDone,
};
