import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  MapPin,
  Sparkles,
  RotateCcw,
  Briefcase,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import JobCard from '../components/JobCard.jsx';

const CATEGORIES = ['Engineering', 'Design', 'Product', 'Data', 'DevOps', 'Marketing'];
const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
const LEVELS = ['Entry', 'Mid', 'Senior', 'Lead'];

const INITIAL_FILTERS = {
  q: '',
  location: '',
  work_mode: '',
  job_type: '',
  experience_level: '',
  category: '',
  min_salary: '',
  sort: 'newest',
  page: 1,
};

export default function HomePage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [stats, setStats] = useState({ openJobs: 0, companies: 0, remoteJobs: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/jobs/stats')
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== '' && val !== null && val !== undefined) {
          params.set(key, String(val));
        }
      });
      const data = await apiRequest(`/jobs?${params.toString()}`);
      setJobs(data.jobs || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setFilters((prev) => ({
      ...prev,
      q: searchInput.trim(),
      location: locationInput.trim(),
      page: 1,
    }));
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const resetFilters = () => {
    setSearchInput('');
    setLocationInput('');
    setFilters(INITIAL_FILTERS);
  };

  const handleToggleSave = async (jobId) => {
    try {
      const res = await apiRequest(`/saved-jobs/${jobId}/toggle`, {
        method: 'POST',
      });
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, is_saved: res.saved } : j))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <span className="hero-eyebrow">
              <Sparkles size={14} />
              Full-Stack JavaScript Job Portal
            </span>
            <h1>Find your next role with teams building the future.</h1>
            <p>
              Search curated roles, filter by work mode and compensation, upload
              your resume once, and track every application in real time.
            </p>

            <form className="search-bar" onSubmit={handleSearchSubmit}>
              <div className="search-field">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Job title, skill, or company (e.g. React, Node.js)"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <div className="search-field search-divider">
                <MapPin size={18} />
                <input
                  type="text"
                  placeholder="City, state, or country"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg">
                Search Jobs
              </button>
            </form>

            <div className="hero-stats">
              <span>
                <strong>{stats.openJobs}</strong> Open Positions
              </span>
              <span>
                <strong>{stats.companies}</strong> Hiring Companies
              </span>
              <span>
                <strong>{stats.remoteJobs}</strong> Remote Friendly
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="quick-chips">
          <button
            type="button"
            className={`chip ${filters.work_mode === 'Remote' ? 'active' : ''}`}
            onClick={() =>
              updateFilter(
                'work_mode',
                filters.work_mode === 'Remote' ? '' : 'Remote'
              )
            }
          >
            Remote Only
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${filters.category === cat ? 'active' : ''}`}
              onClick={() =>
                updateFilter('category', filters.category === cat ? '' : cat)
              }
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="board-layout">
          <aside className="card card-pad filter-panel">
            <div className="filter-header">
              <h3>Filters</h3>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetFilters}
              >
                <RotateCcw size={14} />
                Reset
              </button>
            </div>

            <div className="filter-group">
              <label htmlFor="f-category">Category</label>
              <select
                id="f-category"
                className="select"
                value={filters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="f-work-mode">Work Mode</label>
              <select
                id="f-work-mode"
                className="select"
                value={filters.work_mode}
                onChange={(e) => updateFilter('work_mode', e.target.value)}
              >
                <option value="">Any Work Mode</option>
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="f-job-type">Job Type</label>
              <select
                id="f-job-type"
                className="select"
                value={filters.job_type}
                onChange={(e) => updateFilter('job_type', e.target.value)}
              >
                <option value="">Any Job Type</option>
                {JOB_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="f-level">Experience Level</label>
              <select
                id="f-level"
                className="select"
                value={filters.experience_level}
                onChange={(e) =>
                  updateFilter('experience_level', e.target.value)
                }
              >
                <option value="">Any Level</option>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="f-salary">Minimum Salary (USD)</label>
              <select
                id="f-salary"
                className="select"
                value={filters.min_salary}
                onChange={(e) => updateFilter('min_salary', e.target.value)}
              >
                <option value="">Any Salary</option>
                <option value="60000">$60,000+</option>
                <option value="90000">$90,000+</option>
                <option value="120000">$120,000+</option>
                <option value="150000">$150,000+</option>
              </select>
            </div>
          </aside>

          <div>
            <div className="results-toolbar">
              <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                Showing <strong>{jobs.length}</strong> of{' '}
                <strong>{pagination.total}</strong> open roles
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <label
                  htmlFor="f-sort"
                  style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}
                >
                  Sort by:
                </label>
                <select
                  id="f-sort"
                  className="select"
                  style={{ width: 'auto' }}
                  value={filters.sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="salary_desc">Highest Salary</option>
                  <option value="salary_asc">Lowest Salary</option>
                </select>
              </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {loading ? (
              <div className="card empty-state">
                <p>Loading open roles...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div className="card empty-state">
                <Briefcase size={36} />
                <h3>No matching jobs found</h3>
                <p>Try broadening your search keywords or resetting filters.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={resetFilters}
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="jobs-list">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    canSave={user?.role === 'seeker'}
                    onToggleSave={handleToggleSave}
                  />
                ))}
              </div>
            )}

            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    setFilters((p) => ({ ...p, page: p.page - 1 }))
                  }
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setFilters((p) => ({ ...p, page: p.page + 1 }))
                  }
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
