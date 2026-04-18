const axios = require('axios');

const TELEGRAM_API_URL = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

/**
 * Send a generic message to a chat
 */
const sendMessage = async (chatId, text, replyMarkup = null) => {
  const payload = {
    chat_id: chatId,
    text: text,
    parse_mode: 'HTML',
  };

  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }

  try {
    const response = await axios.post(`${TELEGRAM_API_URL}/sendMessage`, payload);
    return response.data;
  } catch (error) {
    console.error('Error sending Telegram message:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Edit an existing message
 */
const editMessageText = async (chatId, messageId, text, replyMarkup = null) => {
  const payload = {
    chat_id: chatId,
    message_id: messageId,
    text: text,
    parse_mode: 'HTML',
  };

  if (replyMarkup) {
    payload.reply_markup = replyMarkup;
  }

  try {
    const response = await axios.post(`${TELEGRAM_API_URL}/editMessageText`, payload);
    return response.data;
  } catch (error) {
    if (error.response?.data?.description?.includes('exactly the same')) {
      return null;
    }
    console.error('Error editing Telegram message:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Answer inline callback query
 */
const answerCallbackQuery = async (callbackQueryId, text = '', showAlert = false) => {
  try {
    await axios.post(`${TELEGRAM_API_URL}/answerCallbackQuery`, {
      callback_query_id: callbackQueryId,
      text: text,
      show_alert: showAlert,
    });
  } catch (error) {
    console.error('Error answering callback query:', error.response?.data || error.message);
  }
};

module.exports = {
  sendMessage,
  editMessageText,
  answerCallbackQuery,
};
