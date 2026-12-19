import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Clock,
  Bookmark,
  CheckCircle2,
  Send,
  X,
  Upload,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import {
  formatRelativeDate,
  formatSalary,
  getInitials,
  getStatusBadgeClass,
} from '../utils/format.js';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/jobs/${id}`)
      .then((data) => setJob(data.job))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggleSave = async () => {
    if (!user) return navigate('/login');
    try {
      const res = await apiRequest(`/saved-jobs/${job.id}/toggle`, {
        method: 'POST',
      });
      setJob((prev) => ({ ...prev, is_saved: res.saved }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('job_id', String(job.id));
      formData.append('cover_letter', coverLetter);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await apiRequest('/applications', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      setJob((prev) => ({
        ...prev,
        has_applied: true,
        applicant_count: prev.applicant_count + 1,
      }));
      setApplyOpen(false);
      setCoverLetter('');
      setResumeFile(null);
      setNotice('Application submitted successfully! Track it in your dashboard.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container empty-state">
        <p>Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container empty-state">
        <h3>Job not found</h3>
        <p>{error || 'This job listing may have been removed.'}</p>
        <Link to="/" className="btn btn-primary">
          Back to Job Board
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '1.5rem' }}>
      <Link to="/" className="btn btn-ghost btn-sm">
        <ArrowLeft size={16} />
        Back to all jobs
      </Link>

      {notice && (
        <div className="alert alert-success" style={{ marginTop: '1rem' }}>
          <CheckCircle2 size={16} />
          {notice}
        </div>
      )}
      {error && (
        <div className="alert alert-error" style={{ marginTop: '1rem' }}>
          {error}
        </div>
      )}

      <div className="detail-layout">
        <div className="card card-pad">
          <div className="job-card-top">
            <div className="job-card-identity">
              <div className="company-avatar">{getInitials(job.company)}</div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.55rem' }}>{job.title}</h1>
                <p className="job-company" style={{ fontSize: '1rem' }}>
                  {job.company}
                </p>
              </div>
            </div>
            <span className={`badge ${getStatusBadgeClass(job.status)}`}>
              {job.status}
            </span>
          </div>

          <div className="job-meta" style={{ marginTop: '1.1rem' }}>
            <span className="meta-item">
              <MapPin size={16} />
              {job.location} ({job.work_mode})
            </span>
            <span className="meta-item">
              <Briefcase size={16} />
              {job.job_type} · {job.experience_level}
            </span>
            <span className="meta-item">
              <Clock size={16} />
              Posted {formatRelativeDate(job.created_at)}
            </span>
          </div>

          {job.skills?.length > 0 && (
            <div className="skills-row" style={{ marginTop: '1.1rem' }}>
              {job.skills.map((skill) => (
                <span key={skill} className="skill-pill">
                  {skill}
                </span>
              ))}
            </div>
          )}

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.5rem 0' }} />

          <h2 style={{ fontSize: '1.12rem', marginTop: 0 }}>About the Role</h2>
          <div className="prose-block">{job.description}</div>

          {job.requirements && (
            <>
              <h2 style={{ fontSize: '1.12rem', marginTop: '1.5rem' }}>
                Requirements
              </h2>
              <div className="prose-block">{job.requirements}</div>
            </>
          )}
        </div>

        <aside className="card card-pad" style={{ position: 'sticky', top: '86px' }}>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Estimated Compensation
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, marginTop: '0.2rem' }}>
              {formatSalary(job.salary_min, job.salary_max, job.currency)}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gap: '0.5rem',
              padding: '0.85rem 0',
              borderTop: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
              marginBottom: '1rem',
              fontSize: '0.88rem',
            }}
          >
            <div>
              <strong>Category:</strong> {job.category}
            </div>
            <div>
              <strong>Applicants:</strong> {job.applicant_count}
            </div>
            {job.employer_name && (
              <div>
                <strong>Hiring Contact:</strong> {job.employer_name}
              </div>
            )}
          </div>

          {!user ? (
            <Link
              to="/login"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
            >
              Sign in to Apply
            </Link>
          ) : user.role === 'seeker' ? (
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {job.has_applied ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  disabled
                  style={{ width: '100%' }}
                >
                  <CheckCircle2 size={18} />
                  Already Applied
                </button>
              ) : job.status !== 'open' ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  disabled
                  style={{ width: '100%' }}
                >
                  Position Closed
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                  onClick={() => setApplyOpen(true)}
                >
                  <Send size={16} />
                  Apply Now
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={handleToggleSave}
              >
                <Bookmark size={16} />
                {job.is_saved ? 'Saved to Bookmarks' : 'Save Job'}
              </button>
            </div>
          ) : (
            <Link
              to={`/edit-job/${job.id}`}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              Manage in Employer Hub
            </Link>
          )}
        </aside>
      </div>

      {applyOpen && (
        <div className="modal-backdrop" onClick={() => setApplyOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Apply to {job.title}</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setApplyOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleApplySubmit}>
              <div className="form-group">
                <label htmlFor="cover-letter">Cover Letter / Pitch</label>
                <textarea
                  id="cover-letter"
                  className="textarea"
                  placeholder="Share why you are a strong fit for this role and highlight relevant projects..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="resume-file">
                  Resume (PDF, DOC, DOCX — max 5 MB)
                </label>
                <input
                  id="resume-file"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="input"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
                {user.resume_path && !resumeFile && (
                  <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '0.35rem' }}>
                    <Upload size={12} style={{ verticalAlign: 'middle' }} /> Leave empty to reuse your saved profile resume.
                  </small>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setApplyOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
