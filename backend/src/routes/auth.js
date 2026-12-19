import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_EXPIRES_IN, JWT_SECRET } from '../config.js';
import { db, sanitizeUser, serializeSkills } from '../db.js';
import { authenticate } from '../middleware/auth.js';
import { resumeUpload } from '../middleware/upload.js';

const router = Router();

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

router.post('/register', (req, res) => {
  const { name, email, password, role = 'seeker', company_name = '' } = req.body || {};

  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Full name is required' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Valid email address is required' });
  }
  if (!password || password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 6 characters long' });
  }
  if (!['seeker', 'employer'].includes(role)) {
    return res.status(400).json({ error: 'Role must be seeker or employer' });
  }
  if (role === 'employer' && !company_name.trim()) {
    return res
      .status(400)
      .json({ error: 'Company name is required for employer accounts' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(normalizedEmail);
  if (existing) {
    return res
      .status(409)
      .json({ error: 'An account with this email already exists' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const result = db
    .prepare(
      `INSERT INTO users (name, email, password_hash, role, company_name)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      normalizedEmail,
      passwordHash,
      role,
      role === 'employer' ? company_name.trim() : ''
    );

  const created = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(Number(result.lastInsertRowid));
  const user = sanitizeUser(created);
  const token = signToken(user);

  return res.status(201).json({ token, user });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const row = db
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(email.trim().toLowerCase());

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const user = sanitizeUser(row);
  const token = signToken(user);
  return res.json({ token, user });
});

router.get('/me', authenticate, (req, res) => {
  return res.json({ user: req.user });
});

router.put('/profile', authenticate, (req, res) => {
  const { name, company_name, title, location, bio, skills } = req.body || {};
  const current = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.user.id);

  const nextName =
    typeof name === 'string' && name.trim() ? name.trim() : current.name;
  const nextCompany =
    typeof company_name === 'string'
      ? company_name.trim()
      : current.company_name;
  const nextTitle =
    typeof title === 'string' ? title.trim() : current.title;
  const nextLocation =
    typeof location === 'string' ? location.trim() : current.location;
  const nextBio = typeof bio === 'string' ? bio.trim() : current.bio;
  const nextSkills =
    skills !== undefined ? serializeSkills(skills) : current.skills;

  db.prepare(
    `UPDATE users
     SET name = ?, company_name = ?, title = ?, location = ?, bio = ?, skills = ?
     WHERE id = ?`
  ).run(
    nextName,
    nextCompany,
    nextTitle,
    nextLocation,
    nextBio,
    nextSkills,
    req.user.id
  );

  const updated = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.user.id);
  return res.json({ user: sanitizeUser(updated) });
});

router.post(
  '/resume',
  authenticate,
  resumeUpload.single('resume'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'Resume file is required' });
    }
    const resumeUrl = `/uploads/${req.file.filename}`;
    db.prepare('UPDATE users SET resume_path = ? WHERE id = ?').run(
      resumeUrl,
      req.user.id
    );
    const updated = db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(req.user.id);
    return res.json({ user: sanitizeUser(updated), resume_path: resumeUrl });
  }
);

export default router;
