const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: false
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('https://example.com/');
  // await expect(page.getByRole('heading', { name: 'Example Domain' })).toBeVisible();
  await page.getByText('This domain is for use in').click();
  await page.getByRole('link', { name: 'Learn more' }).click();
  await page.goto('https://www.iana.org/help/example-domains');
  await page.close();

  // ---------------------
  await context.close();
  await browser.close();
})();