const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

class SalarySlipGenerator {
  constructor() {
    this.fontPath = path.join(__dirname, "../fonts/DejaVuSans.ttf");
    this.boldFontPath = path.join(__dirname, "../fonts/DejaVuSans-Bold.ttf");
  }

  /**
   * Generate salary slip PDF from employee data
   * @param {Object} employeeData - Employee salary data
   * @param {Object} options - PDF generation options
   * @returns {Buffer} PDF buffer
   */
  async generateSalarySlip(employeeData, options = {}, monthName) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: "A4",
          margins: {
            top: 50,
            bottom: 50,
            left: 50,
            right: 50,
          },
        });

        const buffers = [];
        doc.on("data", buffers.push.bind(buffers));
        doc.on("end", () => {
          const pdfBuffer = Buffer.concat(buffers);
          resolve(pdfBuffer);
        });

        // Generate salary slip content
        this.generateSalarySlipContent(doc, employeeData, options, monthName);

        doc.end();
      } catch (error) {
        reject(new Error(`Failed to generate salary slip: ${error.message}`));
      }
    });
  }

  /**
   * Generate salary slip content
   * @param {PDFDocument} doc - PDF document instance
   * @param {Object} employeeData - Employee data
   * @param {Object} options - Generation options
   */
  generateSalarySlipContent(doc, employeeData, options, monthName) {
    const {
      companyName = "Your Company Name",
      companyAddress = "Company Address",
      companyLogo = "../images/Milople_SVG_Logo.png",
    } = options;

    // Header Section
    this.addHeader(doc, companyName, companyAddress, companyLogo, monthName);

    // Employee Information Section
    this.addEmployeeInfo(doc, employeeData);

    // Salary Details Section (includes both earnings and deductions)
    this.addSalaryDetails(doc, employeeData);

    // Net Salary Section
    this.addNetSalary(doc, employeeData);
  }

  /**
   * Add header section with company info
   */
  async addHeader(doc, companyName, companyAddress, companyLogo, monthName) {
    // If a logo image is provided (URL or local path)
    if (companyLogo) {
      try {
        const imagePath = path.join(__dirname, companyLogo);
        // Place logo at top-left corner
        doc.image(imagePath, 50, 25, { height: 30 });
      } catch (err) {
        console.error("Error loading logo image:", err.message);
      }
    } else {
      // Fallback: show MILOPLE text + 4x4 grid if no logo is provided
      doc
        .fontSize(16)
        .font("Helvetica-Bold")
        .fillColor("#2c3e50")
        .text("MILOPLE", 50, 30);

      // Create 4x4 grid of colored squares (brand accent)
      const colors = [
        "#3498db",
        "#e74c3c",
        "#2ecc71",
        "#f39c12",
        "#9b59b6",
        "#1abc9c",
        "#e67e22",
        "#34495e",
        "#e91e63",
        "#00bcd4",
        "#4caf50",
        "#ff9800",
        "#795548",
        "#607d8b",
        "#3f51b5",
        "#ff5722",
      ];

      const squareSize = 4;
      const spacing = 2;

      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
          const x = 50 + col * (squareSize + spacing);
          const y = 50 + row * (squareSize + spacing) + 20;
          const colorIndex = row * 4 + col;
          doc
            .rect(x, y, squareSize, squareSize)
            .fill(colors[colorIndex % colors.length]);
        }
      }
    }

    // Company name (center)
    doc
      .fontSize(18)
      .font("Helvetica-Bold")
      .fillColor("#2c3e50")
      .text(companyName, { align: "center" })
      .moveDown(0.3);

    // Company address (center)
    doc
      .fontSize(10)
      .font("Helvetica")
      .fillColor("#7f8c8d")
      .text(companyAddress, { align: "center" })
      .moveDown(0.5);

    // Payslip title
    doc
      .fontSize(14)
      .font("Helvetica-Bold")
      .fillColor("#2c3e50")
      .text(`Payslip for the month of ${monthName}`, { align: "center" })
      .moveDown(1.5);

    // Reset fill color
    doc.fillColor("black");
  }

  /**
   * Add employee information section
   */
  addEmployeeInfo(doc, employeeData) {
    const startY = doc.y;
    const boxWidth = doc.page.width - 100;
    const boxHeight = 130;

    // Draw employee info box
    doc.rect(50, startY, boxWidth, boxHeight).stroke("#bdc3c7");

    // Vertical line separating left and right columns
    const midPoint = 50 + boxWidth / 2;
    doc
      .moveTo(midPoint, startY)
      .lineTo(midPoint, startY + boxHeight)
      .stroke("#bdc3c7");

    // Left column data
    const leftData = [
      { label: "Name:", value: employeeData.name || "N/A" },
      { label: "Employee ID:", value: employeeData.employeeId || "N/A" },
      { label: "Designation:", value: employeeData.designation || "N/A" },
      { label: "Department:", value: employeeData.department || "N/A" },
      { label: "Location:", value: employeeData.location || "N/A" },
      { label: "Date of Joining:", value: employeeData.dateOfJoining || "N/A" },
    ];

    // Right column data
    const rightData = [
      {
        label: "Payable Days in Pay Period:",
        value: employeeData.payableDays || "31",
      },
      { label: "LOP Days:", value: employeeData.lopDays || "0.0" },
      { label: "Bank Name:", value: employeeData.bankName || "None" },
      {
        label: "Bank Account Number:",
        value: employeeData.bankAccount || "None",
      },
      { label: "PAN:", value: employeeData.pan || "N/A" },
      { label: "UAN:", value: employeeData.uan || "N/A" },
      { label: "PF Number:", value: employeeData.pfNumber || "None" },
    ];

    doc.fontSize(10).font("Helvetica");

    // Left column
    leftData.forEach((item, index) => {
      const y = startY + 18 + index * 15;
      doc
        .text(item.label, 60, y, { width: 100 })
        .text(item.value, 150, y, { width: 200 });
    });

    // Right column
    rightData.forEach((item, index) => {
      const y = startY + 18 + index * 15;
      doc
        .text(item.label, midPoint + 10, y, { width: 140 })
        .text(item.value, midPoint + 150, y, { width: 150 });
    });

    doc.y = startY + boxHeight + 20;
  }

  /**
   * Add salary details section
   */
  addSalaryDetails(doc, employeeData) {
    const startY = doc.y;
    const tableWidth = doc.page.width - 100;
    const leftColumnWidth = tableWidth / 2;
    const rightColumnStart = 50 + leftColumnWidth;

    // Create table border
    const tableHeight = 160;
    doc.rect(50, startY, tableWidth, tableHeight).stroke("#bdc3c7");

    // Vertical line separating earnings and deductions
    doc
      .moveTo(rightColumnStart, startY)
      .lineTo(rightColumnStart, startY + tableHeight)
      .stroke("#bdc3c7");

    // Earnings section (left side)
    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("Earnings", 60, startY + 10);
    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("Amount", rightColumnStart - 55, startY + 10);

    doc
      .moveTo(50, startY + 25)
      .lineTo(rightColumnStart, startY + 25)
      .stroke("#bdc3c7");

    // Earnings data
    const earnings = [
      { desc: "Basic", amount: employeeData.basic_salary || 0 },
      { desc: "HRA", amount: employeeData.hra || 0 },
      {
        desc: "Telephone Reimbursements",
        amount: employeeData.telephone_reimbursements || 0,
      },
      { desc: "Other Allowance", amount: employeeData.other_allowance || 0 },
      {
        desc: "Conveyance Allowance",
        amount: employeeData.conveyance_allowance || 0,
      },
    ];

    let totalEarnings = 0;
    let currentY = startY + 35;

    doc.fontSize(10).font("Helvetica");

    earnings.forEach((earning) => {
      // Description
      doc.fontSize(10).font("Helvetica");
      doc.text(earning.desc, 60, currentY, { width: leftColumnWidth - 120 });
      // Amount
      doc
        .font(this.fontPath)
        .fontSize(10)
        .text(
          this.formatCurrency(earning.amount),
          rightColumnStart - 110,
          currentY,
          { width: 100, align: "right" }
        );
      currentY += 20;
      totalEarnings += earning.amount;
    });

    // Total Earnings line
    doc
      .moveTo(50, currentY - 5)
      .lineTo(rightColumnStart, currentY - 5)
      .stroke("#bdc3c7");

    doc.fontSize(10).font("Helvetica-Bold");
    doc.text("Total Earnings", 60, currentY + 5, {
      width: leftColumnWidth - 120,
    });
    doc
      .font(this.boldFontPath)
      .fontSize(10)
      .text(
        this.formatCurrency(totalEarnings),
        rightColumnStart - 110,
        currentY + 5,
        { width: 100, align: "right" }
      );

    // Deductions section (right side)
    const deductionsStartY = startY;
    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("Deductions", rightColumnStart + 10, deductionsStartY + 10);

    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("Amount", doc.page.width - 105, startY + 10);

    doc
      .moveTo(rightColumnStart, deductionsStartY + 25)
      .lineTo(doc.page.width - 50, deductionsStartY + 25)
      .stroke("#bdc3c7");

    // Deductions data
    const deductions = [
      { desc: "PF Employee Contribution", amount: employeeData.pf || 0 },
      { desc: "Professional Tax", amount: employeeData.professional_tax || 0 },
      { desc: "ESI - Employee Contribution", amount: employeeData.esi_employee_contribution || 0 },
      { desc: "", amount: "" },
      { desc: "", amount: "" },
    ];

    let totalDeductions = 0;
    let deductionsY = deductionsStartY + 35;

    doc.fontSize(10).font("Helvetica");

    deductions.forEach((deduction) => {
      // Description
      doc.fontSize(10).font("Helvetica");
      doc.text(deduction.desc, rightColumnStart + 10, deductionsY, {
        width: leftColumnWidth - 120,
      });
      // Amount
      if (deduction.amount !== "") {
        doc
          .font(this.fontPath)
          .fontSize(10)
          .text(
            this.formatCurrency(deduction.amount),
            doc.page.width - 160,
            deductionsY,
            { width: 100, align: "right" }
          );
      }
      deductionsY += 20;
      totalDeductions += deduction.amount;
    });

    // Total Deductions line
    doc
      .moveTo(rightColumnStart, deductionsY - 5)
      .lineTo(doc.page.width - 50, deductionsY - 5)
      .stroke("#bdc3c7");

    doc.fontSize(10).font("Helvetica-Bold");
    doc.text("Total Deductions", rightColumnStart + 10, deductionsY + 5, {
      width: leftColumnWidth - 120,
    });
    doc
      .font(this.boldFontPath)
      .fontSize(10)
      .text(
        this.formatCurrency(totalDeductions),
        doc.page.width - 160,
        deductionsY + 5,
        { width: 100, align: "right" }
      );

    doc.y = startY + tableHeight + 20;
  }

  /**
   * Add net salary section
   */
  addNetSalary(doc, employeeData) {
    const totalEarnings = this.calculateTotalEarnings(employeeData);
    const totalDeductions = this.calculateTotalDeductions(employeeData);
    const netSalary = totalEarnings - totalDeductions;
    const expenseReimbursements = employeeData.expenseReimbursements || 0;
    const totalPayable = netSalary + expenseReimbursements;

    const startY = doc.y;

    // Net Pay section
    doc.fontSize(10).font("Helvetica");
    doc
      .font(this.fontPath)
      .fontSize(10)
      .text(
        `Net Pay for the month: ${this.formatCurrency(netSalary)}`,
        50,
        startY,
        { width: 200 }
      );

    // Expense Reimbursements
    doc
      .font(this.fontPath)
      .fontSize(10)
      .text(
        `Expense Reimbursements: ${this.formatCurrency(expenseReimbursements)}`,
        50,
        startY + 20,
        { width: 200 }
      );

    // Total Payable (bold)
    doc.fontSize(10).font(this.boldFontPath);
    doc
      .font(this.boldFontPath)
      .fontSize(10)
      .text(
        `Total Payable: ${this.formatCurrency(totalPayable)}`,
        50,
        startY + 40,
        { width: 200 }
      );

    doc.y = startY + 60;
  }

  /**
   * Add footer section
   */
  addFooter(doc, month) {
    doc.moveDown(2);

    // Footer text
    doc
      .fontSize(9)
      .font("Helvetica")
      .text(
        "This is a system generated payslip and does not require signature.",
        { align: "center" }
      );
  }

  /**
   * Add table header
   */
  addTableHeader(doc, headers, y) {
    const tableWidth =
      doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const colWidth = tableWidth / headers.length;

    // Header background
    doc.rect(doc.page.margins.left, y, tableWidth, 25).fill("#6c757d");

    // Header text
    doc.fontSize(11).font("Helvetica-Bold").fillColor("white");

    headers.forEach((header, index) => {
      doc.text(header, doc.page.margins.left + index * colWidth + 10, y + 8, {
        width: colWidth - 20,
      });
    });

    doc.fillColor("black");
  }

  /**
   * Add table row
   */
  addTableRow(doc, description, amount, y) {
    const tableWidth =
      doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const colWidth = tableWidth / 2;

    // Row background (alternating)
    const rowIndex = Math.floor((y - 200) / 25);
    if (rowIndex % 2 === 0) {
      doc.rect(doc.page.margins.left, y, tableWidth, 25).fill("#f8f9fa");
    }

    // Row content
    doc
      .fontSize(10)
      .font("Helvetica")
      .text(description, doc.page.margins.left + 10, y + 8, {
        width: colWidth - 20,
      })
      .text(amount, doc.page.margins.left + colWidth + 10, y + 8, {
        width: colWidth - 20,
        align: "right",
      });
  }

  /**
   * Calculate total earnings
   */
  calculateTotalEarnings(employeeData) {
    return (
      (employeeData.basic_salary || 0) +
      (employeeData.hra || 0) +
      (employeeData.telephone_reimbursements || 0) +
      (employeeData.other_allowance || 0) +
      (employeeData.conveyance_allowance || 0)
    );
  }

  /**
   * Calculate total deductions
   */
  calculateTotalDeductions(employeeData) {
    return (
      (employeeData.pf || 0) +
      (employeeData.professional_tax || 0) +
      (employeeData.esi || 0)
    );
  }

  /**
   * Format currency
   */
  formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  /**
   * Generate salary slip from Excel data
   * @param {Array} excelData - Array of employee data from Excel
   * @param {Object} options - Generation options
   * @returns {Buffer} PDF buffer
   */
  async generateSalarySlipsFromExcel(excelData, options = {}, monthName) {
    if (!excelData || excelData.length === 0) {
      throw new Error("No employee data provided");
    }

    // For multiple employees, generate separate PDFs or combine them
    if (excelData.length === 1) {
      return await this.generateSalarySlip(excelData[0], options, monthName);
    } else {
      // Generate combined PDF for multiple employees
      return await this.generateMultipleSalarySlips(
        excelData,
        options,
        monthName
      );
    }
  }

  /**
   * Generate multiple salary slips in one PDF
   */
  async generateMultipleSalarySlips(employeesData, options = {}, monthName) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({
          size: "A4",
          margins: {
            top: 50,
            bottom: 50,
            left: 50,
            right: 50,
          },
        });

        const buffers = [];
        doc.on("data", buffers.push.bind(buffers));
        doc.on("end", () => {
          const pdfBuffer = Buffer.concat(buffers);
          resolve(pdfBuffer);
        });

        employeesData.forEach((employeeData, index) => {
          if (index > 0) {
            doc.addPage();
          }
          this.generateSalarySlipContent(doc, employeeData, options, monthName);
        });

        doc.end();
      } catch (error) {
        reject(
          new Error(
            `Failed to generate multiple salary slips: ${error.message}`
          )
        );
      }
    });
  }
}

module.exports = new SalarySlipGenerator();
