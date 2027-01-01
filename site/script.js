// "Try to get past me": without JavaScript all five results simply show in a list.
document.documentElement.classList.add('js');
(() => {
  const box = document.querySelector('.gauntlet');
  const list = box.querySelector('.gates');
  const tabs = [...list.querySelectorAll('button')];
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-orientation', 'vertical');
  const pick = (n, animate) => {
    box.style.setProperty('--i', n);
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', i === n);
      t.tabIndex = i === n ? 0 : -1;
      t.classList.toggle('past', i < n);
      panels[i].hidden = i !== n;
      panels[i].classList.toggle('show', i === n && animate);
    });
  };
  tabs.forEach((t, i) => {
    t.setAttribute('role', 'tab');
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', t.id);
    t.addEventListener('click', () => pick(i, true));
    t.addEventListener('keydown', e => {
      const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const n = (to + tabs.length) % tabs.length;
      pick(n, true);
      tabs[n].focus();
    });
  });
  pick(1, false);
})();

// Click a screenshot to enlarge it. Esc, Close or a click outside shuts it.
const zoom = document.getElementById('zoom');
document.querySelectorAll('.shot').forEach(b => b.addEventListener('click', () => {
  const from = b.querySelector('img'), to = zoom.querySelector('img');
  to.src = from.getAttribute('src');
  to.alt = from.alt;
  zoom.showModal();
}));
zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });

// Close the phone menu after choosing a section.
const menu = document.querySelector('.menu');
menu.addEventListener('click', e => { if (e.target.closest('nav a')) menu.open = false; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
