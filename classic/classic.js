(function () {
  'use strict';
  var KEYS = [
    { id: 'dot', name: 'The cursor', riddle: 'It blinks at the end of a sentence, but never types a word.' },
    { id: 'console', name: 'The console', riddle: 'Where developers talk to the page.' },
    { id: 'source', name: 'The source', riddle: 'What the browser reads before it paints.' },
    { id: 'terminal', name: 'The terminal', riddle: 'A command line, hiding above the Tab key.' },
    { id: 'highlight', name: 'The highlight', riddle: 'Words you only read by reaching for all of them.' }
  ];
  var ALIAS = { cursor: 'dot', dot: 'dot', console: 'console', source: 'source', terminal: 'terminal', highlight: 'highlight' };
  var K_KEYS = 'pomagom-classic-keys', K_COLOUR = 'pomagom-classic-colour', K_MODE = 'pomagom-mode';
  function load(k, d) { try { var v = window.localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  var keys = load(K_KEYS, []), colourOn = load(K_COLOUR, true);
  try { window.localStorage.setItem(K_MODE, 'classic'); } catch (e) { /* ignore */ }
  var $ = function (id) { return document.getElementById(id); };
  var root = $('cl'), toastEl = $('cl-toast'), toastTimer;

  function toast(msg) { toastEl.textContent = msg || '\u00a0'; clearTimeout(toastTimer); if (msg) toastTimer = setTimeout(function () { toastEl.innerHTML = '&nbsp;'; render(); }, 4200); }
  function render() {
    var done = keys.length >= 5;
    root.classList.toggle('cl-colour', done && colourOn);
    $('cl-progress').textContent = done ? 'Five keys found. Colour unlocked.' : keys.length + '/5 keys found. Colour is the reward.';
    $('cl-count').textContent = keys.length + ' / 5 keys';
    $('cl-hunt-link').textContent = done ? 'The hunt, completed ✓' : 'Find the hidden keys ↗';
    $('cl-dot').classList.toggle('is-found', keys.indexOf('dot') > -1);
    $('cl-colour-toggle').hidden = !done;
    $('cl-colour-toggle').textContent = colourOn ? 'Back to monochrome' : 'Colour back on';
    $('cl-reset').hidden = keys.length === 0;
    $('cl-locks').innerHTML = KEYS.map(function (k, i) {
      var f = keys.indexOf(k.id) > -1;
      return '<li class="' + (f ? 'is-open' : '') + '"><span>0' + (i + 1) + '</span><span>' + (f ? k.name : k.riddle) + '</span><span>' + (f ? 'found' : 'locked') + '</span></li>';
    }).join('');
  }
  function unlock(raw) {
    var id = ALIAS[String(raw).toLowerCase().trim()];
    if (!id) return 'unknown key. try: cursor, console, source, terminal, highlight.';
    var key = KEYS.filter(function (k) { return k.id === id; })[0];
    if (keys.indexOf(id) > -1) return key.name + ' is already found.';
    keys = keys.concat([id]); save(K_KEYS, keys);
    if (keys.length === 5) { colourOn = true; save(K_COLOUR, true); }
    render();
    toast(keys.length === 5 ? 'Key 5 of 5 found: ' + key.name.toLowerCase() + '. Colour unlocked.' : 'Key ' + keys.length + ' of 5 found: ' + key.name.toLowerCase() + '.');
    setTimeout(function () { $('hunt').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
    return key.name + ' accepted. ' + keys.length + ' of 5.';
  }
  function colourCmd(arg) {
    if (keys.length < 5) return 'colour is locked. find all five keys first (' + keys.length + '/5).';
    colourOn = arg === 'on' ? true : arg === 'off' ? false : !colourOn; save(K_COLOUR, colourOn); render();
    return colourOn ? 'colour: ON' : 'colour: OFF, back to monochrome.';
  }

  // Key 2 (console) and key 3 (source)
  console.log('%cSome things are built to be found.', 'font-weight:700;font-size:22px;font-family:monospace;');
  console.log("%cAnd you read consoles. That is key 2 of 5. Run: unlock('console')", 'font-family:monospace;');
  console.log('%cThe other four: the cursor, the source, the terminal, the highlight.', 'color:#888;font-family:monospace;');
  document.body.appendChild(document.createComment(" KEY 3 of 5 - the source. You look under the hood. Run unlock('source') in this console, or open the hidden terminal (backtick key) and type: unlock source "));
  document.documentElement.setAttribute('data-vault', "key 3 of 5: unlock('source')");
  window.unlock = function (k) { var r = unlock(k); console.log('%c' + r, 'font-family:monospace;'); return r; };

  // Key 1 (dot)
  $('cl-dot').addEventListener('click', function () { unlock('cursor'); });

  // Project details
  Array.prototype.forEach.call(document.querySelectorAll('[data-more]'), function (b) {
    b.addEventListener('click', function () {
      var el = $(b.getAttribute('data-more')), open = el.hidden;
      Array.prototype.forEach.call(document.querySelectorAll('.cl-more'), function (m) { m.hidden = true; });
      Array.prototype.forEach.call(document.querySelectorAll('[data-more]'), function (x) { x.setAttribute('aria-expanded', 'false'); x.textContent = 'Project details ↓'; });
      if (open) { el.hidden = false; b.setAttribute('aria-expanded', 'true'); b.textContent = 'Hide details ↑'; }
    });
  });

  // Terminal (key 4, also the route for the others)
  var term = $('cl-term'), out = $('cl-term-out'), inp = $('cl-term-input'), lines = ['vault terminal v1.0 - type `help`'];
  function paint() { out.innerHTML = ''; lines.forEach(function (l) { var d = document.createElement('div'); d.textContent = l; out.appendChild(d); }); out.scrollTop = out.scrollHeight; }
  function openTerm(v) { term.hidden = !v; $('cl-open-term').hidden = v; if (v) { paint(); setTimeout(function () { inp.focus({ preventScroll: true }); term.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80); } }
  $('cl-open-term').addEventListener('click', function () { openTerm(true); });
  document.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');
    if ((e.key === '`' || e.key === '~') && !typing) { e.preventDefault(); openTerm(term.hidden); }
    if (e.key === 'Escape') openTerm(false);
  });
  inp.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var p = inp.value.trim(); inp.value = ''; if (!p) return;
    var o = ['$ ' + p], parts = p.toLowerCase().split(/\s+/), cmd = parts[0], a = parts.slice(1);
    switch (cmd) {
      case 'help': o.push('commands: ls, cat <file>, whoami, unlock <key>, keys, color, clear, exit'); break;
      case 'ls': o.push('README.md   vault.key'); break;
      case 'cat': if (a[0] === 'readme.md') { o.push('Some things are built to be found. The vault holds the proof:'); o.push('five keys, one reward. Colour.'); } else if (a[0] === 'vault.key') o.push('Key 4 of 5 - the terminal. Claim it with: unlock terminal'); else o.push('cat: ' + (a[0] || '') + ': no such file'); break;
      case 'whoami': o.push('pomagom - that is what he goes by online.'); break;
      case 'unlock': o.push(a[0] ? unlock(a[0]) : 'usage: unlock <cursor|console|source|terminal|highlight>'); break;
      case 'keys': o.push(keys.length + ' of 5 keys found.'); break;
      case 'color': case 'colour': o.push(colourCmd(a[0])); break;
      case 'clear': lines = []; paint(); return;
      case 'exit': case 'q': case 'quit': openTerm(false); return;
      default: o.push(cmd + ': command not found - try help');
    }
    lines = lines.concat(o).slice(-80); paint();
  });

  $('cl-colour-toggle').addEventListener('click', function () { toast(colourCmd()); });
  $('cl-reset').addEventListener('click', function () { keys = []; save(K_KEYS, keys); render(); toast('Hunt reset on this device.'); });
  $('to-pixel').addEventListener('click', function () { try { window.localStorage.setItem(K_MODE, 'pixel'); } catch (e) { /* ignore */ } });
  render();
})();
