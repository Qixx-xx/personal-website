/* ===========================================================
   Deja Vu Gallery v2.1 · 数据 + 渲染
   后续补充信息只需改下面的 SECTIONS，不必动 HTML 结构。
   Hero 区文案不在此处，它保留在 gallery.html 里静态渲染，
   这样脚本未执行时页面依然有内容可看。

   v2.1 改动：
     - 移除 STATUS 状态体系（已确认 / 待补充等标签全部删除）
     - 音乐区重构：2×2 四张专辑封面 + 人生曲目 + 听歌场景
     - 缺失数据一律用自然完整的默认文案，不再出现"待补充"

   卡片字段：
     title / desc   必填
     kind           'album'（专辑封面卡）| 省略=普通卡
     tags           标签数组（省略则不显示）
     image          图片路径（省略则不显示；仅保留空帧占位）
   =========================================================== */

var IMG = 'assets/bird.jpg';

var SECTIONS = [
  {
    id: 'music', nav: 'Music', title: 'Music',
    subtitle: '音乐可以当饭吃（真的）',
    manifesto: '能听歌的话我会原谅世界。口味：酸放克 / 爵士 / 迷摇 / Queen 粉。',
    /* 2×2 四张专辑封面 */
    albums: [
      { title: 'Lazy Racer', sub: '1979 · 英国 · AOR / 爵士放克', cover: 'assets/cover-lazy-racer.jpg' },
      { title: 'Morphine', sub: '低音贝斯 · 萨克斯 · 深夜酒吧', cover: 'assets/cover-morphine.jpg' },
      { title: '磊落', sub: '当我们第一次仰望星空', cover: 'assets/cover-leilei.jpg' },
      { title: 'Queen', sub: '摇滚的底色', cover: 'assets/cover-queen.jpg' }
    ],
    /* 人生曲目：纯文本 + 标签 */
    lifeTracks: {
      title: '人生曲目 Life Tracks',
      desc: 'Midnight in Harlem。深夜蓝调、孤独与释放，长篇幅情绪递进。',
      tracks: ['Midnight in Harlem', '深夜蓝调', '孤独与释放']
    },
    /* 听歌场景：纯文字卡片 */
    scenarios: {
      title: '听歌场景 Listening Scenarios',
      items: ['写代码时听', '深夜 emo 时听', '原谅世界时听']
    }
  },
  {
    id: 'sports', nav: 'Sports', title: 'Sports',
    cards: [
      { title: '网球', desc: '在"看"和"打"之间徘徊，底线对拉有种很妙的节奏。', tags: ['网球'] },
      { title: '其他想尝试', desc: '攀岩、滑板、骑行、游泳，都在"想试"的清单上。', tags: ['攀岩', '滑板', '骑行', '游泳'] }
    ]
  },
  {
    id: 'birds', nav: 'Birds', title: 'Birdwatching',
    subtitle: '菜菜的观鸟佬',
    cards: [
      { title: '身份', desc: '观鸟佬（但是菜菜的）。', tags: ['观鸟', '菜菜的', '自然'], image: IMG, caption: '暗绿绣眼鸟 Zosterops simplex · 摄于广东惠州' },
      { title: '与创作关联', desc: '鸟的形态、颜色、行为，可能变成画作或故事。', tags: ['绘画', '写作', '自然'] }
    ]
  },
  {
    id: 'art-writing', nav: 'Art', title: 'Art & Writing',
    subtitle: '创造另一个世界',
    cards: [
      { title: '绘画', desc: '素描、水彩、板绘、漫画、抽象，都可能是方向。这张是原创角色：情绪出口，也是技能修炼。', tags: ['绘画', '素描', '原创角色', '板绘'], image: 'assets/sketch.jpg', caption: '原创角色 · 铅笔' },
      { title: '写小说', desc: '悬疑推理、高概念科幻、哲学散文。偏设定驱动、烧脑反转。', tags: ['小说', '悬疑', '科幻', '哲学'] },
      { title: '图文结合', desc: '想试图文小说或互动叙事，和网页游戏 / ARG 打通。', tags: ['图文小说', '互动叙事', 'ARG'] }
    ]
  },
  {
    id: 'reading', nav: 'Reading', title: 'Film & Reading',
    subtitle: '悬疑、科幻、哲学、散文',
    cards: [
      { title: '推理剧', desc: '《神探夏洛克》《基本演绎法》。高智商炫技 + 人物细腻成长。', tags: ['推理', '福尔摩斯', '神夏', '基本演绎法'] },
      { title: '高概念科幻', desc: '《盗梦空间》《致命魔术》《信条》。规则明确，然后打破规则。', tags: ['诺兰', '高概念', '科幻'] },
      { title: '书', desc: '哲学类、散文。里尔克："要爱你的寂寞，对没有解决的一切要有信心。"', tags: ['哲学', '散文', '里尔克'] }
    ]
  },
  {
    id: 'personality', nav: 'Personality', title: 'Personality',
    subtitle: '幽默的人机，偶尔想睡觉',
    cards: [
      { title: '朋友形容', desc: '幽默的人机（可能）。' },
      { title: 'MBTI', desc: '可能 INTP，但警惕刻板印象。"不要陷入刻板印象啊！！"' },
      { title: '文科与历史', desc: '文科水平还算不错？如果历史不考试我就喜欢它。' },
      { title: '座右铭 1', desc: '"啊我能在这里睡觉吗（对不起）"' },
      { title: '座右铭 2', desc: '"要爱你的寂寞，对没有解决的一切要有信心。"——里尔克' }
    ]
  },
  {
    id: 'projection', nav: 'Wall', title: 'Projection Wall',
    subtitle: '你在这里看到了什么？', variant: 'wall',
    manifesto: '这个画廊关于我，也可能关于你。\n人在别人身上看到的，都是自己的投射。\n所以，你在这里看到了什么？',
    guestbook: true
  }
];

/* ================= 渲染 ================= */
(function () {
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* 可点开的图片：统一走灯箱 */
  function buildMedia(src, alt, caption) {
    var btn = el('button', 'media-open');
    btn.type = 'button';
    btn.setAttribute('aria-label', '查看大图：' + (caption || alt));

    var img = document.createElement('img');
    img.src = src;
    img.alt = alt || '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.className = 'js-lightbox';
    img.setAttribute('data-caption', caption || alt || '');
    btn.appendChild(img);
    return btn;
  }

  function buildCard(card) {
    var art = el('article', 'gcard' + (card.kind ? ' ' + card.kind : ''));

    if (card.image) {
      var media = el('div', 'gcard-media has-image');
      media.appendChild(buildMedia(card.image, card.title, card.caption || card.title));
      if (card.caption) {
        media.appendChild(el('p', 'media-caption', card.caption));
      }
      art.appendChild(media);
    }

    var body = el('div', 'gcard-body');
    var head = el('div', 'gcard-head');
    head.appendChild(el('h3', null, card.title));
    body.appendChild(head);

    body.appendChild(el('p', 'gcard-desc', card.desc));

    if (card.tags && card.tags.length) {
      var ul = el('ul', 'tags');
      card.tags.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      body.appendChild(ul);
    }

    art.appendChild(body);
    return art;
  }

  /* 专辑封面卡：有封面图就用图，没图退回空帧 + 专辑名 */
  function buildAlbum(album) {
    var fig = el('figure', 'album-card');

    var cover = el('div', 'album-cover');
    if (album.cover) {
      cover.className += ' has-cover';
      cover.appendChild(buildMedia(album.cover, album.title + ' 专辑封面', album.title + ' · ' + (album.sub || '')));
    } else {
      cover.appendChild(el('span', 'album-cover-name', album.title));
    }
    fig.appendChild(cover);

    var cap = el('figcaption', 'album-caption');
    cap.appendChild(el('p', 'album-title', album.title));
    if (album.sub) cap.appendChild(el('p', 'album-sub', album.sub));
    fig.appendChild(cap);

    return fig;
  }

  function buildMusicModule(title, desc, tags) {
    var box = el('div', 'music-module');
    box.appendChild(el('h3', 'music-module-title', title));
    if (desc) box.appendChild(el('p', 'music-module-desc', desc));
    if (tags && tags.length) {
      var ul = el('ul', 'tags');
      tags.forEach(function (t) { ul.appendChild(el('li', null, t)); });
      box.appendChild(ul);
    }
    return box;
  }

  function buildScenarios(sc) {
    var box = el('div', 'music-module');
    box.appendChild(el('h3', 'music-module-title', sc.title));
    var grid = el('div', 'scenario-grid');
    sc.items.forEach(function (t) { grid.appendChild(el('div', 'scenario-item', t)); });
    box.appendChild(grid);
    return box;
  }

  /* 留言箱：表单 → GitHub Issue（与反馈同一个仓库） */
  function buildGuestbook() {
    var box = el('div', 'guestbook');
    box.appendChild(
      el('p', 'guestbook-intro', '留一句就行。提交后会跳到 GitHub，确认后才算发出——和站内反馈是同一个仓库。')
    );

    var form = el('form', 'guestbook-form');
    form.setAttribute('novalidate', 'novalidate');

    var nameWrap = el('label', 'gb-field');
    nameWrap.appendChild(el('span', null, '昵称'));
    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.name = 'name';
    nameInput.maxLength = 20;
    nameInput.placeholder = '可留空';
    nameWrap.appendChild(nameInput);

    var msgWrap = el('label', 'gb-field gb-field--msg');
    msgWrap.appendChild(el('span', null, '留言'));
    var msgInput = document.createElement('textarea');
    msgInput.name = 'message';
    msgInput.rows = 3;
    msgInput.maxLength = 300;
    msgInput.placeholder = '一句话也行，吐槽也行。';
    msgWrap.appendChild(msgInput);

    var actions = el('div', 'gb-actions');
    var submit = el('button', 'gb-submit', '贴到墙上');
    submit.type = 'submit';
    var view = document.createElement('a');
    view.className = 'gb-view';
    view.href = 'https://github.com/Qixx-xx/feedback/issues';
    view.target = '_blank';
    view.rel = 'noopener';
    view.textContent = '看看别人留了什么 →';
    actions.appendChild(submit);
    actions.appendChild(view);

    var status = el('p', 'gb-status');
    status.setAttribute('role', 'status');

    form.appendChild(nameWrap);
    form.appendChild(msgWrap);
    form.appendChild(actions);
    form.appendChild(status);
    box.appendChild(form);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = msgInput.value.trim();
      if (text.length < 2) {
        status.textContent = '至少写两个字吧。';
        return;
      }
      var who = nameInput.value.trim() || '匿名';
      var url =
        'https://github.com/Qixx-xx/feedback/issues/new?title=' +
        encodeURIComponent('[留言] ' + who) +
        '&body=' +
        encodeURIComponent(text + '\n\n---\n来自 Deja Vu Gallery 的留言箱');
      window.open(url, '_blank', 'noopener');
      status.textContent = '已打开 GitHub，确认提交后留言就上墙了。';
      msgInput.value = '';
    });

    return box;
  }

  function buildSection(s) {
    var sec = el('section', 'section' + (s.variant ? ' ' + s.variant : ''));
    sec.id = s.id;

    var head = el('header', 'section-head');
    head.appendChild(el('h2', 'section-title', s.title));
    if (s.subtitle) head.appendChild(el('p', 'section-subtitle', s.subtitle));
    sec.appendChild(head);

    if (s.manifesto) sec.appendChild(el('p', 'manifesto', s.manifesto));

    /* 音乐区：2×2 专辑封面 */
    if (s.albums && s.albums.length) {
      var agrid = el('div', 'album-grid');
      s.albums.forEach(function (a) { agrid.appendChild(buildAlbum(a)); });
      sec.appendChild(agrid);
    }

    /* 人生曲目模块 */
    if (s.lifeTracks) {
      sec.appendChild(buildMusicModule(
        s.lifeTracks.title, s.lifeTracks.desc, s.lifeTracks.tracks
      ));
    }

    /* 听歌场景模块 */
    if (s.scenarios) sec.appendChild(buildScenarios(s.scenarios));

    if (s.cards && s.cards.length) {
      var grid = el('div', 'card-grid');
      s.cards.forEach(function (c) { grid.appendChild(buildCard(c)); });
      sec.appendChild(grid);
    }

    if (s.note) {
      var note = el('div', 'wall-note');
      note.appendChild(el('p', null, s.note));
      sec.appendChild(note);
    }

    if (s.guestbook) {
      sec.appendChild(buildGuestbook());
    }

    return sec;
  }

  var root = document.getElementById('gallery-sections');
  SECTIONS.forEach(function (s) { root.appendChild(buildSection(s)); });

  /* 导航（顶部 + 页脚）由数据生成，避免两处手写重复；删改展区时自动同步 */
  var navItems = [{ id: 'gallery-hero', nav: 'Intro' }].concat(
    SECTIONS.map(function (s) { return { id: s.id, nav: s.nav || s.title }; })
  );
  ['gallery-nav', 'footer-nav'].forEach(function (id) {
    var box = document.getElementById(id);
    if (!box) return;
    navItems.forEach(function (it) {
      var a = el('a', null, it.nav);
      a.href = '#' + it.id;
      box.appendChild(a);
    });
  });

  /* 页脚年份自动获取 */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* 平滑滚动（固定头部偏移补偿），事件委托覆盖动态生成的链接 */
  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var id = link.getAttribute('href').slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    var top = target.getBoundingClientRect().top + window.pageYOffset - 64;
    window.scrollTo({ top: top, behavior: 'smooth' });
    if (history.pushState) history.pushState(null, '', '#' + id);
  });

  /* ================= 灯箱 ================= */
  (function initLightbox() {
    var box = document.getElementById('lightbox');
    if (!box) return;

    var imgEl = box.querySelector('.lb-img');
    var capEl = box.querySelector('.lb-caption');
    var items = [];
    var idx = 0;
    var lastFocus = null;

    function collect() {
      items = Array.prototype.slice.call(document.querySelectorAll('img.js-lightbox'));
    }

    function render() {
      var im = items[idx];
      if (!im) return;
      imgEl.src = im.getAttribute('src');
      imgEl.alt = im.getAttribute('alt') || '';
      capEl.textContent = im.getAttribute('data-caption') || '';
      box.querySelector('.lb-counter').textContent = (idx + 1) + ' / ' + items.length;
    }

    function open(im) {
      collect();
      idx = Math.max(0, items.indexOf(im));
      lastFocus = im;
      render();
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    }

    function close() {
      box.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    function step(dir) {
      if (!items.length) return;
      idx = (idx + dir + items.length) % items.length;
      render();
    }

    document.addEventListener('click', function (e) {
      var im = e.target.closest ? e.target.closest('img.js-lightbox') : null;
      if (im) open(im);
    });

    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', function () { step(-1); });
    box.querySelector('.lb-next').addEventListener('click', function () { step(1); });

    box.addEventListener('click', function (e) {
      if (e.target === box) close();
    });

    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });
  })();
})();

/* ===========================================================
   Hero 眼睛：瞳孔跟随鼠标
   - 只移动 .eye-look 分组，clipPath 保证不越出眼眶
   - rAF + 缓动，避免直接跟手造成的抖动
   - 减少动效 / 触屏设备：保持静止
   =========================================================== */
(function () {
  var eye = document.querySelector('.hero-eye');
  if (!eye) return;

  var svg = eye.querySelector('svg');
  var look = eye.querySelector('.eye-look');
  if (!svg || !look) return;

  var reduce =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var MAX_X = 9;    // 瞳孔左右最大位移（viewBox 单位）
  // 竖直方向锁死：虹膜直径 48 已接近眼眶高度 45，上下移动会露出眼白、
  // 看起来像“眼睛掉出来”。只保留水平跟随，视觉上更稳。
  var target = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };
  var raf = null;

  function tick() {
    current.x += (target.x - current.x) * 0.14;
    current.y += (target.y - current.y) * 0.14;
    look.setAttribute(
      'transform',
      'translate(' + current.x.toFixed(2) + ' ' + current.y.toFixed(2) + ')'
    );
    if (Math.abs(target.x - current.x) > 0.03 || Math.abs(target.y - current.y) > 0.03) {
      raf = window.requestAnimationFrame(tick);
    } else {
      raf = null;
    }
  }

  function start() {
    if (!raf) raf = window.requestAnimationFrame(tick);
  }

  function onMove(e) {
    var r = svg.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width * (59 / 118);

    // 朝鼠标方向看，但只取水平分量：方向决定左右，距离决定幅度（320px 饱和）
    var dx = e.clientX - cx;
    var dist = Math.abs(dx) || 1;
    var k = Math.min(1, dist / 320);

    target.x = (dx < 0 ? -1 : 1) * k * MAX_X;
    target.y = 0;
    start();
  }

  window.addEventListener('mousemove', onMove, { passive: true });

  document.addEventListener('mouseleave', function () {
    target.x = 0;
    target.y = 0;
    start();
  });
})();

/* ===========================================================
   BGM 控制器
   - 先尝试自动播放；被浏览器拦截则显示「点我」，
     并在用户首次交互时补播（点到播放器本身时不补，避免刚播就暂停）
   =========================================================== */
(function () {
  var root = document.getElementById('bgm');
  if (!root) return;

  var audio = root.querySelector('audio');
  var btn = root.querySelector('.bgm-toggle');
  var track = root.querySelector('.bgm-track');
  var fill = root.querySelector('.bgm-fill');
  var timeEl = root.querySelector('.bgm-time');
  if (!audio || !btn || !track || !fill) return;

  var userPaused = false;
  var dragging = false;
  audio.volume = 0.55;

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function sync() {
    var pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    fill.style.height = pct + '%';
    track.setAttribute('aria-valuenow', String(Math.round(pct)));
    timeEl.textContent = fmt(audio.currentTime);
  }

  function setPlaying(playing) {
    root.classList.toggle('is-playing', playing);
    btn.textContent = playing ? '❚❚' : '▶';
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    btn.setAttribute('aria-label', playing ? '暂停背景音乐' : '播放背景音乐');
  }

  function play() {
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function () {
        root.classList.add('is-blocked');
        setPlaying(false);
      });
    }
  }

  btn.addEventListener('click', function () {
    userPaused = false;
    if (audio.paused) {
      root.classList.remove('is-blocked');
      play();
    } else {
      userPaused = true;
      audio.pause();
    }
  });

  audio.addEventListener('play', function () {
    setPlaying(true);
    root.classList.remove('is-blocked');
  });
  audio.addEventListener('pause', function () {
    setPlaying(false);
  });
  audio.addEventListener('timeupdate', sync);
  audio.addEventListener('loadedmetadata', sync);
  audio.addEventListener('error', function () {
    root.classList.add('is-blocked');
  });

  function seekAt(clientY) {
    var r = track.getBoundingClientRect();
    if (!r.height) return;
    var ratio = 1 - (clientY - r.top) / r.height;
    ratio = Math.max(0, Math.min(1, ratio));
    if (audio.duration) audio.currentTime = ratio * audio.duration;
    sync();
  }

  track.addEventListener('pointerdown', function (e) {
    dragging = true;
    if (track.setPointerCapture) track.setPointerCapture(e.pointerId);
    seekAt(e.clientY);
  });
  track.addEventListener('pointermove', function (e) {
    if (dragging) seekAt(e.clientY);
  });
  track.addEventListener('pointerup', function () {
    dragging = false;
  });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      audio.currentTime = Math.max(0, audio.currentTime - 5);
      e.preventDefault();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 5);
      e.preventDefault();
    }
  });

    function autoplay() {
    if (!userPaused && audio.paused) play();
  }

  // 先试一次，再在几个时机补试；不依赖单一事件
  autoplay();
  document.addEventListener('DOMContentLoaded', autoplay);
  window.addEventListener('load', autoplay);
  window.addEventListener('pageshow', autoplay);
  window.setTimeout(autoplay, 1200);

  var GESTURES = ['pointerdown', 'keydown', 'touchstart', 'wheel', 'scroll'];

  function onFirstGesture(e) {
    var t = e && e.target;
    if (t && t.nodeType === 1 && root.contains(t)) return; // 播放器自身的点击交给按钮
    if (userPaused) return;
    autoplay();
    GESTURES.forEach(function (ev) {
      document.removeEventListener(ev, onFirstGesture, true);
    });
  }

  GESTURES.forEach(function (ev) {
    document.addEventListener(ev, onFirstGesture, true);
  });
})();
