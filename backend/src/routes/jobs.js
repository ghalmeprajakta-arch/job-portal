import { Router } from 'express';
import { db, formatJob, serializeSkills } from '../db.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.js';

const router = Router();

const VALID_WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
const VALID_JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
const VALID_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead'];

router.get('/stats', (_req, res) => {
  const openJobs = db
    .prepare("SELECT COUNT(*) AS count FROM jobs WHERE status = 'open'")
    .get().count;
  const companies = db
    .prepare("SELECT COUNT(DISTINCT company) AS count FROM jobs WHERE status = 'open'")
    .get().count;
  const remoteJobs = db
    .prepare(
      "SELECT COUNT(*) AS count FROM jobs WHERE status = 'open' AND work_mode = 'Remote'"
    )
    .get().count;
  const categories = db
    .prepare(
      `SELECT category, COUNT(*) AS count
       FROM jobs
       WHERE status = 'open'
       GROUP BY category
       ORDER BY count DESC`
    )
    .all();

  return res.json({
    openJobs: Number(openJobs),
    companies: Number(companies),
    remoteJobs: Number(remoteJobs),
    categories: categories.map((c) => ({
      category: c.category,
      count: Number(c.count),
    })),
  });
});

router.get(
  '/mine',
  authenticate,
  requireRole('employer', 'admin'),
  (req, res) => {
    const query =
      req.user.role === 'admin'
        ? `SELECT j.*,
             (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count
           FROM jobs j
           ORDER BY j.created_at DESC`
        : `SELECT j.*,
             (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count
           FROM jobs j
           WHERE j.employer_id = ?
           ORDER BY j.created_at DESC`;

    const rows =
      req.user.role === 'admin'
        ? db.prepare(query).all()
        : db.prepare(query).all(req.user.id);

    return res.json({ jobs: rows.map(formatJob) });
  }
);

router.get('/', optionalAuth, (req, res) => {
  const {
    q = '',
    location = '',
    work_mode = '',
    job_type = '',
    experience_level = '',
    category = '',
    min_salary = '',
    status = 'open',
    sort = 'newest',
    page = '1',
    limit = '12',
  } = req.query;

  const where = [];
  const params = [];

  if (status && status !== 'all') {
    where.push('j.status = ?');
    params.push(status);
  }
  if (q && String(q).trim()) {
    const like = `%${String(q).trim()}%`;
    where.push(
      '(j.title LIKE ? OR j.company LIKE ? OR j.description LIKE ? OR j.skills LIKE ?)'
    );
    params.push(like, like, like, like);
  }
  if (location && String(location).trim()) {
    where.push('j.location LIKE ?');
    params.push(`%${String(location).trim()}%`);
  }
  if (work_mode && VALID_WORK_MODES.includes(String(work_mode))) {
    where.push('j.work_mode = ?');
    params.push(String(work_mode));
  }
  if (job_type && VALID_JOB_TYPES.includes(String(job_type))) {
    where.push('j.job_type = ?');
    params.push(String(job_type));
  }
  if (experience_level && VALID_LEVELS.includes(String(experience_level))) {
    where.push('j.experience_level = ?');
    params.push(String(experience_level));
  }
  if (category && String(category).trim()) {
    where.push('j.category = ?');
    params.push(String(category).trim());
  }
  if (min_salary && !Number.isNaN(Number(min_salary)) && Number(min_salary) > 0) {
    where.push('j.salary_max >= ?');
    params.push(Number(min_salary));
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  let orderBy = 'j.created_at DESC, j.id DESC';
  if (sort === 'salary_desc') {
    orderBy = 'j.salary_max DESC, j.created_at DESC';
  } else if (sort === 'salary_asc') {
    orderBy = 'j.salary_min ASC, j.created_at DESC';
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const offset = (pageNum - 1) * pageSize;

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS total FROM jobs j ${whereClause}`)
    .get(...params);
  const total = Number(totalRow.total);

  const userId = req.user ? req.user.id : -1;

  const rows = db
    .prepare(
      `SELECT j.*,
         u.name AS employer_name,
         (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count,
         EXISTS(SELECT 1 FROM saved_jobs s WHERE s.job_id = j.id AND s.seeker_id = ?) AS is_saved,
         EXISTS(SELECT 1 FROM applications a2 WHERE a2.job_id = j.id AND a2.seeker_id = ?) AS has_applied
       FROM jobs j
       LEFT JOIN users u ON u.id = j.employer_id
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`
    )
    .all(userId, userId, ...params, pageSize, offset);

  return res.json({
    jobs: rows.map(formatJob),
    pagination: {
      total,
      page: pageNum,
      limit: pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  });
});

router.get('/:id', optionalAuth, (req, res) => {
  const jobId = Number(req.params.id);
  if (!Number.isInteger(jobId)) {
    return res.status(400).json({ error: 'Invalid job ID' });
  }

  const userId = req.user ? req.user.id : -1;
  const row = db
    .prepare(
      `SELECT j.*,
         u.name AS employer_name,
         u.email AS employer_email,
         u.bio AS employer_bio,
         (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count,
         EXISTS(SELECT 1 FROM saved_jobs s WHERE s.job_id = j.id AND s.seeker_id = ?) AS is_saved,
         EXISTS(SELECT 1 FROM applications a2 WHERE a2.job_id = j.id AND a2.seeker_id = ?) AS has_applied
       FROM jobs j
       LEFT JOIN users u ON u.id = j.employer_id
       WHERE j.id = ?`
    )
    .get(userId, userId, jobId);

  if (!row) {
    return res.status(404).json({ error: 'Job not found' });
  }

  return res.json({ job: formatJob(row) });
});

router.post(
  '/',
  authenticate,
  requireRole('employer', 'admin'),
  (req, res) => {
    const {
      title,
      company,
      location,
      work_mode = 'Remote',
      job_type = 'Full-time',
      experience_level = 'Mid',
      salary_min = 0,
      salary_max = 0,
      currency = 'USD',
      category = 'Engineering',
      skills = [],
      description,
      requirements = '',
      status = 'open',
    } = req.body || {};

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Job title is required' });
    }
    const resolvedCompany = (company || req.user.company_name || '').trim();
    if (!resolvedCompany) {
      return res.status(400).json({ error: 'Company name is required' });
    }
    if (!location || !location.trim()) {
      return res.status(400).json({ error: 'Job location is required' });
    }
    if (!description || description.trim().length < 20) {
      return res
        .status(400)
        .json({ error: 'Job description must be at least 20 characters' });
    }
    if (!VALID_WORK_MODES.includes(work_mode)) {
      return res.status(400).json({ error: 'Invalid work mode' });
    }
    if (!VALID_JOB_TYPES.includes(job_type)) {
      return res.status(400).json({ error: 'Invalid job type' });
    }
    if (!VALID_LEVELS.includes(experience_level)) {
      return res.status(400).json({ error: 'Invalid experience level' });
    }

    const minSal = Math.max(0, Number(salary_min) || 0);
    const maxSal = Math.max(minSal, Number(salary_max) || 0);
    const resolvedStatus = status === 'closed' ? 'closed' : 'open';

    const result = db
      .prepare(
        `INSERT INTO jobs (
          employer_id, title, company, location, work_mode, job_type,
          experience_level, salary_min, salary_max, currency, category,
          skills, description, requirements, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        req.user.id,
        title.trim(),
        resolvedCompany,
        location.trim(),
        work_mode,
        job_type,
        experience_level,
        minSal,
        maxSal,
        String(currency || 'USD').trim().toUpperCase(),
        String(category || 'Engineering').trim(),
        serializeSkills(skills),
        description.trim(),
        String(requirements || '').trim(),
        resolvedStatus
      );

    const created = db
      .prepare('SELECT * FROM jobs WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    return res.status(201).json({ job: formatJob(created) });
  }
);

router.put(
  '/:id',
  authenticate,
  requireRole('employer', 'admin'),
  (req, res) => {
    const jobId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);
    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }
    if (req.user.role !== 'admin' && existing.employer_id !== req.user.id) {
      return res
        .status(403)
        .json({ error: 'You can only edit your own job listings' });
    }

    const body = req.body || {};
    const title =
      typeof body.title === 'string' && body.title.trim()
        ? body.title.trim()
        : existing.title;
    const company =
      typeof body.company === 'string' && body.company.trim()
        ? body.company.trim()
        : existing.company;
    const location =
      typeof body.location === 'string' && body.location.trim()
        ? body.location.trim()
        : existing.location;
    const work_mode = VALID_WORK_MODES.includes(body.work_mode)
      ? body.work_mode
      : existing.work_mode;
    const job_type = VALID_JOB_TYPES.includes(body.job_type)
      ? body.job_type
      : existing.job_type;
    const experience_level = VALID_LEVELS.includes(body.experience_level)
      ? body.experience_level
      : existing.experience_level;
    const salary_min =
      body.salary_min !== undefined
        ? Math.max(0, Number(body.salary_min) || 0)
        : existing.salary_min;
    const salary_max =
      body.salary_max !== undefined
        ? Math.max(salary_min, Number(body.salary_max) || 0)
        : existing.salary_max;
    const currency =
      typeof body.currency === 'string' && body.currency.trim()
        ? body.currency.trim().toUpperCase()
        : existing.currency;
    const category =
      typeof body.category === 'string' && body.category.trim()
        ? body.category.trim()
        : existing.category;
    const skills =
      body.skills !== undefined ? serializeSkills(body.skills) : existing.skills;
    const description =
      typeof body.description === 'string' && body.description.trim()
        ? body.description.trim()
        : existing.description;
    const requirements =
      typeof body.requirements === 'string'
        ? body.requirements.trim()
        : existing.requirements;
    const status = ['open', 'closed'].includes(body.status)
      ? body.status
      : existing.status;

    db.prepare(
      `UPDATE jobs
       SET title = ?, company = ?, location = ?, work_mode = ?, job_type = ?,
           experience_level = ?, salary_min = ?, salary_max = ?, currency = ?,
           category = ?, skills = ?, description = ?, requirements = ?, status = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      title,
      company,
      location,
      work_mode,
      job_type,
      experience_level,
      salary_min,
      salary_max,
      currency,
      category,
      skills,
      description,
      requirements,
      status,
      jobId
    );

    const updated = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);
    return res.json({ job: formatJob(updated) });
  }
);

router.delete(
  '/:id',
  authenticate,
  requireRole('employer', 'admin'),
  (req, res) => {
    const jobId = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId);
    if (!existing) {
      return res.status(404).json({ error: 'Job not found' });
    }
    if (req.user.role !== 'admin' && existing.employer_id !== req.user.id) {
      return res
        .status(403)
        .json({ error: 'You can only delete your own job listings' });
    }
    db.prepare('DELETE FROM jobs WHERE id = ?').run(jobId);
    return res.json({ message: 'Job listing deleted' });
  }
);

export default router;
