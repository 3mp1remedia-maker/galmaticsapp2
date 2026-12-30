/* Galmatics mini runtime: renders the page template, fills {{holes}} from
   Component.renderVals(), wires onClick / onScroll, and handles <sc-for> / <sc-if>. */
(function () {
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;

  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) {
      const p = typeof patch === 'function' ? patch(this.state) : patch;
      this.state = Object.assign({}, this.state, p);
      if (this.__schedule) this.__schedule();
    }
    renderVals() { return {}; }
  }

  function lookup(path, vals, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    const parts = path.split('.');
    let cur = scope && parts[0] in scope ? scope : vals;
    for (const k of parts) { if (cur == null) return undefined; cur = cur[k]; }
    return cur;
  }
  function fill(tpl, vals, scope) {
    return tpl.replace(HOLE, (_, p) => { const v = lookup(p, vals, scope); return v == null ? '' : String(v); });
  }
  function single(tpl) { const m = tpl.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/); return m ? m[1] : null; }

  // collect bindings under root (skipping the inside of sc-for, which re-renders itself)
  function collect(root, out, scope) {
    const walker = [root];
    while (walker.length) {
      const node = walker.pop();
      if (node.nodeType === 3) {
        if (node.nodeValue.indexOf('{{') >= 0) out.push({ t: 'text', node, tpl: node.nodeValue, scope, last: null });
        continue;
      }
      if (node.nodeType !== 1) continue;
      const tag = node.tagName.toLowerCase();
      for (const a of Array.from(node.attributes)) {
        if (a.name.indexOf('hint-') === 0) { node.removeAttribute(a.name); continue; }
        if (a.value.indexOf('{{') < 0) continue;
        if (a.name.indexOf('on') === 0) {
          const key = single(a.value); node.removeAttribute(a.name);
          const ev = a.name.slice(2).toLowerCase();
          const b = { t: 'ev', node, key, scope, fn: null };
          node.addEventListener(ev, (e) => { if (typeof b.fn === 'function') b.fn(e); }, ev === 'scroll' ? { passive: true } : false);
          out.push(b);
        } else if (!(tag === 'sc-for' && (a.name === 'list' || a.name === 'as')) && !(tag === 'sc-if' && a.name === 'value')) {
          out.push({ t: 'attr', node, name: a.name, tpl: a.value, scope, last: null });
        }
      }
      if (tag === 'sc-for') {
        const b = { t: 'for', node, key: single(node.getAttribute('list') || ''), as: node.getAttribute('as') || 'item', html: node.innerHTML, scope, kids: [] };
        node.removeAttribute('list'); node.style.display = 'contents'; node.innerHTML = '';
        out.push(b); continue;
      }
      if (tag === 'sc-if') {
        out.push({ t: 'if', node, key: single(node.getAttribute('value') || ''), scope, last: null });
        node.removeAttribute('value');
      }
      for (let i = node.childNodes.length - 1; i >= 0; i--) walker.push(node.childNodes[i]);
    }
    return out;
  }

  function apply(binds, vals) {
    for (const b of binds) {
      if (b.t === 'text') { const v = fill(b.tpl, vals, b.scope); if (v !== b.last) { b.node.nodeValue = v; b.last = v; } }
      else if (b.t === 'attr') { const v = fill(b.tpl, vals, b.scope); if (v !== b.last) { b.node.setAttribute(b.name, v); b.last = v; } }
      else if (b.t === 'ev') { b.fn = lookup(b.key, vals, b.scope); }
      else if (b.t === 'if') { const on = !!lookup(b.key, vals, b.scope); if (on !== b.last) { b.node.style.display = on ? 'contents' : 'none'; b.last = on; } }
      else if (b.t === 'for') {
        const list = lookup(b.key, vals, b.scope) || [];
        if (b.kids.length !== list.length) {
          b.node.innerHTML = ''; b.kids = [];
          list.forEach(() => {
            const wrap = document.createElement('span'); wrap.style.display = 'contents'; wrap.innerHTML = b.html;
            b.node.appendChild(wrap); b.kids.push({ wrap, binds: null });
          });
        }
        list.forEach((item, i) => {
          const k = b.kids[i]; const scope = Object.assign({}, b.scope, { [b.as]: item });
          if (!k.binds) k.binds = collect(k.wrap, [], scope);
          k.binds.forEach((x) => { x.scope = scope; });
          apply(k.binds, vals);
        });
      }
    }
  }

  async function start(Component, stage, designWidth) {
    const comp = new Component({});
    const holder = stage.querySelector('#gx-sections');
    // phones and narrow screens get their own layout; laptops keep the 2560 design unchanged
    const mobile = window.innerWidth < 900 && Array.isArray(window.GX_SECTIONS_MOBILE);
    const list = mobile ? window.GX_SECTIONS_MOBILE : (window.GX_SECTIONS || []);
    const htmls = await Promise.all(list.map((u) => fetch(u).then((r) => r.text())));
    if (mobile) {
      designWidth = 430;
      const dn = stage.querySelector('.gx-navd'); if (dn) dn.remove();
      document.documentElement.classList.add('gx-m');
      const crossed = () => { if (window.innerWidth >= 900) location.reload(); };
      window.addEventListener('resize', crossed);
    } else {
      window.addEventListener('resize', () => { if (window.innerWidth < 900 && window.GX_SECTIONS_MOBILE) location.reload(); });
    }
    holder.outerHTML = htmls.join('\n');
    const root = stage.firstElementChild;
    const main = stage.querySelector('main');
    const binds = collect(stage, [], null);
    const groups = new Map();           // lazy phone screen -> its bindings
    const cache = {};
    let queued = false;
    const render = () => {
      queued = false;
      const vals = comp.renderVals();
      apply(binds, vals);
      groups.forEach((g) => apply(g, vals));
    };
    comp.__schedule = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };
    render();

    // phone screens: load when near the visible area, release when far away
    const load = async (el) => {
      if (groups.has(el) || el.__loading) return;
      el.__loading = true;
      const url = el.getAttribute('data-screen');
      const html = cache[url] || (cache[url] = await fetch(url).then((r) => r.text()));
      el.__loading = false;
      if (!el.__want) return;
      el.innerHTML = html;
      const g = collect(el, [], null);
      groups.set(el, g);
      apply(g, comp.renderVals());
    };
    const unload = (el) => { if (groups.has(el)) { groups.delete(el); el.innerHTML = ''; } };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        e.target.__want = e.isIntersecting;
        if (e.isIntersecting) load(e.target); else unload(e.target);
      });
    }, { root: main, rootMargin: '120% 0px 120% 0px' });
    stage.querySelectorAll('.gx-lazy').forEach((el) => io.observe(el));

    // scale the 2560-wide design to the browser window
    const fit = () => {
      const k = window.innerWidth / designWidth;
      if ('zoom' in stage.style) stage.style.zoom = k; else { stage.style.transform = 'scale(' + k + ')'; stage.style.transformOrigin = '0 0'; }
      if (root) { root.style.width = designWidth + 'px'; root.style.height = Math.ceil(window.innerHeight / k) + 'px'; }
      // the top menu bar keeps a fixed on-screen size
      const W = window.innerWidth, H = window.innerHeight, ck = W >= 1900 ? Math.max(1, Math.min(W / 1440, H / 900)) : 1;
      // copy text keeps a fixed on-screen size
      stage.style.setProperty('--tsn', String(ck / k)); stage.style.setProperty('--vw', String(W / 100)); stage.style.setProperty('--vh', String(H / 100));
      stage.querySelectorAll('.gx-navz').forEach((n) => {
        const kref = parseFloat(n.dataset.kref) || 1, z = (ck / kref) / k;
        if ('zoom' in n.style) n.style.zoom = z;
        const pad = Math.max(22 * ck, (W - 1180 * ck) / 2);
        n.style.paddingLeft = n.style.paddingRight = (pad / (k * z)) + 'px';
      });
    };
    window.addEventListener('resize', fit); fit();
  }

  window.DCLogic = DCLogic;
  window.DC = { start };
})();
