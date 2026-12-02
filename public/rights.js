/* © 2026 Komal Kedarnath. All rights reserved. https://komalkedarnath.wiki/copyright/
 *
 * Two light deterrents, loaded on every page. They do not make copying
 * impossible (nothing in a browser can); they make a careless copy carry its
 * source. Selecting text, the right-click menu and keyboard use stay as they
 * are, for accessibility.
 */
(function () {
  "use strict";
  var LONG = 200; // characters: short quotes and snippets are left alone

  document.addEventListener("copy", function (e) {
    var el = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    // never touch form fields or code that someone is meant to run
    if (el && el.closest("input, textarea, [contenteditable='true'], pre, code")) return;
    var sel = window.getSelection ? String(window.getSelection()) : "";
    if (sel.length < LONG || !e.clipboardData) return;
    var url = location.origin + location.pathname;
    e.clipboardData.setData("text/plain", sel + "\n\n© 2026 Komal Kedarnath. " + url);
    e.preventDefault();
  });

  // pictures and drawings are not dragged off the page
  document.addEventListener("dragstart", function (e) {
    var t = e.target;
    if (t && t.nodeType === 1 && (t.tagName === "IMG" || t.closest("svg"))) e.preventDefault();
  });
})();
