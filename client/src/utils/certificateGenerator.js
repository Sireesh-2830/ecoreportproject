/**
 * Generates an official Eco Citizen Contribution Certificate on an HTML5 Canvas
 * and returns a PNG data URL (or triggers direct download).
 */

const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = `${line}${words[i]} `;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = `${words[i]} `;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
  }
  return currentY;
};

export const renderCertificateDataUrl = ({
  recipientName,
  city = 'Bengaluru',
  certificateTitle,
  subtitle,
  achievementLine,
  serialNumber,
  issuedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}) => {
  const width = 1400;
  const height = 980;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Ivory certificate paper backdrop
  ctx.fillStyle = '#FCFDFB';
  ctx.fillRect(0, 0, width, height);

  // Subtle top corner botanical accents
  ctx.fillStyle = '#F0FDF4';
  ctx.fillRect(42, 42, width - 84, height - 84);

  // Inner white parchment card
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(62, 62, width - 124, height - 124);

  // Outer forest green frame
  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 10;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Inner accent border
  ctx.strokeStyle = '#86EFAC';
  ctx.lineWidth = 3;
  ctx.strokeRect(62, 62, width - 124, height - 124);

  // Top header ribbon
  ctx.fillStyle = '#166534';
  ctx.fillRect(62, 62, width - 124, 96);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ECOREPORT - SMART CITY CIVIC INITIATIVE', width / 2, 108);

  ctx.fillStyle = '#BBF7D0';
  ctx.font = '600 15px Inter, system-ui, sans-serif';
  ctx.fillText('OFFICIAL CITIZEN CONTRIBUTION RECORD  |  BENGALURU', width / 2, 136);

  // Certificate Emblem Circle
  ctx.beginPath();
  ctx.arc(width / 2, 232, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#DCFCE7';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#166534';
  ctx.stroke();

  // Simple stylized leaf inside emblem
  ctx.beginPath();
  ctx.moveTo(width / 2 - 14, 248);
  ctx.quadraticCurveTo(width / 2 - 18, 212, width / 2 + 16, 208);
  ctx.quadraticCurveTo(width / 2 + 18, 244, width / 2 - 14, 248);
  ctx.fillStyle = '#166534';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width / 2 - 14, 248);
  ctx.lineTo(width / 2 + 10, 218);
  ctx.strokeStyle = '#DCFCE7';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Certificate Title
  ctx.fillStyle = '#14532D';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(certificateTitle.toUpperCase(), width / 2, 330);

  // Subtitle
  ctx.fillStyle = '#15803D';
  ctx.font = 'bold 18px Inter, system-ui, sans-serif';
  ctx.fillText(subtitle.toUpperCase(), width / 2, 368);

  // Presenter text
  ctx.fillStyle = '#4B5563';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('This certificate is proudly presented to', width / 2, 434);

  // Recipient Name
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(recipientName || 'Citizen Contributor', width / 2, 508);

  // Underline beneath recipient name
  const nameWidth = Math.min(Math.max(ctx.measureText(recipientName || 'Citizen Contributor').width + 80, 360), 760);
  ctx.beginPath();
  ctx.moveTo(width / 2 - nameWidth / 2, 526);
  ctx.lineTo(width / 2 + nameWidth / 2, 526);
  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#374151';
  ctx.font = '600 18px Inter, system-ui, sans-serif';
  ctx.fillText(`Resident of ${city}`, width / 2, 560);

  // Achievement Paragraph
  ctx.fillStyle = '#374151';
  ctx.font = '23px Georgia, serif';
  wrapText(ctx, achievementLine, width / 2, 628, 980, 36);

  // Bottom verification & signature row
  ctx.strokeStyle = '#D1D5DB';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(140, 770);
  ctx.lineTo(width - 140, 770);
  ctx.stroke();

  // Left: Date & Serial
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6B7280';
  ctx.font = 'bold 14px Inter, system-ui, sans-serif';
  ctx.fillText('DATE ISSUED', 140, 812);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 20px Inter, system-ui, sans-serif';
  ctx.fillText(issuedDate, 140, 842);

  ctx.fillStyle = '#6B7280';
  ctx.font = 'bold 14px Inter, system-ui, sans-serif';
  ctx.fillText('CERTIFICATE ID', 140, 882);
  ctx.fillStyle = '#166534';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(serialNumber, 140, 908);

  // Right: Authorized Program Sign-off
  ctx.textAlign = 'right';
  ctx.fillStyle = '#14532D';
  ctx.font = 'italic bold 26px Georgia, serif';
  ctx.fillText('EcoReport Civic Board', width - 140, 836);

  ctx.beginPath();
  ctx.moveTo(width - 410, 852);
  ctx.lineTo(width - 140, 852);
  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#6B7280';
  ctx.font = 'bold 14px Inter, system-ui, sans-serif';
  ctx.fillText('MUNICIPAL ENVIRONMENTAL MONITORING DESK', width - 140, 878);

  return canvas.toDataURL('image/png');
};

export const downloadCertificatePng = (params) => {
  const dataUrl = renderCertificateDataUrl(params);
  const link = document.createElement('a');
  const safeSlug = (params.certificateTitle || 'eco-certificate')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  link.href = dataUrl;
  link.download = `${safeSlug}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
