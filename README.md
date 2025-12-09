# Image to PDF Converter

A web application to convert single or multiple images to PDF format using Python Flask backend and HTML/CSS/JavaScript frontend.

## Features

- Drag & drop or click to upload images
- Support for multiple image formats (PNG, JPG, JPEG, GIF, BMP, WEBP)
- Convert single or multiple images to PDF
- Image preview before conversion
- Responsive design
- Fast conversion
- Beautiful gradient UI

## Installation

1. Install required Python packages:
```bash
pip install -r requirements.txt
```

## Usage

1. Run the Flask application:
```bash
python app.py
```

2. Open your browser and navigate to:
```
http://localhost:5000
```

3. Upload images by:
   - Clicking on the upload area and selecting files
   - Dragging and dropping images onto the upload area

4. Click "Convert to PDF" to download the converted PDF file

## Project Structure

```
├── app.py              # Flask backend server
├── requirements.txt    # Python dependencies
├── templates/
│   └── index.html     # Main HTML page
└── static/
    ├── style.css      # Styling
    └── script.js      # JavaScript functionality
```

## Technologies Used

- **Backend**: Python Flask, Pillow, ReportLab
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **PDF Generation**: ReportLab library

## Notes

- Maximum file size: 16MB per upload
- Images are automatically fitted to A4 page size
- RGBA images are converted to RGB for PDF compatibility
- Images maintain aspect ratio when converted
