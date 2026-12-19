/* Reading options: saves the visitor's choices in their own browser (localStorage). Nothing is sent anywhere. */
(function () {
  var KEY = 'auddoc_site_reading';
  var ALLOWED = { size: ['100', '115', '130'], spacing: ['normal', 'relaxed'], tint: ['none', 'cream', 'blue', 'green'], font: ['default', 'clear'] };
  var DEFAULTS = { size: '100', spacing: 'normal', tint: 'none', font: 'default' };
  function load() {
    var p = {}, k, raw = null, o = null;
    for (k in DEFAULTS) p[k] = DEFAULTS[k];
    try { raw = window.localStorage.getItem(KEY); } catch (e) { return p; }
    try { o = raw ? JSON.parse(raw) : null; } catch (e) { return p; }
    if (!o || typeof o !== 'object') return p;
    for (k in ALLOWED) if (typeof o[k] === 'string' && ALLOWED[k].indexOf(o[k]) !== -1) p[k] = o[k];
    return p;
  }
  function apply(p) { var k, el = document.documentElement; for (k in p) el.setAttribute('data-' + k, p[k]); }
  function save(p) { try { window.localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* storage unavailable: choices last until the page closes */ } }
  var prefs = load();
  apply(prefs);
  document.addEventListener('DOMContentLoaded', function () {
    var panel = document.getElementById('opts');
    if (!panel) return;
    panel.hidden = false;
    var k, sel;
    for (k in ALLOWED) {
      sel = document.getElementById('o-' + k);
      if (!sel) continue;
      sel.value = prefs[k];
      sel.addEventListener('change', (function (key, el) { return function () { if (ALLOWED[key].indexOf(el.value) !== -1) { prefs[key] = el.value; apply(prefs); save(prefs); } }; })(k, sel));
    }
    var reset = document.getElementById('o-reset');
    if (reset) reset.addEventListener('click', function () {
      for (var key in DEFAULTS) { prefs[key] = DEFAULTS[key]; var el = document.getElementById('o-' + key); if (el) el.value = DEFAULTS[key]; }
      apply(prefs); try { window.localStorage.removeItem(KEY); } catch (e) { /* nothing to clear */ }
    });
  });
})();
