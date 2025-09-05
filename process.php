<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Check if photo is uploaded
    if (!isset($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
        die('Error: Photo upload failed');
    }

    // Get uploaded photo
    $photo = $_FILES['photo'];
    $photoPath = $photo['tmp_name'];
    $photoType = $photo['type'];

    // Validate image type
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!in_array($photoType, $allowedTypes)) {
        die('Error: Only JPEG, PNG, and GIF images are allowed');
    }

    // Get form data
    $frame = $_POST['frame'] ?? 'frame1.png';
    $text = $_POST['text'] ?? '';
    $textColor = $_POST['textColor'] ?? '#ffffff';
    $fontSize = $_POST['fontSize'] ?? 24;
    $fontFamily = $_POST['fontFamily'] ?? 'Arial';

    // Create image resources
    $sourceImage = imagecreatefromstring(file_get_contents($photoPath));
    $frameImage = imagecreatefrompng('assets/frames/' . $frame);

    // Get dimensions
    $sourceWidth = imagesx($sourceImage);
    $sourceHeight = imagesy($sourceImage);
    $frameWidth = imagesx($frameImage);
    $frameHeight = imagesy($frameImage);

    // Create new image
    $newImage = imagecreatetruecolor($frameWidth, $frameHeight);

    // Calculate position to center the photo
    $scale = min($frameWidth / $sourceWidth, $frameHeight / $sourceHeight);
    $newWidth = $sourceWidth * $scale;
    $newHeight = $sourceHeight * $scale;
    $x = ($frameWidth - $newWidth) / 2;
    $y = ($frameHeight - $newHeight) / 2;

    // Copy and resize photo
    imagecopyresampled($newImage, $sourceImage, $x, $y, 0, 0, $newWidth, $newHeight, $sourceWidth, $sourceHeight);

    // Add frame
    imagecopy($newImage, $frameImage, 0, 0, 0, 0, $frameWidth, $frameHeight);

    // Add text if exists
    if (!empty($text)) {
        // Convert hex color to RGB
        $textColor = str_replace('#', '', $textColor);
        $r = hexdec(substr($textColor, 0, 2));
        $g = hexdec(substr($textColor, 2, 2));
        $b = hexdec(substr($textColor, 4, 2));
        $color = imagecolorallocate($newImage, $r, $g, $b);

        // Add text
        $textX = $frameWidth / 2;
        $textY = $frameHeight - 30;
        imagettftext($newImage, $fontSize, 0, $textX, $textY, $color, $fontFamily . '.ttf', $text);
    }

    // Save image
    $outputPath = 'generated/twibbon_' . time() . '.png';
    imagepng($newImage, $outputPath);

    // Free memory
    imagedestroy($sourceImage);
    imagedestroy($frameImage);
    imagedestroy($newImage);

    // Return image URL
    echo $outputPath;
}
