// @ts-check
const { test, expect } = require('@playwright/test');

const USER = { username: 'standard_user', password: 'secret_sauce' };
const CUSTOMER = { firstName: 'Stefan', lastName: 'Gajic', postalCode: '11000' };
const PRODUCTS = ['Sauce Labs Backpack', 'Sauce Labs Bolt T-Shirt'];

/** Pretvara tekst tipa "$29.99" ili "Total: $32.39" u broj. */
const parsePrice = (text) => Number(text.replace(/[^0-9.]/g, ''));

test('E2E: korisnik se uloguje, kupi proizvode i izloguje se', async ({ page }) => {
  const prices = {};

  await test.step('Login', async () => {
    await page.goto('/');
    await page.getByTestId('username').fill(USER.username);
    await page.getByTestId('password').fill(USER.password);
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  await test.step('Dodavanje proizvoda u korpu', async () => {
    for (const name of PRODUCTS) {
      const item = page.getByTestId('inventory-item').filter({ hasText: name });
      prices[name] = parsePrice(await item.getByTestId('inventory-item-price').innerText());

      await item.getByRole('button', { name: 'Add to cart' }).click();
      await expect(item.getByRole('button', { name: 'Remove' })).toBeVisible();
    }

    await expect(page.getByTestId('shopping-cart-badge')).toHaveText(String(PRODUCTS.length));
  });

  await test.step('Provera korpe', async () => {
    await page.getByTestId('shopping-cart-link').click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(page.getByTestId('title')).toHaveText('Your Cart');

    const cartItems = page.getByTestId('inventory-item');
    await expect(cartItems).toHaveCount(PRODUCTS.length);
    for (const name of PRODUCTS) {
      const item = cartItems.filter({ hasText: name });
      await expect(item.getByTestId('item-quantity')).toHaveText('1');
      await expect(item.getByTestId('inventory-item-price')).toHaveText(`$${prices[name]}`);
    }

    await page.getByTestId('checkout').click();
  });

  await test.step('Checkout: podaci o kupcu', async () => {
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');

    await page.getByTestId('firstName').fill(CUSTOMER.firstName);
    await page.getByTestId('lastName').fill(CUSTOMER.lastName);
    await page.getByTestId('postalCode').fill(CUSTOMER.postalCode);
    await page.getByTestId('continue').click();
  });

  await test.step('Checkout: pregled porudzbine i provera cene', async () => {
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(page.getByTestId('title')).toHaveText('Checkout: Overview');

    const overviewItems = page.getByTestId('inventory-item');
    await expect(overviewItems).toHaveCount(PRODUCTS.length);
    for (const name of PRODUCTS) {
      await expect(overviewItems.filter({ hasText: name })).toBeVisible();
    }

    const expectedSubtotal = PRODUCTS.reduce((sum, name) => sum + prices[name], 0);
    const subtotal = parsePrice(await page.getByTestId('subtotal-label').innerText());
    const tax = parsePrice(await page.getByTestId('tax-label').innerText());
    const total = parsePrice(await page.getByTestId('total-label').innerText());

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);

    await page.getByTestId('finish').click();
  });

  await test.step('Potvrda porudzbine', async () => {
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

    await page.getByTestId('back-to-products').click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  await test.step('Logout', async () => {
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByTestId('logout-sidebar-link').click();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.getByTestId('login-button')).toBeVisible();
  });
});
