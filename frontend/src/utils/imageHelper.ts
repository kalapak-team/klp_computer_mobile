import { API_BASE_URL } from '../constants/api';

export const getImageUrl = (path?: string | null): string => {
  if (!path) {
    return getPlaceholder();
  }
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const baseUrl = API_BASE_URL.replace('/api/v1', '');
  return `${baseUrl}/storage/${path}`;
};

export const getPlaceholder = (
  width: number = 300,
  height: number = 300,
): string => {
  return `https://placehold.co/${width}x${height}/E9ECEF/6C757D?text=No+Image`;
};

export const getAvatarPlaceholder = (name: string): string => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&size=128&background=1A73E8&color=fff`;
};
