document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('twibbonForm');
    const photoInput = document.getElementById('photo');
    const textInput = document.getElementById('textInput');
    const textColorInput = document.getElementById('textColor');
    const fontSizeInput = document.getElementById('fontSize');
    const fontSizeValue = document.getElementById('fontSizeValue');
    const fontFamilySelect = document.getElementById('fontFamily');
    const previewSection = document.getElementById('previewSection');
    const canvas = document.getElementById('previewCanvas');
    const ctx = canvas.getContext('2d');
    const downloadBtn = document.getElementById('downloadBtn');
    
    let selectedFrame = 'frame1.png';
    let userText = '';
    let textColor = '#ffffff';
    let fontSize = 24;
    let fontFamily = 'Arial';
    let uploadedImage = null;
    
    // Posisi gambar dan teks
    let imagePosition = { x: 0, y: 0 };
    let textPosition = { x: 0, y: 0 };
    let isDragging = false;
    let dragTarget = null;
    let dragStart = { x: 0, y: 0 };

    // Frame selection
    document.querySelectorAll('input[name="frame"]').forEach(radio => {
        radio.addEventListener('change', function() {
            selectedFrame = this.value;
            if (uploadedImage) generatePreview();
        });
    });

    // Text input
    textInput.addEventListener('input', function() {
        userText = this.value;
        if (uploadedImage) generatePreview();
    });

    // Text color
    textColorInput.addEventListener('input', function() {
        textColor = this.value;
        if (uploadedImage) generatePreview();
    });

    // Font size
    fontSizeInput.addEventListener('input', function() {
        fontSize = parseInt(this.value);
        fontSizeValue.textContent = fontSize + 'px';
        if (uploadedImage) generatePreview();
    });

    // Font family
    fontFamilySelect.addEventListener('change', function() {
        fontFamily = this.value;
        if (uploadedImage) generatePreview();
    });

    // Photo upload
    photoInput.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadedImage = new Image();
                uploadedImage.onload = function() {
                    // Set posisi awal gambar di tengah
                    imagePosition.x = (canvas.width - uploadedImage.width) / 2;
                    imagePosition.y = (canvas.height - uploadedImage.height) / 2;
                    
                    // Set posisi awal teks di bawah
                    textPosition.x = canvas.width / 2;
                    textPosition.y = canvas.height - 30;
                    
                    generatePreview();
                    previewSection.classList.remove('hidden');
                };
                uploadedImage.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    // Generate preview
    function generatePreview() {
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw uploaded image
        ctx.drawImage(uploadedImage, imagePosition.x, imagePosition.y);
        
        // Draw frame
        const frameImage = new Image();
        frameImage.onload = function() {
            ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
            
            // Draw text if exists
            if (userText) {
                ctx.font = `bold ${fontSize}px ${fontFamily}`;
                ctx.fillStyle = textColor;
                ctx.textAlign = 'center';
                ctx.fillText(userText, textPosition.x, textPosition.y);
            }
        };
        frameImage.src = 'assets/frames/' + selectedFrame;
    }

    // Mouse events for dragging
    canvas.addEventListener('mousedown', function(e) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Cek apakah klik di area gambar
        if (uploadedImage) {
            const imgLeft = imagePosition.x;
            const imgTop = imagePosition.y;
            const imgRight = imagePosition.x + uploadedImage.width;
            const imgBottom = imagePosition.y + uploadedImage.height;
            
            if (x >= imgLeft && x <= imgRight && y >= imgTop && y <= imgBottom) {
                isDragging = true;
                dragTarget = 'image';
                dragStart.x = x - imagePosition.x;
                dragStart.y = y - imagePosition.y;
                canvas.classList.add('dragging');
            }
        }
        
        // Cek apakah klik di area teks
        if (userText) {
            ctx.font = `bold ${fontSize}px ${fontFamily}`;
            const textWidth = ctx.measureText(userText).width;
            const textHeight = fontSize;
            const textLeft = textPosition.x - textWidth / 2;
            const textTop = textPosition.y - textHeight;
            const textRight = textPosition.x + textWidth / 2;
            const textBottom = textPosition.y;
            
            if (x >= textLeft && x <= textRight && y >= textTop && y <= textBottom) {
                isDragging = true;
                dragTarget = 'text';
                dragStart.x = x - textPosition.x;
                dragStart.y = y - textPosition.y;
                canvas.classList.add('dragging');
            }
        }
    });

    canvas.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        if (dragTarget === 'image') {
            imagePosition.x = x - dragStart.x;
            imagePosition.y = y - dragStart.y;
        } else if (dragTarget === 'text') {
            textPosition.x = x - dragStart.x;
            textPosition.y = y - dragStart.y;
        }
        
        generatePreview();
    });

    canvas.addEventListener('mouseup', function() {
        isDragging = false;
        dragTarget = null;
        canvas.classList.remove('dragging');
    });

    canvas.addEventListener('mouseleave', function() {
        isDragging = false;
        dragTarget = null;
        canvas.classList.remove('dragging');
    });

    // Download button
    downloadBtn.addEventListener('click', function() {
        canvas.toBlob(function(blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'twibbon_' + new Date().getTime() + '.png';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    });

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        if (uploadedImage) {
            generatePreview();
            previewSection.classList.remove('hidden');
        }
    });
});