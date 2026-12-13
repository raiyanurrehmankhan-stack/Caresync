// Run after npm installation and `npx playwright install chromium`.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch();
  try {
    for (const file of ['OPEN-WEB-APP.html', 'preview/index.html']) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', offline: true });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto(pathToFileURL(path.resolve(__dirname, '..', file)).href);
      await page.getByText('Connected hospitals', { exact: true }).waitFor();
      const button = name => page.getByRole('button', { name, exact: true });
      await button('dark theme').first().click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      await button('light theme').first().click();
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
      await button('Add hospital').click();
      await page.getByLabel('Hospital name').fill('Audit Demo Centre');
      await page.locator('input[type=file]').setInputFiles({ name: 'demo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="70" height="100" fill="#0c5a4e"/><rect x="70" width="30" height="100" fill="#d4a359"/></svg>') });
      await page.getByText('Colours detected from your hospital logo.', { exact: true }).waitFor();
      assert.equal((await page.getByLabel('primary hex colour').inputValue()).toLowerCase(), '#0c5a4e');
      await button('Finalize and add').click();
      await page.getByText('Audit Demo Centre', { exact: true }).waitFor();
      await button('Patient').click();
      await button('View digital prescription').click();
      await page.locator('canvas').waitFor();
      await button('Home').first().click();
      await button('Book an appointment').click();
      await page.locator('.desktop-booking .slot:not([disabled])').first().click();
      await button('Confirm booking').click();
      await page.getByText('Appointment booked', { exact: true }).waitFor();
      await button('Pharmacist').click();
      assert.equal(await button('Confirm payment and dispense').isDisabled(), true);
      await button('Hospital admin').click();
      assert.deepEqual(errors, []);
      console.log(`PASS ${file} (file://)`);
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
