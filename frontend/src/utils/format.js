export function formatSalary(min, max, currency = 'USD') {
  if (!min && !max) return 'Competitive salary';
  const symbol =
    currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : currency === 'INR' ? '₹' : '$';
  const fmt = (n) => {
    if (!n) return '';
    if (n >= 1000) return `${symbol}${Math.round(n / 1000)}k`;
    return `${symbol}${n}`;
  };
  if (min && max && min !== max) return `${fmt(min)} – ${fmt(max)} / yr`;
  return `${fmt(max || min)} / yr`;
}

export function formatRelativeDate(dateStr) {
  if (!dateStr) return '';
  const iso = dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return dateStr;
  const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'hired':
    case 'open':
      return 'badge-success';
    case 'shortlisted':
    case 'interview':
      return 'badge-primary';
    case 'reviewing':
      return 'badge-info';
    case 'pending':
      return 'badge-warning';
    case 'rejected':
    case 'closed':
      return 'badge-danger';
    default:
      return 'badge-neutral';
  }
}

export function getInitials(text = '') {
  return (
    text
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('') || 'HF'
  );
}
