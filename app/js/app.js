const FILTERS = ["sepia(0.3) saturate(1.2) contrast(1.08) brightness(0.96) blur(0.7px)", "sepia(0.12) contrast(1.05) saturate(1.05) blur(0.9px)", "contrast(1.1) saturate(0.9) brightness(1.03) blur(1.1px)", "saturate(1.08) contrast(1.02) brightness(1.03) blur(0.7px)", "grayscale(0.6) contrast(1.1) blur(1.2px)"], LRK = [4.5, 3.2, 3.8, 2.6, 4.5], LRF = [0, 0, 0, 0, 0], LRG = [0.22, 0.28, 0.32, 0.24, 0.34], PCOLS = ["#FDE8EF", "#FFE8D9", "#FFF5D1", "#E2F4E8", "#E2EEFB", "#EDE6FA", "#FFFFFF"];
const PROF = ['ph_', 'pa_', 'pb_', 'gr_', 'trR_', 'dk2_', 'so_', 'cx1_', 'cx2_', 'cx3_', 'cx4_', 'cx5_', 'cx6_', 'pro1_', 'pro2_'], POSTS = ['gp_', 'trP_'], CAMS = ['gc_', 'trC_'];
const ALLNS = ['pro1_', 'pro2_', 'cx1_', 'cx2_', 'cx3_', 'cx4_', 'cx5_', 'cx6_', 'so_', 'dk1_', 'dk2_', 'eg1_', 'eg2_', 'bh_', 'sh_', 'ph_', 'pa_', 'pb_', 'ga_', 'gs_', 'gp_', 'gr_', 'gc_', 'trB_', 'trS_', 'trP_', 'trR_', 'trC_', 'ad_'];
const TRS = ['MainFoto', 'Search', 'Post', 'Profile', 'Camera'];
class Component extends DCLogic {
  constructor(p) {
    super(p);
    const s = { tab: 0, hl: 0, filt: 0, tr: 'MainFoto', theme: 'light' };
    const CXI = { cx1_: ['#FFF5D1', 1], cx2_: ['#FFFFFF', 0], cx3_: ['#E2EEFB', 1], cx4_: ['#FFE8D9', 0], cx5_: ['#E2F4E8', 1], cx6_: ['#EDE6FA', 0], pro1_: ['#E4EEF7', 1], pro2_: ['#F8E8EA', 0] };
    PROF.forEach((n) => { const cx = CXI[n]; s[n + 'front'] = n === 'so_' ? 0 : (cx ? cx[1] : 1); s[n + 'edit'] = false; s[n + 'bio'] = n === 'pb_'; s[n + 'bg'] = cx ? cx[0] : '#FDE8EF'; s[n + 'pal'] = false; });
    POSTS.forEach((n) => { s[n + 'slide'] = 0; });
    CAMS.forEach((n) => { s[n + 'sel'] = 0; s[n + 'video'] = false; });
    this.state = s;
    if (typeof window !== 'undefined' && !window.__gxTs) {
      window.__gxTs = 1;
      // search screen: the search bar slides away when scrolling down and returns when scrolling up
      document.addEventListener('scroll', (e) => {
        const m = e.target; if (!m || !m.classList || !m.classList.contains('gx-smain')) return;
        const hd = m.parentElement && m.parentElement.querySelector('.gx-shd'); if (!hd) return;
        const y = m.scrollTop, last = +(m.dataset.y || 0); m.dataset.y = y;
        if (y > 60 && y > last + 2) hd.style.transform = 'translateY(-100%)';
        else if (y < last - 2 || y <= 60) hd.style.transform = '';
      }, true);
      const STEP = 23, OFF = 6;
      const btns = (st) => Array.prototype.slice.call(st.querySelectorAll('.gx-tsb'));
      const center = (st, smooth) => {
        const i = btns(st).findIndex((b) => b.getAttribute('aria-pressed') === 'true');
        if (i < 0) return;
        const x = i * STEP + OFF;
        if (smooth && st.scrollTo) st.scrollTo({ left: x, behavior: 'smooth' }); else st.scrollLeft = x;
      };
      setInterval(() => {
        document.querySelectorAll('.gx-ts:not([data-c])').forEach((st) => { if (st.clientWidth > 0) { center(st, false); st.setAttribute('data-c', '1'); } });
      }, 350);
      let drag = null, dragged = false;
      document.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        const st = e.target.closest && e.target.closest('.gx-ts'); if (!st) return;
        drag = { st, x: e.clientX, l: st.scrollLeft, moved: false };
      }, true);
      window.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const z = drag.st.getBoundingClientRect().width / (drag.st.offsetWidth || 1) || 1;
        const dx = (e.clientX - drag.x) / z;
        if (Math.abs(dx) > 4) drag.moved = true;
        if (drag.moved) { drag.st.scrollLeft = drag.l - dx; e.preventDefault(); }
      }, true);
      window.addEventListener('pointerup', () => { if (drag) { dragged = drag.moved; drag = null; setTimeout(() => { dragged = false; }, 0); } }, true);
      document.addEventListener('click', (e) => {
        const b = e.target.closest && e.target.closest('.gx-tsb'); if (!b) return;
        e.preventDefault(); e.stopPropagation();
        if (dragged) { dragged = false; return; }
        const st = b.closest('.gx-ts'), post = b.closest('.gx-post');
        const big = post && post.querySelector('.gx-tbig');
        if (big) { const src = b.getAttribute('data-full'); if (big.getAttribute('src') !== src) big.setAttribute('src', src); }
        btns(st).forEach((x) => {
          const on = x === b;
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
          x.style.width = on ? '26px' : '21px'; x.style.margin = on ? '0 6px' : '0';
        });
        center(st, true);
      }, true);
    }
  }
  scrollHl(i) {
    const el = this._hl; if (!el) return;
    const card = el.firstElementChild; const w = card ? card.offsetWidth + 24 : 1224;
    el.scrollTo({ left: i * w, behavior: 'smooth' });
    this.setState({ hl: i });
  }
  renderVals() {
    const st = this.state, o = {};
    o.go = (e) => {
      const t = e.currentTarget.getAttribute('data-target');
      const root = e.currentTarget.closest('.gx-web'); if (!root) return;
      const m = root.querySelector('.gx-scroll'), el = root.querySelector('#' + t);
      if (m && el) m.scrollTo({ top: t === 'sec-top' ? 0 : el.offsetTop - 40, behavior: 'smooth' });
    };
    o.trHome = () => this.setState({ tr: 'MainFoto' });
    const sysDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = st.theme === 'dark' || (st.theme === 'auto' && sysDark);
    o.thC = dark ? 'gx-dark' : '';
    ['light', 'dark', 'auto'].forEach((t, i) => {
      o['th' + i] = () => this.setState({ theme: t });
      o['thR' + i] = st.theme === t ? '8px solid #0071E3' : '2px solid #C7C7CC';
    });
    TRS.forEach((n) => { o['trD_' + n] = st.tr === n ? 'block' : 'none'; });
    ALLNS.forEach((ns) => {
      o[ns + 'nav'] = ns.indexOf('tr') === 0 ? (e) => {
        const t = e.currentTarget.getAttribute('data-nav');
        if (TRS.indexOf(t) >= 0) this.setState({ tr: t });
      } : () => {};
    });
    o.onHl = (e) => {
      const el = e.currentTarget; this._hl = el;
      const card = el.firstElementChild; const w = card ? card.offsetWidth + 24 : 1224;
      const i = Math.max(0, Math.min(3, Math.round(el.scrollLeft / w)));
      if (i !== st.hl) this.setState({ hl: i });
    };
    const grabHl = (e) => { const r = e.currentTarget.closest('.gx-web'); this._hl = r && r.querySelector('.gx-hl'); };
    for (let i = 0; i < 4; i++) {
      o['hlW' + i] = st.hl === i ? '28px' : '8px';
      o['hlB' + i] = st.hl === i ? '#1D1D1F' : '#AEAEB2';
      o['hlGo' + i] = (e) => { grabHl(e); this.scrollHl(i); };
    }
    o.hlPrev = (e) => { grabHl(e); this.scrollHl(Math.max(0, st.hl - 1)); };
    o.hlNext = (e) => { grabHl(e); this.scrollHl(Math.min(3, st.hl + 1)); };
    for (let i = 0; i < 5; i++) {
      o['tab' + i] = () => this.setState({ tab: i });
      o['tabB' + i] = st.tab === i ? '#1D1D1F' : 'transparent';
      o['tabC' + i] = st.tab === i ? '#fff' : '#1D1D1F';
      o['tabD' + i] = st.tab === i ? 'flex' : 'none';
      o['fP' + i] = () => this.setState({ filt: i });
      o['fB' + i] = st.filt === i ? '#1D1D1F' : 'transparent';
      o['fC' + i] = st.filt === i ? '#fff' : '#1D1D1F';
    }
    o.fF = FILTERS[st.filt]; o.fK = LRK[st.filt]; o.fS = (100 / LRK[st.filt]).toFixed(3) + '%'; o.fFl = LRF[st.filt]; o.fG = LRG[st.filt];
    PROF.forEach((n) => {
      const f = st[n + 'front'], ed = st[n + 'edit'], bio = st[n + 'bio'], bg = st[n + 'bg'];
      const big = '0 0 0 7px #fff', thin = '0 0 0 3px #fff';
      Object.assign(o, {
        [n + 'z0']: f === 0 ? 2 : 1, [n + 'z1']: f === 1 ? 2 : 1,
        [n + 'sh0']: f === 0 ? big : thin, [n + 'sh1']: f === 1 ? big : thin,
        [n + 'edOp']: ed ? 1 : 0, [n + 'edSc']: ed ? 1 : 0.4, [n + 'edPe']: ed ? 'auto' : 'none',
        [n + 'edLabel']: ed ? 'Selesai' : 'Edit profil', [n + 'edBg']: ed ? '#1D1D1F' : '#0071E3',
        [n + 'toggleEdit']: () => this.setState({ [n + 'edit']: !st[n + 'edit'], [n + 'pal']: false }),
        [n + 'bgCol']: bg, [n + 'palD']: ed && st[n + 'pal'] ? 'flex' : 'none',
        [n + 'togglePal']: () => this.setState({ [n + 'pal']: !st[n + 'pal'] }),
        [n + 'pfD']: bio ? 'none' : 'block', [n + 'bioD']: bio ? 'block' : 'none',
        [n + 'openBio']: () => this.setState({ [n + 'bio']: true, [n + 'edit']: false }),
        [n + 'closeBio']: () => this.setState({ [n + 'bio']: false }),
        [n + 'goStreak']: (e) => {
          const pg = e.currentTarget.closest('.gx-page');
          const m = pg && pg.querySelector('main'), el = pg && pg.querySelector('[data-streak]');
          if (m && el) m.scrollTo({ top: el.offsetTop - 70, behavior: 'smooth' });
        },
        [n + 'front0']: () => this.setState({ [n + 'front']: 0 }),
        [n + 'front1']: () => this.setState({ [n + 'front']: 1 })
      });
      PCOLS.forEach((c, i) => {
        o[n + 'pc' + i] = () => this.setState({ [n + 'bg']: c, [n + 'pal']: false });
        o[n + 'pcR' + i] = bg === c ? '0 0 0 2px #fff, 0 0 0 3.5px #1D1D1F' : 'inset 0 0 0 1px rgba(0,0,0,0.12)';
      });
    });
    POSTS.forEach((n) => {
      const s = st[n + 'slide'];
      o[n + 'dots'] = [0, 1, 2].map((i) => ({ bg: i === s ? '#ffffff' : 'rgba(255,255,255,0.45)' }));
      o[n + 'onSlide'] = (e) => { const el = e.currentTarget; const i = Math.round(el.scrollLeft / el.clientWidth); if (i !== st[n + 'slide']) this.setState({ [n + 'slide']: i }); };
    });
    CAMS.forEach((n) => {
      const s = st[n + 'sel'], v = st[n + 'video'];
      Object.assign(o, {
        [n + 'camFilter']: FILTERS[s], [n + 'lrK']: LRK[s], [n + 'lrS']: (100 / LRK[s]).toFixed(3) + '%', [n + 'lrF']: LRF[s], [n + 'lrG']: LRG[s],
        [n + 'isPhoto']: v ? 'false' : 'true', [n + 'isVideo']: v ? 'true' : 'false',
        [n + 'isPhotoB']: !v, [n + 'isVideoB']: v, [n + 'shutterLabel']: v ? 'Mulai rekam' : 'Ambil foto',
        [n + 'photoBg']: v ? 'transparent' : '#fff', [n + 'videoBg']: v ? '#fff' : 'transparent',
        [n + 'photoSh']: v ? 'none' : '0 1px 4px rgba(0,0,0,0.15)', [n + 'videoSh']: v ? '0 1px 4px rgba(0,0,0,0.15)' : 'none',
        [n + 'pickPhoto']: () => this.setState({ [n + 'video']: false }), [n + 'pickVideo']: () => this.setState({ [n + 'video']: true })
      });
      for (let i = 0; i < 5; i++) {
        const on = i === s;
        o[n + 'sel' + i] = on ? 'true' : 'false'; o[n + 'tf' + i] = on ? 'translateY(-6px) scale(1.15)' : 'none';
        o[n + 'fw' + i] = on ? 700 : 500; o[n + 'dot' + i] = on ? 1 : 0; o[n + 'col' + i] = on ? '#1D1D1F' : '#6E6E73';
        o[n + 'pick' + i] = () => this.setState({ [n + 'sel']: i });
      }
    });
    o.vidTap = (e) => {
      const card = e.currentTarget, v = card.querySelector('video');
      if (!v) return;
      document.querySelectorAll('.gx-vid').forEach((c) => { const x = c.querySelector('video'); if (c !== card && x && !x.paused) { x.pause(); } if (c !== card) c.classList.remove('on'); });
      if (v.paused) { v.muted = false; const pr = v.play(); if (pr && pr.catch) pr.catch(() => { v.muted = true; v.play(); }); card.classList.add('on'); }
      else { v.pause(); card.classList.remove('on'); }
    };
    return o;
  }
}
