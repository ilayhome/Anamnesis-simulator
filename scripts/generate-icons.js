/**
 * Draws the app icon and splash image: a speech bubble with a heartbeat line.
 * Needs Playwright with Chromium. Usage: node scripts/generate-icons.js
 */
const path = require('path');
const { chromium } = require('playwright');

const NAVY = '#0B1730';
const TEAL = '#2DD4BF';
const ASSETS = path.join(__dirname, '..', 'assets');

/** The symbol, centered in a 1024 square; `scale` keeps it inside Android's safe zone. */
const symbol = (scale, bubble, line) => `
  <g transform="translate(512 512) scale(${scale}) translate(-512 -512)">
    <path fill="${bubble}" d="M312 222H712a110 110 0 0 1 110 110V592a110 110 0 0 1-110 110H520L372 826c-14 12-32 2-32-16V702H312a110 110 0 0 1-110-110V332a110 110 0 0 1 110-110z"/>
    <path fill="none" stroke="${line}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round" d="M282 470h108l48-96 74 196 62-150 30 50h138"/>
  </g>`;

const background = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#1C3060"/><stop offset="1" stop-color="${NAVY}"/></linearGradient></defs>
  <rect width="1024" height="1024" fill="url(#g)"/>`;

// The launcher recolors only opaque pixels, so the line is cut out of the monochrome bubble.
const monochrome = `<defs><mask id="m">${symbol(0.68, '#fff', '#000')}</mask></defs>
  <rect width="1024" height="1024" fill="#fff" mask="url(#m)"/>`;

const files = {
  'icon.png': [1024, background + symbol(1, TEAL, NAVY)],
  'favicon.png': [48, background + symbol(1.15, TEAL, NAVY)],
  'splash-icon.png': [1024, symbol(1.2, TEAL, NAVY)],
  'android-icon-foreground.png': [1024, symbol(0.68, TEAL, NAVY)],
  'android-icon-background.png': [1024, background],
  'android-icon-monochrome.png': [1024, monochrome],
};

(async () => {
  const browser = await chromium.launch();
  for (const [name, [size, content]] of Object.entries(files)) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(
      `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024" style="display:block">${content}</svg></body>`,
    );
    await page.screenshot({ path: path.join(ASSETS, name), omitBackground: true });
    await page.close();
  }
  await browser.close();
})();
