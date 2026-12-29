// Clickable drawings in the side margins. Wide screens only, and just for fun:
// nothing here is needed to use the page, so it is hidden from screen readers.
{
  const wide = matchMedia('(min-width:1280px)');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const pairs = [
    ['.hero', 'terminal', 'lock'], ['.story', 'jack', 'splitter'], ['.dash', 'graph', 'bell'],
    ['#work', 'switch', 'servers'], ['.tested', 'disk', 'checks'],
  ];
  const lines = ['it was DNS', 'sudo coffee', 'ping mudpup', 'off and on?', 'it works!'];
  const load = name => fetch(`side/${name}.svg`).then(r => r.ok ? r.text() : Promise.reject(r.status));
  const play = (el, frames, ms) => calm.matches ? Promise.resolve() : el.animate(frames, { duration: ms, easing: 'ease-in-out' }).finished;

  let line = 0, rings = 0;
  const extra = {
    terminal: el => { el.querySelector('.out').outerHTML = `<text class="out" x="18" y="76">${lines[line++ % lines.length]}</text>`; },
    bell: el => { el.querySelector('text').textContent = ++rings > 9 ? '9+' : rings; },
  };
  const stays = ['lock', 'jack', 'checks'];

  const start = async () => {
    const [pupSvg, ...art] = await Promise.all(['mudpup', ...pairs.flatMap(p => p.slice(1))].map(load));
    const pup = document.createElement('div');
    pup.className = 'pup';
    pup.innerHTML = pupSvg;
    const seen = new Set();
    let home = null, moving = false, wanted = null;
    const offCenter = t => { const b = t.getBoundingClientRect(); return Math.abs(b.top + b.bottom - innerHeight); };
    // Go where the last click asked, or to the most central drawing if the current one has scrolled away.
    const settle = () => {
      const next = wanted || (seen.has(home) ? null : [...seen].sort((a, b) => offCenter(a) - offCenter(b))[0]);
      if (next && !moving) visit(next);
    };

    const visit = async toy => {
      wanted = null;
      if (home === toy) return;
      moving = true;
      if (home) await play(pup, [{ transform: 'none' }, { transform: 'translateY(-10px)', offset: .4 }, { transform: 'translateY(30px) scale(.3)', opacity: 0 }], 320);
      toy.append(pup);
      home = toy;
      await play(pup, [{ transform: 'translateY(30px) scale(.3)', opacity: 0 }, { transform: 'translateY(-14px)', offset: .6 }, { transform: 'none' }], 380);
      moving = false;
      settle();
    };

    const tricks = [
      [{ transform: 'none' }, { transform: 'translateY(-34px)' }, { transform: 'none' }],
      [{ transform: 'none' }, { transform: 'translateY(-30px) rotate(180deg)' }, { transform: 'rotate(360deg)' }],
      [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(14deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'none' }],
    ];
    let trick = 0;
    pup.onclick = async e => {
      e.stopPropagation();
      if (moving) return;
      moving = true;
      for (let i = 0; i < 6 && !calm.matches; i++) {
        const drop = document.createElement('i');
        pup.append(drop);
        const x = (i - 2.5) * 13;
        play(drop, [{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,-${28 - Math.abs(x) / 3}px)`, opacity: 1 }, { transform: `translate(${x * 1.4}px,8px)`, opacity: 0 }], 650).then(() => drop.remove());
      }
      await play(pup, tricks[trick++ % tricks.length], 600);
      moving = false;
      settle();
    };

    // A light that runs down the cable from the drawing to the end of the section.
    const pulse = toy => {
      if (calm.matches) return;
      const band = toy.parentElement, dot = document.createElement('i');
      dot.className = 'pulse ' + (toy.classList.contains('left') ? 'left' : 'right');
      const from = toy.getBoundingClientRect().bottom - band.getBoundingClientRect().top, far = band.clientHeight - from - 14;
      dot.style.top = from + 'px';
      band.append(dot);
      dot.animate([{ transform: 'none' }, { transform: `translateY(${far}px)` }], { duration: far * 3, easing: 'ease-in' }).finished.then(() => dot.remove());
    };

    const toys = pairs.flatMap(([where, ...names], row) => names.map((name, col) => {
      const band = document.querySelector(where), toy = document.createElement('div');
      toy.className = `toy ${name} ${col ? 'right' : 'left'}`;
      toy.setAttribute('aria-hidden', 'true');
      toy.innerHTML = art[row * 2 + col];
      toy.onclick = () => {
        if (stays.includes(name)) toy.classList.toggle('go');
        else { toy.classList.remove('go'); toy.offsetWidth; toy.classList.add('go'); }
        extra[name]?.(toy);
        pulse(toy);
        wanted = toy;
        settle();
      };
      band.classList.add('live');
      band.append(toy);
      return toy;
    }));

    // Follow the reader down the page, but stay put while the current drawing is in view.
    const watch = new IntersectionObserver(list => {
      list.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target));
      settle();
    });
    toys.forEach(t => watch.observe(t));
  };

  // If a drawing can't load, the plain ones from side.css stay.
  const go = () => { if (wide.matches) { wide.removeEventListener('change', go); start().catch(() => {}); } };
  wide.addEventListener('change', go);
  go();
}
