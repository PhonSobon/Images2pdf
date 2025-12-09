let selectedFiles = [];

// Get DOM elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const imagePreview = document.getElementById('imagePreview');
const previewSection = document.getElementById('previewSection');
const convertBtn = document.getElementById('convertBtn');
const clearBtn = document.getElementById('clearBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const message = document.getElementById('message');

// Click to upload
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// Drag and drop events
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
});

// File input change
fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
});

// Handle selected files
function handleFiles(files) {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
        showMessage('Please select valid image files', 'error');
        return;
    }

    selectedFiles = [...selectedFiles, ...imageFiles];
    displayPreviews();
    hideMessage();
}

// Display image previews
function displayPreviews() {
    imagePreview.innerHTML = '';
    
    selectedFiles.forEach((file, index) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            const imageItem = document.createElement('div');
            imageItem.className = 'image-item';
            imageItem.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <button class="remove-btn" onclick="removeImage(${index})">×</button>
            `;
            imagePreview.appendChild(imageItem);
        };
        
        reader.readAsDataURL(file);
    });

    if (selectedFiles.length > 0) {
        previewSection.style.display = 'block';
    }
}

// Remove image from selection
function removeImage(index) {
    selectedFiles.splice(index, 1);
    
    if (selectedFiles.length === 0) {
        previewSection.style.display = 'none';
        fileInput.value = '';
    }
    
    displayPreviews();
}

// Clear all images
clearBtn.addEventListener('click', () => {
    selectedFiles = [];
    fileInput.value = '';
    previewSection.style.display = 'none';
    hideMessage();
});

// Convert to PDF
convertBtn.addEventListener('click', async () => {
    if (selectedFiles.length === 0) {
        showMessage('Please select at least one image', 'error');
        return;
    }

    const formData = new FormData();
    selectedFiles.forEach(file => {
        formData.append('images', file);
    });

    // Show progress
    progressSection.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = 'Converting images to PDF...';
    convertBtn.disabled = true;
    clearBtn.disabled = true;

    // Simulate progress
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += 10;
        if (progress <= 90) {
            progressFill.style.width = progress + '%';
        }
    }, 200);

    try {
        const response = await fetch('/convert', {
            method: 'POST',
            body: formData
        });

        clearInterval(progressInterval);
        progressFill.style.width = '100%';

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Conversion failed');
        }

        // Download PDF
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'converted_images.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        progressText.textContent = 'Conversion complete!';
        showMessage('PDF created successfully!', 'success');

        // Reset after success
        setTimeout(() => {
            selectedFiles = [];
            fileInput.value = '';
            previewSection.style.display = 'none';
            progressSection.style.display = 'none';
            convertBtn.disabled = false;
            clearBtn.disabled = false;
        }, 2000);

    } catch (error) {
        clearInterval(progressInterval);
        progressSection.style.display = 'none';
        showMessage('Error: ' + error.message, 'error');
        convertBtn.disabled = false;
        clearBtn.disabled = false;
    }
});

// Show message
function showMessage(text, type) {
    message.textContent = text;
    message.className = 'message ' + type;
    message.style.display = 'block';
}

// Hide message
function hideMessage() {
    message.style.display = 'none';
}
