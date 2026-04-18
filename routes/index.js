const express = require('express');
const { handleWebhook } = require('../controllers/webhookController');
const { sendDailyRevisions } = require('../controllers/revisionController');

const router = express.Router();

// Required endpoints
router.post('/telegram-webhook', handleWebhook);
router.get('/today-revisions', sendDailyRevisions);

// Optional REST endpoint (as requested but webhook is primary)
const { addProblem } = require('../services/problemService');
router.post('/add-problem', async (req, res) => {
  try {
    const problem = await addProblem(req.body);
    return res.status(201).json({ success: true, problem });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Update status (REST alternative)
const { markRevisionsAsDone } = require('../services/revisionService');
router.post('/update-status', async (req, res) => {
  const { revisionIds } = req.body;
  try {
    const result = await markRevisionsAsDone(revisionIds);
    return res.json({ success: true, result });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
