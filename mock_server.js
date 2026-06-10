import express from 'express';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

const DB_DIR = path.resolve(process.cwd(), 'mock_db');
const USERS_FILE = path.join(DB_DIR, 'users.json');

// Ensure db directory exists
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify({}), 'utf8');

const readUsers = () => {
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(raw || '{}');
  } catch (err) {
    return {};
  }
};

const writeUsers = (users) => {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
};

// POST /api/auth/signup
app.post('/api/auth/signup', (req, res) => {
  const { username, email, password } = req.body;
  if (!email || !password || !username) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  const users = readUsers();
  if (users[email]) return res.status(400).json({ message: 'Email already registered' });
  const id = Date.now().toString();
  users[email] = { id, username, email, password };
  writeUsers(users);
  return res.json({ user: { id, username, email }, token: 'mock-token' });
});

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const users = readUsers();
  const user = users[email];
  if (user && user.password === password) {
    return res.json({ user: { id: user.id, username: user.username, email: user.email }, token: 'mock-token' });
  }
  return res.status(401).json({ message: 'Invalid email or password' });
});

// POST /api/auth/forgot
app.post('/api/auth/forgot', (req, res) => {
  const { email } = req.body;
  const users = readUsers();
  if (users[email]) return res.json({ message: 'Reset link sent' });
  return res.status(404).json({ message: 'Email not found' });
});

app.listen(PORT, () => {
  console.log(`Mock server listening on http://localhost:${PORT}`);
});
