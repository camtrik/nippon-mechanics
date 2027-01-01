// 素材包加载与触屏适配。每版页面先载入 assets.js（window.PACK），再载入本文件。
{
const P = window.PACK, urls = new Map();
const blob = p => {
  if (!urls.has(p)) {
    const [mime, b64] = P.files[p], bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    urls.set(p, URL.createObjectURL(new Blob([bytes], { type: mime }))); P.files[p][1] = '';
  }
  return urls.get(p);
};
const RX = new RegExp('(?:\\.\\./|\\./)?((?:' + P.dirs.join('|') + ')/[^"\'`()\\s<>;,]+?\\.(?:png|webp|jpg))', 'g');
const fix = s => typeof s === 'string' ? s.replace(RX, (m, p) => P.files[p] ? blob(p) : (console.error('缺素材 ' + p), m)) : s;

window.fixUrl = fix;
// 页面脚本照旧写 img/xx.png，写进文档时换成包里的图
const wrap = (proto, name) => { const d = Object.getOwnPropertyDescriptor(proto, name); Object.defineProperty(proto, name, { ...d, set(v) { d.set.call(this, fix(v)); } }); };
wrap(Element.prototype, 'innerHTML'); wrap(HTMLImageElement.prototype, 'src'); wrap(CSSStyleDeclaration.prototype, 'cssText');
// style.backgroundImage 这类写法没有可拦的入口，改为盯着 style 属性，绘制前换好
const fixStyle = el => { const s = el.getAttribute && el.getAttribute('style'); if (s && s.includes('/')) { const f = fix(s); if (f !== s) sa.call(el, 'style', f); } };
new MutationObserver(ms => { for (const m of ms) if (m.type === 'attributes') fixStyle(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) { fixStyle(n); n.querySelectorAll('[style]').forEach(fixStyle); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
const sp = CSSStyleDeclaration.prototype.setProperty; CSSStyleDeclaration.prototype.setProperty = function (n, v, p) { sp.call(this, n, fix(v), p || ''); };
const sa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { sa.call(this, n, n === 'src' || n === 'style' ? fix(v) : v); };
wrap(Element.prototype, 'outerHTML');
const ins = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (w, s) { ins.call(this, w, fix(s)); };
const css = document.createElement('style');
css.textContent = fix(P.css).replace(/FONT-(\w+)/g, (m, n) => window.FONTS[n]) + '\nhtml{touch-action:manipulation}#stage{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}@media(hover:none){#stage{cursor:pointer}}';
document.head.append(css); P.css = ''; window.FONTS = null;
addEventListener('DOMContentLoaded', () => document.querySelectorAll('img[data-pack]').forEach(i => { i.src = i.dataset.pack; i.removeAttribute('data-pack'); }));

// 手指按下等同鼠标悬停，用来看提示框
document.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse') return;
  for (const t of ['mouseover', 'mousemove']) e.target.dispatchEvent(new MouseEvent(t, { bubbles: true, clientX: e.clientX, clientY: e.clientY, view: window }));
}, true);

// 和外层目录页同步当前画面
const tell = h => { const v = String(h || '').split('#')[1]; if (v && parent !== window) parent.postMessage({ tenkaView: v }, '*'); };
const rep = history.replaceState;
history.replaceState = function (a, b, u) { try { rep.call(history, a, b, u); } catch (e) {} tell(u); };
addEventListener('hashchange', () => tell(location.hash));
addEventListener('message', e => {
  const v = e.source === parent && e.data && e.data.tenkaGo; if (!['campaign', 'tenka', 'upgrade'].includes(v)) return;
  if (location.hash === '#' + v) dispatchEvent(new HashChangeEvent('hashchange')); else location.replace('#' + v);
});
}
