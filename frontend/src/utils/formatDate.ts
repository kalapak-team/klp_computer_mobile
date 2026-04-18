import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const formatDate = (dateString: string): string => {
  const date = parseISO(dateString);
  return format(date, 'dd MMM yyyy');
};

export const formatDateTime = (dateString: string): string => {
  const date = parseISO(dateString);
  return format(date, 'dd MMM yyyy, hh:mm a');
};

export const timeAgo = (dateString: string): string => {
  const date = parseISO(dateString);
  return formatDistanceToNow(date, { addSuffix: true });
};

export const formatOrderDate = (dateString: string): string => {
  const date = parseISO(dateString);
  return format(date, 'EEEE, dd MMMM yyyy');
};
