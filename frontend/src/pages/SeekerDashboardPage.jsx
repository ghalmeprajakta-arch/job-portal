import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, FileText, Bookmark, Briefcase } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import JobCard from '../components/JobCard.jsx';
import {
  formatRelativeDate,
  formatSalary,
  getStatusBadgeClass,
} from '../utils/format.js';

export default function SeekerDashboardPage() {
  const [tab, setTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [appsRes, savedRes] = await Promise.all([
        apiRequest('/applications/mine'),
        apiRequest('/saved-jobs'),
      ]);
      setApplications(appsRes.applications || []);
      setSavedJobs(savedRes.jobs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleWithdraw = async (appId) => {
    try {
      await apiRequest(`/applications/${appId}`, { method: 'DELETE' });
      setApplications((prev) => prev.filter((a) => a.id !== appId));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUnsave = async (jobId) => {
    try {
      await apiRequest(`/saved-jobs/${jobId}/toggle`, { method: 'POST' });
      setSavedJobs((prev) => prev.filter((j) => j.id !== jobId));
    } catch (err) {
      setError(err.message);
    }
  };

  const activeInterviews = applications.filter((a) =>
    ['shortlisted', 'interview'].includes(a.status)
  ).length;
  const offers = applications.filter((a) => a.status === 'hired').length;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Job Seeker Dashboard</h1>
          <p>Track your applications, employer feedback, and saved roles.</p>
        </div>
        <Link to="/" className="btn btn-primary">
          Explore More Jobs
        </Link>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-label">Applications Sent</div>
          <div className="stat-value">{applications.length}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Shortlisted / Interview</div>
          <div className="stat-value">{activeInterviews}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Offers / Hired</div>
          <div className="stat-value">{offers}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Saved Jobs</div>
          <div className="stat-value">{savedJobs.length}</div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'applications' ? 'active' : ''}`}
          onClick={() => setTab('applications')}
        >
          Applications ({applications.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'saved' ? 'active' : ''}`}
          onClick={() => setTab('saved')}
        >
          Saved Jobs ({savedJobs.length})
        </button>
      </div>

      {loading ? (
        <div className="card empty-state">Loading your dashboard...</div>
      ) : tab === 'applications' ? (
        applications.length === 0 ? (
          <div className="card empty-state">
            <Briefcase size={34} />
            <h3>No applications yet</h3>
            <p>Browse open roles and submit your first application.</p>
            <Link to="/" className="btn btn-primary">
              Browse Jobs
            </Link>
          </div>
        ) : (
          <div className="jobs-list">
            {applications.map((app) => (
              <div key={app.id} className="card card-pad">
                <div className="job-card-top">
                  <div>
                    <Link to={`/jobs/${app.job_id}`} className="job-title">
                      {app.job_title}
                    </Link>
                    <p className="job-company">
                      {app.job_company} · {app.job_location} ({app.job_work_mode})
                    </p>
                  </div>
                  <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                    {app.status}
                  </span>
                </div>

                <div className="job-meta">
                  <span>
                    {formatSalary(
                      app.job_salary_min,
                      app.job_salary_max,
                      app.job_currency
                    )}
                  </span>
                  <span>Applied {formatRelativeDate(app.created_at)}</span>
                  {app.resume_url && (
                    <a
                      href={app.resume_url}
                      target="_blank"
                      rel="noreferrer"
                      className="meta-item"
                      style={{ color: 'var(--primary)', fontWeight: 600 }}
                    >
                      <FileText size={14} />
                      View Submitted Resume
                    </a>
                  )}
                </div>

                {app.employer_notes && (
                  <div
                    style={{
                      marginTop: '0.85rem',
                      padding: '0.7rem 0.9rem',
                      background: 'var(--primary-soft)',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                    }}
                  >
                    <strong>Employer Note:</strong> {app.employer_notes}
                  </div>
                )}

                <div className="job-card-footer">
                  <Link to={`/jobs/${app.job_id}`} className="btn btn-secondary btn-sm">
                    View Job
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleWithdraw(app.id)}
                  >
                    <Trash2 size={14} />
                    Withdraw
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : savedJobs.length === 0 ? (
        <div className="card empty-state">
          <Bookmark size={34} />
          <h3>No saved jobs</h3>
          <p>Bookmark interesting roles to revisit and apply later.</p>
          <Link to="/" className="btn btn-primary">
            Explore Jobs
          </Link>
        </div>
      ) : (
        <div className="jobs-list">
          {savedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              canSave
              onToggleSave={handleUnsave}
            />
          ))}
        </div>
      )}
    </div>
  );
}
