import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import settings from '../config/settings.js';

/**
 * Generates a PDF report using pdfkit.
 * Matches layout and color scheme of the Python ReportLab generator.
 */
export const generatePdfReport = async (data, headers, title, filename) => {
  const filepath = path.join(settings.REPORTS_DIR, filename);
  fs.mkdirSync(path.dirname(filepath), { recursive: true });

  return new Promise((resolve, reject) => {
    // A4 Landscape: width = 841.89, height = 595.28
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margins: { top: 30, bottom: 30, left: 30, right: 30 }
    });

    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    // Header styling
    doc.fontSize(20).fillColor('#1e3a8a').text('CampusConnect ERP', { align: 'center' });
    doc.fontSize(14).fillColor('#4b5563').text(title, { align: 'center' });
    doc.fontSize(9).fillColor('#9ca3af').text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.moveDown(2);

    // Table drawing settings
    const startX = 30;
    const startY = doc.y;
    const pageWidth = 841.89 - 60; // 781.89
    const colCount = headers.length;
    const colWidth = pageWidth / colCount;
    const rowHeight = 25;

    let currentY = startY;

    // Draw Table Header Background
    doc.rect(startX, currentY, pageWidth, rowHeight).fill('#2563eb');

    // Draw Table Header Text
    doc.fillColor('#ffffff').fontSize(10);
    headers.forEach((header, index) => {
      doc.text(
        String(header),
        startX + index * colWidth + 5,
        currentY + 7,
        { width: colWidth - 10, align: 'center', lineBreak: false }
      );
    });

    currentY += rowHeight;

    // Draw Data Rows
    doc.fontSize(9).fillColor('#1f2937');
    data.forEach((row, rowIndex) => {
      // Check if page height exceeded (Landscape A4 height is 595.28)
      if (currentY + rowHeight > 595.28 - 40) {
        doc.addPage();
        currentY = 40;
        
        // Redraw table headers on new page
        doc.rect(startX, currentY, pageWidth, rowHeight).fill('#2563eb');
        doc.fillColor('#ffffff').fontSize(10);
        headers.forEach((header, index) => {
          doc.text(
            String(header),
            startX + index * colWidth + 5,
            currentY + 7,
            { width: colWidth - 10, align: 'center', lineBreak: false }
          );
        });
        currentY += rowHeight;
        doc.fontSize(9).fillColor('#1f2937');
      }

      // Draw alternating row background
      const bgColor = rowIndex % 2 === 0 ? '#ffffff' : '#f8fafc';
      doc.rect(startX, currentY, pageWidth, rowHeight).fill(bgColor);

      // Draw row borders
      doc.lineWidth(0.5).strokeColor('#e2e8f0')
         .moveTo(startX, currentY + rowHeight)
         .lineTo(startX + pageWidth, currentY + rowHeight)
         .stroke();

      // Draw cell text
      doc.fillColor('#1f2937');
      row.forEach((cell, colIndex) => {
        doc.text(
          String(cell || ''),
          startX + colIndex * colWidth + 5,
          currentY + 8,
          { width: colWidth - 10, align: 'center', lineBreak: false }
        );
      });

      currentY += rowHeight;
    });

    // Draw grid border columns
    doc.lineWidth(0.5).strokeColor('#e2e8f0');
    for (let i = 0; i <= colCount; i++) {
      doc.moveTo(startX + i * colWidth, startY)
         .lineTo(startX + i * colWidth, currentY)
         .stroke();
    }
    doc.moveTo(startX, startY)
       .lineTo(startX + pageWidth, startY)
       .stroke();

    doc.end();

    stream.on('finish', () => resolve(filepath));
    stream.on('error', (err) => reject(err));
  });
};
