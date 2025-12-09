from flask import Flask, render_template, request, send_file, jsonify
from PIL import Image
import io
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.utils import ImageReader
import os

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/convert', methods=['POST'])
def convert_to_pdf():
    try:
        if 'images' not in request.files:
            return jsonify({'error': 'No images uploaded'}), 400
        
        files = request.files.getlist('images')
        
        if not files or files[0].filename == '':
            return jsonify({'error': 'No images selected'}), 400
        
        # Create PDF in memory
        pdf_buffer = io.BytesIO()
        c = canvas.Canvas(pdf_buffer, pagesize=A4)
        page_width, page_height = A4
        
        for file in files:
            if file and allowed_file(file.filename):
                # Read image
                img = Image.open(file.stream)
                
                # Convert RGBA to RGB if necessary
                if img.mode == 'RGBA':
                    img = img.convert('RGB')
                
                # Calculate dimensions to fit page while maintaining aspect ratio
                img_width, img_height = img.size
                aspect = img_height / float(img_width)
                
                # Fit image to page with margins
                margin = 50
                available_width = page_width - 2 * margin
                available_height = page_height - 2 * margin
                
                if img_width > img_height:
                    # Landscape orientation
                    new_width = min(available_width, img_width)
                    new_height = new_width * aspect
                    if new_height > available_height:
                        new_height = available_height
                        new_width = new_height / aspect
                else:
                    # Portrait orientation
                    new_height = min(available_height, img_height)
                    new_width = new_height / aspect
                    if new_width > available_width:
                        new_width = available_width
                        new_height = new_width * aspect
                
                # Center image on page
                x = (page_width - new_width) / 2
                y = (page_height - new_height) / 2
                
                # Save image to BytesIO
                img_buffer = io.BytesIO()
                img.save(img_buffer, format='PNG')
                img_buffer.seek(0)
                
                # Draw image on PDF
                c.drawImage(ImageReader(img_buffer), x, y, width=new_width, height=new_height)
                c.showPage()
        
        c.save()
        pdf_buffer.seek(0)
        
        return send_file(
            pdf_buffer,
            mimetype='application/pdf',
            as_attachment=True,
            download_name='converted.pdf'
        )
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def allowed_file(filename):
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

if __name__ == '__main__':
    app.run(debug=True, port=5000)
