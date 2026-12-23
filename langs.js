/* Manifest portal — extra languages (Arabic, Russian, Chinese) and drop-zone themes.
   Arabic sits on the Persian (right-to-left) screen, Russian and Chinese on the English one; their words are swapped from langs.json.
   Themes recolour every stylesheet rule the same way the desktop app does. */
(function () {
  var UL = ""; try { UL = localStorage.getItem("mf.ul") || ""; } catch (e) { /* ignore */ }
  if (["ar", "ru", "zh"].indexOf(UL) < 0) UL = "";
  window.MF_UL = UL;
  var BASE = UL === "ar" ? "fa" : UL ? "en" : "";
  if (BASE) { try { localStorage.setItem("mj_lang", BASE); localStorage.setItem("reg.lang", BASE); } catch (e) { /* ignore */ } }
  /** Pick a language from a button: fa / en / ar / ru / zh. Extra languages reload the page. */
  window.MF_SET_UL = function (l) {
    var extra = ["ar", "ru", "zh"].indexOf(l) >= 0;
    try { localStorage.setItem("mf.ul", extra ? l : ""); localStorage.setItem("mj_lang", l === "ar" || l === "fa" ? "fa" : "en"); localStorage.setItem("reg.lang", l === "ar" || l === "fa" ? "fa" : "en"); } catch (e) { /* ignore */ }
    if (extra || UL) { location.reload(); return true; }
    return false;
  };
  window.MF_LANG_BUTTONS = function (cur, attr) {
    var all = [["fa", "فارسی"], ["en", "English"], ["ar", "العربية"], ["ru", "Русский"], ["zh", "中文"]], on = UL || cur;
    return all.map(function (x) { return '<button type="button" ' + attr + '="' + x[0] + '" class="' + (on === x[0] ? "on" : "") + '">' + x[1] + "</button>"; }).join("");
  };

  /* ---------- translator ---------- */
  if (UL) {
    var dict = null, pats = [], fa2en = {}, AR = "٠١٢٣٤٥٦٧٨٩", FAD = "۰۱۲۳۴۵۶۷۸۹";
    var done = new WeakMap();
    var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
    function build(d) {
      dict = d[UL] || {}; fa2en = d.fa2en || {};
      Object.keys(dict).forEach(function (k) {
        if (k.indexOf("{") < 0) return;
        var names = []; var re = esc(k).replace(/\\\{(\w+)\\\}/g, function (_m, n) { names.push(n); return "(.+?)"; });
        pats.push({ re: new RegExp("^" + re + "$"), names: names, key: k });
      });
    }
    function look(text) {
      var k = text.trim(); if (!k) return null;
      var en = dict[k] !== undefined ? k : fa2en[k];
      if (en !== undefined && dict[en] !== undefined) return text.replace(k, dict[en]);
      if (/[A-Za-z]/.test(k)) for (var i = 0; i < pats.length; i++) {
        var m = pats[i].re.exec(k); if (!m) continue;
        var out = dict[pats[i].key]; pats[i].names.forEach(function (n, j) { out = out.split("{" + n + "}").join(m[j + 1]); });
        return text.replace(k, out);
      }
      return null;
    }
    function digits(s) { return UL === "ar" ? s.replace(/[۰-۹0-9]/g, function (d) { var i = FAD.indexOf(d); return AR[i >= 0 ? i : +d]; }) : s; }
    function fix(node) {
      var p = node.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(p.tagName) || p.closest(".ltr,[data-latin],input")) return;
      var v = node.nodeValue || ""; if (done.get(node) === v) return;
      var r = look(v); var out = r === null ? v : r;
      if (UL === "ar" && /[۰-۹]/.test(out)) out = digits(out);
      if (out !== v) { node.nodeValue = out; }
      done.set(node, out);
    }
    function fixAttrs(el) {
      ["placeholder", "title", "aria-label"].forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (!v) return; var r = look(v); if (r !== null && r !== v) el.setAttribute(a, r); });
    }
    function walk(root) {
      if (root.nodeType === 3) { fix(root); return; }
      if (root.nodeType !== 1) return;
      fixAttrs(root);
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
      while ((n = w.nextNode())) { if (n.nodeType === 3) fix(n); else fixAttrs(n); }
    }
    var obs = new MutationObserver(function (recs) {
      obs.disconnect();
      recs.forEach(function (r) { if (r.type === "characterData") fix(r.target); else r.addedNodes.forEach(walk); });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    var start = function () {
      document.documentElement.lang = UL; document.documentElement.dataset.ul = UL;
      fetch("langs.json?v=1").then(function (r) { return r.json(); }).then(function (d) { build(d); walk(document.body); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }).catch(function () { /* stay in the base language */ });
    };
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  }

  /* ---------- themes (same table as the desktop app) ---------- */
  var THEMES = {
    forest: [true, 140, 1, 30, 75], midnight: [true, 222, 1.1, 200, 250], sunset: [true, 345, .9, 18, 330], aurora: [true, 262, .9, 160, 285], graphite: [true, 220, .15, 38, 210],
    desert: [false, 36, .7, 22, 35], cloud: [false, 215, .45, 214, 200], mint: [false, 150, .55, 160, 140], turquoise: [false, 185, .55, 186, 30], jasmine: [false, 285, .45, 280, 330],
  };
  function parse(c) {
    var r, g, b, a = 1, m = /^#([0-9a-f]{3,8})$/i.exec(c);
    if (/^white$/i.test(c)) c = "#ffffff"; else if (/^black$/i.test(c)) c = "#000000";
    m = /^#([0-9a-f]{3,8})$/i.exec(c);
    if (m) { var h = m[1]; if (h.length <= 4) { r = parseInt(h[0] + h[0], 16); g = parseInt(h[1] + h[1], 16); b = parseInt(h[2] + h[2], 16); if (h.length === 4) a = parseInt(h[3] + h[3], 16) / 255; } else { r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16); if (h.length === 8) a = parseInt(h.slice(6, 8), 16) / 255; } }
    else { var n = /^rgba?\(([^)]+)\)$/i.exec(c); if (!n) return null; var p = n[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); if (p.length < 3) return null; r = p[0]; g = p[1]; b = p[2]; if (p.length > 3) a = p[3] > 1 ? p[3] / 100 : p[3]; }
    r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, hh = 0, s = 0;
    if (mx !== mn) { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
    return [hh, s, l, a];
  }
  var cl = function (x) { return Math.max(0, Math.min(1, x)); };
  function out(h, s, l, a) { h = ((h % 360) + 360) % 360; return a < 1 ? "hsla(" + h.toFixed(0) + "," + (cl(s) * 100).toFixed(0) + "%," + (cl(l) * 100).toFixed(1) + "%," + (+a.toFixed(3)) + ")" : "hsl(" + h.toFixed(0) + "," + (cl(s) * 100).toFixed(0) + "%," + (cl(l) * 100).toFixed(1) + "%)"; }
  function map(c, t) {
    var p = parse(c); if (!p) return c; var h = p[0], s = p[1], l = p[2], a = p[3], dark = t[0];
    var greenish = h >= 70 && h <= 170;
    if (h >= 15 && h < 50 && s > .55 && l > .35 && l < .75) { if (!dark) l = Math.min(l, .44); return out(t[3], s, l, a); }
    if (s < .22 || (greenish && (l < .3 || l > .8 || s < .45))) { var ns = Math.min(s, .5) * t[2] * (dark ? 1 : .9); if (dark) return out(t[1], ns, l, a); var nl = l < .5 ? .985 - l * .55 : 1.02 - l; return out(t[1], ns, Math.max(.08, nl), a); }
    if (greenish && h >= 60 && h <= 100) { if (!dark) l = Math.min(l, .42); return out(t[4], s, l, a); }
    if (!dark) l = Math.min(l, .42); return out(h, s, l, a);
  }
  var RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\b(?:white|black)\b/gi, orig = new WeakMap(), cur = "forest";
  function walkRules(rules, f) { for (var i = 0; i < rules.length; i++) { var r = rules[i]; if (r.style) f(r.style); if (r.cssRules) walkRules(r.cssRules, f); } }
  window.MF_THEME = function (id) {
    id = THEMES[id] ? id : "forest"; if (id === cur) return; cur = id; var t = THEMES[id];
    document.documentElement.dataset.theme = id; document.documentElement.classList.toggle("theme-light", !t[0]);
    for (var i = 0; i < document.styleSheets.length; i++) {
      var rules; try { rules = document.styleSheets[i].cssRules; } catch (e) { continue; }
      walkRules(rules, function (st) {
        var o = orig.get(st);
        if (!o) { o = []; for (var j = 0; j < st.length; j++) { var p = st[j], v = st.getPropertyValue(p); RE.lastIndex = 0; if (RE.test(v)) o.push([p, v, st.getPropertyPriority(p)]); } orig.set(st, o); }
        o.forEach(function (x) { st.setProperty(x[0], id === "forest" ? x[1] : x[1].replace(RE, function (c) { return map(c, t); }), x[2]); });
      });
    }
  };
})();
