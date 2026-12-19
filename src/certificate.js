import { PDFDocument } from 'pdf-lib';
import '@fontsource/pinyon-script/latin-400.css';
import template from './certificate.png';

export async function saveCertificate({ name, organization }) {
  const image = new Image();
  image.src = template;
  await Promise.all([image.decode(), document.fonts.load('160px "Pinyon Script"')]);
  const canvas = document.createElement('canvas');
  canvas.width = 2000;
  canvas.height = 1414;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);

  // Fade the watermark at the edges of the sample name field.
  const background = ctx.createLinearGradient(0, 575, 0, 818);
  background.addColorStop(0, 'transparent');
  background.addColorStop(0.24, 'white');
  background.addColorStop(0.89, 'white');
  background.addColorStop(1, 'transparent');
  ctx.fillStyle = background;
  ctx.fillRect(390, 575, 1220, 243);
  ctx.fillStyle = 'white';
  ctx.fillRect(810, 910, 400, 60);

  function centered(text, font, color, center, width, height) {
    ctx.font = font;
    ctx.fillStyle = color;
    const metrics = ctx.measureText(text);
    const inkWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
    const inkHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    const scale = Math.min(1, width / inkWidth, height / inkHeight);
    ctx.save();
    ctx.translate(1000, center);
    ctx.scale(scale, scale);
    ctx.fillText(text, metrics.actualBoundingBoxLeft - inkWidth / 2,
      metrics.actualBoundingBoxAscent - inkHeight / 2);
    ctx.restore();
  }

  centered(name, '178px "Pinyon Script", cursive', '#9e161b', 703, 1520, 195);
  centered(organization, 'italic bold 40px Arial', '#0d3b66', 940, 1480, 50);

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595.3]);
  const artwork = await pdf.embedPng(canvas.toDataURL());
  page.drawImage(artwork, page.getSize());
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([await pdf.save()], { type: 'application/pdf' }));
  link.download = 'SIT_Kolkata_2026_' + name.replace(/\s+/g, '_') + '.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
