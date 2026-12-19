import { useState } from 'react';
import { FileText, Upload, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    company_name: user?.company_name || '',
    title: user?.title || '',
    location: user?.location || '',
    bio: user?.bio || '',
    skills: Array.isArray(user?.skills) ? user.skills.join(', ') : '',
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    setError('');
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: form,
      });
      setUser(data.user);
      setNotice('Profile saved successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setNotice('');
    setError('');
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const data = await apiRequest('/auth/resume', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });
      setUser(data.user);
      setNotice('Default resume uploaded.');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '760px', paddingTop: '1.75rem' }}>
      <h1 style={{ marginTop: 0 }}>Account Profile</h1>
      <p style={{ color: 'var(--text-muted)', marginTop: '-0.4rem', marginBottom: '1.5rem' }}>
        Keep your details up to date for faster applications and hiring visibility.
      </p>

      {notice && (
        <div className="alert alert-success">
          <CheckCircle2 size={16} />
          {notice}
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card card-pad" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleSave}>
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="p-title">Headline / Role Title</label>
              <input
                id="p-title"
                className="input"
                placeholder="e.g. Full-Stack JavaScript Developer"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="p-location">Location</label>
              <input
                id="p-location"
                className="input"
                placeholder="City, Country"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>

            {user?.role !== 'seeker' && (
              <div className="form-group">
                <label htmlFor="p-company">Company Name</label>
                <input
                  id="p-company"
                  className="input"
                  value={form.company_name}
                  onChange={(e) =>
                    setForm({ ...form, company_name: e.target.value })
                  }
                />
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="p-skills">Skills (comma separated)</label>
            <input
              id="p-skills"
              className="input"
              placeholder="JavaScript, React, Node.js, SQL"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="p-bio">About / Bio</label>
            <textarea
              id="p-bio"
              className="textarea"
              placeholder="Tell employers or candidates about your experience..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>

      {user?.role === 'seeker' && (
        <div className="card card-pad">
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Default Resume</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Upload your PDF, DOC, or DOCX resume once and reuse it automatically when applying.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
            <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
              <Upload size={16} />
              {uploading ? 'Uploading...' : 'Upload Resume'}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                style={{ display: 'none' }}
                onChange={handleResumeUpload}
                disabled={uploading}
              />
            </label>

            {user.resume_path && (
              <a
                href={user.resume_path}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost"
              >
                <FileText size={16} />
                View Current Resume
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
