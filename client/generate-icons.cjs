const fs = require('fs');
const path = require('path');

// Simple 1x1 blue pixel PNG (base64 encoded)
const bluePixelBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const iconsDir = path.join(__dirname, 'public', 'icons');
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

sizes.forEach(size => {
  const filename = `icon-${size}x${size}.png`;
  const filepath = path.join(iconsDir, filename);
  fs.writeFileSync(filepath, Buffer.from(bluePixelBase64, 'base64'));
  console.log(`Created ${filename}`);
});

// Also create flight and booking icons
fs.writeFileSync(path.join(iconsDir, 'flight-icon.png'), Buffer.from(bluePixelBase64, 'base64'));
fs.writeFileSync(path.join(iconsDir, 'booking-icon.png'), Buffer.from(bluePixelBase64, 'base64'));

console.log('All placeholder icons created. Replace with proper icons later.');