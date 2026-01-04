export const getInitials = (name: string | null): string => {
  if (!name) return "?";
  const names = name.split(' ');
  const initials = names.map(n => n[0]).join('');
  return initials.toUpperCase().substring(0, 2);
};