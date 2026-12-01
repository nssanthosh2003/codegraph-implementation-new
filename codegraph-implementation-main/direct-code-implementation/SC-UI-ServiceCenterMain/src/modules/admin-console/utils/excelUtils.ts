import { Workbook } from 'exceljs';

export interface ExcelData {
  [key: string]: any;
}

export interface ExcelColumn {
  key: string;
  header: string;
  required?: boolean;
}

// Security: File size limit to prevent ReDoS attacks
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Sanitize values to prevent prototype pollution
 * Security mitigation for Excel.js
 */
function sanitizeValue(value: any): any {
  if (value === null || value === undefined) {
    return value;
  }
  
  if (typeof value === 'object') {
    // Prevent prototype pollution by avoiding dangerous keys
    const clean: any = Array.isArray(value) ? [] : {};
    Object.keys(value).forEach(key => {
      if (key !== '__proto__' && key !== 'constructor' && key !== 'prototype') {
        clean[key] = sanitizeValue(value[key]);
      }
    });
    return clean;
  }
  
  return value;
}

/**
 * Export data to Excel file using ExcelJS
 */
export function exportToExcel(
  data: ExcelData[], 
  filename: string, 
  columns: ExcelColumn[]
): void {
  try {
    // Create a new workbook
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Data');
    
    // Add header row
    const headerRow = columns.map(col => col.header);
    const headerRowObj = worksheet.addRow(headerRow);
    
    // Style header row
    headerRowObj.eachCell((cell: any) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD3D3D3' } // Light gray background
      };
      cell.alignment = { horizontal: 'center', vertical: 'center' };
    });
    
    // Add data rows
    data.forEach(item => {
      const rowData = columns.map(col => item[col.key] || '');
      worksheet.addRow(rowData);
    });
    
    // Set column widths
    columns.forEach((col, index) => {
      worksheet.columns[index].width = 20;
    });
    
    // Generate buffer and download
    workbook.xlsx.writeBuffer().then(buffer => {
      const timestamp = new Date().toISOString().split('T')[0];
      const fullFilename = `${filename}_${timestamp}.xlsx`;
      
      // Create blob and trigger download
      const blob = new Blob([buffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fullFilename;
      link.click();
      window.URL.revokeObjectURL(url);
    }).catch(error => {
      throw new Error('Failed to generate Excel file');
    });
    
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    throw new Error('Failed to export data to Excel');
  }
}

/**
 * Import data from Excel file using ExcelJS
 * Security: Includes file size validation and value sanitization
 */
export function importFromExcel(
  file: File, 
  columns: ExcelColumn[]
): Promise<ExcelData[]> {
  return new Promise((resolve, reject) => {
    try {
      // Security: Validate file size to prevent ReDoS attacks
      if (file.size > MAX_FILE_SIZE) {
        reject(new Error(`File size exceeds maximum allowed (${MAX_FILE_SIZE / 1024 / 1024}MB)`));
        return;
      }
      
      // Security: Validate file type
      const validExtensions = ['.xlsx', '.xls'];
      const fileExtension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
      if (!validExtensions.includes(fileExtension)) {
        reject(new Error('Invalid file type. Only .xlsx and .xls files are allowed'));
        return;
      }
      
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const buffer = e.target?.result as ArrayBuffer;
          const workbook = new Workbook();
          await workbook.xlsx.load(buffer);
          
          // Get first worksheet
          const worksheet = workbook.worksheets[0];
          
          if (!worksheet) {
            throw new Error('Excel file has no worksheets');
          }
          
          const importedData: ExcelData[] = [];
          
          // Get headers from first row
          const headerRow = worksheet.getRow(1);
          const headers: string[] = [];
          const expectedHeaders = columns.map(col => col.header);
          
          // Extract headers
          for (let i = 1; i <= expectedHeaders.length; i++) {
            const cell = headerRow.getCell(i);
            headers.push(String(cell.value || '').trim());
          }
          
          // Validate headers match expected columns
          const missingHeaders = expectedHeaders.filter(header => !headers.includes(header));
          if (missingHeaders.length > 0) {
            throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
          }
          
          // Convert rows to objects (skip header row)
          worksheet.eachRow((row: any, rowNumber) => {
            if (rowNumber === 1) return; // Skip header row
            
            // Check if row is empty by checking if all cells are empty
            let isEmptyRow = true;
            for (let i = 1; i <= columns.length; i++) {
              if (row.getCell(i).value) {
                isEmptyRow = false;
                break;
              }
            }
            if (isEmptyRow) return; // Skip empty rows
            
            const rowData: ExcelData = {};
            let hasData = false;
            
            columns.forEach((col, colIndex) => {
              const headerIndex = headers.indexOf(col.header);
              if (headerIndex !== -1) {
                const cellValue = row.getCell(headerIndex + 1).value;
                if (cellValue !== undefined && cellValue !== null && cellValue !== '') {
                  // Security: Sanitize value to prevent prototype pollution
                  rowData[col.key] = sanitizeValue(String(cellValue).trim());
                  hasData = true;
                } else if (col.required) {
                  throw new Error(`Row ${rowNumber}: Required field '${col.header}' is empty`);
                }
              }
            });
            
            if (hasData) {
              importedData.push(rowData);
            }
          });
          
          if (importedData.length === 0) {
            throw new Error('No valid data rows found in Excel file');
          }
          
          resolve(importedData);
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = () => reject(new Error('Failed to read Excel file'));
      reader.readAsArrayBuffer(file);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Validate Excel data before processing
 */
export function validateExcelData(
  data: ExcelData[], 
  columns: ExcelColumn[],
  customValidations?: { [key: string]: (value: any) => string | null }
): { valid: ExcelData[]; invalid: { row: ExcelData; errors: string[] }[] } {
  const valid: ExcelData[] = [];
  const invalid: { row: ExcelData; errors: string[] }[] = [];
  
  data.forEach((row, index) => {
    const errors: string[] = [];
    
    // Check required fields
    columns.forEach(col => {
      if (col.required && (!row[col.key] || row[col.key].toString().trim() === '')) {
        errors.push(`${col.header} is required`);
      }
    });
    
    // Custom validations
    if (customValidations) {
      Object.keys(customValidations).forEach(key => {
        if (row[key] && customValidations[key]) {
          const validationError = customValidations[key](row[key]);
          if (validationError) {
            errors.push(validationError);
          }
        }
      });
    }
    
    if (errors.length > 0) {
      invalid.push({ row: { ...row, _rowNumber: index + 1 }, errors });
    } else {
      valid.push(row);
    }
  });
  
  return { valid, invalid };
}

/**
 * Generate Excel template for download using ExcelJS
 */
export function generateExcelTemplate(
  columns: ExcelColumn[], 
  filename: string,
  sampleData?: ExcelData[]
): void {
  try {
    // Create a new workbook
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Template');
    
    // Create headers row
    const headerRow = columns.map(col => col.header);
    const headerRowObj = worksheet.addRow(headerRow);
    
    // Style header row
    headerRowObj.eachCell((cell: any) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD3D3D3' } // Light gray background
      };
      cell.alignment = { horizontal: 'center', vertical: 'center' };
    });
    
    // Add sample data if provided
    if (sampleData && sampleData.length > 0) {
      const sampleRows = sampleData.slice(0, 3);
      sampleRows.forEach(item => {
        const rowData = columns.map(col => item[col.key] || '');
        worksheet.addRow(rowData);
      });
    } else {
      // Add empty sample rows
      for (let i = 0; i < 3; i++) {
        const emptyRowData = columns.map(col =>
          col.required ? `Sample ${col.header}` : ''
        );
        worksheet.addRow(emptyRowData);
      }
    }
    
    // Set column widths
    columns.forEach((col, index) => {
      worksheet.columns[index].width = 20;
    });
    
    // Generate buffer and download
    workbook.xlsx.writeBuffer().then(buffer => {
      const fullFilename = `${filename}_template.xlsx`;
      
      // Create blob and trigger download
      const blob = new Blob([buffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fullFilename;
      link.click();
      window.URL.revokeObjectURL(url);
    }).catch(error => {
      throw new Error('Failed to generate Excel template');
    });
    
  } catch (error) {
    console.error('Error generating Excel template:', error);
    throw new Error('Failed to generate Excel template');
  }
}