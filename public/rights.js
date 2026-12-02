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

  // The email address is never written into a page. It is put together only
  // when a visitor asks to write or to copy it: <a data-mail="open"> and
  // <button data-mail="copy">. This keeps it from address harvesters that read
  // pages; it cannot stop a person, or a program that runs this script.
  window.siteMail = function () {
    var back = function (s) { return atob(s).split("").reverse().join(""); };
    return back("bm9pdGF0c2xpYW1r") + String.fromCharCode(64) + back("bW9jLmxpYW1n");
  };
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-mail]") : null;
    if (!t) return;
    var how = t.getAttribute("data-mail");
    if (how === "open") {
      e.preventDefault();
      location.href = "mailto:" + window.siteMail();
    } else if (how === "copy" && navigator.clipboard) {
      var label = t.getAttribute("data-label") || t.textContent;
      t.setAttribute("data-label", label);
      navigator.clipboard.writeText(window.siteMail()).then(function () {
        t.textContent = "Copied";
        setTimeout(function () { t.textContent = label; }, 1600);
      });
    }
  });

  // pictures and drawings are not dragged off the page
  document.addEventListener("dragstart", function (e) {
    var t = e.target;
    if (t && t.nodeType === 1 && (t.tagName === "IMG" || t.closest("svg"))) e.preventDefault();
  });
})();
