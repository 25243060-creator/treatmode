export function formatINR(amount) {
  const num = Math.round(Number(amount) || 0);
  return `₹${num.toLocaleString('en-IN')}`;
}

export function generateShareCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TR-${code}`;
}

export function getSavingsCallout(savedAmount) {
  const amt = Math.round(savedAmount || 0);
  if (amt >= 250) return 'Enough saved for a bonus pizza next weekend!';
  if (amt >= 120) return 'Enough left for 2 warm gulab jamuns & chai!';
  if (amt >= 60) return 'That’s a free cutting chai round for the gang!';
  if (amt > 0) return 'Every single rupee protected under your budget.';
  return 'Bullseye! Exact budget hit with zero overshoot.';
}

export const OCCASIONS = [
  { id: 'Birthday', label: 'Birthday', emoji: '🎂', tagline: 'Cake optional, memories guaranteed' },
  { id: 'Placement', label: 'Placement', emoji: '💼', tagline: 'Offer letter unlocked!' },
  { id: 'Internship', label: 'Internship', emoji: '🚀', tagline: 'First stipend celebration' },
  { id: 'Exams Over', label: 'Exams Over', emoji: '🎉', tagline: 'No more all-nighters' },
  { id: 'Just Because', label: 'Just Because', emoji: '🧡', tagline: 'Squad hunger emergency' },
];

export const MOODS = [
  { id: 'spicy', label: 'Spicy', emoji: '🔥' },
  { id: 'cheesy', label: 'Cheesy', emoji: '🧀' },
  { id: 'sweet', label: 'Sweet Tooth', emoji: '🍰' },
  { id: 'light', label: 'Light Bite', emoji: '🥗' },
];

export const SAMPLE_FRIEND_NAMES = [
  { name: 'Aarav', mood: 'spicy' },
  { name: 'Priya', mood: 'sweet' },
  { name: 'Rohan', mood: 'cheesy' },
  { name: 'Sneha', mood: 'light' },
  { name: 'Kabir', mood: 'spicy' },
  { name: 'Meera', mood: 'sweet' },
  { name: 'Vikram', mood: 'cheesy' },
  { name: 'Ananya', mood: 'light' },
];

export function getOccasionMeta(occasionName) {
  return (
    OCCASIONS.find((o) => o.id.toLowerCase() === String(occasionName || '').toLowerCase()) || {
      id: occasionName || 'Treat',
      label: occasionName || 'Treat',
      emoji: '🎉',
      tagline: 'Good food, great friends',
    }
  );
}

export function getTopMood(participants = []) {
  const counts = {};
  for (const p of participants) {
    if (p.mood) {
      counts[p.mood] = (counts[p.mood] || 0) + 1;
    }
  }
  const topEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (!topEntry) return null;
  return MOODS.find((m) => m.id === topEntry[0]) || null;
}

export function getInitials(name = '?') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
