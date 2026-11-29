(function () {
  try {
    var q = new URLSearchParams(location.search), M = 'pomagom-mode';
    if (q.get('mode') === 'pixel') localStorage.setItem(M, 'pixel');
    if (q.get('mode') === 'classic') localStorage.setItem(M, 'classic');
    if (location.pathname === '/' && localStorage.getItem(M) === 'classic' && q.get('mode') !== 'pixel') { location.replace('/classic/'); return; }
  } catch (e) { /* storage blocked: stay on Pixel */ }
  function add() {
    var d = document.createElement('div');
    d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Site mode');
    d.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:50;display:flex;font:12px/1 "Pixelify Sans","Courier New",monospace;border:2px solid #171717;background:#fff;box-shadow:3px 3px 0 #171717';
    d.innerHTML = '<span aria-current="true" style="padding:8px 10px;background:#171717;color:#fff">Pixel</span><a href="/classic/" id="mode-classic" style="padding:8px 10px;color:#171717;text-decoration:none">Classic</a>';
    var st=document.createElement('style');st.textContent='@media(max-width:600px){#mode-pill{right:8px!important;bottom:8px!important;font-size:11px!important}#mode-pill span,#mode-pill a{padding:6px 8px!important}}@media(max-width:480px){#mode-pill{position:absolute!important;top:15px!important;right:20px!important;bottom:auto!important}}';document.head.appendChild(st);
    d.id='mode-pill';
    function sync(){d.style.display=document.querySelector('.term-dock')?'none':'flex';}
    new MutationObserver(sync).observe(document.body,{childList:true,subtree:true});sync();
    document.body.appendChild(d);
    document.getElementById('mode-classic').addEventListener('click', function () { try { localStorage.setItem('pomagom-mode', 'classic'); } catch (e) { /* ignore */ } });
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
