const bcrypt = require('bcrypt');

// Base de datos simulada de usuarios
const users = new Map();

// Crear usuario admin por defecto
users.set('admin', {
  username: 'admin',
  password: bcrypt.hashSync('admin123', 10),
  email: 'admin@tienda.com'
});

function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  res.status(401).json({ error: 'No autorizado' });
}

function register(username, password, email) {
  if (users.has(username)) {
    throw new Error('Usuario ya existe');
  }
  const hashedPassword = bcrypt.hashSync(password, 10);
  users.set(username, { username, password: hashedPassword, email });
  return { username, email };
}

function login(username, password) {
  const user = users.get(username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    throw new Error('Credenciales inválidas');
  }
  return { username: user.username, email: user.email };
}

module.exports = { requireAuth, register, login, users };