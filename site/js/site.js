/* Small progressive enhancements. Everything works without JavaScript. */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Focus the error summary after a failed submit
  var summary = document.querySelector('[data-focus]');
  if (summary) summary.focus();

  // ---------- Character counters on textareas with maxlength
  document.querySelectorAll('textarea[data-counter][maxlength]').forEach(function (ta) {
    var max = parseInt(ta.getAttribute('maxlength'), 10);
    var out = document.createElement('p');
    out.className = 'char-count';
    out.setAttribute('aria-live', 'polite');
    ta.insertAdjacentElement('afterend', out);
    var update = function () {
      var left = max - ta.value.length;
      out.textContent = left < 200 ? left + ' ' + (document.body.dataset.chars || 'characters left') : '';
    };
    ta.addEventListener('input', update);
    update();
  });

  // ---------- Confirm destructive admin actions
  document.querySelectorAll('[data-confirm]').forEach(function (el) {
    var form = el.tagName === 'FORM' ? el : el.form;
    if (!form) return;
    form.addEventListener('submit', function (e) {
      if (!window.confirm(el.getAttribute('data-confirm'))) e.preventDefault();
    });
  });

  // ---------- Prevent double submits
  document.querySelectorAll('form[data-once]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (e.defaultPrevented || form.dataset.sent) return;
      form.dataset.sent = '1';
      form.querySelectorAll('button[type="submit"]').forEach(function (b) {
        b.disabled = true;
        if (b.dataset.loading) b.textContent = b.dataset.loading;
      });
    });
  });

  // ---------- Copy buttons
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-copy'));
      if (!target || !navigator.clipboard) return;
      navigator.clipboard.writeText(target.value).then(function () {
        var old = btn.textContent;
        btn.textContent = document.body.dataset.copied || 'Copied';
        setTimeout(function () { btn.textContent = old; }, 1800);
      });
    });
  });

  // ---------- Self-help search
  var search = document.getElementById('faq-search');
  if (search) {
    var items = Array.prototype.slice.call(document.querySelectorAll('.faq details'));
    var empty = document.querySelector('.faq-empty');
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (d) {
        var match = !q || d.textContent.toLowerCase().indexOf(q) !== -1;
        d.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.classList.toggle('show', shown === 0);
    });
  }

  // ---------- Chat: prepared answers here in the browser, AI answers through data.ai when it is switched on
  var chat = document.querySelector('.chat');
  if (chat) {
    var data = JSON.parse(chat.getAttribute('data-chat'));
    var openBtn = chat.querySelector('.chat-open');
    var panel = chat.querySelector('.chat-panel');
    var log = chat.querySelector('.chat-log');
    var chips = chat.querySelector('.chat-chips');
    var form = chat.querySelector('.chat-form');
    var input = form.querySelector('[name="q"]');
    var token = form.querySelector('[name="_csrf"]');
    var talk = [];
    var turn = 0;       // goes up with each question and each "Clear", so a late answer is never shown in the wrong place
    var busy = false;
    try { talk = JSON.parse(sessionStorage.getItem('rc-chat')) || []; } catch (e) { talk = []; }

    var plain = function (s) {
      return ' ' + s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    };
    // Answer in the language of the question; when it is unclear, in the language of the page
    var speaks = function (text) {
      var es = (text.match(/ (que|como|cuanto|cuando|quien|donde|cual|esta|tiene|puedo|necesito|hola|gracias|el|la|los|mi|un|una|de|es|por|para|con|habla|sobre|recibi|no puedo) /g) || []).length;
      var en = (text.match(/ (what|how|who|where|when|does|did|can|need|the|my|is|are|i|hello|hi|of|for|with|do|have|he|his|got|about) /g) || []).length;
      return es === en ? data.lang : es > en ? 'es' : 'en';
    };
    var prepared = function (q) {
      var text = plain(q), best = null, top = 0;
      data.topics.forEach(function (topic) {
        var longest = 0, hits = 0;
        topic.k.forEach(function (k) {
          if (text.indexOf(' ' + k + (k.length <= 3 ? ' ' : '')) !== -1) { hits++; longest = Math.max(longest, k.length); }
        });
        var score = (longest + hits / 10) * topic.w;
        if (score > top) { top = score; best = topic; }
      });
      var l = speaks(text);
      return best ? { text: best[l], links: best.l, lang: l } : { text: data.unknown[l], links: ['contact', 'support'], lang: l };
    };
    var bubble = function (who, text, links, lang) {
      var row = document.createElement('div');
      row.className = 'chat-msg chat-' + who;
      var name = document.createElement('span');
      name.className = 'sr-only';
      name.textContent = (who === 'me' ? data.you : data.name) + ': ';
      var p = document.createElement('p');
      p.textContent = text;       // text only: nothing in an answer can become HTML
      row.append(name, p);
      var shown = (links || []).filter(function (l) { return data.links[l]; });
      if (shown.length) {
        var box = document.createElement('div');
        box.className = 'chat-links';
        shown.forEach(function (l) {
          var a = document.createElement('a');
          a.href = data.links[l].u;
          a.textContent = data.links[l][lang || data.lang];
          if (/^https?:/.test(data.links[l].u)) { a.target = '_blank'; a.rel = 'noopener'; }
          box.append(a);
        });
        row.append(box);
      }
      log.append(row);
      log.scrollTop = who === 'me' ? log.scrollHeight : Math.max(0, row.offsetTop - log.offsetTop - 60);
      return row;
    };
    var say = function (who, text, links, lang) {
      talk.push({ w: who, t: text, l: links || [], g: lang });
      talk = talk.slice(-30);
      try { sessionStorage.setItem('rc-chat', JSON.stringify(talk)); } catch (e) { /* private window: the chat still works */ }
      return bubble(who, text, links, lang);
    };
    var post = function (fields) {
      var body = new URLSearchParams(fields);
      if (token) body.set('_csrf', token.value);
      var stop = new AbortController();
      var timer = setTimeout(function () { stop.abort(); }, 30000);
      return fetch(data.ai, { method: 'POST', body: body, signal: stop.signal, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .finally(function () { clearTimeout(timer); });
    };
    var ask = function (q) {
      q = q.trim().slice(0, 500);
      if (!q || busy) return;
      var mine = ++turn;
      chips.hidden = true;
      input.value = '';
      say('me', q);
      busy = true;
      var wait = bubble('bot', data.typing);
      wait.classList.add('chat-wait');
      var done = function (a) {
        if (mine !== turn) return;
        busy = false;
        wait.remove();
        say('bot', a.text, a.links, a.lang);
      };
      if (!data.ai) { setTimeout(function () { done(prepared(q)); }, reduceMotion ? 0 : 450); return; }
      post({ q: q, lang: data.lang })
        .then(function (r) { done(r && r.ok && r.reply ? { text: r.reply, links: r.links, lang: speaks(plain(q)) } : prepared(q)); })
        .catch(function () { done(prepared(q)); });
    };
    var paint = function () {
      log.textContent = '';
      bubble('bot', data.hello);
      talk.forEach(function (m) { bubble(m.w, m.t, m.l, m.g); });
      chips.hidden = talk.length > 0;
    };
    var toggleChat = function (open) {
      panel.hidden = !open;
      chat.classList.toggle('is-open', open);
      openBtn.setAttribute('aria-expanded', String(open));
      if (open) { log.scrollTop = log.scrollHeight; input.focus({ preventScroll: true }); } else openBtn.focus({ preventScroll: true });
    };
    openBtn.addEventListener('click', function () { toggleChat(panel.hidden); });
    chat.querySelector('.chat-close').addEventListener('click', function () { toggleChat(false); });
    chat.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); toggleChat(false); } });
    chat.querySelector('[data-chat-reset]').addEventListener('click', function () {
      turn++;
      busy = false;
      talk = [];
      try { sessionStorage.removeItem('rc-chat'); } catch (e) { /* nothing stored */ }
      if (data.ai) post({ reset: '1' }).catch(function () {});
      paint();
      input.focus();
    });
    chips.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') { ask(e.target.textContent); input.focus(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
    paint();
    chat.hidden = false;
  }
})();
