require('dotenv').config();
const { run } = require('./config/db');

const images = {
  'Aircraft Engine Oil - Mobil Jet Oil 254': 'https://placehold.co/600x400/1e3a8a/ffffff?text=Mobil+Jet+Oil+254',
  'Aviation Hydraulic Fluid - Skydrol LD-4': 'https://placehold.co/600x400/1e3a8a/ffffff?text=Skydrol+LD-4+Hydraulic',
  'Aircraft Tire - Michelin Air X 22x5.5-10': 'https://placehold.co/600x400/0f766e/ffffff?text=Michelin+Air+X+Tire',
  'Aircraft Brake Assembly - Cleveland 30-182': 'https://placehold.co/600x400/0f766e/ffffff?text=Cleveland+Brake+30-182',
  'Ground Power Unit - Hobart 400Hz GPU': 'https://placehold.co/600x400/4338ca/ffffff?text=Hobart+GPU+90kVA',
  'Aircraft Jack - Hydraulic Tripod 12 Ton': 'https://placehold.co/600x400/4338ca/ffffff?text=Hydraulic+Tripod+Jack+12T',
  'Fire Extinguisher - Halon 1211 2.5 lb': 'https://placehold.co/600x400/dc2626/ffffff?text=Halon+1211+Fire+Extinguisher',
  'Life Vest - Inflatable Aviation LPU-32': 'https://placehold.co/600x400/dc2626/ffffff?text=LPU-32+Life+Vest',
  'Torque Wrench - Snap-on 3/8" Drive 10-100 ft-lb': 'https://placehold.co/600x400/7c2d12/ffffff?text=Snap-on+Torque+Wrench',
  'Multimeter - Fluke 87V Industrial True-RMS': 'https://placehold.co/600x400/7c2d12/ffffff?text=Fluke+87V+Multimeter',
  'Avionics Cooling Fan - 120mm DC Brushless': 'https://placehold.co/600x400/022c22/ffffff?text=Avionics+Cooling+Fan+120mm',
  'GPS Antenna - Garmin GA 35': 'https://placehold.co/600x400/022c22/ffffff?text=Garmin+GA35+GPS+Antenna',
  'Safety Wire - Stainless Steel 0.032"': 'https://placehold.co/600x400/374151/ffffff?text=Safety+Wire+0.032%22',
  'O-Ring Kit - AS568 Standard Sizes': 'https://placehold.co/600x400/374151/ffffff?text=O-Ring+Kit+AS568+Viton',
};

async function updateImages() {
  for (const [name, image] of Object.entries(images)) {
    await run('UPDATE products SET images = ? WHERE name = ?', [image, name]);
    console.log(`Updated: ${name}`);
  }
  console.log('All images updated');
  process.exit(0);
}

updateImages().catch(err => {
  console.error(err);
  process.exit(1);
});