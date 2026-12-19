import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Edit3,
  Trash2,
  FileText,
  Users,
  Briefcase,
  Check,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import {
  formatRelativeDate,
  formatSalary,
  getStatusBadgeClass,
} from '../utils/format.js';

const APP_STATUSES = [
  'pending',
  'reviewing',
  'shortlisted',
  'interview',
  'hired',
  'rejected',
];

export default function EmployerDashboardPage() {
  const [tab, setTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [notesDraft, setNotesDraft] = useState({});

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [jobsRes, appsRes] = await Promise.all([
        apiRequest('/jobs/mine'),
        apiRequest('/applications/employer'),
      ]);
      setJobs(jobsRes.jobs || []);
      const apps = appsRes.applications || [];
      setApplications(apps);
      const drafts = {};
      apps.forEach((a) => {
        drafts[a.id] = a.employer_notes || '';
      });
      setNotesDraft(drafts);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      const res = await apiRequest(`/jobs/${job.id}`, {
        method: 'PUT',
        body: { status: nextStatus },
      });
      setJobs((prev) =>
        prev.map((j) =>
          j.id === job.id ? { ...j, status: res.job.status } : j
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job listing and its applications?')) return;
    try {
      await apiRequest(`/jobs/${jobId}`, { method: 'DELETE' });
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
      setApplications((prev) => prev.filter((a) => a.job_id !== jobId));
      setNotice('Job listing deleted.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateApplication = async (appId, status) => {
    setError('');
    setNotice('');
    try {
      const res = await apiRequest(`/applications/${appId}/status`, {
        method: 'PATCH',
        body: {
          status,
          employer_notes: notesDraft[appId] ?? '',
        },
      });
      setApplications((prev) =>
        prev.map((a) =>
          a.id === appId
            ? {
                ...a,
                status: res.application.status,
                employer_notes: res.application.employer_notes,
              }
            : a
        )
      );
      setNotice('Candidate status updated.');
    } catch (err) {
      setError(err.message);
    }
  };

  const openJobsCount = jobs.filter((j) => j.status === 'open').length;
  const shortlistedCount = applications.filter((a) =>
    ['shortlisted', 'interview', 'hired'].includes(a.status)
  ).length;

  const visibleApps =
    selectedJobId === 'all'
      ? applications
      : applications.filter((a) => String(a.job_id) === String(selectedJobId));

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Employer Hub</h1>
          <p>Manage job postings and move candidates through your hiring pipeline.</p>
        </div>
        <Link to="/post-job" className="btn btn-primary">
          <PlusCircle size={17} />
          Post New Job
        </Link>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-label">Total Job Postings</div>
          <div className="stat-value">{jobs.length}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Open Roles</div>
          <div className="stat-value">{openJobsCount}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Total Applicants</div>
          <div className="stat-value">{applications.length}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Shortlisted / Hired</div>
          <div className="stat-value">{shortlistedCount}</div>
        </div>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${tab === 'jobs' ? 'active' : ''}`}
          onClick={() => setTab('jobs')}
        >
          Manage Jobs ({jobs.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'applicants' ? 'active' : ''}`}
          onClick={() => setTab('applicants')}
        >
          Applicants Pipeline ({applications.length})
        </button>
      </div>

      {loading ? (
        <div className="card empty-state">Loading employer hub...</div>
      ) : tab === 'jobs' ? (
        jobs.length === 0 ? (
          <div className="card empty-state">
            <Briefcase size={34} />
            <h3>No jobs posted yet</h3>
            <p>Create your first job listing to start receiving applications.</p>
            <Link to="/post-job" className="btn btn-primary">
              Post a Job
            </Link>
          </div>
        ) : (
          <div className="jobs-list">
            {jobs.map((job) => (
              <div key={job.id} className="card card-pad">
                <div className="job-card-top">
                  <div>
                    <Link to={`/jobs/${job.id}`} className="job-title">
                      {job.title}
                    </Link>
                    <p className="job-company">
                      {job.company} · {job.location} ({job.work_mode})
                    </p>
                  </div>
                  <span className={`badge ${getStatusBadgeClass(job.status)}`}>
                    {job.status}
                  </span>
                </div>

                <div className="job-meta">
                  <span>{job.job_type} · {job.experience_level}</span>
                  <span>
                    {formatSalary(job.salary_min, job.salary_max, job.currency)}
                  </span>
                  <span>{job.applicant_count} applicants</span>
                  <span>Posted {formatRelativeDate(job.created_at)}</span>
                </div>

                <div className="job-card-footer">
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setSelectedJobId(String(job.id));
                        setTab('applicants');
                      }}
                    >
                      <Users size={14} />
                      View Applicants ({job.applicant_count})
                    </button>
                    <Link
                      to={`/edit-job/${job.id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      <Edit3 size={14} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleToggleStatus(job)}
                    >
                      {job.status === 'open' ? 'Close Role' : 'Reopen Role'}
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeleteJob(job.id)}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <label htmlFor="filter-job" style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              Filter by Job:
            </label>
            <select
              id="filter-job"
              className="select"
              style={{ maxWidth: '340px' }}
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="all">All Posted Jobs ({applications.length})</option>
              {jobs.map((j) => (
                <option key={j.id} value={String(j.id)}>
                  {j.title} ({j.applicant_count})
                </option>
              ))}
            </select>
          </div>

          {visibleApps.length === 0 ? (
            <div className="card empty-state">
              <Users size={34} />
              <h3>No applicants yet</h3>
              <p>Candidates who apply to your open jobs will appear here.</p>
            </div>
          ) : (
            <div className="jobs-list">
              {visibleApps.map((app) => (
                <div key={app.id} className="card card-pad">
                  <div className="job-card-top">
                    <div>
                      <h3 style={{ margin: 0 }}>{app.applicant_name}</h3>
                      <p className="job-company">
                        {app.applicant_email}
                        {app.applicant_title ? ` · ${app.applicant_title}` : ''}
                        {app.applicant_location ? ` · ${app.applicant_location}` : ''}
                      </p>
                      <div style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 600, marginTop: '0.25rem' }}>
                        Applied for: {app.job_title}
                      </div>
                    </div>
                    <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                      {app.status}
                    </span>
                  </div>

                  {app.applicant_skills?.length > 0 && (
                    <div className="skills-row">
                      {app.applicant_skills.map((skill) => (
                        <span key={skill} className="skill-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {app.cover_letter && (
                    <div
                      style={{
                        marginTop: '0.9rem',
                        padding: '0.8rem 1rem',
                        background: 'var(--surface-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      <strong style={{ display: 'block', marginBottom: '0.25rem' }}>
                        Cover Letter
                      </strong>
                      {app.cover_letter}
                    </div>
                  )}

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr auto auto',
                      gap: '0.6rem',
                      marginTop: '1rem',
                      alignItems: 'center',
                    }}
                  >
                    <input
                      type="text"
                      className="input"
                      placeholder="Add feedback or interview notes for this candidate..."
                      value={notesDraft[app.id] ?? ''}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                    />

                    <select
                      className="select"
                      style={{ width: '160px' }}
                      value={app.status}
                      onChange={(e) =>
                        handleUpdateApplication(app.id, e.target.value)
                      }
                    >
                      {APP_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleUpdateApplication(app.id, app.status)}
                    >
                      <Check size={14} />
                      Save Note
                    </button>
                  </div>

                  <div className="job-card-footer">
                    <span>Applied {formatRelativeDate(app.created_at)}</span>
                    {app.resume_url ? (
                      <a
                        href={app.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        <FileText size={14} />
                        Open Resume
                      </a>
                    ) : (
                      <span>No resume attached</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
