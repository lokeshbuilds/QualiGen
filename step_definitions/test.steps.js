const { Given, When, Then, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium, expect } = require('@playwright/test');

setDefaultTimeout(60 * 1000);

let browser, context, page, page1;

Before(async () => {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  context = await browser.newContext();
});

After(async () => {
  if (page) await page.close();
  if (context) await context.close();
  if (browser) await browser.close();
});

Given('I am on the Snapdeal homepage', async () => {
  page = await context.newPage();
  await page.goto('https://www.snapdeal.com/');
  await expect(page).toHaveTitle(/Snapdeal/i);
  await expect(page.locator('#sdHeader input[name="keyword"]')).toBeVisible();
});

When('I click on {string}', async (linkText) => {
  if (linkText === 'T-Shirts & Polos') {
    await page.getByText(linkText).first().click();
  } else {
    await page.getByText(linkText, { exact: true }).click();
  }
  await page.waitForLoadState('networkidle');
});

When('I click the {string} button for the {string} product', async (buttonText, productName) => {
  const page1Promise = page.waitForEvent('popup');
  await page.getByText(`${buttonText} ${productName}`).click();
  page1 = await page1Promise;
  await page1.waitForLoadState('domcontentloaded');
});

Then('a product quick view popup should appear', async () => {
  await expect(page1).toBeDefined();
  await expect(page1.locator('#add-cart-button-id')).toBeVisible();
  await expect(page1.locator('.product-price')).toBeVisible();
});

When('in the quick view popup, I click the {string} button', async (buttonName) => {
  if (!page1) throw new Error('Quick view popup is not open.');
  await page1.locator('#add-cart-button-id').click();
  await page1.waitForLoadState('networkidle');
});

When('I close the quick view popup', async () => {
  if (page1) {
    await page1.close();
    page1 = null;
  }
  await page.waitForLoadState('domcontentloaded');
});

Then('the product {string} should be added to my shopping cart', async (productName) => {
  const cartIconLocator = page.locator('.cartInner');
  await expect(cartIconLocator).toBeVisible();
  const cartText = await cartIconLocator.innerText();
  expect(cartText).toContain('1');
});