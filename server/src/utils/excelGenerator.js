import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';
import settings from '../config/settings.js';

/**
 * Generates an Excel report using ExcelJS.
 * Matches formatting of the Python openpyxl implementation.
 */
export const generateExcelReport = async (data, headers, title, filename) => {
  const filepath = path.join(settings.REPORTS_DIR, filename);
  fs.mkdirSync(path.dirname(filepath), { recursive: true });

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(title.substring(0, 31));

  // Set Title Row (Row 1)
  worksheet.mergeCells('A1:H1');
  const titleRow = worksheet.getRow(1);
  titleRow.height = 30;
  
  const titleCell = worksheet.getCell('A1');
  titleCell.value = `CampusConnect ERP - ${title}`;
  titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' }
  };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

  // Set Generation Date Row (Row 2)
  const dateRow = worksheet.getRow(2);
  dateRow.height = 20;
  const dateCell = worksheet.getCell('A2');
  dateCell.value = `Generated: ${new Date().toLocaleString()}`;
  dateCell.font = { italic: true, color: { argb: 'FF666666' } };

  // Set Headers Row (Row 3)
  const headerRow = worksheet.getRow(3);
  headerRow.height = 25;
  
  headers.forEach((header, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = header;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF3B82F6' }
    };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
  });

  // Set Data Rows (Starting from Row 4)
  data.forEach((row, rowIndex) => {
    const dataRow = worksheet.getRow(rowIndex + 4);
    dataRow.height = 20;
    
    row.forEach((value, colIndex) => {
      const cell = dataRow.getCell(colIndex + 1);
      cell.value = value;
      
      // Zebra striping
      if (rowIndex % 2 === 1) {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8FAFC' }
        };
      }
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
    });
  });

  // Auto-fit Column Widths
  worksheet.columns.forEach(column => {
    let maxLen = 0;
    column.eachCell({ includeEmpty: true }, cell => {
      if (cell.row > 2) { // Skip title and date rows
        const valStr = cell.value ? cell.value.toString() : '';
        maxLen = Math.max(maxLen, valStr.length);
      }
    });
    column.width = Math.min(Math.max(maxLen + 4, 12), 40);
  });

  await workbook.xlsx.writeFile(filepath);
  console.log(`Excel report generated: ${filepath}`);
  return filepath;
};
