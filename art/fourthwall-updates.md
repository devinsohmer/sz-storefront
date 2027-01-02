# Fourthwall Drop-In Updates (`checkout.schedulezero.store`)

Ready-to-paste updates prepared from the Jan 1, 2027 full-site audit. Nothing here changes the live Fourthwall store until pasted in **Site design** and saved.

## 1. Post-merge checklist in Fourthwall Admin

1. **Pin the new `sz-storefront` commit hash** in **Site design > Style > Edit HTML code > Head code** (replace the 40-char commit in both jsDelivr lines for `public/store/store.css` and `public/store/store.js`; see [STORE.md](STORE.md)).
2. **Reorder image #1 on the 4 back-print products** so social traffic lands on the main back graphic instead of the front chest badge:
   - `strike-the-schedules-tee-2`
   - `140-days-hoodie-2`
   - `founding-seal-hoodie-2`
   - `the-asterisk-hoodie-2`
3. **Drop the exclamation mark** on `"Become a Member!"` in the Fourthwall footer menu (change to `"Become a Member"` to match `Brand.md`).
4. **Make the 2 Beanies findable in Fourthwall collections:** add `hb-362-beanie` and `fix-it-in-27-beanie` to the existing `hats` collection (rename to `"Hats & Beanies"`) or create a dedicated `beanies` collection.

---

## 2. Updated `#sz-store-fixes` Head CSS block

Covers all **24 live products** plus every queued launch UUID (**Jan 6** Stock Trading Ban, **Jan 13** Dead Letter, **Jan 20** Get a Warrant, **Jan 27** Fake Agency Patches, and **Feb 10** The Split), including hiding the `$3 pledged` callout on every item under `$20`.

Replace the existing `#sz-store-fixes` `<style>` block in **Site design > Style > Edit HTML code > Head code**:

```html
<style id="sz-store-fixes">
/* Schedule Zero: Storefront Fixes (Updated Jan 1, 2027)
   Includes all live + scheduled drops through Feb 10, 2027. */

/* 1. Hide empty Echobrain review boxes until the first real review exists.
      DELETE this rule once the first real review is approved. */
[data-widget="star_widget"],
[data-widget="review_widget"],
[data-widget="general_review_widget"],
[data-widget="product_card_rating_widget"] {
  display: none !important;
}

/* 2. Shipping & returns line under product price */
.product .product-info__prices {
  flex-wrap: wrap;
}
.product .product-info__prices::after {
  content: "US delivery in 5 to 12 business days. Made to order, so no general or size returns.";
  display: block;
  flex: 0 0 100%;
  width: 100%;
  margin-top: 10px;
  font-family: var(--font-family-base);
  font-size: 15px;
  font-weight: 400;
  line-height: 1.5;
  text-transform: none;
  letter-spacing: normal;
  color: var(--color-on-background);
}

/* Tees & Long Sleeves ($4.29 shipping) */
.product:has(
  [product-id="c993a8b9-f7eb-4d15-b22b-42a3a7966301"],
  [product-id="5300fd30-a9a5-4e63-999e-0195789dd94c"],
  [product-id="a01aa52b-712f-4992-ac36-c840898d6a0c"],
  [product-id="30048a31-63e1-4ce6-bf6c-df4e2f54fe02"],
  [product-id="ef93b3a3-5d43-40f2-bced-fe556b7553b4"],
  [product-id="429e764e-f936-4f44-b9fa-7e93d69aacca"],
  [product-id="573ae866-80ae-4649-8ee7-5e4b16126d09"],
  [product-id="bbcd7c48-6cbf-46dd-84b7-93c778517459"],
  [product-id="6400c7a1-2144-4d6c-b59b-78ffd10a1da4"],
  [product-id="13b3c1f7-7545-40f9-90da-6d758b92dea9"],
  [product-id="9bd5130a-5e1a-43b3-8637-48446ba02ab1"],
  [product-id="c999b7af-c88a-43f5-8e98-3bad2e292bfb"],
  [product-id="47431f9a-00d1-4fe4-84e4-653607194a73"],
  [product-id="4b29f99a-6560-4b16-96d8-73474c62df78"],
  [product-id="e79a3412-5f6e-4b2e-8920-81d8877815da"],
  [product-id="fa2ad95c-46eb-4dcb-bedb-fc08c22482d8"]
) .product-info__prices::after {
  content: "US shipping from $4.29, delivered in 5 to 12 business days. Made to order, so no general or size returns.";
}

/* Dad Hats, Trucker Hats & Beanies ($4.69 shipping) */
.product:has(
  [product-id="3acdfec5-4572-4167-9d29-0320f62906d2"],
  [product-id="3e2f17ed-8cc6-4290-ad62-1d1c613b2187"],
  [product-id="ea0773ee-ce75-4225-9751-1570f16e2efc"],
  [product-id="b148605b-51a9-4689-89f8-66a24e6ca7b4"],
  [product-id="c397b729-7bd9-4b25-a090-23598a774908"],
  [product-id="b2e49dc4-708d-4b2c-9ef4-0d5e67dd247f"]
) .product-info__prices::after {
  content: "US shipping from $4.69, delivered in 5 to 12 business days. Made to order, so no general or size returns.";
}

/* Tote ($4.69 shipping) */
.product:has([product-id="397f6a1c-505e-41df-9bc2-0d0e217b55ff"]) .product-info__prices::after {
  content: "US shipping from $4.69, delivered in 5 to 12 business days. Made to order, so no general returns.";
}

/* Hoodies & Crewnecks ($8.29 shipping) */
.product:has(
  [product-id="0d42d792-2309-43a8-afbd-1ca3e9cc4d4b"],
  [product-id="8966b0b2-8b27-4fa2-802b-7b785053d94d"],
  [product-id="4a4539cf-ebe2-4d26-8859-6f6eb5ee63ff"],
  [product-id="97533593-0eab-4f6d-9926-5d458405db12"],
  [product-id="9fa5fe6e-5d23-41f7-a224-6c98e7f3a03b"],
  [product-id="2b86dc42-7ed4-4bce-9b1f-4b10465ba249"],
  [product-id="5e8adac6-2227-488e-ab80-099eac0ea392"],
  [product-id="b771dfc3-d55a-4540-8ea4-a1446a74a69e"],
  [product-id="aa53fd25-69b6-49b6-a8a1-d46bf8f75200"]
) .product-info__prices::after {
  content: "US shipping from $8.29, delivered in 5 to 12 business days. Made to order, so no general or size returns.";
}

/* Poster ($4.99 shipping) */
.product:has([product-id="96ba5d19-f551-40bb-b00a-858e4af42b98"]) .product-info__prices::after {
  content: "US shipping from $4.99, delivered in 5 to 12 business days. Made to order, so no general returns.";
}

/* Stickers ($4.49 shipping) */
.product:has(
  [product-id="38acbaa0-a4e2-420b-b288-473929cce9b7"],
  [product-id="372ee1f6-ec51-48d7-bc4e-8bd48f66175d"],
  [product-id="ace76df1-ff34-49cb-bd2d-3fc8e546a618"],
  [product-id="35080a22-359d-45b7-bce9-699a8e0644e3"],
  [product-id="94d320ea-f5e1-4413-9fdb-c71cd2dd4c9e"],
  [product-id="b9673249-b090-451b-ae34-5228d068120e"]
) .product-info__prices::after {
  content: "US shipping from $4.49, delivered in 5 to 12 business days. Made to order, so no general returns.";
}

/* Mug ($6.69 shipping) */
.product:has([product-id="7086bf97-4e0b-4109-87bf-a37181665b0b"]) .product-info__prices::after {
  content: "US shipping from $6.69, delivered in 5 to 12 business days. Made to order, so no general returns.";
}

/* 3. Hide the "$3 pledged" callout on items under $20 (stickers + mug) */
.product:has(
  [product-id="38acbaa0-a4e2-420b-b288-473929cce9b7"],
  [product-id="372ee1f6-ec51-48d7-bc4e-8bd48f66175d"],
  [product-id="ace76df1-ff34-49cb-bd2d-3fc8e546a618"],
  [product-id="35080a22-359d-45b7-bce9-699a8e0644e3"],
  [product-id="94d320ea-f5e1-4413-9fdb-c71cd2dd4c9e"],
  [product-id="b9673249-b090-451b-ae34-5228d068120e"],
  [product-id="7086bf97-4e0b-4109-87bf-a37181665b0b"]
) :is(#sz-pledge, .sz-pledge-box) {
  display: none !important;
}

/* 4. Product page: uniform 4-col size-button grid */
.product-option--SIZE .product-option__values {
  display: grid !important;
  grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
  gap: 8px !important;
}
.product-option--SIZE .product-option__values > .product-option__value--size,
.product-option--SIZE .product-option__values .radio-button__label {
  width: 100% !important;
  min-width: 0 !important;
  flex: none !important;
  justify-content: center !important;
  text-align: center !important;
}
</style>
```

---

## 3. Updated `#szHeroV2` paragraph (Redline voice)

Replace the `<p class="sz-h-sub">` line in the custom hero HTML section on the Fourthwall homepage:

```html
<p class="sz-h-sub">Streetwear for people who read the bill. Slide the marker bar across the piece to see it worn, or pick another drop below.</p>
```

---

## 4. Updated `#szDeclassifyV2` Texas Session countdown script

Fixes the Jan 12, 2027 noon freeze. Before noon Jan 12 it counts down to gavel-in. From Jan 12 through May 31, 2027 it flips automatically to `"SESSION IN PROGRESS: DAY X OF 140"` and counts down to sine die (`2027-05-31T23:59:00-05:00`). After May 31 it displays `"90TH SESSION ADJOURNED"`.

Replace the `<script>` inside `#szDeclassifyV2` on the Fourthwall homepage:

```html
<script>
(function(){
  var cards = document.querySelectorAll("#szDeclassifyV2 .sz-dc-card");
  cards.forEach(function(c){
    c.querySelector(".sz-dc-red").addEventListener("click", function(){
      c.classList.toggle("open");
    });
  });
  document.getElementById("szDcAll").addEventListener("click", function(){
    cards.forEach(function(c){ c.classList.add("open"); });
  });
  document.getElementById("szDcReset").addEventListener("click", function(){
    cards.forEach(function(c){ c.classList.remove("open"); });
  });

  var start = new Date("2027-01-12T12:00:00-06:00").getTime();
  var end = new Date("2027-05-31T23:59:00-05:00").getTime();
  var bar = document.querySelector("#szDeclassifyV2 .sz-tx-bar");
  var kicker = bar && bar.querySelector(".sz-dc-k");
  var headline = bar && bar.querySelector("strong");
  var dEl = document.getElementById("szCdD");
  var hEl = document.getElementById("szCdH");
  var mEl = document.getElementById("szCdM");

  function setClock(ms){
    var d = Math.max(0, ms);
    dEl.textContent = String(Math.floor(d / 86400000)).padStart(2, "0");
    hEl.textContent = String(Math.floor((d % 86400000) / 3600000)).padStart(2, "0");
    mEl.textContent = String(Math.floor((d % 3600000) / 60000)).padStart(2, "0");
  }

  function tick(){
    var now = Date.now();
    if (now < start) {
      if (kicker) kicker.textContent = "Texas 90th Legislature, Jan 12, 2027 (CT)";
      if (headline) headline.textContent = "140 Days. One Job.";
      setClock(start - now);
    } else if (now <= end) {
      var dayNum = Math.min(140, Math.floor((now - start) / 86400000) + 1);
      if (kicker) kicker.textContent = "Texas 90th Legislature, Time Left to Sine Die";
      if (headline) headline.textContent = "Session in Progress: Day " + dayNum + " of 140";
      setClock(end - now);
    } else {
      if (kicker) kicker.textContent = "Texas 90th Legislature, Ended May 31, 2027";
      if (headline) headline.textContent = "90th Session Adjourned";
      setClock(0);
    }
  }
  tick();
  setInterval(tick, 30000);
})();
</script>
```
