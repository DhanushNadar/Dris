const { getPendingRevisions } = require('../services/revisionService');
const { sendMessage } = require('../services/telegramService');
const mongoose = require('mongoose');
const { startOfDay, isSameDay } = require('date-fns');

/**
 * Triggered by the GitHub Actions cron job.
 * Fetches pending revisions and sends the daily summary to the Telegram user.
 */
const sendDailyRevisions = async (req, res) => {
  try {
    const revisions = await getPendingRevisions();
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!chatId) {
      return res.status(500).json({ error: 'TELEGRAM_CHAT_ID is not configured in environment.' });
    }

    if (revisions.length === 0) {
      await sendMessage(chatId, '🌅 Good Morning!\n\nNo pending revisions for today! Relax and learn something new! 🎉');
      return res.status(200).json({ message: 'No pending tasks, sent zero state array.' });
    }

    let messageText = '🌅 Good Morning!\n\n📌 <b>Pending Revisions:</b>\n\n';
    const today = startOfDay(new Date());

    revisions.forEach((rev) => {
      // Determine label
      const revisionDay = startOfDay(new Date(rev.revisionDate));
      const label = isSameDay(revisionDay, today) ? '(New)' : '🔁 (Carried Forward)';
      messageText += `☐ ${rev.problemId.name} ${label}\n`;
    });

    messageText += `\n<i>⚠️ You have ${revisions.length} pending revisions</i>`;

    // Keyboard
    const keyboard = {
      inline_keyboard: [
        [
          { text: '✅ OK', callback_data: 'action_ok' },
          { text: '❌ Not Today', callback_data: 'action_not_today' }
        ],
        [
          { text: '➕ Add Problem', callback_data: 'action_add_problem' }
        ]
      ]
    };

    await sendMessage(chatId, messageText, keyboard);

    return res.status(200).json({ message: 'Daily reminder sent successfully.', count: revisions.length });
  } catch (error) {
    console.error('Error sending daily revisions:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};

module.exports = {
  sendDailyRevisions,
};
