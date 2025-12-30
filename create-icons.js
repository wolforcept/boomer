// Simple PNG icon generator using Canvas API
// Run with: node create-icons.js (requires canvas package)
// Or open generate-icons.html in browser and download manually

const fs = require('fs');
const path = require('path');

// Check if canvas is available
let createCanvas;
try {
    createCanvas = require('canvas').createCanvas;
} catch (e) {
    console.log('Canvas package not found. Using fallback method...');
    console.log('');
    console.log('To generate PNG icons, either:');
    console.log('1. Install canvas: npm install canvas');
    console.log('2. Open generate-icons.html in a browser and download the icons');
    console.log('');
    console.log('Creating placeholder icons with base64 data...');
    createPlaceholders();
    process.exit(0);
}

const sizes = [192, 512];
const iconsDir = path.join(__dirname, 'icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
}

sizes.forEach(size => {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Background
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient;
    
    // Rounded rectangle background
    const radius = size * 0.2;
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(size - radius, 0);
    ctx.quadraticCurveTo(size, 0, size, radius);
    ctx.lineTo(size, size - radius);
    ctx.quadraticCurveTo(size, size, size - radius, size);
    ctx.lineTo(radius, size);
    ctx.quadraticCurveTo(0, size, 0, size - radius);
    ctx.lineTo(0, radius);
    ctx.quadraticCurveTo(0, 0, radius, 0);
    ctx.closePath();
    ctx.fill();
    
    // Card shape
    const cardWidth = size * 0.5;
    const cardHeight = size * 0.65;
    const cardX = (size - cardWidth) / 2;
    const cardY = (size - cardHeight) / 2;
    const cardRadius = size * 0.05;
    
    // Card gradient
    const cardGradient = ctx.createLinearGradient(cardX, cardY, cardX + cardWidth, cardY + cardHeight);
    cardGradient.addColorStop(0, '#16213e');
    cardGradient.addColorStop(1, '#0f0f1a');
    ctx.fillStyle = cardGradient;
    
    // Draw card
    ctx.beginPath();
    ctx.moveTo(cardX + cardRadius, cardY);
    ctx.lineTo(cardX + cardWidth - cardRadius, cardY);
    ctx.quadraticCurveTo(cardX + cardWidth, cardY, cardX + cardWidth, cardY + cardRadius);
    ctx.lineTo(cardX + cardWidth, cardY + cardHeight - cardRadius);
    ctx.quadraticCurveTo(cardX + cardWidth, cardY + cardHeight, cardX + cardWidth - cardRadius, cardY + cardHeight);
    ctx.lineTo(cardX + cardRadius, cardY + cardHeight);
    ctx.quadraticCurveTo(cardX, cardY + cardHeight, cardX, cardY + cardHeight - cardRadius);
    ctx.lineTo(cardX, cardY + cardRadius);
    ctx.quadraticCurveTo(cardX, cardY, cardX + cardRadius, cardY);
    ctx.closePath();
    ctx.fill();
    
    // Card border
    ctx.strokeStyle = '#e94560';
    ctx.lineWidth = size * 0.01;
    ctx.stroke();
    
    // Diamond symbol
    ctx.fillStyle = '#e94560';
    ctx.font = `${size * 0.25}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♦', size / 2, size / 2);
    
    // Save to file
    const buffer = canvas.toBuffer('image/png');
    const filename = path.join(iconsDir, `icon-${size}.png`);
    fs.writeFileSync(filename, buffer);
    console.log(`Created ${filename}`);
});

console.log('Done!');

function createPlaceholders() {
    // Create simple 1x1 placeholder PNGs
    const sizes = [192, 512];
    const iconsDir = path.join(__dirname, 'icons');
    
    if (!fs.existsSync(iconsDir)) {
        fs.mkdirSync(iconsDir, { recursive: true });
    }
    
    // Minimal valid PNG (1x1 transparent pixel)
    // This is a base64 encoded 1x1 PNG
    const minimalPng = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        'base64'
    );
    
    sizes.forEach(size => {
        const filename = path.join(iconsDir, `icon-${size}.png`);
        if (!fs.existsSync(filename)) {
            fs.writeFileSync(filename, minimalPng);
            console.log(`Created placeholder ${filename}`);
        }
    });
}


