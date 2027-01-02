/* The Redline, for checkout.schedulezero.store. Only what CSS can't do: worn clips, torn seams, resting off screen, shared strike state. */
(function () {
  "use strict";
  if (document.cookie.indexOf("sz_struck=1") !== -1) {
    document.documentElement.classList.add("sz-struck");
  }
  var CLIPS = "https://schedule-zero-media.pages.dev/";
  var CLIP = {
    "strike-the-schedules-tee-2": "strike-reveal.mp4",
    "representing-myself-tee": "representing-reveal.mp4",
    "140-days-hoodie-2": "140-days-reveal.mp4",
    "98-tee": "98-tee-reveal.mp4",
    "clean-slate-heavyweight-crewneck-sweatshirt": "clean-slate-reveal.mp4"
  };
  window.SZ_VIDEO_BASE_URL = CLIPS;
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function clip(tile) {
    var link = tile.querySelector('a[href*="/products/"]');
    var slug = link && (link.getAttribute("href").match(/\/products\/([^/?#]+)/) || [])[1];
    var wrap = tile.querySelector(".tile__image");
    if (!CLIP[slug] || !wrap || wrap.querySelector(".sz-clip")) return;
    var v = document.createElement("video");
    v.className = "sz-clip";
    v.muted = v.loop = v.playsInline = true;
    v.preload = "none";
    var b = document.createElement("button");
    b.type = "button";
    b.className = "sz-play";
    var name = (tile.querySelector(".tile__heading") || {}).textContent || "this piece";
    function set(on) {
      if (on && !v.src) v.src = CLIPS + CLIP[slug];
      wrap.classList.toggle("is-playing", on);
      b.setAttribute("aria-label", (on ? "Stop" : "Play") + " the clip of " + name.trim());
      if (on) v.play().catch(function () {}); else v.pause();
    }
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      set(!wrap.classList.contains("is-playing"));
    });
    rest(wrap, function (on) { if (!on && wrap.classList.contains("is-playing")) set(false); });
    set(false);
    wrap.appendChild(v);
    wrap.appendChild(b);
  }

  var watch = new Map();
  var io = "IntersectionObserver" in window && new IntersectionObserver(function (list) {
    list.forEach(function (e) { (watch.get(e.target) || function () {})(e.isIntersecting); });
  });
  function rest(el, fn) { if (io && el) { watch.set(el, fn); io.observe(el); } }

  function dress(root) {
    all(".product-tile", root).forEach(clip);
  }

  function seams() {
    var desk = function (el) { return !!el.querySelector("#szHeroV2, #szDeclassifyV2, #szReceiptV2, .text-carousel"); };
    var list = all(".main__sections > *").filter(function (e) { return e.offsetHeight > 4; });
    list.forEach(function (e, i) {
      var before = list[i - 1];
      e.classList.toggle("sz-top", !!before && desk(before) && !desk(e));
      e.classList.toggle("sz-end", !!before && !desk(before) && desk(e));
    });
    var foot = document.querySelector(".footer__sections");
    if (!foot) return;
    var lip = !!list.length && desk(list[list.length - 1]);
    foot.classList.toggle("sz-end", !lip);
    foot.classList.toggle("sz-lip", lip);
  }

  function boot() {
    dress(document);
    seams();
    all(".text-carousel__container").forEach(function (t) {
      rest(t, function (on) { all(".text-carousel__label", t).forEach(function (l) { l.style.animationPlayState = on ? "" : "paused"; }); });
    });
    var hero = document.getElementById("szLiveVid");
    if (hero) rest(hero, function (on) { if (on) hero.play().catch(function () {}); else hero.pause(); });
    all("#szDeclassifyV2 .sz-dc-red").forEach(function (b) {
      var card = b.closest(".sz-dc-card");
      var say = function () { b.setAttribute("aria-expanded", String(card.classList.contains("open"))); };
      say();
      new MutationObserver(say).observe(card, { attributes: true, attributeFilter: ["class"] });
    });
    /* recommendations and cart tiles arrive later */
    var main = document.querySelector(".page__main") || document.body, due = 0;
    new MutationObserver(function () {
      if (due) return;
      due = requestAnimationFrame(function () { due = 0; dress(main); });
    }).observe(main, { childList: true, subtree: true });
    window.addEventListener("load", seams);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
