const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const logger = require("morgan");
const archiver = require("archiver");
require("dotenv").config();

const excelParser = require("./utils/excelParser");
const salarySlipGenerator = require("./utils/salarySlipGenerator");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(logger("dev"));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = [".xlsx", ".xls"];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error("Only Excel files (.xlsx, .xls) are allowed!"), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Salary slip generation endpoint
app.post("/api/salary-slip", upload.single("excelFile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No Excel file uploaded",
        message: 'Please upload an Excel file using the field name "excelFile"',
      });
    }

    console.log(`Processing salary slip file: ${req.file.filename}`);

    // Parse Excel file
    const excelData = await excelParser.parseExcelFile(req.file.path);

    if (!excelData || excelData.length === 0) {
      return res.status(400).json({
        error: "Invalid Excel file",
        message: "The uploaded Excel file appears to be empty or invalid",
      });
    }

    // Check if user wants separate PDFs or combined
    const generateSeparate =
      req.query.separate === "true" || req.body.separate === "true";

    let pdfBuffer;
    let filename = "salary-slips.pdf";

    if (generateSeparate && excelData.length > 1) {
      // Generate separate PDFs for each employee
      const zipBuffer = await new Promise(async (resolve, reject) => {
        const archive = archiver("zip", { zlib: { level: 9 } });
        const chunks = [];

        archive.on("data", (chunk) => chunks.push(chunk));
        archive.on("end", () => resolve(Buffer.concat(chunks)));
        archive.on("error", reject);

        // Generate PDF for each employee
        for (let index = 0; index < excelData.length; index++) {
          const employee = excelData[index];
          try {
            const employeePdf = await salarySlipGenerator.generateSalarySlip(
              employee,
              {
                companyName: req.body.companyName || "Your Company Name",
                companyAddress: req.body.companyAddress || "Company Address",
                month:
                  req.body.month ||
                  new Date().toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  }),
              },
              req.body.month
            );

            const employeeName = employee.name || `Employee_${index + 1}`;
            const safeName = employeeName.replace(/[^a-zA-Z0-9]/g, "_");
            archive.append(employeePdf, {
              name: `salary_slip_${safeName}.pdf`,
            });
          } catch (error) {
            console.error(
              `Error generating PDF for employee ${index + 1}:`,
              error
            );
          }
        }

        archive.finalize();
      });

      pdfBuffer = zipBuffer;
      filename = "salary-slips-separate.zip";
    } else {
      // Generate combined PDF
      pdfBuffer = await salarySlipGenerator.generateSalarySlipsFromExcel(
        excelData,
        {
          companyName: req.body.companyName || "Your Company Name",
          companyAddress: req.body.companyAddress || "Company Address",
          month:
            req.body.month ||
            new Date().toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            }),
        },
        req.body.month
      );
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    // Set response headers for download
    if (filename.endsWith(".zip")) {
      res.setHeader("Content-Type", "application/zip");
    } else {
      res.setHeader("Content-Type", "application/pdf");
    }
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    console.error("Error processing salary slip:", error);

    // Clean up uploaded file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      error: "Internal server error",
      message: error.message || "An error occurred while processing the file",
    });
  }
});

// 404 handler - catch all unmatched routes
app.use((req, res) => {
  res.status(404).json({
    error: "Not found",
    message: "The requested endpoint does not exist",
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
