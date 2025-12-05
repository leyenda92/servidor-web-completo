const express = require('express');
const router = express.Router();
const { register, login } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    const user = register(username, password, email);
    res.json({ message: 'Usuario registrado', user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = login(username, password);
    req.session.userId = user.username;
    res.json({ message: 'Login exitoso', user });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logout exitoso' });
});

router.get('/me', (req, res) => {
  if (req.session && req.session.userId) {
    res.json({ username: req.session.userId });
  } else {
    res.status(401).json({ error: 'No autenticado' });
  }
});

module.exports = router;