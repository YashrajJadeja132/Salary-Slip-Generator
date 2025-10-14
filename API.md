# Excel to PDF API Documentation

## Overview

This API provides endpoints to convert Excel files (.xlsx, .xls) to PDF documents. The service handles file uploads, data parsing, and PDF generation with professional formatting.

## Base URL

```
http://localhost:3000
```

## Authentication

Currently, no authentication is required. All endpoints are publicly accessible.

## Endpoints

### 1. Convert Excel to PDF

**Endpoint:** `POST /api/excel-to-pdf`

**Description:** Uploads an Excel file and converts it to a PDF document.

**Request:**

- **Content-Type:** `multipart/form-data`
- **Body Parameters:**
  - `excelFile` (file, required): Excel file (.xlsx or .xls)
  - `title` (string, optional): Custom title for the PDF document
  - `includeHeaders` (boolean, optional): Whether to include headers in the PDF (default: true)

**File Requirements:**
- Supported formats: `.xlsx`, `.xls`
- Maximum file size: 10MB
- Must contain data in the first worksheet

**Response:**

**Success (200):**
- **Content-Type:** `application/pdf`
- **Body:** PDF file binary data
- **Headers:**
  - `Content-Disposition: attachment; filename="excel-data.pdf"`
  - `Content-Length: <file-size>`

**Error Responses:**

**400 Bad Request:**
```json
{
  "error": "No Excel file uploaded",
  "message": "Please upload an Excel file using the field name 'excelFile'"
}
```

**400 Bad Request (Invalid File):**
```json
{
  "error": "Invalid Excel file",
  "message": "The uploaded Excel file appears to be empty or invalid"
}
```

**400 Bad Request (File Too Large):**
```json
{
  "error": "File too large",
  "message": "File size must be less than 10MB"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Internal server error",
  "message": "An error occurred while processing the file"
}
```

**Example Requests:**

**cURL:**
```bash
curl -X POST \
  -F "excelFile=@sample-data.xlsx" \
  -F "title=Employee Report" \
  -F "includeHeaders=true" \
  http://localhost:3000/api/excel-to-pdf \
  --output report.pdf
```

**JavaScript (Fetch):**
```javascript
const formData = new FormData();
formData.append('excelFile', fileInput.files[0]);
formData.append('title', 'Monthly Report');
formData.append('includeHeaders', 'true');

const response = await fetch('http://localhost:3000/api/excel-to-pdf', {
    method: 'POST',
    body: formData
});

if (response.ok) {
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'report.pdf';
    a.click();
}
```

**Python (requests):**
```python
import requests

url = 'http://localhost:3000/api/excel-to-pdf'
files = {'excelFile': open('sample-data.xlsx', 'rb')}
data = {
    'title': 'Employee Report',
    'includeHeaders': 'true'
}

response = requests.post(url, files=files, data=data)

if response.status_code == 200:
    with open('output.pdf', 'wb') as f:
        f.write(response.content)
```

### 2. Health Check

**Endpoint:** `GET /api/health`

**Description:** Returns the health status of the API service.

**Response:**

**200 OK:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### 3. API Information

**Endpoint:** `GET /`

**Description:** Returns information about available API endpoints.

**Response:**

**200 OK:**
```json
{
  "message": "Excel to PDF API Server",
  "endpoints": {
    "POST /api/excel-to-pdf": "Convert Excel file to PDF",
    "GET /api/health": "Health check"
  }
}
```

## Data Processing

### Excel File Processing

1. **File Validation:** Checks file format and size
2. **Sheet Selection:** Uses the first worksheet in the Excel file
3. **Header Detection:** Automatically detects headers from the first row
4. **Data Type Conversion:** Converts cell values to appropriate types (numbers, dates, strings)
5. **Empty Row Filtering:** Removes completely empty rows

### PDF Generation

1. **Header Processing:** Formats headers for display (removes underscores, capitalizes)
2. **Table Layout:** Creates a professional table layout with alternating row colors
3. **Page Management:** Automatically handles page breaks and re-adds headers on new pages
4. **Styling:** Applies consistent formatting with proper spacing and alignment

## Error Handling

The API implements comprehensive error handling:

- **File Validation:** Checks file type, size, and content
- **Data Validation:** Ensures Excel files contain valid data
- **Processing Errors:** Handles parsing and PDF generation errors
- **Cleanup:** Automatically removes temporary uploaded files

## Rate Limiting

Currently, no rate limiting is implemented. Consider implementing rate limiting for production use.

## CORS

Cross-Origin Resource Sharing (CORS) is enabled for all origins. Configure CORS settings for production use.

## File Cleanup

Uploaded files are automatically deleted after processing to prevent disk space issues.

## Testing

### Sample Data

Create a sample Excel file for testing:

```bash
npm run create-sample
```

This creates `sample-employee-data.xlsx` with sample employee data.

### Web Interface

A web interface is available at `http://localhost:3000` for easy testing and file uploads.

## Production Considerations

1. **Environment Variables:** Set `NODE_ENV=production` and configure appropriate `PORT`
2. **File Storage:** Consider using cloud storage (AWS S3, Google Cloud Storage) for uploaded files
3. **Authentication:** Implement proper authentication and authorization
4. **Rate Limiting:** Add rate limiting to prevent abuse
5. **Logging:** Implement comprehensive logging for monitoring
6. **Error Monitoring:** Set up error tracking (Sentry, etc.)
7. **Load Balancing:** Use multiple server instances for high availability
8. **SSL/TLS:** Enable HTTPS in production

## Dependencies

- **express:** Web framework
- **multer:** File upload handling
- **xlsx:** Excel file parsing
- **pdfkit:** PDF generation
- **cors:** Cross-origin resource sharing
- **dotenv:** Environment variable management
