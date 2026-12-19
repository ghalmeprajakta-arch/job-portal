import { Link } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Bookmark,
  Briefcase,
  Users,
  CheckCircle2,
} from 'lucide-react';
import {
  formatRelativeDate,
  formatSalary,
  getInitials,
} from '../utils/format.js';

export default function JobCard({ job, canSave, onToggleSave }) {
  return (
    <article className="card job-card">
      <div className="job-card-top">
        <div className="job-card-identity">
          <div className="company-avatar">{getInitials(job.company)}</div>
          <div>
            <Link to={`/jobs/${job.id}`} className="job-title">
              {job.title}
            </Link>
            <p className="job-company">{job.company}</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {job.has_applied && (
            <span className="badge badge-success">
              <CheckCircle2 size={13} />
              Applied
            </span>
          )}
          <span className="badge badge-primary">{job.work_mode}</span>
          {canSave && (
            <button
              type="button"
              className={`btn btn-sm ${
                job.is_saved ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => onToggleSave(job.id)}
              title={job.is_saved ? 'Remove from saved' : 'Save job'}
            >
              <Bookmark size={14} />
              {job.is_saved ? 'Saved' : 'Save'}
            </button>
          )}
        </div>
      </div>

      <div className="job-meta">
        <span className="meta-item">
          <MapPin size={15} />
          {job.location}
        </span>
        <span className="meta-item">
          <Briefcase size={15} />
          {job.job_type} · {job.experience_level}
        </span>
        <span className="meta-item">
          <Users size={15} />
          {job.applicant_count}{' '}
          {job.applicant_count === 1 ? 'applicant' : 'applicants'}
        </span>
        <span className="meta-item">
          <Clock size={15} />
          {formatRelativeDate(job.created_at)}
        </span>
      </div>

      {job.skills?.length > 0 && (
        <div className="skills-row">
          {job.skills.slice(0, 6).map((skill) => (
            <span key={skill} className="skill-pill">
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="job-card-footer">
        <span className="salary-text">
          {formatSalary(job.salary_min, job.salary_max, job.currency)}
        </span>
        <Link to={`/jobs/${job.id}`} className="btn btn-secondary btn-sm">
          View Details
        </Link>
      </div>
    </article>
  );
}
