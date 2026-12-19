import { Router } from 'express';
import { db, formatJob } from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, requireRole('seeker'), (req, res) => {
  const rows = db
    .prepare(
      `SELECT j.*,
         1 AS is_saved,
         (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count,
         EXISTS(SELECT 1 FROM applications a2 WHERE a2.job_id = j.id AND a2.seeker_id = ?) AS has_applied,
         s.created_at AS saved_at
       FROM saved_jobs s
       JOIN jobs j ON j.id = s.job_id
       WHERE s.seeker_id = ?
       ORDER BY s.created_at DESC`
    )
    .all(req.user.id, req.user.id);

  return res.json({ jobs: rows.map(formatJob) });
});

router.post(
  '/:jobId/toggle',
  authenticate,
  requireRole('seeker'),
  (req, res) => {
    const jobId = Number(req.params.jobId);
    if (!Number.isInteger(jobId)) {
      return res.status(400).json({ error: 'Invalid job ID' });
    }

    const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const existing = db
      .prepare('SELECT id FROM saved_jobs WHERE job_id = ? AND seeker_id = ?')
      .get(jobId, req.user.id);

    if (existing) {
      db.prepare('DELETE FROM saved_jobs WHERE id = ?').run(existing.id);
      return res.json({ saved: false });
    }

    db.prepare('INSERT INTO saved_jobs (job_id, seeker_id) VALUES (?, ?)').run(
      jobId,
      req.user.id
    );
    return res.json({ saved: true });
  }
);

export default router;
