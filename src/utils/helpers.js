import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

// Date formatting utilities
export const formatDate = (date) => {
  if (!date) return 'N/A';
  
  const dateObj = new Date(date);
  
  if (isToday(dateObj)) {
    return `Today at ${format(dateObj, 'HH:mm')}`;
  }
  
  if (isYesterday(dateObj)) {
    return `Yesterday at ${format(dateObj, 'HH:mm')}`;
  }
  
  return format(dateObj, 'MMM d, yyyy HH:mm');
};

export const formatFullDate = (date) => {
  if (!date) return 'N/A';
  return format(new Date(date), 'PPP p'); // e.g., "April 29, 2021 7:30 AM"
};

export const formatRelativeTime = (date) => {
  if (!date) return 'N/A';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

// Status formatting
export const getStatusColor = (status) => {
  const colors = {
    open: 'status-open',
    in_progress: 'status-in-progress',
    pending: 'status-pending',
    resolved: 'status-resolved',
    closed: 'status-closed'
  };
  return colors[status] || 'status-open';
};

export const getStatusText = (status) => {
  const texts = {
    open: 'Open',
    in_progress: 'In Progress',
    pending: 'Pending',
    resolved: 'Resolved',
    closed: 'Closed'
  };
  return texts[status] || status;
};

export const getStatusIcon = (status) => {
  // Return empty string since icons are handled in components
  // This is used for consistency in the API
  return '';
};

// Priority formatting
export const getPriorityColor = (priority) => {
  const colors = {
    low: 'priority-low',
    medium: 'priority-medium',
    high: 'priority-high',
    urgent: 'priority-urgent'
  };
  return colors[priority] || 'priority-medium';
};

export const getPriorityText = (priority) => {
  const texts = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent'
  };
  return texts[priority] || priority;
};

// Category formatting
export const getCategoryText = (category) => {
  const texts = {
    technical: 'Technical',
    billing: 'Billing',
    general: 'General',
    feature_request: 'Feature Request'
  };
  return texts[category] || category;
};

// Role formatting
export const getRoleText = (role) => {
  const texts = {
    user: 'User',
    agent: 'Agent',
    admin: 'Admin'
  };
  return texts[role] || role;
};

// SLA utilities
export const getSLAStatus = (ticket) => {
  if (!ticket) return null;
  
  const now = new Date();
  const responseDeadline = new Date(ticket.sla?.responseDeadline);
  const resolutionDeadline = new Date(ticket.sla?.resolutionDeadline);
  
  if (ticket.sla?.isResolutionBreached) {
    return { type: 'breached', message: 'Resolution SLA breached' };
  }
  
  if (ticket.sla?.isResponseBreached) {
    return { type: 'breached', message: 'Response SLA breached' };
  }
  
  if (!ticket.firstResponseAt && now > responseDeadline) {
    return { type: 'warning', message: 'Response SLA approaching' };
  }
  
  if (!ticket.resolvedAt && now > resolutionDeadline) {
    return { type: 'warning', message: 'Resolution SLA approaching' };
  }
  
  return { type: 'good', message: 'Within SLA' };
};

export const formatSLATime = (deadline) => {
  if (!deadline) return 'N/A';
  
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diff = deadlineDate.getTime() - now.getTime();
  
  if (diff <= 0) {
    return 'Overdue';
  }
  
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  
  return `${minutes}m`;
};

// Validation utilities
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

// Text utilities
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Generate unique ID for idempotency
export const generateIdempotencyKey = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Debounce utility
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Error handling
export const getErrorMessage = (error) => {
  if (error.response?.data?.error?.message) {
    return error.response.data.error.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};