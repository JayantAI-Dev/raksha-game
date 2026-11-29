// Spots a newer deployed version and installs it.
// Menus: updates on its own after a short countdown. During a mission or co-op: waits, with an "Update now" button.
import { Capacitor } from '@capacitor/core';

const BUILD = typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'dev';
const EVERY = window.RK_UPD_MS || 60000;
let pending = null, countdown = null, bar = null, checking = false, hidden = false;

function safeNow() {
  const rk = window.__rk;
  if (!rk) return true;
  if (rk.NET && (rk.NET.host || rk.NET.guest)) return false;
  return ['title', 'done', 'end'].includes(rk.state);
}

function el() {
  if (bar) return bar;
  const host = document.getElementById('app') || document.body;
  bar = document.createElement('div');
  bar.id = 'updBar';
  bar.innerHTML = '<span id="updTxt"></span><button id="updNow" type="button">UPDATE NOW</button><button id="updX" type="button" aria-label="Hide">×</button>';
  bar.style.cssText = 'position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:60;display:flex;gap:10px;align-items:center;'
    + 'background:rgba(20,10,24,.92);border:1px solid #ffb35c;border-radius:12px;padding:6px 8px 6px 14px;font:600 14px Rajdhani,sans-serif;color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.45);max-width:94%';
  const b = bar.querySelector('#updNow');
  b.style.cssText = 'font:700 16px Teko,sans-serif;letter-spacing:.06em;background:linear-gradient(#ff9a3c,#e2621b);color:#fff;border:0;border-radius:8px;padding:5px 12px 2px;cursor:pointer;white-space:nowrap';
  b.addEventListener('click', (e) => { e.stopPropagation(); apply(); });
  const x = bar.querySelector('#updX');
  x.style.cssText = 'background:none;border:0;color:#ffcf8a;font:700 20px Teko,sans-serif;cursor:pointer;padding:0 4px';
  x.addEventListener('click', (e) => { e.stopPropagation(); hidden = true; bar.style.display = 'none'; });
  host.appendChild(bar);
  return bar;
}

function show(text, small) {
  el().querySelector('#updTxt').textContent = text;
  bar.style.top = small ? 'calc(max(8px,env(safe-area-inset-top)) + 40px)' : 'max(8px,env(safe-area-inset-top))';
  bar.style.fontSize = small ? '12px' : '14px';
  bar.querySelector('#updNow').style.fontSize = small ? '13px' : '16px';
  bar.querySelector('#updX').style.display = small ? '' : 'none';
  bar.style.display = hidden && small ? 'none' : 'flex';
}

async function apply() {
  try { sessionStorage.setItem('rk_upd', JSON.stringify({ b: pending, t: Date.now() })); } catch (e) {}
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.update();
  } catch (e) {}
  show('Installing the update…');
  setTimeout(() => location.reload(), 250);
}

function tick() {
  if (!pending) return;
  if (safeNow()) {
    if (countdown == null) { countdown = 3; hidden = false; }
    show(`New version ready — updating in ${countdown}…`);
    if (countdown-- <= 0) { apply(); return; }
  } else {
    countdown = null;
    show('Update ready · installs after this mission', true);
  }
  setTimeout(tick, 1000);
}

async function check(manual) {
  if (pending) { if (manual) { hidden = false; tick(); } return 'update'; }
  if (!navigator.onLine) return 'offline';
  if (checking) return 'busy';
  checking = true;
  let res = 'latest';
  try {
    const r = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' });
    if (r.ok) {
      const v = await r.json();
      let tried = null;
      try { tried = JSON.parse(sessionStorage.getItem('rk_upd') || 'null'); } catch (e) {}
      const justTried = tried && tried.b === v.build && Date.now() - tried.t < 120000; // the host may still be serving the old page for a moment
      if (v.build && v.build !== BUILD && (!justTried || manual)) { pending = v.build; res = 'update'; tick(); }
    }
  } catch (e) { res = 'offline'; }
  checking = false;
  return res;
}
window.RK_checkUpdate = () => check(true);

if (!Capacitor.isNativePlatform() && BUILD.indexOf('dev-') !== 0 || window.RK_UPD_TEST) {
  window.addEventListener('load', () => setTimeout(() => check(), 4000));
  setInterval(() => check(), EVERY);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  window.addEventListener('focus', () => check());
  window.addEventListener('online', () => check());
}
window.RK_BUILD = BUILD;
