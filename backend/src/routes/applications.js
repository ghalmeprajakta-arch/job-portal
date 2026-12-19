import { Router } from 'express';
import { db, parseSkills } from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { resumeUpload } from '../middleware/upload.js';

const router = Router();

const VALID_STATUSES = [
  'pending',
  'reviewing',
  'shortlisted',
  'interview',
  'hired',
  'rejected',
];

router.post(
  '/',
  authenticate,
  requireRole('seeker'),
  resumeUpload.single('resume'),
  (req, res) => {
    const jobId = Number(req.body?.job_id);
    const coverLetter = String(req.body?.cover_letter || '').trim();

    if (!Number.isInteger(jobId)) {
      return res.status(400).json({ error: 'Valid job_id is required' });
    }

    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    if (job.status !== 'open') {
      return res
        .status(400)
        .json({ error: 'This job is no longer accepting applications' });
    }

    const duplicate = db
      .prepare(
        'SELECT id FROM applications WHERE job_id = ? AND seeker_id = ?'
      )
      .get(jobId, req.user.id);
    if (duplicate) {
      return res
        .status(409)
        .json({ error: 'You have already applied to this job' });
    }

    const resumeUrl = req.file
      ? `/uploads/${req.file.filename}`
      : req.user.resume_path || '';

    const result = db
      .prepare(
        `INSERT INTO applications (job_id, seeker_id, cover_letter, resume_url)
         VALUES (?, ?, ?, ?)`
      )
      .run(jobId, req.user.id, coverLetter, resumeUrl);

    const created = db
      .prepare('SELECT * FROM applications WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    return res.status(201).json({ application: created });
  }
);

router.get('/mine', authenticate, requireRole('seeker'), (req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*,
         j.title AS job_title,
         j.company AS job_company,
         j.location AS job_location,
         j.work_mode AS job_work_mode,
         j.job_type AS job_type,
         j.salary_min AS job_salary_min,
         j.salary_max AS job_salary_max,
         j.currency AS job_currency,
         j.status AS job_status
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.seeker_id = ?
       ORDER BY a.created_at DESC`
    )
    .all(req.user.id);

  return res.json({ applications: rows });
});

router.get(
  '/employer',
  authenticate,
  requireRole('employer', 'admin'),
  (req, res) => {
    const query =
      req.user.role === 'admin'
        ? `SELECT a.*,
             j.title AS job_title,
             j.company AS job_company,
             u.name AS applicant_name,
             u.email AS applicant_email,
             u.title AS applicant_title,
             u.location AS applicant_location,
             u.skills AS applicant_skills
           FROM applications a
           JOIN jobs j ON j.id = a.job_id
           JOIN users u ON u.id = a.seeker_id
           ORDER BY a.created_at DESC`
        : `SELECT a.*,
             j.title AS job_title,
             j.company AS job_company,
             u.name AS applicant_name,
             u.email AS applicant_email,
             u.title AS applicant_title,
             u.location AS applicant_location,
             u.skills AS applicant_skills
           FROM applications a
           JOIN jobs j ON j.id = a.job_id
           JOIN users u ON u.id = a.seeker_id
           WHERE j.employer_id = ?
           ORDER BY a.created_at DESC`;

    const rows =
      req.user.role === 'admin'
        ? db.prepare(query).all()
        : db.prepare(query).all(req.user.id);

    return res.json({
      applications: rows.map((r) => ({
        ...r,
        applicant_skills: parseSkills(r.applicant_skills),
      })),
    });
  }
);

router.get(
  '/job/:jobId',
  authenticate,
  requireRole('employer', 'admin'),
  (req, res) => {
    const jobId = Number(req.params.jobId);
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    if (req.user.role !== 'admin' && job.employer_id !== req.user.id) {
      return res
        .status(403)
        .json({ error: 'You can only view applicants for your own jobs' });
    }

    const rows = db
      .prepare(
        `SELECT a.*,
           u.name AS applicant_name,
           u.email AS applicant_email,
           u.title AS applicant_title,
           u.location AS applicant_location,
           u.skills AS applicant_skills
         FROM applications a
         JOIN users u ON u.id = a.seeker_id
         WHERE a.job_id = ?
         ORDER BY a.created_at DESC`
      )
      .all(jobId);

    return res.json({
      applications: rows.map((r) => ({
        ...r,
        applicant_skills: parseSkills(r.applicant_skills),
      })),
    });
  }
);

router.patch(
  '/:id/status',
  authenticate,
  requireRole('employer', 'admin'),
  (req, res) => {
    const appId = Number(req.params.id);
    const { status, employer_notes } = req.body || {};

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid application status' });
    }

    const existing = db
      .prepare(
        `SELECT a.*, j.employer_id
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.id = ?`
      )
      .get(appId);

    if (!existing) {
      return res.status(404).json({ error: 'Application not found' });
    }
    if (req.user.role !== 'admin' && existing.employer_id !== req.user.id) {
      return res
        .status(403)
        .json({ error: 'Not authorized to update this application' });
    }

    const notes =
      typeof employer_notes === 'string'
        ? employer_notes.trim()
        : existing.employer_notes;

    db.prepare(
      `UPDATE applications
       SET status = ?, employer_notes = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(status, notes, appId);

    const updated = db
      .prepare('SELECT * FROM applications WHERE id = ?')
      .get(appId);
    return res.json({ application: updated });
  }
);

router.delete('/:id', authenticate, requireRole('seeker'), (req, res) => {
  const appId = Number(req.params.id);
  const existing = db
    .prepare('SELECT * FROM applications WHERE id = ?')
    .get(appId);

  if (!existing) {
    return res.status(404).json({ error: 'Application not found' });
  }
  if (existing.seeker_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: 'You can only withdraw your own applications' });
  }

  db.prepare('DELETE FROM applications WHERE id = ?').run(appId);
  return res.json({ message: 'Application withdrawn' });
});

export default router;
