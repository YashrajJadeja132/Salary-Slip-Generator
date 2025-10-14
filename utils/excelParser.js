const XLSX = require("xlsx");
const fs = require("fs");

class ExcelParser {
  /**
   * Parse Excel file and return structured data
   * @param {string} filePath - Path to the Excel file
   * @returns {Array} Array of objects representing the Excel data
   */
  async parseExcelFile(filePath) {
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        throw new Error("Excel file not found");
      }

      // Read the Excel file
      const workbook = XLSX.readFile(filePath);

      // Get the first worksheet
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        throw new Error("No worksheets found in the Excel file");
      }

      const worksheet = workbook.Sheets[sheetName];

      // Convert worksheet to JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet, {
        header: 1, // Use array format to preserve order
        defval: "", // Default value for empty cells
        raw: false, // Convert all values to strings
      });

      if (!jsonData || jsonData.length === 0) {
        throw new Error("Excel file is empty");
      }

      // Process the data
      const processedData = this.processExcelData(jsonData);

      return processedData;
    } catch (error) {
      console.error("Error parsing Excel file:", error);
      throw new Error(`Failed to parse Excel file: ${error.message}`);
    }
  }

  /**
   * Process raw Excel data into structured format
   * @param {Array} rawData - Raw data from Excel file
   * @returns {Array} Processed data array
   */
  processExcelData(rawData) {
    if (!rawData || rawData.length === 0) {
      return [];
    }

    // Get headers from first row
    const headers = rawData[0] || [];

    // Filter out empty headers
    const validHeaders = headers.filter(
      (header) => header && header.toString().trim() !== ""
    );

    if (validHeaders.length === 0) {
      throw new Error("No valid headers found in Excel file");
    }

    // Process data rows
    const dataRows = rawData.slice(1); // Skip header row
    const processedData = [];

    dataRows.forEach((row, index) => {
      // Skip completely empty rows
      if (!row || row.every((cell) => !cell || cell.toString().trim() === "")) {
        return;
      }

      const rowData = {};
      let hasData = false;

      validHeaders.forEach((header, colIndex) => {
        const cellValue = row[colIndex];
        const cleanHeader = this.cleanHeader(header);

        // Convert cell value to appropriate type
        rowData[cleanHeader] = this.convertCellValue(cellValue);

        if (cellValue && cellValue.toString().trim() !== "") {
          hasData = true;
        }
      });

      // Only add rows that have at least some data
      if (hasData) {
        processedData.push({
          rowNumber: index + 2, // +2 because we skipped header and arrays are 0-indexed
          ...rowData,
        });
      }
    });

    return processedData;
  }

  /**
   * Clean header names for use as object keys
   * @param {string} header - Original header name
   * @returns {string} Cleaned header name
   */
  cleanHeader(header) {
    if (!header) return "column";

    return (
      header
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "") // Remove special characters
        .replace(/\s+/g, "_") // Replace spaces with underscores
        .replace(/^_+|_+$/g, "") || // Remove leading/trailing underscores
      "column"
    ); // Fallback if header becomes empty
  }

  /**
   * Convert cell value to appropriate type
   * @param {any} value - Cell value
   * @returns {any} Converted value
   */
  convertCellValue(value) {
    if (value === null || value === undefined) {
      return "";
    }

    const stringValue = value.toString().trim();

    // Check if it's a number
    if (!isNaN(stringValue) && stringValue !== "") {
      const numValue = parseFloat(stringValue);
      return Number.isInteger(numValue) ? parseInt(stringValue) : numValue;
    }

    // Check if it's a date
    const dateValue = new Date(stringValue);
    if (
      !isNaN(dateValue.getTime()) &&
      stringValue.match(/^\d{1,4}[-\/]\d{1,2}[-\/]\d{1,4}$/)
    ) {
      return dateValue.toISOString().split("T")[0]; // Return YYYY-MM-DD format
    }

    // Return as string
    return stringValue;
  }

  /**
   * Get metadata about the Excel file
   * @param {string} filePath - Path to the Excel file
   * @returns {Object} Metadata object
   */
  async getExcelMetadata(filePath) {
    try {
      const workbook = XLSX.readFile(filePath);

      return {
        sheetNames: workbook.SheetNames,
        totalSheets: workbook.SheetNames.length,
        firstSheetName: workbook.SheetNames[0] || null,
      };
    } catch (error) {
      throw new Error(`Failed to get Excel metadata: ${error.message}`);
    }
  }
}

module.exports = new ExcelParser();
