# SauceDemo E2E test (Playwright)

E2E test koji pokriva kompletan user flow na [saucedemo.com](https://www.saucedemo.com/):

1. Login (`standard_user` / `secret_sauce`)
2. Dodavanje dva proizvoda u korpu + provera bedža na korpi
3. Provera sadržaja korpe (nazivi, količine, cene)
4. Checkout – unos podataka o kupcu
5. Overview – provera proizvoda i da je `Item total` = zbir cena, a `Total` = `Item total + Tax`
6. Finish – provera poruke *"Thank you for your order!"* i da je korpa prazna
7. Logout

Test: [`tests/checkout.spec.js`](tests/checkout.spec.js)

## Pokretanje

```bash
npm install
npx playwright install chromium
npm test              # headless
npm run test:headed   # sa vidljivim browserom
npx playwright show-report   # HTML izveštaj
```
