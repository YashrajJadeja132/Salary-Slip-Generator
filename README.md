# Excel to PDF API

A Node.js API service that converts Excel files (.xlsx, .xls) to PDF documents with specialized salary slip generation.

## Features

- Upload Excel files and convert them to PDF
- **Specialized salary slip generation** with professional formatting
- Support for .xlsx and .xls file formats
- Automatic data type detection and formatting
- Clean, professional PDF output with headers and styling
- File size validation (10MB limit)
- Error handling and validation
- RESTful API endpoints
- Web interface for easy testing

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

The server will start on port 3000 by default.

## API Endpoints

### POST /api/excel-to-pdf

Convert an Excel file to PDF.

### POST /api/salary-slip

Generate professional salary slips from Excel data.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: 
  - `excelFile` (file): Excel file (.xlsx or .xls) with salary data
  - `companyName` (optional): Company name for the salary slip
  - `companyAddress` (optional): Company address
  - `month` (optional): Pay period (e.g., "August 2025")
  - `separate` (optional): Set to "true" to generate separate PDFs for each employee (returns ZIP file)

**Expected Excel Columns for Salary Slip:**
- Employee ID, Name, Department, Designation, Location
- Date of Joining, Payable Days, LOP Days
- Bank Name, Bank Account, PAN, UAN, PF Number
- Basic Salary, HRA, Telephone Reimbursements, Other Allowance, Conveyance Allowance
- PF, Professional Tax, ESI, Expense Reimbursements

**Response:**
- Success: PDF file download (combined) or ZIP file download (separate PDFs)
- Error: JSON error message

**Example using curl (General PDF):**
```bash
curl -X POST \
  -F "excelFile=@your-file.xlsx" \
  -F "title=My Report" \
  -F "includeHeaders=true" \
  http://localhost:3000/api/excel-to-pdf \
  --output report.pdf
```

**Example using curl (Combined Salary Slip):**
```bash
curl -X POST \
  -F "excelFile=@salary-data.xlsx" \
  -F "companyName=Your Company" \
  -F "companyAddress=123 Business St, City" \
  -F "month=August 2025" \
  http://localhost:3000/api/salary-slip \
  --output salary-slips.pdf
```

**Example using curl (Separate Salary Slips):**
```bash
curl -X POST \
  -F "excelFile=@salary-data.xlsx" \
  -F "companyName=Your Company" \
  -F "companyAddress=123 Business St, City" \
  -F "month=August 2025" \
  -F "separate=true" \
  http://localhost:3000/api/salary-slip \
  --output salary-slips-separate.zip
```

**Example using JavaScript (General PDF):**
```javascript
const formData = new FormData();
formData.append('excelFile', fileInput.files[0]);
formData.append('title', 'My Custom Report');
formData.append('includeHeaders', 'true');

fetch('http://localhost:3000/api/excel-to-pdf', {
    method: 'POST',
    body: formData
})
.then(response => response.blob())
.then(blob => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.pdf';
    a.click();
});
```

**Example using JavaScript (Combined Salary Slip):**
```javascript
const formData = new FormData();
formData.append('excelFile', fileInput.files[0]);
formData.append('companyName', 'Your Company');
formData.append('companyAddress', '123 Business St, City');
formData.append('month', 'August 2025');

fetch('http://localhost:3000/api/salary-slip', {
    method: 'POST',
    body: formData
})
.then(response => response.blob())
.then(blob => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'salary-slips.pdf';
    a.click();
});
```

**Example using JavaScript (Separate Salary Slips):**
```javascript
const formData = new FormData();
formData.append('excelFile', fileInput.files[0]);
formData.append('companyName', 'Your Company');
formData.append('companyAddress', '123 Business St, City');
formData.append('month', 'August 2025');
formData.append('separate', 'true');

fetch('http://localhost:3000/api/salary-slip', {
    method: 'POST',
    body: formData
})
.then(response => response.blob())
.then(blob => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'salary-slips-separate.zip';
    a.click();
});
```

### GET /api/health

Health check endpoint.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### GET /

API information and available endpoints.

## File Requirements

- Supported formats: .xlsx, .xls
- Maximum file size: 10MB
- The first worksheet will be used for conversion
- Empty rows will be skipped
- Headers should be in the first row

## Error Handling

The API returns appropriate HTTP status codes and error messages:

- `400 Bad Request`: Invalid file format, missing file, or empty Excel file
- `413 Payload Too Large`: File size exceeds 10MB limit
- `500 Internal Server Error`: Server-side processing errors

## Dependencies

- **express**: Web framework
- **multer**: File upload handling
- **xlsx**: Excel file parsing
- **pdfkit**: PDF generation
- **archiver**: ZIP file creation for separate PDFs
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management
- **morgan**: HTTP request logger

## Project Structure

```
salary-slips/
├── server.js                    # Main server file
├── utils/
│   ├── excelParser.js          # Excel file parsing utility
│   ├── pdfGenerator.js         # General PDF generation utility
│   └── salarySlipGenerator.js  # Salary slip PDF generation utility
├── public/
│   └── index.html              # Web interface
├── uploads/                    # Temporary file storage
├── sample-data.js              # Sample data generator
├── sample-salary-data.js       # Sample salary data generator
├── package.json                # Dependencies and scripts
└── README.md                   # This file
```

## Sample Data

Create sample Excel files for testing:

```bash
# For general Excel to PDF testing
npm run create-sample

# For salary slip testing
npm run create-salary-sample
```

## Development

To run in development mode:
```bash
npm run dev
```

## License

ISC
