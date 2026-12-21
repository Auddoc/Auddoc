/* Auddoc listening demo. Uses the browser's built-in speech (Web Speech API). Sample text only. Nothing is stored or sent. */
(function () {
  var TEXT = [
    "Purpose. This sample procedure shows how a laboratory instruction can be listened to while it is read.",
    "Before you start, check that the bench is clear and that you have the sample labels in front of you.",
    "Put on gloves and a laboratory coat. Wash your hands before and after the task.",
    "Open the sample tray and read each label aloud to yourself, then compare it with the request form.",
    "If a label and a request form do not match, stop. Do not continue with that sample.",
    "Place the matching sample in the rack and record the time in the log.",
    "Wipe the bench with the approved cleaning wipe and let it dry for one minute.",
    "Dispose of used wipes and gloves in the correct waste bin, and wash your hands.",
    "If anything is unclear at any point, stop and ask the person in charge before you continue.",
    "End of sample procedure. This text is for demonstration only and is not a real laboratory instruction."
  ];
  var WPS = 2.5; /* assumed words per second at 1x, used only to estimate 30 second jumps */
  var $ = function (id) { return document.getElementById(id); };
  var synth = window.speechSynthesis, supported = !!(synth && window.SpeechSynthesisUtterance);
  var box = $('d-text'), sents = [], words = [];
  var cur = 0, playing = false, token = 0, speed = 1, voices = [];

  TEXT.forEach(function (t, i) {
    var p = document.createElement('span'); p.className = 's'; p.tabIndex = 0; p.setAttribute('role', 'button');
    p.setAttribute('aria-label', 'Start from sentence ' + (i + 1) + ': ' + t);
    var ws = []; var re = /\S+/g, m;
    while ((m = re.exec(t))) { var w = document.createElement('span'); w.className = 'w'; w.textContent = m[0]; ws.push({ el: w, start: m.index, end: m.index + m[0].length }); p.appendChild(w); p.appendChild(document.createTextNode(' ')); }
    p.addEventListener('click', function () { jump(i, true); });
    p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(i, true); } });
    box.appendChild(p); sents.push(p); words.push(ws);
  });

  function status(t) { $('d-status').textContent = t; }
  function secs(i) { return TEXT[i].split(/\s+/).length / (WPS * speed); }
  function total() { var t = 0; for (var i = 0; i < TEXT.length; i++) t += secs(i); return t; }
  function before(i) { var t = 0; for (var k = 0; k < i; k++) t += secs(k); return t; }
  function fmt(s) { s = Math.round(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function mark() {
    sents.forEach(function (el, i) { el.classList.toggle('on', i === cur && $('d-follow').checked); el.classList.toggle('done', i < cur && $('d-follow').checked && (playing || cur > 0)); if (i === cur) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
    $('d-bar').style.width = (100 * cur / TEXT.length) + '%';
  }
  function clearWords() { words.forEach(function (ws) { ws.forEach(function (w) { w.el.classList.remove('now'); }); }); }
  function setPlaying(v) { playing = v; var b = $('d-play'); b.textContent = v ? 'Pause' : 'Play'; b.setAttribute('aria-pressed', v ? 'true' : 'false'); }

  function speak() {
    token++; var my = token; clearWords(); mark();
    status('Sentence ' + (cur + 1) + ' of ' + TEXT.length + ' · about ' + fmt(before(cur)) + ' of ' + fmt(total()));
    if (!supported) return;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(TEXT[cur]);
    u.rate = speed; u.lang = 'en-GB';
    var vi = $('d-voice').value, v = vi !== '' ? voices[+vi] : voices[0]; if (v) { u.voice = v; u.lang = v.lang; }
    u.onboundary = function (e) {
      if (my !== token || !$('d-follow').checked || e.name === 'sentence') return;
      var ws = words[cur], k;
      clearWords();
      for (k = 0; k < ws.length; k++) { if (e.charIndex >= ws[k].start && e.charIndex < ws[k].end + 1) { ws[k].el.classList.add('now'); break; } }
    };
    u.onend = function () {
      if (my !== token || !playing) return;
      if (cur < TEXT.length - 1) { cur++; speak(); }
      else { setPlaying(false); clearWords(); cur = 0; mark(); status('Finished. Press Play to listen again.'); }
    };
    u.onerror = function (e) { if (my !== token) return; if (e.error === 'canceled' || e.error === 'interrupted') return; setPlaying(false); status('The browser could not play audio (' + e.error + ').'); };
    synth.speak(u);
  }
  function pause() { token++; if (supported) synth.cancel(); setPlaying(false); clearWords(); status('Paused at sentence ' + (cur + 1) + ' of ' + TEXT.length + '. Play continues from the start of this sentence.'); }
  function jump(i, play) { cur = Math.max(0, Math.min(TEXT.length - 1, i)); if (play || playing) { setPlaying(true); speak(); } else { mark(); status('Sentence ' + (cur + 1) + ' of ' + TEXT.length + '. Press Play to listen from here.'); } }
  function skip(sec) {
    var i = cur;
    if (sec > 0) { var t = before(cur) + sec; while (i < TEXT.length - 1 && before(i) < t) i++; }
    else { var t2 = before(cur) + sec; i = 0; while (i < TEXT.length - 1 && before(i + 1) <= t2) i++; if (t2 <= 0) i = 0; }
    jump(i, playing);
  }

  $('d-play').addEventListener('click', function () { if (playing) pause(); else { setPlaying(true); speak(); } });
  $('d-back').addEventListener('click', function () { skip(-30); });
  $('d-fwd').addEventListener('click', function () { skip(30); });
  $('d-replay').addEventListener('click', function () { jump(cur, true); });
  $('d-restart').addEventListener('click', function () { jump(0, playing); });
  $('d-speed').addEventListener('change', function () { var v = parseFloat($('d-speed').value); if ([0.5, 0.75, 1, 1.25, 1.5, 2].indexOf(v) === -1) return; speed = v; if (playing) speak(); else status('Speed set to ' + v + 'x.'); });
  $('d-voice').addEventListener('change', function () { if (playing) speak(); });
  $('d-follow').addEventListener('change', function () { clearWords(); mark(); });

  function score(v) {
    var n = v.name || '', s = 0;
    if (/^en[-_]GB$/i.test(v.lang)) s += 10;
    if (/natural|neural|online/i.test(n)) s += 6;
    if (/premium|enhanced/i.test(n)) s += 5;
    if (/sonia|libby|ryan|maisie|daniel|serena|kate|stephanie|oliver|martha|hollie|thomas|google uk english/i.test(n)) s += 3;
    if (/compact|eloquence|novelty|whisper|bad news|bells|boing|zarvox|trinoids/i.test(n)) s -= 8;
    return s;
  }
  function loadVoices() {
    if (!supported) return;
    var all = synth.getVoices() || [], sel = $('d-voice');
    var gb = all.filter(function (v) { return /^en[-_]GB$/i.test(v.lang); });
    voices = (gb.length ? gb : all.filter(function (v) { return /^en/i.test(v.lang); })).slice().sort(function (x, y) { return score(y) - score(x); });
    sel.length = 1; sel.options[0].textContent = 'Best British voice on this device (automatic)';
    voices.forEach(function (v, i) { var o = document.createElement('option'); o.value = String(i); o.textContent = v.name + ' (' + v.lang + ')' + (score(v) >= 16 ? ' - more natural' : ''); sel.appendChild(o); });
  }
  if (!supported) { $('d-unsupported').hidden = false; $('d-play').disabled = true; }
  else { loadVoices(); if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices); }
  window.addEventListener('pagehide', function () { if (supported) synth.cancel(); });
  mark();
})();
