const BotState = require('../models/BotState');
const { addProblem } = require('../services/problemService');
const { getPendingRevisions, markRevisionsAsDone } = require('../services/revisionService');
const { sendMessage, editMessageText, answerCallbackQuery } = require('../services/telegramService');
const mongoose = require('mongoose');

const handleWebhook = async (req, res) => {
  const { message, callback_query } = req.body;

  try {
    if (callback_query) {
      await handleCallbackQuery(callback_query);
    } else if (message) {
      await handleMessage(message);
    }
  } catch (error) {
    console.error('Webhook error:', error);
  }

  // Always acknowledge telegram to stop retries
  res.status(200).send('OK');
};

const handleCallbackQuery = async (query) => {
  const { data, message, from } = query;
  const chatId = message.chat.id;
  const userId = from.id.toString();

  // Acknowledge query immediately
  await answerCallbackQuery(query.id);

  if (data === 'action_not_today') {
    await editMessageText(chatId, message.message_id, '<i>Will remind you again tomorrow! 😴</i>');
    return;
  }

  if (data === 'action_add_problem') {
    await BotState.findOneAndUpdate(
      { userId },
      { step: 'WAITING_NAME', tempData: {} },
      { upsert: true }
    );
    await sendMessage(chatId, '📝 <b>Enter Problem Name:</b>');
    return;
  }

  if (data === 'action_ok') {
    // Fetch pending revisions for selecting
    const revisions = await getPendingRevisions();
    
    if (revisions.length === 0) {
      await editMessageText(chatId, message.message_id, '<i>No pending revisions! 🎉</i>');
      return;
    }

    // Initialize selecting state
    const revIds = revisions.map(r => r._id.toString());
    await BotState.findOneAndUpdate(
      { userId },
      { 
        step: 'SELECTING_REVISIONS', 
        tempData: { pendingTaskIds: revIds, selectedIds: [] } 
      },
      { upsert: true }
    );

    const keyboard = buildChecklistKeyboard(revisions, []);
    await editMessageText(chatId, message.message_id, '<b>Select the problems you have revised:</b>', keyboard);
    return;
  }

  if (data.startsWith('toggle_')) {
    const revId = data.split('_')[1];
    const state = await BotState.findOne({ userId, step: 'SELECTING_REVISIONS' });
    
    if (!state) return;

    const { selectedIds, pendingTaskIds } = state.tempData;
    const isSelected = selectedIds.includes(revId);
    
    const newSelectedIds = isSelected 
      ? selectedIds.filter(id => id !== revId)
      : [...selectedIds, revId];

    await BotState.updateOne({ userId }, { 'tempData.selectedIds': newSelectedIds });

    // Fetch revision details to rebuild keyboard properly
    const revisions = await getPendingRevisions();
    // Filter matching exactly what they had? For simplicity just re-fetch all pending.
    // In production we might map them from db again correctly.
    const keyboard = buildChecklistKeyboard(revisions, newSelectedIds);
    await editMessageText(chatId, message.message_id, '<b>Select the problems you have revised:</b>', keyboard);
    return;
  }

  if (data === 'action_submit_revisions') {
    const state = await BotState.findOne({ userId, step: 'SELECTING_REVISIONS' });
    if (!state) return;

    if (state.tempData.selectedIds.length > 0) {
      await markRevisionsAsDone(state.tempData.selectedIds);
      await editMessageText(chatId, message.message_id, `✅ Marked ${state.tempData.selectedIds.length} tasks as DONE!`);
    } else {
      await editMessageText(chatId, message.message_id, '❌ No tasks were selected.');
    }

    // Reset state
    await BotState.deleteOne({ userId });
    await sendDefaultMenu(chatId);
    return;
  }
};

const handleMessage = async (message) => {
  if (!message.text) return;

  const chatId = message.chat.id;
  const userId = message.from.id.toString();
  const text = message.text.trim();

  // If user sends /start
  if (text === '/start') {
    await sendMessage(chatId, 'Welcome to DRIS! 🚀 The system will automatically send you daily revision tasks.');
    await sendDefaultMenu(chatId);
    return;
  }

  // Handle Add Problem State Machine
  const state = await BotState.findOne({ userId });
  if (!state || state.step === 'IDLE' || state.step === 'SELECTING_REVISIONS') {
    await sendDefaultMenu(chatId);
    return;
  }

  if (state.step === 'WAITING_NAME') {
    try {
      await addProblem({
        name: text,
        topic: 'Pending AI',
        difficulty: 'medium',
      });

      await sendMessage(chatId, `✅ <b>Problem added and scheduled for revision!</b>`);
    } catch (e) {
      console.error('Add Problem Error:', e);
      await sendMessage(chatId, '❌ Failed to add problem due to internal error.');
    }

    await BotState.deleteOne({ userId });
    await sendDefaultMenu(chatId);
    return;
  }
};

const sendDefaultMenu = async (chatId) => {
  const pendingRevisions = await getPendingRevisions();
  const keyboard = {
    inline_keyboard: [
      [{ text: '➕ Add Problem', callback_data: 'action_add_problem' }]
    ]
  };

  if (pendingRevisions.length > 0) {
    keyboard.inline_keyboard.unshift([
      { text: `📝 Review Pending Tasks (${pendingRevisions.length})`, callback_data: 'action_ok' }
    ]);
  }

  await sendMessage(chatId, 'What would you like to do?', keyboard);
};

const buildChecklistKeyboard = (revisions, selectedIds) => {
  const inline_keyboard = [];

  revisions.forEach(rev => {
    const isChecked = selectedIds.includes(rev._id.toString());
    const label = `${isChecked ? '☑' : '☐'} ${rev.problemId.name}`;
    inline_keyboard.push([{ text: label, callback_data: `toggle_${rev._id}` }]);
  });

  inline_keyboard.push([{ text: '✅ Submit', callback_data: 'action_submit_revisions' }]);

  return { inline_keyboard };
};

module.exports = {
  handleWebhook,
};
