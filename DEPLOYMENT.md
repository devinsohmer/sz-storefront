# ScheduleZero.store Deployment & DNS Checklist

This storefront is a static Vite + React + TypeScript build deployed to **GitHub Pages** at `schedulezero.store`. Live products, cart state, and hosted checkout run through the **Fourthwall Storefront API** (`checkout.schedulezero.store`).

## 1. Environment & GitHub Secrets

- Local preview uses `.env` (public storefront token only, never Platform API secrets):
  - `VITE_FOURTHWALL_TOKEN=ptkn_YOUR_TOKEN_HERE`
  - `VITE_FOURTHWALL_CHECKOUT_DOMAIN=checkout.schedulezero.store`
- In the GitHub repo (`Settings > Secrets and variables > Actions`), add:
  - Secret or Variable: `VITE_FOURTHWALL_TOKEN` (your `ptkn_...` token)
  - Optional Variable: `VITE_FOURTHWALL_CHECKOUT_DOMAIN` (defaults to `checkout.schedulezero.store`)
- In `Settings > Pages`, set **Build and deployment > Source** to **GitHub Actions**.
- `public/CNAME` already contains `schedulezero.store`, and `vite.config.ts` sets `base: '/'`.

## 2. Porkbun DNS Records

Log in to Porkbun, open DNS records for `schedulezero.store`, remove any conflicting apex A/ALIAS/CNAME records, and add:

### Apex Domain (`schedulezero.store` -> GitHub Pages)
| Type | Host | Answer | TTL |
| :--- | :--- | :--- | :--- |
| `A` | *(blank / `@`)* | `185.199.108.153` | 600 |
| `A` | *(blank / `@`)* | `185.199.109.153` | 600 |
| `A` | *(blank / `@`)* | `185.199.110.153` | 600 |
| `A` | *(blank / `@`)* | `185.199.111.153` | 600 |

### `www` Subdomain (`www.schedulezero.store` -> GitHub Pages)
| Type | Host | Answer | TTL |
| :--- | :--- | :--- | :--- |
| `CNAME` | `www` | `devinsohmer.github.io` | 600 |

*(Replace `devinsohmer.github.io` if you deploy from a different GitHub username or organization.)*

### Hosted Checkout Subdomain (`checkout.schedulezero.store` -> Fourthwall)
1. In **Fourthwall Admin > Settings > Domain**, connect `checkout.schedulezero.store`.
2. Add the exact `CNAME` record Fourthwall gives you in Porkbun:
   | Type | Host | Answer | TTL |
   | :--- | :--- | :--- | :--- |
   | `CNAME` | `checkout` | *(target shown in Fourthwall, e.g. `domains.fourthwall.com` or your shop target)* | 600 |
3. Once DNS propagates and Fourthwall verifies SSL, set `checkout.schedulezero.store` as the custom domain on your Fourthwall shop.
4. *(Optional)* In Fourthwall Site Design, set the default Fourthwall storefront status to **"Coming soon"** so shoppers land on the custom headless site while hosted checkout at `checkout.schedulezero.store/checkout/` continues working normally.

## 3. End-to-End Verification Checklist

1. **GitHub Actions deploy:** Push to `main` and confirm `.github/workflows/deploy.yml` succeeds and outputs `https://schedulezero.store`.
2. **HTTPS check:** In GitHub repo `Settings > Pages`, verify **Custom domain** shows `schedulezero.store`, DNS check passes, and **Enforce HTTPS** is enabled.
3. **Live catalog load:** Open `https://schedulezero.store`, open DevTools Network tab, and confirm `GET https://storefront-api.fourthwall.com/v1/collections/all/products` returns `200 OK` with no Preview Mode banner.
4. **Collection filter & search:** Click `The Docket`, `Rooted in Peace`, and `Texas Session`, and test the search box and price sort.
5. **Add to cart & persistence:** Add a live item, refresh the page, and confirm the cart badge and line item persist from `localStorage` + `GET /v1/carts/{cartId}`.
6. **Quantity & remove:** Increment/decrement quantity in the slide-out cart drawer and confirm the subtotal and `$3/item` impact estimate update live.
7. **Hosted checkout redirect:** Click **Proceed to Checkout** and verify redirect to:
   `https://checkout.schedulezero.store/checkout/?cartCurrency=USD&cartId=<id>`
   with the exact cart items present and no mixed-content or SSL warnings.
8. **Mobile check:** Verify responsive layout, tap targets, drawer scroll, and zero horizontal overflow on a narrow viewport.
