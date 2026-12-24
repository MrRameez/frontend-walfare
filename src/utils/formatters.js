export function unwrapApiData(response) {
  const payload = response?.data;
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data;
  }
  return payload;
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  const data = error.response?.data;
  if (typeof data?.message === 'string' && data.message.trim()) return data.message;
  if (typeof error.message === 'string' && error.message.trim()) return error.message;
  return fallback;
}

export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (errors && typeof errors === 'object' && !Array.isArray(errors)) {
    return errors;
  }
  return {};
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeTime(value) {
  if (!value) return '';
  const diffMs = Date.now() - new Date(value).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
}

export function getDeadlineSummary(value) {
  if (!value) return { label: '—', urgent: false, expired: false };
  const diffMs = new Date(value).getTime() - Date.now();
  if (diffMs <= 0) return { label: 'Expired', urgent: true, expired: true };
  const hours = Math.floor(diffMs / 3600000);
  if (hours < 1) return { label: 'Less than 1h left', urgent: true, expired: false };
  if (hours < 12) return { label: `${hours}h left`, urgent: true, expired: false };
  if (hours < 48) return { label: `${hours}h left`, urgent: false, expired: false };
  const days = Math.floor(hours / 24);
  return { label: `${days}d left`, urgent: false, expired: false };
}

export function toDateTimeLocalValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatStatusLabel(status) {
  if (!status) return 'Unknown';
  const normalized = String(status).toLowerCase();
  const map = {
    available: 'Available',
    requested: 'Requested',
    completed: 'Completed',
    expired: 'Expired',
    pending: 'Pending',
    accepted: 'Accepted',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    donor: 'Donor',
    receiver: 'Receiver',
    admin: 'Admin',
  };
  return map[normalized] || status;
}

export function getStatusTextClass(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'available' || s === 'completed' || s === 'accepted') return 'text-[#166534]';
  if (s === 'pending' || s === 'requested') return 'text-amber-700';
  if (s === 'expired' || s === 'rejected' || s === 'cancelled') return 'text-red-700';
  return 'text-gray-700';
}

export function resolveImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('data:')) {
    return rawUrl;
  }
  return rawUrl;
}
