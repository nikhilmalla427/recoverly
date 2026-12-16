export const ITEM_CATEGORIES = [
  'Electronics',
  'ID Cards & Documents',
  'Bags & Wallets',
  'Keys',
  'Jewelry & Watches',
  'Clothing & Accessories',
  'Books & Stationery',
  'Pets',
  'Other',
];

export const CONTACT_PREFERENCES = [
  { value: 'in-app', label: 'In-App Messaging (Private & Anonymous)' },
  { value: 'email', label: 'Direct Email' },
  { value: 'phone', label: 'Direct Phone' },
  { value: 'both', label: 'In-App + Direct Contact Info' },
];

export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export function resolveImageUrl(imagePath) {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
    return imagePath;
  }
  // Resolve relative /uploads path against backend host when deployed separately
  if (API_BASE_URL.startsWith('http')) {
    const origin = API_BASE_URL.replace(/\/api\/?$/, '');
    return `${origin}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  }
  return imagePath;
}

export function formatDate(dateValue) {
  if (!dateValue) return 'Unknown date';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeTime(dateValue) {
  if (!dateValue) return '';
  const diffMs = Date.now() - new Date(dateValue).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateValue);
}
