# BBA Submissions Setup Guide

This guide will help you set up the BBA submissions functionality for the IMM Admin panel.

## Database Setup

1. **Create the database table:**
   - **Recommended**: Visit `setup_bba.php` in your browser (e.g., `http://your-domain/api/setup_bba.php`)
   - This will create the table, directories, and security files automatically
   - Alternative: Run the SQL script `create_bba_table.sql` manually

2. **Table Structure:**
   - `id` - Primary key (auto-increment)
   - `fullname` - Student's full name
   - `contact` - Contact number (10 digits)
   - `email` - Email address
   - `address` - City/Address
   - `course` - Course name (default: BBA)
   - `completed12th` - Eligibility status (yes/no)
   - `file_path` - Path to uploaded marksheet file
   - `submission_date` - Timestamp of submission
   - `updated_at` - Timestamp of last update

## File Structure

```
api/
├── includes/
│   └── bba.php              # BBA class for database operations
├── indexBBA.php             # Main API endpoint
├── create_bba_table.sql     # Database table creation script
├── setup_bba.php            # Setup script (creates everything automatically)
└── uploads/
    ├── .htaccess            # Security rules for uploads directory (auto-created)
    └── bba/                 # Directory for uploaded files (auto-created)
        └── .htaccess        # Security rules for BBA uploads (auto-created)
```

## API Endpoints

### POST /api/indexBBA.php
Submit a new BBA application
- Accepts both JSON and FormData
- Handles file uploads (PDF, DOC, DOCX)
- Validates all input fields

### GET /api/indexBBA.php
Retrieve all BBA submissions
- Returns paginated results
- Includes all submission details

### GET /api/indexBBA.php?id={id}
Retrieve a specific BBA submission by ID
- Returns single submission details
- Useful for detailed views

### DELETE /api/indexBBA.php
Delete selected submissions
- Requires authentication
- Accepts array of IDs
- Removes associated files

### PUT /api/indexBBA.php
Update existing submission
- Requires authentication
- Updates all fields except ID

## Frontend Integration

1. **Enquiry Form** (`src/pages/dashboard/enquiry-form.jsx`)
   - Updated to use real API endpoint
   - Handles file uploads
   - Shows success/error messages

2. **BBA Submissions Page** (`src/pages/dashboard/BBASubmissions.jsx`)
   - Lists all submissions
   - Search and filter functionality
   - Bulk delete operations
   - Export to Excel
   - View detailed submission info
   - Download uploaded PDF files (similar to JobApplications)
   - Dedicated Marksheet column for easy file access

## Features

- ✅ Form validation (client and server-side)
- ✅ File upload handling (PDF, DOC, DOCX)
- ✅ PDF download and display (similar to JobApplications)
- ✅ Search and filtering
- ✅ Bulk operations
- ✅ Excel export
- ✅ File download with direct links
- ✅ Responsive design
- ✅ Error handling
- ✅ Authentication for admin operations

## Security Features

- Input sanitization
- File type validation (PDF, DOC, DOCX only)
- File size limits (5MB maximum)
- Filename sanitization
- SQL injection prevention
- Authentication required for admin operations
- CORS headers configured
- .htaccess security rules for uploads directory
- Prevention of script execution in uploads

## Usage

1. Students can submit applications through the enquiry form
2. Admins can view, search, and manage submissions through the BBA Submissions page
3. Files are stored securely in the uploads/bba/ directory
4. All operations are logged and validated

## Troubleshooting

- Ensure the `uploads/bba/` directory is writable
- Check database connection in `includes/database.php`
- Verify file permissions for uploaded files
- Check server logs for any PHP errors
