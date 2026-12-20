/* Manifest: an eye button on every password box, so people can check what they typed.
   The button floats over the box (it is not put inside the page's own elements), so it works with any page code. */
(function () {
  "use strict";
  if (window.__pwShow) return; window.__pwShow = true;
  var EYE = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.4 18.4 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
  var css = document.createElement("style");
  css.textContent = ".pw-eye{position:fixed;z-index:2147483000;width:34px;height:34px;display:grid;place-items:center;border:0;border-radius:9px;background:transparent;color:#9fb6a3;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}.pw-eye:hover{color:#f28c28;background:rgba(242,140,40,.1)}.pw-eye.on{color:#f28c28}";
  (document.head || document.documentElement).appendChild(css);
  var pairs = [];
  function visible(el) { if (!el.isConnected) return false; var r = el.getBoundingClientRect(); return r.width > 30 && r.height > 14 && getComputedStyle(el).visibility !== "hidden"; }
  function place(p) {
    var el = p.input;
    // The page reused this box for something else (no longer a password box we switched): drop its eye.
    var sig = (el.name || "") + "|" + (el.placeholder || "") + "|" + (el.autocomplete || "") + "|" + (el.id || "");
    if ((el.type !== "password" && !(el.type === "text" && p.btn.classList.contains("on"))) || sig !== p.sig) { p.btn.remove(); delete el.dataset.pwEye; delete el.dataset.pw; if (el.type === "text" && p.btn.classList.contains("on") && sig !== p.sig) { /* reused for another field: leave it */ } if (el.dataset.pwPad) { el.style.paddingRight = ""; el.style.paddingLeft = ""; delete el.dataset.pwPad; } p.dead = true; return; }
    if (!visible(el)) { p.btn.style.display = "none"; return; }
    var r = el.getBoundingClientRect(), rtl = getComputedStyle(el).direction === "rtl";
    // The eye sits at the start of the box (left in an LTR password box), away from the text cursor end.
    var ltrBox = el.dir === "ltr" || el.classList.contains("ltr") || !rtl;
    var x = ltrBox ? r.right - 38 : r.left + 4;
    p.btn.style.display = ""; p.btn.style.top = (r.top + (r.height - 34) / 2) + "px"; p.btn.style.left = x + "px";
    // keep the typed text clear of the button
    if (!el.dataset.pwPad) { el.dataset.pwPad = "1"; if (ltrBox) el.style.paddingRight = "40px"; else el.style.paddingLeft = "40px"; }
  }
  function scan() {
    pairs = pairs.filter(function (p) { if (p.input.isConnected) return true; p.btn.remove(); return false; });
    var list = document.querySelectorAll('input[type="password"]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (el.dataset.pwEye) continue;
      el.dataset.pwEye = "1"; el.dataset.pw = "1";
      var b = document.createElement("button"); b.type = "button"; b.className = "pw-eye"; b.tabIndex = -1; b.innerHTML = EYE; b.setAttribute("aria-label", "Show password");
      (function (input, btn) {
        btn.addEventListener("pointerdown", function (e) { e.preventDefault(); });
        btn.addEventListener("click", function (e) { e.preventDefault(); var show = input.type === "password"; input.type = show ? "text" : "password"; btn.innerHTML = show ? EYE_OFF : EYE; btn.classList.toggle("on", show); });
      })(el, b);
      document.body.appendChild(b); pairs.push({ input: el, btn: b, sig: (el.name || "") + "|" + (el.placeholder || "") + "|" + (el.autocomplete || "") + "|" + (el.id || "") });
    }
    pairs.forEach(place); pairs = pairs.filter(function (p) { return !p.dead; });
  }
  var t = 0; function soon() { if (t) return; t = requestAnimationFrame(function () { t = 0; scan(); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var tg = ms[i].target; if (!(tg.classList && tg.classList.contains("pw-eye")) && !(tg.dataset && tg.dataset.pwEye && ms[i].type === "attributes")) { soon(); return; } } }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"] });
  window.addEventListener("scroll", soon, true); window.addEventListener("resize", soon);
  setInterval(soon, 700);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", soon); else soon();
})();
