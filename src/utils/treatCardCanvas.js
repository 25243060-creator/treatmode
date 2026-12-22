import { formatINR } from './format';

/**
 * Generates a crisp downloadable PNG Treat Card using pure HTML5 Canvas.
 * No third-party image libraries needed.
 */
export function downloadTreatCardPNG({
  hostName,
  occasion,
  occasionEmoji,
  venueName,
  mode,
  friends = [],
  savedAmount = 0,
  orderId = '',
  moodLabel = '',
}) {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Warm orange gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#FC8019');
  grad.addColorStop(0.55, '#EA580C');
  grad.addColorStop(1, '#C2410C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Decorative confetti circles
  const dots = [
    [120, 140, 24, 'rgba(255,255,255,0.16)'],
    [940, 190, 34, 'rgba(255,255,255,0.14)'],
    [880, 1120, 42, 'rgba(255,255,255,0.12)'],
    [170, 1160, 28, 'rgba(255,255,255,0.16)'],
    [980, 620, 18, 'rgba(255,255,255,0.18)'],
    [95, 680, 16, 'rgba(255,255,255,0.18)'],
  ];
  for (const [x, y, r, color] of dots) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // Helper for rounded rectangles
  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Main inner white card
  ctx.fillStyle = '#FFFFFF';
  roundRect(80, 110, width - 160, height - 220, 48);
  ctx.fill();

  // Brand top pill
  ctx.fillStyle = '#FFF7ED';
  roundRect(350, 175, 380, 66, 33);
  ctx.fill();
  ctx.fillStyle = '#EA580C';
  ctx.font = 'bold 28px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TREATMODE • CERTIFIED', width / 2, 218);

  // Occasion emoji
  ctx.font = '104px system-ui, sans-serif';
  ctx.fillText(occasionEmoji || '🎉', width / 2, 365);

  // Main heading
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 60px Inter, system-ui, sans-serif';
  ctx.fillText(`${occasion} Treat!`, width / 2, 460);

  // Host line
  ctx.fillStyle = '#475569';
  ctx.font = '500 34px Inter, system-ui, sans-serif';
  ctx.fillText('Hosted with love by', width / 2, 535);

  ctx.fillStyle = '#EA580C';
  ctx.font = '800 54px Inter, system-ui, sans-serif';
  ctx.fillText(hostName || 'Your Host', width / 2, 608);

  // Venue & mode pill
  ctx.fillStyle = '#F8FAFC';
  roundRect(170, 665, width - 340, 86, 24);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.font = '600 28px Inter, system-ui, sans-serif';
  const modeLabel = mode === 'dineout' ? 'Dine Out' : 'Delivery';
  ctx.fillText(`${modeLabel} • ${venueName || 'Campus Spot'}`, width / 2, 718);

  // Friends section
  ctx.fillStyle = '#64748B';
  ctx.font = '700 24px Inter, system-ui, sans-serif';
  ctx.fillText(`FRIENDS WHO JOINED (${friends.length})`, width / 2, 820);

  const visibleFriends = friends.slice(0, 8);
  const chipText = visibleFriends.length > 0 ? visibleFriends.join('  •  ') : 'Squad gathering soon';
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 30px Inter, system-ui, sans-serif';

  // Simple word wrap for friends list
  const maxWidth = width - 240;
  const words = chipText.split('  •  ');
  const lines = [];
  let currentLine = '';
  for (const w of words) {
    const test = currentLine ? `${currentLine} • ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = w;
    } else {
      currentLine = test;
    }
  }
  if (currentLine) lines.push(currentLine);
  lines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, width / 2, 880 + idx * 46);
  });

  // Saved badge
  ctx.fillStyle = '#ECFDF5';
  roundRect(190, 1025, width - 380, 110, 28);
  ctx.fill();
  ctx.fillStyle = '#059669';
  ctx.font = '800 38px Inter, system-ui, sans-serif';
  ctx.fillText(`Saved ${formatINR(savedAmount)} under budget!`, width / 2, 1093);

  // Footer metadata
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const footerLine = [dateStr, moodLabel ? `Vibe: ${moodLabel}` : '', orderId].filter(Boolean).join('  •  ');
  ctx.fillText(footerLine, width / 2, 1190);

  const link = document.createElement('a');
  link.download = `TreatMode-${(occasion || 'Treat').replace(/\s+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}
