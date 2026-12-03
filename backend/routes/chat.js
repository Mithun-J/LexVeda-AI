const express = require('express');
const { Conversations } = require('../utils/db');

const router = express.Router();

router.get('/conversations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const conversation = Conversations.findByUserId(userId);

    if (!conversation) {
      return res.status(200).json([]);
    }

    res.status(200).json(conversation.messages);
  } catch (error) {
    console.error('Error fetching conversation:', error);
    res.status(500).json({ error: 'Failed to fetch conversation' });
  }
});

router.post('/conversations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: 'Messages must be provided as an array'
      });
    }

    const updated = Conversations.upsertMessages(userId, messages);
    res.status(200).json(updated.messages);
  } catch (error) {
    console.error('Error saving conversation:', error);
    res.status(500).json({ error: 'Failed to save conversation' });
  }
});

router.post('/conversations/:userId/clear', async (req, res) => {
  try {
    const { userId } = req.params;
    Conversations.clearMessages(userId);
    res.status(200).json({ message: 'Conversation cleared successfully' });
  } catch (error) {
    console.error('Error clearing conversation:', error);
    res.status(500).json({ error: 'Failed to clear conversation' });
  }
});

module.exports = router;