const express = require('express');
const bcrypt = require('bcrypt');
const { Users, Conversations } = require('../utils/db');
const router = express.Router();


router.post('/signup', async (req, res) => {
  const { fullName, email, phone, username, password } = req.body;

  if (!fullName || !email || !username || !password) {
    return res.status(400).json({ error: 'Full name, email, username, and password are required' });
  }

  try {
    const existingUser = Users.findOne(u => u.username === username || u.email === email);

    if (existingUser) {
      if (existingUser.username === username) {
        return res.status(400).json({ error: 'User already exists' });
      }
      return res.status(400).json({ error: 'Email already registered' });
    }

    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{6,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ error: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and at least 6 characters' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = Users.create({
      fullName,
      email,
      phone: phone || '',
      username,
      password: hashedPassword,
    });

    const newConversation = Conversations.create(newUser._id);

    res.status(201).json({
      message: 'User created successfully',
      userId: newUser._id,
      conversationId: newConversation._id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = Users.findOne(u => u.username === username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.status(200).json({ message: 'Login successful', userId: user._id });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
