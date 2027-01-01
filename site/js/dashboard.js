/* Staff Dashboard extras: Quick launch tiles from the links pinned in the IT Link Directory. */
(function () {
  'use strict';
  var box = document.getElementById('ovQuick');
  if (!box) return;

  function render() {
    var data = null;
    try { data = JSON.parse(localStorage.getItem('msp-dashboard-links-v2') || 'null'); } catch (e) { data = null; }
    var links = (data && Array.isArray(data.links)) ? data.links.filter(function (l) { return l && l.pinned; }) : [];
    if (!links.length) return; // keep the "pin links" hint
    while (box.firstChild) box.removeChild(box.firstChild);
    links.slice(0, 24).forEach(function (l) {
      var url = String(l.url || '');
      if (!/^https?:\/\//i.test(url)) return;          // only real web links
      var host = url;
      try { host = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { /* keep raw */ }
      var a = document.createElement('a');
      a.className = 'ql';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      var letter = document.createElement('span');
      letter.className = 'ql-letter';
      letter.setAttribute('aria-hidden', 'true');
      letter.textContent = (String(l.title || host).trim()[0] || '?').toUpperCase();
      var text = document.createElement('span');
      text.className = 'ql-text';
      var t = document.createElement('strong');
      t.textContent = String(l.title || host);
      var h = document.createElement('span');
      h.textContent = host;
      text.appendChild(t); text.appendChild(h);
      a.appendChild(letter); a.appendChild(text);
      box.appendChild(a);
    });
  }

  render();
  // refresh when coming back to the Overview tab (links may have been pinned meanwhile)
  document.querySelectorAll('.tab-btn[data-target="frame-overview"]').forEach(function (b) { b.addEventListener('click', render); });
  window.addEventListener('storage', render);
})();

/* IR Command Center hand-off: the Email Header Appliance calls this to import its result as a triage. */
(function () {
  'use strict';
  function ircc() {
    var f = document.getElementById('frame-ircc');
    try { return f && f.contentWindow && typeof f.contentWindow.importTriage === 'function' ? f.contentWindow : null; } catch (e) { return null; }
  }
  window.rptSendToIrcc = function (obj) {
    var w = ircc();
    if (!w) return { ok: false };
    var ok = false;
    try { ok = w.importTriage(obj) !== false; if (ok) { w.save(); w.go('hosts'); } } catch (e) { ok = false; }
    if (ok) {
      var tab = document.querySelector('.tab-btn[data-target="frame-ircc"]');
      if (tab) tab.click();
      showIrccCase();
    }
    var caseId = '';
    try { caseId = JSON.parse(localStorage.getItem('ircc_ralphcastillo_v1') || '{}').case.id || ''; } catch (e) { /* ignore */ }
    return { ok: ok, caseId: caseId };
  };

  /* Overview: one line about the case currently open in the IR Command Center */
  function showIrccCase() {
    var el = document.getElementById('ovIrcc');
    if (!el) return;
    var S = null;
    try { S = JSON.parse(localStorage.getItem('ircc_ralphcastillo_v1') || 'null'); } catch (e) { S = null; }
    if (!S || !S.case) return;
    var open = (S.findings || []).filter(function (f) { return f.status !== 'False Positive' && f.status !== 'Remediated'; }).length;
    el.textContent = 'Current case ' + S.case.id + ': ' + (S.case.title || 'untitled') + ' · ' + S.case.severity + ' · ' + S.case.status +
      ' · ' + (S.hosts || []).length + ' host' + ((S.hosts || []).length === 1 ? '' : 's') + ', ' + open + ' open finding' + (open === 1 ? '' : 's');
    el.classList.toggle('flag', S.case.status !== 'Closed' && (S.case.severity === 'Critical' || S.case.severity === 'High'));
  }
  showIrccCase();
  document.querySelectorAll('.tab-btn[data-target="frame-overview"]').forEach(function (b) { b.addEventListener('click', showIrccCase); });
  window.addEventListener('storage', showIrccCase);
})();
