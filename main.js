/* 立德引擎 Lide Engine — site behaviour */
(function () {
  'use strict';

  // Mobile navigation ------------------------------------------------------
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Scroll reveal (respects reduced motion) --------------------------------
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          var el = entry.target;
          setTimeout(function () { el.classList.add('is-visible'); }, (i % 4) * 70);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }

  // Count-up on stats ------------------------------------------------------
  var nums = document.querySelectorAll('[data-count]');
  if (nums.length && !reduced && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseFloat(el.getAttribute('data-count'));
        var suffix = el.getAttribute('data-suffix') || '';
        if (/(?:^|;\s*)googtrans=\/zh-CN\/(en|ms)/.test(document.cookie)) suffix = suffix.replace(/\s*倍/, '×');
        var prefix = el.getAttribute('data-prefix') || '';
        var decimals = (String(target).split('.')[1] || '').length;
        var start = null, dur = 1100;
        function tick(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        co.unobserve(el);
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(nums, function (el) { co.observe(el); });
  }

  // Current year -----------------------------------------------------------
  var y = document.querySelectorAll('[data-year]');
  Array.prototype.forEach.call(y, function (el) { el.textContent = new Date().getFullYear(); });
})();

/* Hero platform-name rotator ---------------------------------------------- */
(function () {
  var box = document.getElementById('rotator');
  if (!box) return;
  var items = box.querySelectorAll('span');
  if (items.length < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i = 0;
  setInterval(function () {
    items[i].classList.remove('is-active');
    i = (i + 1) % items.length;
    items[i].classList.add('is-active');
  }, 2200);
})();

/* Cookie consent bar ------------------------------------------------------ */
(function () {
  var KEY = 'le_consent';
  var BAIDU_ID = '8c37eedbf705c47be64579f96c8256ad';
  var LA_ID = '3Rny2Cd67ETry13O';

  function get(n) {
    var m = document.cookie.match('(^|;)\\s*' + n + '\\s*=\\s*([^;]+)');
    return m ? m.pop() : '';
  }
  function set(v) {
    document.cookie = KEY + '=' + v + ';path=/;max-age=' + (60 * 60 * 24 * 180) + ';SameSite=Lax';
  }

  // 统计脚本只在用户明确接受后加载。选「仅必要」或尚未选择时不加载——
  // 隐私政策里写了「统计 Cookie 你可以拒绝」，这里必须对得上。
  function loadAnalytics() {
    if (window.__leAnalytics) return;
    window.__leAnalytics = true;
    window._hmt = window._hmt || [];
    var hm = document.createElement('script');
    hm.src = 'https://hm.baidu.com/hm.js?' + BAIDU_ID;
    hm.async = true;
    var s = document.getElementsByTagName('script')[0];
    s.parentNode.insertBefore(hm, s);

    // 51.la 统计：同样只在「全部接受」后加载
    var la = document.createElement('script');
    la.id = 'LA_COLLECT';
    la.charset = 'UTF-8';
    la.src = 'https://sdk.51.la/js-sdk-pro.min.js';
    la.async = true;
    la.onload = function () {
      if (window.LA) window.LA.init({ id: LA_ID, ck: LA_ID });
    };
    s.parentNode.insertBefore(la, s);
  }

  if (get(KEY) === 'all') { loadAnalytics(); return; }
  if (get(KEY)) return;
  var bar = document.createElement('div');
  bar.className = 'cookiebar';
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', 'Cookie 同意');
  bar.innerHTML =
    '<p>本站仅使用保障功能的必要 Cookie 与匿名统计，不做广告追踪。详见'
    + '<a href="privacy.html">隐私政策</a>。</p>'
    + '<div class="btn-row"><button class="btn btn--ghost" data-c="essential">仅必要</button>'
    + '<button class="btn btn--primary" data-c="all">全部接受</button></div>';
  document.body.appendChild(bar);
  setTimeout(function () { bar.classList.add('is-on'); }, 700);
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-c]');
    if (!b) return;
    var choice = b.getAttribute('data-c');
    set(choice);
    if (choice === 'all') loadAnalytics();
    bar.classList.remove('is-on');
    setTimeout(function () { bar.remove(); }, 500);
  });
})();

/* 在线客服浮窗 —— 留言提交到 Netlify Forms ------------------------------- */
(function () {
  var TOPICS = ['免费 AI 能见度诊断', '服务档位与报价', '我这个行业适不适合', '其他问题'];

  var fab = document.createElement('button');
  fab.className = 'chat-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', '在线咨询');
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'
    + '<path d="M21 11.5a8.4 8.4 0 01-9 8.4 8.9 8.9 0 01-4-.9L3 21l1.9-4.9A8.4 8.4 0 013 11.5a8.4 8.4 0 019-8.4 8.4 8.4 0 019 8.4z"/></svg>'
    + '<span class="badge">1</span>';
  document.body.appendChild(fab);

  var panel = document.createElement('div');
  panel.className = 'chat-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', '在线咨询');
  panel.innerHTML =
    '<div class="chat-head">'
    + '<button class="chat-close" type="button" aria-label="关闭">×</button>'
    + '<strong>立德引擎 · 在线咨询</strong>'
    + '<span><i class="dot"></i>工作日 9:00–18:00 · 1 个工作日内回复</span>'
    + '</div>'
    + '<div class="chat-body" id="chat-body">'
    + '<div class="chat-hello">你好，我是立德引擎的顾问。想了解 AI 能见度诊断，还是先聊聊你的品类？留个联系方式，我直接找你。</div>'
    + '<div class="chat-chips" id="chat-chips"></div>'
    + '<form id="chat-form">'
    + '<div class="field"><input type="text" name="name" placeholder="怎么称呼您？（如：张总 / 王经理）" required></div>'
    + '<div class="field"><input type="text" name="contact" placeholder="手机、微信或邮箱 *" required></div>'
    + '<div class="field"><textarea name="message" placeholder="主营产品品类，或想问的问题（选填）"></textarea></div>'
    + '<button class="btn btn--primary" type="submit">发送</button>'
    + '<p class="chat-alt">也可直接拨打 <a href="tel:+8618950174503">189 5017 4503</a></p>'
    + '</form></div>';
  document.body.appendChild(panel);

  var chips = panel.querySelector('#chat-chips');
  var picked = TOPICS[0];
  TOPICS.forEach(function (t, i) {
    var b = document.createElement('button');
    b.className = 'chat-chip' + (i === 0 ? ' is-on' : '');
    b.type = 'button';
    b.textContent = t;
    b.addEventListener('click', function () {
      picked = t;
      chips.querySelectorAll('.chat-chip').forEach(function (x) { x.classList.remove('is-on'); });
      b.classList.add('is-on');
    });
    chips.appendChild(b);
  });

  function open() { panel.classList.add('is-on'); var b = fab.querySelector('.badge'); if (b) b.remove(); }
  function close() { panel.classList.remove('is-on'); }
  fab.addEventListener('click', function () { panel.classList.contains('is-on') ? close() : open(); });
  panel.querySelector('.chat-close').addEventListener('click', close);
  var railBtn = document.getElementById('open-chat');
  if (railBtn) railBtn.addEventListener('click', open);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  panel.querySelector('#chat-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var btn = f.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = '发送中…';
    var data = {
      'form-name': 'chat',
      name: f.name.value,
      contact: f.contact.value,
      topic: picked,
      message: f.message.value,
      page: location.pathname
    };
    var body = Object.keys(data).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(data[k]);
    }).join('&');
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function () {
        document.getElementById('chat-body').innerHTML =
          '<div class="chat-done"><div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div>'
          + '<strong style="display:block;color:var(--ink);font-size:1.05rem;margin-bottom:6px">已收到，稍后联系你</strong>'
          + '<span class="note">我们会在 1 个工作日内通过你留的方式回复。<br>着急的话直接拨 <a href="tel:+8618950174503">189 5017 4503</a>。</span></div>';
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = '发送失败，重试';
      });
  });
})();

/* 顶部滚动进度条 ---------------------------------------------------------- */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var bar = document.createElement('div');
  bar.className = 'scroll-bar';
  document.body.appendChild(bar);
  var ticking = false;
  function update() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

/* Hero 鼠标跟随光晕 + 视差 ------------------------------------------------ */
(function () {
  var hero = document.querySelector('.hero');
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  var glow = document.createElement('div');
  glow.className = 'hero-glow';
  hero.insertBefore(glow, hero.firstChild);

  var raf = null;
  hero.addEventListener('mousemove', function (e) {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      raf = null;
    });
  }, { passive: true });

  // 轻视差：aurora 背景随滚动微移
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      if (y < window.innerHeight * 1.2) {
        hero.style.setProperty('--par', (y * 0.12) + 'px');
      }
      ticking = false;
    });
  }, { passive: true });
})();

/* 首屏科技场景：粒子网络 + 标题逐字入场 --------------------------------- */
(function () {
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- 装饰层 --- */
  if (!reduced) {
    var floor = document.createElement('div');
    floor.className = 'hero-floor';
    hero.insertBefore(floor, hero.firstChild);

    var beams = document.createElement('div');
    beams.className = 'hero-beams';
    beams.innerHTML = '<i></i><i></i><i></i><i></i>';
    hero.insertBefore(beams, hero.firstChild);

    var ghost = document.createElement('div');
    ghost.className = 'hero-ghost';
    ghost.textContent = 'AI VISIBILITY';
    ghost.setAttribute('aria-hidden', 'true');
    hero.insertBefore(ghost, hero.firstChild);
  }

  /* --- 标题逐字入场 --- */
  var h1 = hero.querySelector('h1');
  // 外语模式不拆字：拆成单字后 Google 会逐字翻译，标题会变乱码
  var foreign = /(?:^|;\s*)googtrans=\/zh-CN\/(en|ms)/.test(document.cookie);
  if (h1 && !reduced && !foreign) {
    var walk = function (node) {
      var out = [];
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split('').forEach(function (ch) {
            if (ch === ' ') { out.push(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'h-char'; s.textContent = ch;
            out.push(s);
          });
        } else { out.push(n); }
      });
      return out;
    };
    var frag = document.createDocumentFragment();
    walk(h1).forEach(function (n) { frag.appendChild(n); });
    h1.innerHTML = ''; h1.appendChild(frag);
    var chars = h1.querySelectorAll('.h-char');
    Array.prototype.forEach.call(chars, function (c, i) {
      c.style.animationDelay = (i * 0.032 + 0.15) + 's';
      c.classList.add('in');
    });
  }

  /* --- 粒子网络 --- */
  if (reduced) return;
  var cv = document.createElement('canvas');
  cv.className = 'hero-canvas';
  cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext('2d');

  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var pts = [], LINK = 132, running = true, mouse = { x: -9999, y: -9999 };

  function size() {
    var r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.min(88, Math.round(W * H / 15000));
    pts = [];
    for (var i = 0; i < target; i++) {
      pts.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28,
        r: Math.random() * 1.7 + .8
      });
    }
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      var dxm = p.x - mouse.x, dym = p.y - mouse.y;
      var dm = Math.sqrt(dxm * dxm + dym * dym);
      if (dm < 150) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = 'rgba(124,92,255,' + (0.22 * (1 - dm / 150)) + ')';
        ctx.lineWidth = 1; ctx.stroke();
      }

      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], dx = p.x - q.x, dy = p.y - q.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = 'rgba(43,91,255,' + (0.16 * (1 - d / LINK)) + ')';
          ctx.lineWidth = 1; ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(43,91,255,.45)';
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  hero.addEventListener('mousemove', function (e) {
    var r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  }, { passive: true });
  hero.addEventListener('mouseleave', function () { mouse.x = mouse.y = -9999; });

  var ro = new ResizeObserver(size);
  ro.observe(hero);
  size(); draw();

  // 滚出视口暂停，省电
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      running = e.isIntersecting;
      if (running) draw();
    });
  }, { threshold: 0 }).observe(hero);
})();

/* 开场页 Splash · 玻璃地球球体，点击进入 ----------------------------------
   主图：splash-orb.webp（玻璃球 + 发光地球 + 光带）；备用图：splash-orb-alt.webp（玻璃球 + 液体浪）。
   换图：<body data-intro-orb="wave">。图片背景已预处理为纯白，用正片叠底融进页面。
   节奏：光流从四周汇入 → 球体由虚到实、扫描环点亮、标题解码 → 第二幕 AI 平台轨道环绕
        → 点击后镜头推进穿过地球，白光一闪露出首页。 */
(function () {
  if (!document.body || document.body.dataset.intro !== 'on') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (/(?:^|;\s*)googtrans=\/zh-CN\/(en|ms)/.test(document.cookie)) return; // 外语模式跳过开屏
  try { if (sessionStorage.getItem('le_splash')) return; } catch (e) {}

  var ORBS = {
    globe: { src: 'splash-orb', cx: 0.4988, cy: 0.4884, r: 0.3525 },
    wave:  { src: 'splash-orb-alt', cx: 0.4996, cy: 0.4860, r: 0.3373 }
  };
  var ORB = ORBS[document.body.dataset.introOrb] || ORBS.globe;
  var EN = 'LEAD ENGINE · GEO';

  var chars = '立德引擎'.split('').map(function (c, i) {
    return '<span style="animation-delay:' + (0.72 + i * 0.12) + 's">' + c + '</span>';
  }).join('');

  var el = document.createElement('div');
  el.className = 'splash';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', '立德引擎 · 进入官网');
  el.innerHTML =
      '<div class="sp-aurora" aria-hidden="true"><i></i><i></i><i></i></div>'
    + '<div class="sp-halo" aria-hidden="true"></div>'
    + '<div class="sp-shadow" aria-hidden="true"><i></i></div>'
    + '<canvas class="sp-fx sp-fx--back" aria-hidden="true"></canvas>'
    + '<div class="sp-orb" aria-hidden="true"><img alt="" decoding="async" fetchpriority="high"></div>'
    + '<div class="sp-gloss" aria-hidden="true"><i></i></div>'
    + '<canvas class="sp-fx sp-fx--front" aria-hidden="true"></canvas>'
    + '<div class="sp-veil"></div>'
    + '<button class="sp-skip" type="button">跳过 →</button>'
    + '<div class="sp-inner">'
    +   '<div class="sp-logo">'
    +     '<svg viewBox="-1 -1 102 103" aria-hidden="true"><path d="M99.8 0 46.6 21.5 42.7 78.4 18.9 68.5 17.6 14.2 0.2 3.8 2.75 81.1 45.3 100.4 90.4 82.5 93 65.3 65.6 74.5 61.8 65.5 92.2 51.2 96.4 34.2 66.1 43.7 61.9 35.5 95.7 18.5Z"/></svg>'
    +   '</div>'
    +   '<h1 class="sp-name">' + chars + '</h1>'
    +   '<p class="sp-en" aria-label="' + EN + '">' + EN.replace(/./g, '&nbsp;') + '</p>'
    +   '<p class="sp-slogan">给出海工厂装一条<b>持续出询盘的产线</b></p>'
    +   '<div class="sp-markets"><i>欧美</i><i>东南亚</i><i>中东</i><i>南美</i></div>'
    +   '<div class="sp-plat"><i>ChatGPT</i><i>Perplexity</i><i>Claude</i><i>Gemini</i><i>Grok</i><i>DeepSeek</i></div>'
    +   '<button class="sp-enter" type="button"><span>进入官网</span>'
    +     '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>'
    +   '</button>'
    + '</div>'
    + '<div class="sp-dots"><i class="on"></i><i></i></div>'
    + '<p class="sp-hint">点击任意位置进入</p>'
    + '<div class="sp-flash" aria-hidden="true"></div>';

  document.body.appendChild(el);
  document.body.classList.add('splash-on');

  var t0 = performance.now();
  var orb = el.querySelector('.sp-orb'), img = orb.querySelector('img');
  var gloss = el.querySelector('.sp-gloss'), halo = el.querySelector('.sp-halo'), shadow = el.querySelector('.sp-shadow');
  var flash = el.querySelector('.sp-flash'), inner = el.querySelector('.sp-inner'), enEl = el.querySelector('.sp-en');
  var cvB = el.querySelector('.sp-fx--back'), cvF = el.querySelector('.sp-fx--front');
  var cB = cvB.getContext('2d'), cF = cvF.getContext('2d');
  var mono = getComputedStyle(document.body).getPropertyValue('--mono') || 'monospace';

  /* ---------- 布局：球心与半径（CSS 像素） ---------- */
  var W = 0, H = 0, CX = 0, CY = 0, R = 0, mobile = false;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function place(node, size, cx, cy) {
    node.style.width = node.style.height = size + 'px';
    node.style.left = (cx - size / 2) + 'px';
    node.style.top = (cy - size / 2) + 'px';
  }
  function layout() {
    W = el.clientWidth; H = el.clientHeight; mobile = W < 900;
    if (mobile) { CX = W / 2; CY = H * 0.255; R = Math.min(W * 0.3, H * 0.15); }
    else { CX = W / 2 + Math.min(W * 0.2, 330); CY = H * 0.48; R = Math.min(H * 0.3, W * 0.18, 310); }
    [cvB, cvF].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    var S = R / ORB.r;
    orb.style.width = orb.style.height = S + 'px';
    orb.style.left = (CX - ORB.cx * S) + 'px';
    orb.style.top = (CY - ORB.cy * S) + 'px';
    orb.style.transformOrigin = (ORB.cx * 100) + '% ' + (ORB.cy * 100) + '%';
    place(gloss, R * 2, CX, CY);
    place(halo, R * 3.4, CX, CY);
    place(flash, Math.max(W, H) * 2.2, CX, CY);
    shadow.style.width = R * 1.9 + 'px'; shadow.style.height = R * 0.42 + 'px';
    shadow.style.left = (CX - R * 0.95) + 'px'; shadow.style.top = (CY + R * 0.98) + 'px';
    el.style.setProperty('--ox', (CX / W * 100) + '%');
    el.style.setProperty('--oy', (CY / H * 100) + '%');
  }
  var orbAt = null;   // 图片加载完才开始浮现，慢网速下不会突然蹦出来
  img.onload = function () { orbAt = (performance.now() - t0) / 1000; };
  img.src = ORB.src + (window.innerWidth < 900 ? '-m' : '') + '.webp';
  layout();
  window.addEventListener('resize', layout);

  /* ---------- 光流：带拖尾的光线沿弧线汇入球心 ---------- */
  var streams = [];
  function spawn(delay) {
    streams.push({
      a0: Math.random() * 6.283, r0: 2.1 + Math.random() * 1.3,
      turn: (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * 0.9),
      born: delay, du: 1.1 + Math.random() * 0.8,
      hue: Math.random(), w: 0.6 + Math.random() * 1.1
    });
  }
  var NS = mobile ? 34 : 64;
  for (var i = 0; i < NS; i++) spawn(0.05 + Math.random() * 1.1);
  function streamPt(s, e) {           // e: 0 → 1，沿螺旋从外圈到球面
    var r = (s.r0 + (1.0 - s.r0) * e) * R, a = s.a0 + s.turn * e;
    return [CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.82];
  }
  function streamColor(h, a) {
    return h < 0.4 ? 'rgba(43,91,255,' + a + ')' : h < 0.75 ? 'rgba(124,92,255,' + a + ')' : 'rgba(14,165,198,' + a + ')';
  }

  /* ---------- 轨道：AI 平台 ---------- */
  var RINGS = [
    { r: 1.3, tx: 1.18, tz: 0.28, sp: 0.36, names: ['ChatGPT', 'Claude'] },
    { r: 1.46, tx: 1.3, tz: -0.5, sp: -0.26, names: ['Perplexity', 'Gemini'] },
    { r: 1.62, tx: 1.06, tz: 0.85, sp: 0.2, names: ['Grok', 'DeepSeek'] }
  ];
  function ringPt(rg, ang) {
    var x = Math.cos(ang) * rg.r, z = Math.sin(ang) * rg.r;
    var c = Math.cos(rg.tx), s = Math.sin(rg.tx), y1 = -z * s, z1 = z * c;
    var c2 = Math.cos(rg.tz), s2 = Math.sin(rg.tz);
    return [x * c2 - y1 * s2, x * s2 + y1 * c2, z1];
  }
  var spin = 0, tiltY = 0, mX = 0, mY = 0, CAM = 6;
  function proj(v) {
    var c = Math.cos(spin), s = Math.sin(spin);
    var x1 = v[0] * c + v[2] * s, z1 = -v[0] * s + v[2] * c;
    var c2 = Math.cos(tiltY), s2 = Math.sin(tiltY);
    var y2 = v[1] * c2 - z1 * s2, z2 = v[1] * s2 + z1 * c2;
    var k = CAM / (CAM - z2) * 0.985;
    return [CX + x1 * k * R, CY - y2 * k * R, z2];
  }
  el.addEventListener('pointermove', function (e) { mX = (e.clientX / W - 0.5) * 2; mY = (e.clientY / H - 0.5) * 2; });

  /* ---------- 标题解码：字母先跳动，再从左到右逐个锁定 ---------- */
  var GLYPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/<>';
  function decode(t) {
    var p = (t - 1.35) / 0.9;
    if (p < 0) return;
    if (p >= 1.05) { if (enEl.textContent !== EN) enEl.textContent = EN; return; }
    var out = '';
    for (var i = 0; i < EN.length; i++) {
      var ch = EN[i];
      if (ch === ' ' || ch === '·' || i / EN.length < p) out += ch;
      else out += GLYPH[(Math.random() * GLYPH.length) | 0];
    }
    enEl.textContent = out;
  }

  function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3); }
  function easeIn(x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * x; }
  var last = t0, raf = 0, outAt = 0, alive = true, sweepAt = 2.4, nextSpawn = 2.6;

  function frame(now) {
    if (!alive) return;
    var t = (now - t0) / 1000, dt = Math.min((now - last) / 1000, 0.05); last = now;
    var ex = outAt ? Math.min(1, (now - outAt) / 900) : 0;     // 退场进度（线性）
    tiltY += (mY * 0.18 + 0.2 - tiltY) * 0.05;
    spin += dt * 0.25;
    decode(t);

    // 球体：由虚到实浮现 → 轻微漂浮 + 随鼠标转动；退场时镜头推进，球放大到铺满屏幕
    var rev = orbAt === null ? 0 : ease((t - Math.max(0.5, orbAt)) / 1.6);
    var bob = Math.sin(t * 1.1) * R * 0.025 * rev;
    var warp = easeIn(ex), fill = Math.max(W, H) * 1.1 / R;
    var sc = (0.6 + 0.4 * rev) * (1 + warp * (fill - 1));
    var mx = mX * (1 - warp), my = mY * (1 - warp);
    var tf = 'translate3d(' + (mx * R * 0.03) + 'px,' + (bob + my * R * 0.02) + 'px,0) perspective(1200px) rotateX(' + (-my * 6).toFixed(2) + 'deg) rotateY(' + (mx * 8).toFixed(2) + 'deg) scale(' + sc + ')';
    orb.style.transform = gloss.style.transform = tf;
    orb.style.opacity = rev;
    var blur = rev < 1 ? 22 * (1 - rev) : warp * 14;
    orb.style.filter = blur > 0.05 ? 'blur(' + blur.toFixed(1) + 'px)' : 'none';
    gloss.style.opacity = rev * (1 - warp);
    halo.style.opacity = (0.7 + 0.3 * Math.sin(t * 0.9)) * rev * (1 - warp);
    shadow.style.opacity = rev * (1 - warp * 3);
    shadow.style.transform = 'scale(' + (1 - bob / R * 1.2) + ')';
    flash.style.opacity = ex > 0.45 ? Math.min(1, (ex - 0.45) / 0.25) * 0.95 : 0;   // 白光亮起后保持，随整个开场一起淡出
    gloss.style.setProperty('--gx', (35 - mx * 14) + '%');
    gloss.style.setProperty('--gy', (28 - my * 12) + '%');
    var sw = (t - sweepAt) / 1.3;
    if (sw > 1) { sweepAt += 6; sw = 0; }
    gloss.style.setProperty('--sw', (sw <= 0 ? -60 : -60 + ease(sw) * 220) + '%');

    [cB, cF].forEach(function (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); });
    var fade = 1 - Math.min(1, ex * 2.5);

    // 扫描环：紧贴球外的刻度环 + 一道雷达光弧（画在球后）
    var hr = ease((t - 1.2) / 1.2) * fade;
    if (hr > 0) {
      var RR = R * 1.1, rot = t * 0.12;
      cB.save(); cB.translate(CX, CY);
      cB.strokeStyle = 'rgba(43,91,255,' + 0.22 * hr + ')'; cB.lineWidth = 1;
      cB.beginPath(); cB.arc(0, 0, RR, 0, 6.283); cB.stroke();
      for (var k = 0; k < 120; k++) {
        var a = rot + k / 120 * 6.283, long = k % 10 === 0, len = long ? 9 : 4;
        cB.strokeStyle = 'rgba(43,91,255,' + (long ? 0.45 : 0.2) * hr + ')';
        cB.beginPath();
        cB.moveTo(Math.cos(a) * RR, Math.sin(a) * RR);
        cB.lineTo(Math.cos(a) * (RR + len), Math.sin(a) * (RR + len));
        cB.stroke();
      }
      var sa = t * 0.9, grd = cB.createConicGradient ? cB.createConicGradient(sa - 0.9, 0, 0) : null;
      if (grd) {
        grd.addColorStop(0, 'rgba(34,211,238,0)');
        grd.addColorStop(0.14, 'rgba(34,211,238,' + 0.5 * hr + ')');
        grd.addColorStop(0.145, 'rgba(34,211,238,0)');
        grd.addColorStop(1, 'rgba(34,211,238,0)');
        cB.strokeStyle = grd; cB.lineWidth = 3;
        cB.beginPath(); cB.arc(0, 0, RR + 5, 0, 6.283); cB.stroke();
      }
      cB.restore();
    }

    // 光流（前景）：入场一阵汇聚，之后每隔一会儿再来一条，保持“产线在跑”
    if (!outAt && t > nextSpawn) { spawn(t); nextSpawn = t + 0.55 + Math.random() * 0.6; }
    cF.lineCap = 'round';
    for (var i = streams.length - 1; i >= 0; i--) {
      var s = streams[i], e = (t - s.born) / s.du;
      if (e < 0) continue;
      if (e > 1.25) { streams.splice(i, 1); continue; }
      var head = Math.min(1, e), tail = Math.max(0, head - 0.28), al = Math.min(1, t / 0.5) * fade;
      if (head > tail) {
        var steps = 10, prev = streamPt(s, tail);
        for (var j = 1; j <= steps; j++) {
          var u = tail + (head - tail) * j / steps, q = streamPt(s, ease(u) * 0.6 + u * 0.4);
          var aa = al * (j / steps) * 0.75 * (e > 1 ? 1 - (e - 1) * 4 : 1);
          cF.strokeStyle = streamColor(s.hue, aa); cF.lineWidth = s.w * (0.4 + j / steps);
          cF.beginPath(); cF.moveTo(prev[0], prev[1]); cF.lineTo(q[0], q[1]); cF.stroke();
          prev = q;
        }
      }
      if (e >= 1 && e < 1.25) {        // 汇入球面的一点微光
        var p = streamPt(s, 1), ga = (1 - (e - 1) * 4) * 0.6 * al;
        var g = cF.createRadialGradient(p[0], p[1], 0, p[0], p[1], 8);
        g.addColorStop(0, 'rgba(255,255,255,' + ga + ')'); g.addColorStop(1, 'rgba(34,211,238,0)');
        cF.fillStyle = g; cF.beginPath(); cF.arc(p[0], p[1], 8, 0, 6.283); cF.fill();
      }
    }

    // 轨道 + AI 平台节点：背面画在球后，正面画在球前
    var ra = ease((t - 2.4) / 1.2) * fade;
    if (ra > 0) {
      RINGS.forEach(function (rg, ri) {
        var prev = null;
        for (var j = 0; j <= 120; j++) {
          var q = proj(ringPt(rg, j / 120 * 6.283));
          if (prev) {
            var c = (q[2] + prev[2]) > 0 ? cF : cB;
            c.strokeStyle = 'rgba(43,91,255,' + (0.16 * ra) + ')'; c.lineWidth = 1;
            c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(q[0], q[1]); c.stroke();
          }
          prev = q;
        }
        rg.names.forEach(function (nm, ni) {
          var q = proj(ringPt(rg, t * rg.sp + ni * Math.PI + ri * 2.09));
          var c = q[2] > 0 ? cF : cB, fa = (q[2] > 0 ? 1 : 0.45) * ra;
          var g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 10);
          g.addColorStop(0, 'rgba(43,91,255,' + fa + ')'); g.addColorStop(1, 'rgba(124,92,255,0)');
          c.fillStyle = g; c.beginPath(); c.arc(q[0], q[1], 10, 0, 6.283); c.fill();
          c.fillStyle = 'rgba(255,255,255,' + fa + ')'; c.beginPath(); c.arc(q[0], q[1], 2, 0, 6.283); c.fill();
          if (!mobile) {
            c.font = '500 11px ' + mono; c.fillStyle = 'rgba(30,45,90,' + 0.72 * fa + ')';
            c.fillText(nm, q[0] + 12, q[1] + 4);
          }
        });
      });
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  // 第二幕：3.4 秒后点亮市场行
  var dots = el.querySelectorAll('.sp-dots i');
  var t2 = setTimeout(function () {
    el.classList.add('act2');
    dots[0].classList.remove('on');
    dots[1].classList.add('on');
  }, 3400);

  var gone = false;
  function enter() {
    if (gone) return;
    gone = true;
    clearTimeout(t2);
    outAt = performance.now();
    el.classList.add('is-warp');
    document.body.classList.remove('splash-on');
    try { sessionStorage.setItem('le_splash', '1'); } catch (e) {}
    setTimeout(function () { el.classList.add('is-out'); }, 650);
    setTimeout(function () {
      alive = false; cancelAnimationFrame(raf);
      window.removeEventListener('resize', layout);
      el.remove();
    }, 1500);
  }

  el.addEventListener('click', enter);
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { enter(); document.removeEventListener('keydown', onKey); }
  });
  window.addEventListener('wheel', enter, { once: true, passive: true });
})();

/* 询盘产线页 · 吸顶目录：贴在导航下方，滚动时高亮当前版块 ---------------- */
(function () {
  var toc = document.querySelector('.page-toc');
  if (!toc) return;
  var header = document.querySelector('.site-header');
  var root = document.documentElement;
  function offsets() {
    var h = header ? header.getBoundingClientRect().height : 0;
    root.style.setProperty('--header-h', h + 'px');
    root.style.setProperty('--toc-offset', (h + toc.offsetHeight + 12) + 'px');
  }
  offsets();
  window.addEventListener('resize', offsets);
  window.addEventListener('load', offsets);

  var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var list = toc.querySelector('.page-toc-list');
  var current = null;
  function setActive(i) {
    if (current === i) return;
    current = i;
    links.forEach(function (a, k) { a.classList.toggle('is-active', k === i); });
    var a = links[i];
    if (a && list.scrollWidth > list.clientWidth) {   // 手机上把当前项滚进可视区
      list.scrollTo({ left: a.offsetLeft - list.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' });
    }
  }
  function onScroll() {
    var line = (parseFloat(getComputedStyle(root).getPropertyValue('--toc-offset')) || 130) + 20;
    var idx = -1;
    targets.forEach(function (el, k) { if (el && el.getBoundingClientRect().top <= line) idx = k; });
    setActive(idx);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; onScroll(); });
  }, { passive: true });
  onScroll();
})();

/* ROI 计算器：口径与询盘产线页「同样的工资预算」对照表一致 -------------------- */
(function () {
  var box = document.querySelector('[data-roi]');
  if (!box) return;
  var TIERS = [
    { name: '入门档', fee: 5800, reach: 5000 },
    { name: '标准档', fee: 12800, reach: 20000 },
    { name: '旗舰档', fee: 29800, reach: 50000 }
  ];
  var HUMAN_RATE = 0.0036;          // 熟练业务员开发信询盘率（客户实证页口径）
  var LINE_RATE = 0.0012;           // 产线保守询盘率
  var VALID = 20 / 24;              // 标准档 24 条按约 20 条有效计
  var WORKDAYS = 22;

  var $ = function (s) { return box.querySelector(s); };
  var out = function (k) { return box.querySelector('[data-out="' + k + '"]'); };
  var people = $('#roi-people'), cost = $('#roi-cost'), daily = $('#roi-daily');

  function yuan(n) { return '¥' + Math.round(n).toLocaleString('zh-CN'); }
  function about(n) { return n >= 10 ? Math.round(n).toLocaleString('zh-CN') : (Math.round(n * 10) / 10).toString(); }
  function round10(n) { return Math.round(n / 10) * 10; }

  function calc() {
    var p = +people.value || 1;
    var c = Math.min(Math.max(+cost.value || 0, 0), 1e6);
    var d = +daily.value || 1;
    var tIdx = +(box.querySelector('input[name="roi-tier"]:checked') || { value: 1 }).value;
    var t = TIERS[tIdx];

    var hCost = p * c, hSend = p * d * WORKDAYS, hInq = hSend * HUMAN_RATE;
    var mInq = t.reach * LINE_RATE * VALID;
    var perPerson = d * WORKDAYS * HUMAN_RATE;
    var need = Math.ceil(mInq / perPerson);

    out('people').textContent = p + ' 人';
    out('daily').textContent = d + ' 封';
    out('hInq').textContent = about(hInq);
    out('hCost').textContent = yuan(hCost);
    out('hSend').textContent = hSend.toLocaleString('zh-CN') + ' 封';
    out('hCpi').textContent = hInq > 0 && c > 0 ? '约 ' + yuan(round10(hCost / hInq)) : '—';
    out('tName').textContent = '主动线 · ' + t.name;
    out('mInq').textContent = about(mInq);
    out('mCost').textContent = yuan(t.fee);
    out('mSend').textContent = t.reach.toLocaleString('zh-CN') + ' 次';
    out('mCpi').textContent = '约 ' + yuan(round10(t.fee / mInq));

    var max = Math.max(hInq, mInq) || 1;
    box.querySelector('[data-bar="h"]').style.width = Math.max(2, hInq / max * 100) + '%';
    box.querySelector('[data-bar="m"]').style.width = Math.max(2, mInq / max * 100) + '%';

    var ratio = hInq > 0 ? mInq / hInq : 0;
    var money = t.fee <= hCost * 1.05
      ? '花的钱' + (t.fee < hCost * 0.95 ? '比现在少 ' + yuan(hCost - t.fee) + '/月' : '和现在差不多')
      : '每月多投 ' + yuan(t.fee - hCost);
    var v = money + '，询盘约是现在的 <strong>' + (ratio >= 10 ? Math.round(ratio) : Math.round(ratio * 10) / 10) + ' 倍</strong>。';
    if (need > p) v += '要靠招人做到同样数量，大约需要 <strong>' + need + ' 名业务员</strong>，月成本约 ' + yuan(need * c) + '。';
    out('verdict').innerHTML = v;
  }
  box.addEventListener('input', calc);
  box.addEventListener('change', calc);
  calc();
})();

/* Language switcher — 中文 / English / Bahasa Melayu ------------------------
 * 网站原文是中文；EN / BM 由 Google 网页翻译即时生成。
 * 只有访客选了外语才会加载 Google 脚本，中文访客（含国内）不受影响。 */
(function () {
  'use strict';
  var SRC = 'zh-CN';
  var LANGS = [
    { code: 'zh', label: '中文', title: '中文' },
    { code: 'en', label: 'English', short: 'EN', title: 'English · 英文' },
    { code: 'ms', label: 'Melayu', short: 'Melayu', title: 'Bahasa Melayu · 马来语' }
  ];

  function current() {
    var m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
    if (!m) return 'zh';
    var to = decodeURIComponent(m[1]).split('/').pop();
    return (to === 'en' || to === 'ms') ? to : 'zh';
  }

  function setCookie(val) {
    var host = location.hostname;
    var root = host.replace(/^www\./, '');
    var exp = val ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    var v = 'googtrans=' + (val || '') + exp + '; path=/';
    document.cookie = v;
    if (root.indexOf('.') > 0) {
      document.cookie = v + '; domain=' + root;
      document.cookie = v + '; domain=.' + root;
    }
  }

  function choose(code) {
    if (code === current()) return;
    setCookie(code === 'zh' ? '' : '/' + SRC + '/' + code);
    location.reload();
  }

  // Switcher UI
  var cta = document.querySelector('.nav-cta');
  var lang = current();
  if (cta) {
    var box = document.createElement('div');
    box.className = 'lang-switch notranslate';
    box.setAttribute('translate', 'no');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Language');
    LANGS.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<span class="ls-full">' + l.label + '</span>' + '<span class="ls-short">' + (l.short || l.label) + '</span>';
      b.title = l.title;
      b.lang = l.code;
      if (l.code === lang) b.setAttribute('aria-pressed', 'true');
      b.addEventListener('click', function () { choose(l.code); });
      box.appendChild(b);
    });
    // 桌面：放顶部信息条（导航栏放不下）；手机：放菜单按钮旁
    var bar = document.querySelector('.topbar-contact');
    var mq = window.matchMedia('(max-width: 860px)');
    var place = function () {
      if (mq.matches || !bar) { box.classList.remove('lang-switch--bar'); cta.insertBefore(box, cta.firstChild); }
      else { box.classList.add('lang-switch--bar'); bar.appendChild(box); }
    };
    place();
    if (mq.addEventListener) mq.addEventListener('change', place); else if (mq.addListener) mq.addListener(place);
  }

  if (lang === 'zh') return;

  // SVG 图示里的文字 Google 不翻译，这里用人工译文替换
  var SVG_TEXT = { en: {"你的工厂 / 品牌": "Your factory / brand", "主动线 · ACTIVE": "Outbound · ACTIVE", "仿生外贸人 Email": "Human-like sales email", "我们主动去找他": "We reach out to buyers", "解决「他还不认识你」": "Fixes \"they don't know you\"", "被动线 · PASSIVE": "Inbound · PASSIVE", "GEO 生成式引擎优化": "GEO for AI search", "让 AI 把他带给我们": "AI sends buyers to us", "解决「他回头去查你」": "Fixes \"they look you up\"", "汇入同一个询盘池": "One shared inquiry pool", "A 级": "Grade A", "B 级": "Grade B", "C 级": "Grade C", "传统 SEO · 用户还要自己找": "Classic SEO · buyers still search themselves", "买家搜关键词": "Keyword search", "十条蓝色链接": "Ten blue links", "逐个点开比较": "Compares one by one", "进入你的网站": "Lands on your site", "你要争的是": "You compete for", "列表里的位次": "a rank in the list", "GEO · AI 直接给答案，没有第二次机会": "GEO · AI gives one answer, no second chance", "买家问 AI": "Buyer asks AI", "AI 生成一份答案，只点名 3–5 家": "AI answers, naming only 3–5 suppliers", "直接发询盘": "Sends an inquiry", "名单上有没有你": "whether you're on the list", "关键差别：SEO 排第 8 名还有人翻到你；AI 的答案里没有你的名字，买家就永远不知道你存在。": "Key difference: at SEO rank 8 someone may still find you; if AI doesn't name you, buyers never know you exist.", "每月复测，按数据回到第 2、3 阶段调整": "Re-tested monthly; data feeds back into stages 2–3", "诊断": "Audit", "第 1 周": "Week 1", "建模": "Modeling", "第 2–5 周": "Weeks 2–5", "投放": "Distribution", "第 4 周起持续": "Ongoing from week 4", "监测迭代": "Monitor & iterate", "每月": "Monthly", "实测 4 大模型": "Test 4 major AI models", "Schema + 参数": "Schema + specs", "外部语料交叉验证": "External cross-validation", "提及率月报": "Monthly mention report", "六类数据源": "Six data sources", "企业与联系人": "Companies & contacts", "海关与贸易流": "Customs & trade", "行业垂直平台": "Industry platforms", "决策人与社交": "Buyers & social", "网站与技术画像": "Website & tech", "邮箱验证与送达": "Email verification", "背调": "Research", "事实": "Facts", "360° 画像": "360° profile", "一封开发信的五段结构": "Five parts of a cold email", "标题": "Title", "针对这一家写，不是品类通用标题": "Written for this buyer, not a generic category line", "开场": "Hook", "用背调里查到的具体事实起手": "Open with a specific fact from research", "价值": "Value", "对着他的采购场景说，不罗列全部产品": "Speak to their buying need, don't list everything", "证据": "Proof", "你的真实参数、认证与案例": "Your real specs, certifications and cases", "行动": "CTA", "单一明确动作，不给三个选项": "One clear action, not three options", "标记处必须落到具体背调事实——每封信至少两个": "Marked spots must cite research facts — at least two per email", "基础版": "Basic", "¥23,800 / 年": "¥23,800 / yr", "先让 AI 找得到你": "Get found by AI first", "解决「AI 查无此人」": "Fixes \"AI can't find you\"", "成长版": "Growth", "¥36,800 / 年": "¥36,800 / yr", "+ 大牌型号截流": "+ Big-brand model capture", "+ 外部语料 + 月报": "+ External content + reports", "主推 · 多数人选这档": "Most popular", "进入 AI 的候选名单": "Get on AI's shortlist", "领航版": "Pro", "¥56,800 / 年": "¥56,800 / yr", "+ 多语种全域喂养": "+ Multilingual coverage", "+ 白皮书与学术背书": "+ White papers & citations", "+ 算法防御壁垒": "+ Ranking defense", "把位置守住": "Hold your position", "投入": "Investment", "覆盖范围与防御能力": "Coverage & defense", "当前得分": "Current score", "目标 10 分": "Target: 10", "结构化数据": "Structured data", "官网无任何 Schema 标记，AI 无法识别产品实体与参数": "No Schema markup; AI can't identify products or specs", "参数可读性": "Spec readability", "TDS 全部为 PDF，关键参数无 HTML 版本，单位标注不统一": "TDS are PDF-only; no HTML specs; units inconsistent", "外部语料": "External content", "除 B2B 平台外无第三方技术内容，无交叉验证来源": "No third-party content beyond B2B platforms"},
    ms: {"你的工厂 / 品牌": "Jenama anda", "主动线 · ACTIVE": "Aktif · ACTIVE", "仿生外贸人 Email": "E-mel jualan ala manusia", "我们主动去找他": "Kami hubungi pembeli", "解决「他还不认识你」": "Atasi \"belum kenal anda\"", "被动线 · PASSIVE": "Pasif · PASSIVE", "GEO 生成式引擎优化": "GEO untuk carian AI", "让 AI 把他带给我们": "AI bawa pembeli kepada kami", "解决「他回头去查你」": "Atasi \"mereka semak anda\"", "汇入同一个询盘池": "Satu kolam pertanyaan", "A 级": "Gred A", "B 级": "Gred B", "C 级": "Gred C", "传统 SEO · 用户还要自己找": "SEO biasa · pembeli masih cari sendiri", "买家搜关键词": "Cari kata kunci", "十条蓝色链接": "Sepuluh pautan biru", "逐个点开比较": "Banding satu-satu", "进入你的网站": "Masuk laman anda", "你要争的是": "Anda bersaing untuk", "列表里的位次": "kedudukan dalam senarai", "GEO · AI 直接给答案，没有第二次机会": "GEO · AI beri satu jawapan, tiada peluang kedua", "买家问 AI": "Pembeli tanya AI", "AI 生成一份答案，只点名 3–5 家": "AI jawab, sebut 3–5 pembekal sahaja", "直接发询盘": "Hantar pertanyaan", "名单上有没有你": "sama ada anda tersenarai", "关键差别：SEO 排第 8 名还有人翻到你；AI 的答案里没有你的名字，买家就永远不知道你存在。": "Beza utama: di kedudukan SEO ke-8 masih ada yang jumpa anda; jika AI tak sebut nama anda, pembeli tak tahu anda wujud.", "每月复测，按数据回到第 2、3 阶段调整": "Diuji semula bulanan; data kembali ke peringkat 2–3", "诊断": "Diagnosis", "第 1 周": "Minggu 1", "建模": "Pemodelan", "第 2–5 周": "Minggu 2–5", "投放": "Pengedaran", "第 4 周起持续": "Berterusan dari minggu 4", "监测迭代": "Pantau & tambah baik", "每月": "Bulanan", "实测 4 大模型": "Uji 4 model AI utama", "Schema + 参数": "Schema + spesifikasi", "外部语料交叉验证": "Pengesahan silang luaran", "提及率月报": "Laporan sebutan bulanan", "六类数据源": "Enam sumber data", "企业与联系人": "Syarikat & kenalan", "海关与贸易流": "Kastam & dagangan", "行业垂直平台": "Platform industri", "决策人与社交": "Ketua & sosial", "网站与技术画像": "Laman & teknologi", "邮箱验证与送达": "Pengesahan e-mel", "背调": "Kajian", "事实": "Fakta", "360° 画像": "Profil 360°", "一封开发信的五段结构": "Lima bahagian e-mel prospek", "标题": "Tajuk", "针对这一家写，不是品类通用标题": "Ditulis untuk pembeli ini, bukan tajuk umum", "开场": "Mula", "用背调里查到的具体事实起手": "Buka dengan fakta khusus daripada kajian", "价值": "Nilai", "对着他的采购场景说，不罗列全部产品": "Ikut keperluan belian mereka, jangan senarai semua", "证据": "Bukti", "你的真实参数、认证与案例": "Spesifikasi, pensijilan & kes sebenar anda", "行动": "CTA", "单一明确动作，不给三个选项": "Satu tindakan jelas, bukan tiga pilihan", "标记处必须落到具体背调事实——每封信至少两个": "Bahagian bertanda mesti guna fakta kajian — sekurang-kurangnya dua", "基础版": "Asas", "¥23,800 / 年": "¥23,800 / thn", "先让 AI 找得到你": "Mula-mula, AI jumpa anda", "解决「AI 查无此人」": "Atasi \"AI tak kenal anda\"", "成长版": "Pertumbuhan", "¥36,800 / 年": "¥36,800 / thn", "+ 大牌型号截流": "+ Pintasan model jenama besar", "+ 外部语料 + 月报": "+ Kandungan luaran + laporan", "主推 · 多数人选这档": "Paling popular", "进入 AI 的候选名单": "Masuk senarai pendek AI", "领航版": "Pro", "¥56,800 / 年": "¥56,800 / thn", "+ 多语种全域喂养": "+ Liputan pelbagai bahasa", "+ 白皮书与学术背书": "+ Kertas putih & rujukan", "+ 算法防御壁垒": "+ Pertahanan kedudukan", "把位置守住": "Kekalkan kedudukan", "投入": "Pelaburan", "覆盖范围与防御能力": "Liputan & pertahanan", "当前得分": "Skor semasa", "目标 10 分": "Sasaran: 10", "结构化数据": "Data berstruktur", "官网无任何 Schema 标记，AI 无法识别产品实体与参数": "Tiada Schema; AI tak kenal produk & spesifikasi", "参数可读性": "Kebolehbacaan spesifikasi", "TDS 全部为 PDF，关键参数无 HTML 版本，单位标注不统一": "TDS dalam PDF sahaja; tiada HTML; unit tak seragam", "外部语料": "Kandungan luaran", "除 B2B 平台外无第三方技术内容，无交叉验证来源": "Tiada kandungan pihak ketiga selain platform B2B"} };

  // 统一译法：翻译前先把固定说法换成人工译文（不让 Google 逐字硬翻），Google 只翻其余句子
  var GLOSSARY = { en: {"出海询盘产线": "export inquiry pipeline", "仿生外贸人 Email 矩阵": "human-like AI sales emails", "仿生外贸人 · Email 矩阵": "Human-like AI sales emails", "仿生外贸人": "human-like AI sales rep", "生成式引擎优化": "Generative Engine Optimization", "AI 能见度诊断": "AI Visibility Audit", "大牌型号截流": "big-brand model capture", "询盘产线": "inquiry pipeline", "询盘池": "inquiry pool", "出海工厂": "export factories", "立德引擎": "Lead Engine", "诊断报告": "audit report", "能见度": "visibility", "主动线": "Outbound line", "被动线": "Inbound line", "痛点": "Pain point", "背调": "background research", "开发信": "cold email", "提及率": "mention rate", "语料": "content corpus", "基础版": "Basic", "成长版": "Growth", "领航版": "Pro", "服务档位": "Pricing", "客户实证": "Client Results", "行业方案": "Industry Solutions", "方法论": "Methodology", "资源中心": "Resources", "关于我们": "About Us", "免费诊断": "Free Audit", "首页": "Home", "为出海工厂装一条持续出询盘的产线": "A pipeline that keeps inquiries coming for export factories", "免费 AI 能见度诊断": "Free AI Visibility Audit", "AI 能见度诊断报告": "AI Visibility Audit Report", "中国出海工厂": "Chinese export factories", "关于立德引擎": "About Lead Engine", "看仿生外贸人怎么写信": "See how our AI sales rep writes", "看这条产线怎么跑": "See how the pipeline works", "看 GEO 方法论": "See the GEO methodology"},
    ms: {"出海询盘产线": "saluran pertanyaan eksport", "仿生外贸人 Email 矩阵": "e-mel jualan AI ala manusia", "仿生外贸人 · Email 矩阵": "E-mel jualan AI ala manusia", "仿生外贸人": "jurujual AI ala manusia", "生成式引擎优化": "Pengoptimuman Enjin Generatif", "AI 能见度诊断": "Audit Keterlihatan AI", "大牌型号截流": "pintasan model jenama besar", "询盘产线": "saluran pertanyaan", "询盘池": "kolam pertanyaan", "出海工厂": "kilang pengeksport", "立德引擎": "Lead Engine", "诊断报告": "laporan audit", "能见度": "keterlihatan", "主动线": "Talian Aktif", "被动线": "Talian Pasif", "痛点": "Masalah utama", "背调": "kajian latar", "开发信": "e-mel prospek", "提及率": "kadar sebutan", "语料": "korpus kandungan", "基础版": "Asas", "成长版": "Pertumbuhan", "领航版": "Pro", "服务档位": "Pakej Perkhidmatan", "客户实证": "Bukti Pelanggan", "行业方案": "Penyelesaian Industri", "方法论": "Metodologi", "资源中心": "Pusat Sumber", "关于我们": "Tentang Kami", "免费诊断": "Audit Percuma", "首页": "Utama", "为出海工厂装一条持续出询盘的产线": "Saluran pertanyaan berterusan untuk kilang pengeksport", "免费 AI 能见度诊断": "Audit Keterlihatan AI Percuma", "AI 能见度诊断报告": "Laporan Audit Keterlihatan AI", "中国出海工厂": "kilang pengeksport China", "关于立德引擎": "Tentang Lead Engine", "看仿生外贸人怎么写信": "Lihat cara jurujual AI menulis e-mel", "看这条产线怎么跑": "Lihat cara saluran ini berfungsi", "看 GEO 方法论": "Lihat Metodologi GEO"} };
  var GLOSS_KEYS = Object.keys(GLOSSARY.en).sort(function (a, b) { return b.length - a.length; });
  var GLOSS_RE = new RegExp(GLOSS_KEYS.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
  function applyGlossary() {
    var g = GLOSSARY[lang];
    var skip = 'script,style,svg,textarea,noscript,.notranslate,[translate="no"]';
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!GLOSS_RE.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        GLOSS_RE.lastIndex = 0;
        return n.parentElement && !n.parentElement.closest(skip) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var text = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      GLOSS_RE.lastIndex = 0;
      while ((m = GLOSS_RE.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var sp = document.createElement('span');
        sp.className = 'notranslate'; sp.setAttribute('translate', 'no');
        var word = g[m[0]], before = text.slice(0, m.index);
        // 句首 / 标点后首字母大写
        if (/^\s*$/.test(before) || /[。！？：:·—|｜\n]\s*$/.test(before)) word = word.charAt(0).toUpperCase() + word.slice(1);
        // 中文没有空格，Google 翻完会把外文词和前后文粘在一起，所以两侧补空格（紧挨标点时不补）
        var after = text.slice(m.index + m[0].length);
        var padL = /[（(「『“"《\[]\s*$/.test(before) ? '' : ' ';
        // Google 常把紧挨的中文标点吞掉，所以右侧一律补空格（多余空格浏览器会合并）
        var padR = /^\s*[）)」』”"》\]]/.test(after) ? '' : ' ';
        sp.textContent = padL + word + padR;
        frag.appendChild(sp);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
    document.title = document.title.replace(/立德引擎/g, 'Lead Engine');
    // 标题里没法加保护标记，Google 会把 Lead Engine 译成 Enjin Utama 等，翻完再改回来
    var fixTitle = function () {
      var t = document.title.replace(/Enjin (Utama|Lide|Petunjuk|Plumbum|Memimpin)|Lide Engine|Leading Engine|Lead engine/gi, 'Lead Engine');
      if (t !== document.title) document.title = t;
    };
    var titleEl = document.querySelector('title');
    if (titleEl && window.MutationObserver) new MutationObserver(fixTitle).observe(titleEl, { childList: true, characterData: true, subtree: true });
  }

  // 品牌名与 SVG 图示改为人工译文——必须等 Google 脚本加载成功后再做，
  // 否则翻译失败退回中文时，页面会中文和外文混在一起
  function applyManual() {
    // 品牌名不交给 Google 翻译，统一显示英文品牌 Lead Engine
    Array.prototype.forEach.call(document.querySelectorAll('.brand'), function (b) {
      b.classList.add('notranslate'); b.setAttribute('translate', 'no');
      var name = b.querySelector(':scope > span');
      if (name && name.firstChild && name.firstChild.nodeType === 3) name.firstChild.textContent = 'Lead Engine';
      var sub = b.querySelector('.brand-sub');
      if (sub) sub.textContent = 'GEO · AI Search';
    });
    var dict = SVG_TEXT[lang];
    Array.prototype.forEach.call(document.querySelectorAll('svg text, svg tspan'), function (el) {
      Array.prototype.forEach.call(el.childNodes, function (n) {
        if (n.nodeType !== 3) return;
        var key = n.textContent.trim();
        if (dict[key]) n.textContent = n.textContent.replace(key, dict[key]);
      });
    });
  }

  function notice(msg) {
    var t = document.createElement('div');
    t.className = 'lang-toast notranslate';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('is-out'); }, 5000);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 5600);
  }

  function fail() {
    // 翻译服务连不上（例如国内网络）：完整退回中文并提示
    setCookie('');
    document.documentElement.classList.remove('is-translated');
    Array.prototype.forEach.call(document.querySelectorAll('.lang-switch button'), function (b) {
      b.setAttribute('aria-pressed', b.lang === 'zh' ? 'true' : 'false');
    });
    notice(lang === 'ms'
      ? 'Perkhidmatan terjemahan tidak dapat dicapai. Sila cuba lagi sebentar. · 翻译服务暂时连接不上，请稍后再试'
      : 'Translation service is unavailable right now. Please try again later. · 翻译服务暂时连接不上，请稍后再试');
  }

  // Load Google translate only when a foreign language is chosen
  document.documentElement.classList.add('is-translated');
  var holder = document.createElement('div');
  holder.id = 'google_translate_element';
  holder.style.display = 'none';
  document.body.appendChild(holder);
  var started = false, failed = false, tries = 0, waitTip = null;
  function clearTip() { if (waitTip && waitTip.parentNode) waitTip.parentNode.removeChild(waitTip); waitTip = null; }
  window.googleTranslateElementInit = function () {
    /* global google */
    if (started || failed) return;
    started = true;
    clearTip();
    applyManual();
    applyGlossary();
    new google.translate.TranslateElement({
      pageLanguage: SRC,
      includedLanguages: 'en,ms',
      autoDisplay: false
    }, 'google_translate_element');
  };
  function giveUp() {
    if (started || failed) return;
    failed = true;
    clearTip();
    fail();
  }
  // 同一时间只发一个请求：并行发多个会让 Google 脚本重复加载、互相覆盖，翻译引擎失灵。
  // 网络慢时第一个请求可能卡十几秒，这里耐心等；真的报错才换地址重试（google.com / googleapis.com 轮流，最多 5 次）。
  // 每次带随机参数，避免命中浏览器缓存的失败结果。
  var HOSTS = ['https://translate.google.com', 'https://translate.googleapis.com'];
  function load() {
    if (started || failed) return;
    if (tries >= 5) { giveUp(); return; }
    var host = HOSTS[tries % HOSTS.length];
    tries++;
    var s = document.createElement('script');
    s.src = host + '/translate_a/element.js?cb=googleTranslateElementInit&_=' + Date.now() + tries;
    s.async = true;
    s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); setTimeout(load, 1000); };
    document.head.appendChild(s);
  }
  load();
  // 1.5 秒还没好，给访客一个"正在切换"的提示
  setTimeout(function () {
    if (started || failed) return;
    waitTip = document.createElement('div');
    waitTip.className = 'lang-toast notranslate';
    waitTip.setAttribute('role', 'status');
    waitTip.textContent = lang === 'ms' ? 'Menukar bahasa… · 正在切换语言…' : 'Switching language… · 正在切换语言…';
    document.body.appendChild(waitTip);
  }, 1500);
  // 30 秒仍未成功才算失败（国内网络下请求会一直挂着）
  setTimeout(giveUp, 30000);
})();
