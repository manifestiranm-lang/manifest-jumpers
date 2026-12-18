/* Manifest — photo cropper for document uploads (plain JavaScript, no libraries).
   cropImage(file, lang) -> Promise<File | null>: the cropped photo, the photo as it was ("No crop"), or null when cancelled.
   PDFs and other non-image files come back unchanged without showing anything. */
(function () {
  "use strict";
  var TX = {
    fa: { title: "برش عکس", hint: "کادر را جابه‌جا کنید یا از گوشه‌ها بکشید تا فقط خود مدرک داخلش بماند.", rot: "چرخش", cancel: "انصراف", skip: "بدون برش", ok: "تأیید برش" },
    en: { title: "Crop photo", hint: "Move the frame or drag its corners so only the document stays inside.", rot: "Rotate", cancel: "Cancel", skip: "No crop", ok: "Crop" }
  };
  var CSS = ".crop-ov{position:fixed;inset:0;z-index:5000;background:rgba(4,8,6,.94);display:flex;align-items:center;justify-content:center;padding:10px;touch-action:none;font-family:inherit}" +
    ".crop-box{width:min(720px,100%);height:min(94vh,100%);display:flex;flex-direction:column;gap:10px;background:#101b16;border:1px solid #3f5a48;border-radius:18px;padding:12px;box-sizing:border-box}" +
    ".crop-head{display:flex;flex-direction:column;gap:3px;text-align:center}.crop-head b{color:#f28c28;font-size:16px}.crop-head small{color:#aab7a3;font-size:12.5px;line-height:1.6}" +
    ".crop-stage{position:relative;flex:1;min-height:0;overflow:hidden;border-radius:12px;background:#0a100d}.crop-cv{position:absolute}" +
    ".crop-sel{position:absolute;border:2px solid #f28c28;box-shadow:0 0 0 9999px rgba(0,0,0,.58);cursor:move;touch-action:none;box-sizing:border-box}" +
    ".crop-sel:before,.crop-sel:after{content:'';position:absolute;pointer-events:none;border:0 dashed rgba(255,255,255,.35)}.crop-sel:before{left:33.33%;right:33.33%;top:0;bottom:0;border-left-width:1px;border-right-width:1px}.crop-sel:after{top:33.33%;bottom:33.33%;left:0;right:0;border-top-width:1px;border-bottom-width:1px}" +
    ".crop-sel i{position:absolute;width:24px;height:24px;margin:-12px 0 0 -12px;background:#f28c28;border:2px solid #fff;border-radius:50%;box-sizing:border-box;z-index:1}" +
    ".crop-sel i[data-h=nw]{left:0;top:0;cursor:nwse-resize}.crop-sel i[data-h=n]{left:50%;top:0;cursor:ns-resize}.crop-sel i[data-h=ne]{left:100%;top:0;cursor:nesw-resize}.crop-sel i[data-h=e]{left:100%;top:50%;cursor:ew-resize}" +
    ".crop-sel i[data-h=se]{left:100%;top:100%;cursor:nwse-resize}.crop-sel i[data-h=s]{left:50%;top:100%;cursor:ns-resize}.crop-sel i[data-h=sw]{left:0;top:100%;cursor:nesw-resize}.crop-sel i[data-h=w]{left:0;top:50%;cursor:ew-resize}" +
    ".crop-sel i[data-h=n],.crop-sel i[data-h=s],.crop-sel i[data-h=e],.crop-sel i[data-h=w]{width:18px;height:18px;margin:-9px 0 0 -9px}" +
    ".crop-btns{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.crop-btns button{height:46px;border-radius:12px;border:1px solid #3f5a48;background:#1a2a21;color:#e8eee3;font:inherit;font-size:14px;font-weight:700;cursor:pointer;padding:0 4px}" +
    ".crop-btns button.pri{background:#f28c28;border-color:#f28c28;color:#1b1206}";
  function addCss() { if (document.getElementById("crop-css")) return; var s = document.createElement("style"); s.id = "crop-css"; s.textContent = CSS; document.head.appendChild(s); }
  function loadImg(file) {
    return new Promise(function (ok, bad) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { ok(im); setTimeout(function () { URL.revokeObjectURL(u); }, 0); };
      im.onerror = function () { URL.revokeObjectURL(u); bad(new Error("img")); };
      im.src = u;
    });
  }
  window.cropImage = function (file, lang) {
    if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return Promise.resolve(file);
    var T = TX[lang === "en" ? "en" : "fa"];
    addCss();
    return loadImg(file).then(function (im) {
      return new Promise(function (done) {
        var k0 = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight));
        var src = document.createElement("canvas"); src.width = Math.round(im.naturalWidth * k0); src.height = Math.round(im.naturalHeight * k0);
        src.getContext("2d").drawImage(im, 0, 0, src.width, src.height);
        var ov = document.createElement("div"); ov.className = "crop-ov"; ov.dir = lang === "en" ? "ltr" : "rtl";
        ov.innerHTML = '<div class="crop-box"><div class="crop-head"><b>' + T.title + "</b><small>" + T.hint + '</small></div>' +
          '<div class="crop-stage"><canvas class="crop-cv"></canvas><div class="crop-sel"><i data-h="nw"></i><i data-h="n"></i><i data-h="ne"></i><i data-h="e"></i><i data-h="se"></i><i data-h="s"></i><i data-h="sw"></i><i data-h="w"></i></div></div>' +
          '<div class="crop-btns"><button type="button" data-a="rot">⟳ ' + T.rot + '</button><button type="button" data-a="cancel">' + T.cancel + '</button><button type="button" data-a="skip">' + T.skip + '</button><button type="button" data-a="ok" class="pri">' + T.ok + "</button></div></div>";
        document.body.appendChild(ov);
        var oldOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
        var stage = ov.querySelector(".crop-stage"), cv = ov.querySelector(".crop-cv"), sel = ov.querySelector(".crop-sel");
        var D = { x: 0, y: 0, w: 1, h: 1, s: 1 }, R = { x: 0, y: 0, w: 1, h: 1 }, MIN = 40, drag = null;
        function layout() {
          var sw = stage.clientWidth || 300, sh = stage.clientHeight || 300, s = Math.min(sw / src.width, sh / src.height);
          D.s = s; D.w = Math.max(1, Math.round(src.width * s)); D.h = Math.max(1, Math.round(src.height * s)); D.x = Math.round((sw - D.w) / 2); D.y = Math.round((sh - D.h) / 2);
          cv.width = D.w; cv.height = D.h; cv.style.left = D.x + "px"; cv.style.top = D.y + "px"; cv.getContext("2d").drawImage(src, 0, 0, D.w, D.h);
        }
        function fullSel() { var m = Math.round(Math.min(D.w, D.h) * 0.04); R = { x: m, y: m, w: D.w - 2 * m, h: D.h - 2 * m }; draw(); }
        function draw() { sel.style.left = (D.x + R.x) + "px"; sel.style.top = (D.y + R.y) + "px"; sel.style.width = R.w + "px"; sel.style.height = R.h + "px"; }
        layout(); fullSel();
        sel.addEventListener("pointerdown", function (e) {
          e.preventDefault(); var h = (e.target.getAttribute && e.target.getAttribute("data-h")) || "move";
          drag = { h: h, x: e.clientX, y: e.clientY, r: { x: R.x, y: R.y, w: R.w, h: R.h }, id: e.pointerId };
          try { sel.setPointerCapture(e.pointerId); } catch (_) { /* older browsers */ }
        });
        sel.addEventListener("pointermove", function (e) {
          if (!drag || e.pointerId !== drag.id) return;
          var dx = e.clientX - drag.x, dy = e.clientY - drag.y, o = drag.r, h = drag.h, x = o.x, y = o.y, w = o.w, hh = o.h;
          if (h === "move") { x = Math.max(0, Math.min(D.w - w, o.x + dx)); y = Math.max(0, Math.min(D.h - hh, o.y + dy)); }
          else {
            if (h.indexOf("w") >= 0) { var nx = Math.max(0, Math.min(o.x + o.w - MIN, o.x + dx)); w = o.w + (o.x - nx); x = nx; }
            if (h.indexOf("e") >= 0) w = Math.max(MIN, Math.min(D.w - o.x, o.w + dx));
            if (h.indexOf("n") >= 0) { var ny = Math.max(0, Math.min(o.y + o.h - MIN, o.y + dy)); hh = o.h + (o.y - ny); y = ny; }
            if (h.indexOf("s") >= 0) hh = Math.max(MIN, Math.min(D.h - o.y, o.h + dy));
          }
          R = { x: x, y: y, w: w, h: hh }; draw();
        });
        function up(e) { if (drag && e.pointerId === drag.id) drag = null; }
        sel.addEventListener("pointerup", up); sel.addEventListener("pointercancel", up);
        function onResize() { var f = { x: R.x / D.w, y: R.y / D.h, w: R.w / D.w, h: R.h / D.h }; layout(); R = { x: f.x * D.w, y: f.y * D.h, w: f.w * D.w, h: f.h * D.h }; draw(); }
        window.addEventListener("resize", onResize);
        function close(v) { window.removeEventListener("resize", onResize); ov.remove(); document.documentElement.style.overflow = oldOverflow; done(v); }
        function finish() {
          var f = 1 / D.s, sx = Math.round(R.x * f), sy = Math.round(R.y * f), sw = Math.max(1, Math.min(src.width - sx, Math.round(R.w * f))), sh = Math.max(1, Math.min(src.height - sy, Math.round(R.h * f)));
          var k = Math.min(1, 1600 / Math.max(sw, sh)), out = document.createElement("canvas"); out.width = Math.round(sw * k); out.height = Math.round(sh * k);
          var g = out.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, out.width, out.height); g.drawImage(src, sx, sy, sw, sh, 0, 0, out.width, out.height);
          out.toBlob(function (bl) {
            if (!bl) return close(file);
            var nf = new File([bl], String(file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }); nf.__small = true; close(nf);
          }, "image/jpeg", 0.85);
        }
        var rotated = false;
        ov.querySelector(".crop-btns").addEventListener("click", function (e) {
          var b = e.target.closest("button"); if (!b) return; var a = b.getAttribute("data-a");
          if (a === "cancel") return close(null);
          if (a === "skip") { if (!rotated) return close(file); R = { x: 0, y: 0, w: D.w, h: D.h }; return finish(); }
          if (a === "rot") {
            var c = document.createElement("canvas"); c.width = src.height; c.height = src.width; var g = c.getContext("2d");
            g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(src, 0, 0); src = c; rotated = true; layout(); fullSel(); return;
          }
          if (a === "ok") finish();
        });
      });
    }).catch(function () { return file; });
  };
})();
