export const generateId = () => `id-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const rankColor = (rank: string) => {
  if (!rank) return 'default';
  if (rank.includes('Xuất sắc')) return 'gold';
  if (rank.includes('Giỏi')) return 'green';
  if (rank.includes('Khá')) return 'blue';
  return 'default';
};