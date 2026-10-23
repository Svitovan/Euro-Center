import sharp from 'sharp';
import fs from 'fs';
import { execSync } from 'child_process';

const SVG_FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="230.6 1.8 80 80">
  <defs>
    <radialGradient id="ec-blue" cx="544.0069" cy="-240.4131" r="46.2865" gradientTransform="matrix(0.6564 0 0 -0.6466 -85.8734 -116.5891)" gradientUnits="userSpaceOnUse">
      <stop offset="0.53" stop-color="#008DD2" />
      <stop offset="0.97" stop-color="#25408F" />
    </radialGradient>
  </defs>
  <path fill="url(#ec-blue)" d="M281.1,19c-0.2-5.1-5.3-8.8-11.8-9c-5.8-0.2-12.8,2.5-18.3,8.8c-6.3,7.1-8.2,13.7-8.3,19.1c-0.3,10.7,5.5,16.3,6.4,17.2c0.9,0.8,7.6,6.7,19.2,5.5c6.5-0.7,11.6-3.1,14.7-5c-2.1,1-4.4,1.6-6.9,1.6c-8.5,0-15.4-6.9-15.4-15.4s6.9-15.4,15.4-15.4c0.9,0,1.9,0.1,2.8,0.3C280.3,24.5,281.3,22,281.1,19z" />
  <path fill="#C7CD3D" d="M300.5,52.8v13.9c0,0-6.2,6.4-14.7,8.7c-3.9,1.1-8.5,1.8-13.1,1.4c-5.6-0.5-11.1-2.5-15.5-5.4c-12.6-8.1-17.5-22-16.3-33.7c1-9.3,6.4-18.5,15-24.5c5.9-4.1,13.2-6.9,21.8-6.4c19.2,1.1,25.6,13.8,21.6,25.1C296.4,40,284,48.4,284,48.4h-13.9l0.1-14.3c0,0,11.5-5.5,11-15.2c-0.2-5.1-5.3-8.8-11.8-9c-5.8-0.2-12.8,2.5-18.3,8.8c-6.3,7.1-8.2,13.7-8.3,19.1c-0.3,10.7,5.5,16.3,6.4,17.2c0.9,0.8,7.6,6.7,19.2,5.5s18.4-7.8,18.4-7.8L300.5,52.8z" />
</svg>
`;

async function main() {
  console.log('--- Generating Proper Favicons ---');

  // 1. Write public/favicon.svg
  fs.writeFileSync('public/favicon.svg', SVG_FAVICON.trim() + '\n', 'utf8');
  console.log('✓ Created public/favicon.svg');

  const svgBuffer = Buffer.from(SVG_FAVICON);

  // Helper to render transparent PNG at given size
  async function renderTransparentPng(size) {
    return sharp(svgBuffer, { density: 300 })
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
  }

  // 2. Generate standard transparent PNGs
  const png16 = await renderTransparentPng(16);
  fs.writeFileSync('public/favicon-16x16.png', png16);
  console.log('✓ Created public/favicon-16x16.png');

  const png32 = await renderTransparentPng(32);
  fs.writeFileSync('public/favicon-32x32.png', png32);
  fs.writeFileSync('public/favicon.png', png32);
  console.log('✓ Created public/favicon-32x32.png and public/favicon.png');

  const png48 = await renderTransparentPng(48);
  fs.writeFileSync('public/favicon-48x48.png', png48);
  console.log('✓ Created public/favicon-48x48.png');

  const png192 = await renderTransparentPng(192);
  fs.writeFileSync('public/icon-192.png', png192);
  console.log('✓ Created public/icon-192.png');

  const png512 = await renderTransparentPng(512);
  fs.writeFileSync('public/icon-512.png', png512);
  console.log('✓ Created public/icon-512.png');

  // 3. Apple Touch Icon: 180x180 px on solid #ffffff background with 20px padding (logo size ~140x140)
  const appleLogoSize = 136;
  const appleLogoPadding = (180 - appleLogoSize) / 2; // 22px
  const appleLogoBuf = await sharp(svgBuffer, { density: 300 })
    .resize(appleLogoSize, appleLogoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const appleTouchIcon = await sharp({
    create: {
      width: 180,
      height: 180,
      channels: 4,
      background: '#FFFFFF'
    }
  })
    .composite([{ input: appleLogoBuf, top: appleLogoPadding, left: appleLogoPadding }])
    .png()
    .toBuffer();

  fs.writeFileSync('public/apple-touch-icon.png', appleTouchIcon);
  console.log('✓ Created public/apple-touch-icon.png (180x180, solid white background, safe margins)');

  // 4. Android Maskable Icon: 512x512 px on solid #ffffff background with inner 80% safe zone (logo size ~360x360)
  const maskableLogoSize = 360;
  const maskablePadding = (512 - maskableLogoSize) / 2; // 76px
  const maskableLogoBuf = await sharp(svgBuffer, { density: 300 })
    .resize(maskableLogoSize, maskableLogoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const maskableIcon = await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: '#FFFFFF'
    }
  })
    .composite([{ input: maskableLogoBuf, top: maskablePadding, left: maskablePadding }])
    .png()
    .toBuffer();

  fs.writeFileSync('public/icon-maskable-512.png', maskableIcon);
  console.log('✓ Created public/icon-maskable-512.png (512x512, 80% safe zone)');

  // 5. Generate Multi-resolution favicon.ico via Python Pillow
  console.log('Generating public/favicon.ico via Python Pillow...');
  execSync('python scripts/make_ico.py', { stdio: 'inherit' });
  console.log('✓ Created public/favicon.ico (multi-image: 16x16, 32x32, 48x48)');

  // 6. Generate public/site.webmanifest
  const manifest = {
    name: "Euro-Center",
    short_name: "Euro-Center",
    description: "Euro-Center - Local Assistance Worldwide",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any"
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any"
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable"
      }
    ],
    start_url: "/",
    display: "standalone",
    theme_color: "#25408F",
    background_color: "#ffffff"
  };

  fs.writeFileSync('public/site.webmanifest', JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log('✓ Created public/site.webmanifest');

  console.log('--- All favicons generated successfully! ---');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
