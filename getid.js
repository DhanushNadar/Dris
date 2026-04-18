require('dotenv').config();
const axios = require('axios');

const TELEGRAM_API_URL = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

async function getChatId() {
  try {
    const res = await axios.get(`${TELEGRAM_API_URL}/getUpdates`);
    const updates = res.data.result;
    if (updates.length === 0) {
      console.log('No messages found! Please send a random message to your bot on Telegram first, then run this script again.');
      return;
    }
    const lastUpdate = updates[updates.length - 1];
    if (lastUpdate.message) {
      console.log(`✅ Success! Your TELEGRAM_CHAT_ID is: ${lastUpdate.message.chat.id}`);
      console.log(`Add this ID into your .env file!`);
    } else {
        console.log('Got an update, but not a standard message. Try sending a normal text message to your bot.');
    }
  } catch (err) {
    console.error('Error fetching updates:', err.message);
  }
}

getChatId();
