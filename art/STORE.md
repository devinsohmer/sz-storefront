# checkout.schedulezero.store (Fourthwall)

`public/store/store.css` and `store.js` are the whole Redline look for the Fourthwall store. The theme "The Redline"
loads them in Site design > Style > Edit HTML code > header code, through jsDelivr, pinned to one commit:

    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/devinsohmer/sz-storefront@COMMIT/public/store/store.css">
    <script src="https://cdn.jsdelivr.net/gh/devinsohmer/sz-storefront@COMMIT/public/store/store.js" defer></script>

- Change the look: edit, push, then change COMMIT in both lines (full 40-character commit). Nothing on the store changes until then.
- The header code above those lines still holds the shipping lines per product, the hidden empty review boxes and the size grid. Keep it.
- See an unpublished theme on any page: `https://schedule-zero-shop.fourthwall.com/theme_editor/<path>?tp=<theme id>`, signed in as admin.
- Undo: Site design > Theme > "Docket 2.0 Interactive (DRAFT)" > Set as active theme.
- Reloading Site design always goes back to the LIVE theme. Pick the right theme before editing.
