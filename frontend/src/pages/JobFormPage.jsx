import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function JobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    company: user?.company_name || '',
    location: user?.location || '',
    work_mode: 'Remote',
    job_type: 'Full-time',
    experience_level: 'Mid',
    salary_min: '',
    salary_max: '',
    currency: 'USD',
    category: 'Engineering',
    skills: '',
    description: '',
    requirements: '',
    status: 'open',
  });

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/jobs/${id}`)
      .then(({ job }) => {
        setForm({
          title: job.title || '',
          company: job.company || '',
          location: job.location || '',
          work_mode: job.work_mode || 'Remote',
          job_type: job.job_type || 'Full-time',
          experience_level: job.experience_level || 'Mid',
          salary_min: job.salary_min || '',
          salary_max: job.salary_max || '',
          currency: job.currency || 'USD',
          category: job.category || 'Engineering',
          skills: Array.isArray(job.skills) ? job.skills.join(', ') : '',
          description: job.description || '',
          requirements: job.requirements || '',
          status: job.status || 'open',
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        salary_min: Number(form.salary_min) || 0,
        salary_max: Number(form.salary_max) || 0,
      };
      if (isEdit) {
        await apiRequest(`/jobs/${id}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/jobs', { method: 'POST', body: payload });
      }
      navigate('/dashboard/employer');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container empty-state">
        <p>Loading job listing...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '820px', paddingTop: '1.5rem' }}>
      <Link to="/dashboard/employer" className="btn btn-ghost btn-sm">
        <ArrowLeft size={16} />
        Back to Employer Hub
      </Link>

      <div className="card card-pad" style={{ marginTop: '1rem' }}>
        <h1 style={{ marginTop: 0 }}>{isEdit ? 'Edit Job Listing' : 'Post a New Job'}</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '-0.4rem', marginBottom: '1.5rem' }}>
          Provide clear role details, compensation range, and key skills to attract top candidates.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="title">Job Title *</label>
              <input
                id="title"
                name="title"
                className="input"
                placeholder="e.g. Senior JavaScript Engineer"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="company">Company Name *</label>
              <input
                id="company"
                name="company"
                className="input"
                placeholder="e.g. NovaTech Labs"
                value={form.company}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <input
                id="location"
                name="location"
                className="input"
                placeholder="e.g. San Francisco, CA or Worldwide"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                className="select"
                value={form.category}
                onChange={handleChange}
              >
                <option value="Engineering">Engineering</option>
                <option value="Design">Design</option>
                <option value="Product">Product</option>
                <option value="Data">Data</option>
                <option value="DevOps">DevOps</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="Operations">Operations</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="work_mode">Work Mode</label>
              <select
                id="work_mode"
                name="work_mode"
                className="select"
                value={form.work_mode}
                onChange={handleChange}
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="job_type">Employment Type</label>
              <select
                id="job_type"
                name="job_type"
                className="select"
                value={form.job_type}
                onChange={handleChange}
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="experience_level">Experience Level</label>
              <select
                id="experience_level"
                name="experience_level"
                className="select"
                value={form.experience_level}
                onChange={handleChange}
              >
                <option value="Entry">Entry</option>
                <option value="Mid">Mid</option>
                <option value="Senior">Senior</option>
                <option value="Lead">Lead</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="currency">Currency</label>
              <select
                id="currency"
                name="currency"
                className="select"
                value={form.currency}
                onChange={handleChange}
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="salary_min">Minimum Annual Salary</label>
              <input
                id="salary_min"
                name="salary_min"
                type="number"
                min="0"
                className="input"
                placeholder="e.g. 90000"
                value={form.salary_min}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="salary_max">Maximum Annual Salary</label>
              <input
                id="salary_max"
                name="salary_max"
                type="number"
                min="0"
                className="input"
                placeholder="e.g. 130000"
                value={form.salary_max}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="skills">Skills (comma separated)</label>
            <input
              id="skills"
              name="skills"
              className="input"
              placeholder="JavaScript, React, Node.js, Express, SQL"
              value={form.skills}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Job Description *</label>
            <textarea
              id="description"
              name="description"
              className="textarea"
              placeholder="Describe the mission, team, and day-to-day impact of this role..."
              value={form.description}
              onChange={handleChange}
              minLength={20}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="requirements">Requirements & Qualifications</label>
            <textarea
              id="requirements"
              name="requirements"
              className="textarea"
              placeholder="- 3+ years of experience with React and Node.js&#10;- Strong SQL fundamentals"
              value={form.requirements}
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginTop: '1.25rem' }}>
            <Link to="/dashboard/employer" className="btn btn-secondary">
              Cancel
            </Link>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : isEdit
                ? 'Update Job Listing'
                : 'Publish Job Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
