import { PDFDocument } from 'pdf-lib';
import '@fontsource/pinyon-script/latin-400.css';
import participation from './participation.png';
import template from './certificate.png';

export async function saveCertificate({ name, organization }) {
  const image = new Image();
  image.src = template;
  const paragraph = new Image();
  paragraph.src = participation;
  await Promise.all([image.decode(), paragraph.decode(), document.fonts.load('160px "Pinyon Script"')]);
  const canvas = document.createElement('canvas');
  canvas.width = 2000;
  canvas.height = 1414;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);

  // Fade the watermark at the edges of the sample name field.
  const background = ctx.createLinearGradient(0, 575, 0, 818);
  background.addColorStop(0, 'rgba(255, 255, 255, 0)');
  background.addColorStop(0.24, 'white');
  background.addColorStop(0.89, 'white');
  background.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = background;
  ctx.fillRect(390, 575, 1220, 243);
  ctx.fillStyle = 'white';
  // Move the template's “From” label closer to the organization.
  ctx.fillRect(810, 850, 400, 120);
  ctx.drawImage(image, 940, 855, 120, 50, 940, 865, 120, 50);

  // Replace the original paragraph with fixed Times New Roman artwork.
  // Fade the laurel around the old lettering to avoid visible text outlines.
  const paper = ctx.createLinearGradient(0, 964, 0, 1196);
  paper.addColorStop(0, 'rgba(255, 255, 255, 0)');
  paper.addColorStop(0.22, 'white');
  paper.addColorStop(0.88, 'white');
  paper.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = paper;
  ctx.fillRect(270, 964, 1460, 232);
  ctx.drawImage(paragraph, 200, 968);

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
  centered(organization.toUpperCase(), 'italic bold 40px Arial', '#0d3b66', 940, 1480, 50);

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595.3]);
  const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  canvas.width = 0;
  if (!png) throw new Error('Certificate rendering failed');
  const artwork = await pdf.embedPng(await png.arrayBuffer());
  page.drawImage(artwork, page.getSize());
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([await pdf.save()], { type: 'application/pdf' }));
  link.download = 'SIT_Kolkata_2026_' + name.replace(/\s+/g, '_') + '.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
