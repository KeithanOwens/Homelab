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
    const seen = new Set(), partly = new Set(); // drawings fully in view, and partly in view
    let home = null, moving = false, wanted = null, asked = null;

    // Secrets. Finds are remembered in this browser only.
    const key = 'mudpup-secrets';
    const ids = ['nap', 'pet', 'hat', 'sudo', 'dark'], found = new Set();
    const recall = () => { try { JSON.parse(localStorage.getItem(key)).forEach(id => ids.includes(id) && found.add(id)); } catch {} };
    recall();
    const bubble = document.createElement('b');
    pup.append(bubble);
    let hush;
    const say = text => {
      bubble.textContent = text;
      pup.classList.add('talk');
      clearTimeout(hush);
      hush = setTimeout(() => pup.classList.remove('talk'), 3200);
    };
    const find = (id, text) => {
      const had = found.has(id);
      if (id !== 'hat' && id !== 'pet') { asked = null; settle(); } // be in view for this
      recall(); // another tab may have found some
      if (had) return say(text);
      found.add(id);
      try { localStorage.setItem(key, JSON.stringify([...found])); } catch {}
      if (found.size === total) setTimeout(() => upgrade().catch(() => {}), 2200);
      say(`${text} ${found.size === total ? `That's all ${total} secrets!` : `Secret ${found.size} of ${total}`}`);
    };
    const total = ids.length;
    pup.classList.toggle('hardhat', found.has('hat'));
    pup.classList.toggle('cool', found.has('sudo'));

    // All five found: it is rebuilt as a robot, and stays one on later visits.
    const become = svg => { pup.querySelector('svg').outerHTML = svg; pup.classList.add('bot'); };
    const upgrade = async () => {
      const svg = await load('mudbot');
      await play(pup.querySelector('svg'), [0, 3, -3, 4, -4, 5, -5, 0].map((x, i) => ({ transform: `translateX(${x}px)`, filter: `brightness(${1 + i * .5})` })), 900);
      become(svg);
      say('Upgrade complete!');
      await play(pup.querySelector('svg'), [{ transform: 'scale(.4)', filter: 'brightness(5)' }, { transform: 'scale(1.35)', filter: 'brightness(2)', offset: .6 }, { transform: 'none', filter: 'none' }], 700);
    };
    if (found.size === total) load('mudbot').then(become, () => {});

    // 1: it naps when nobody moves, and gets caught when they come back.
    let idle;
    const awake = () => {
      clearTimeout(idle);
      idle = setTimeout(() => pup.classList.add('nap'), 30000);
      if (pup.classList.contains('nap')) { pup.classList.remove('nap'); find('nap', 'I was awake!'); }
    };
    ['pointermove', 'pointerdown', 'keydown', 'scroll'].forEach(t => addEventListener(t, awake, { passive: true }));
    awake();

    // 2: stroking it back and forth with the mouse.
    let lastX = 0, way = 0, strokes = 0, since = 0, glad;
    pup.addEventListener('pointermove', e => {
      const dx = e.clientX - lastX;
      if (Math.abs(dx) < 4) return;
      lastX = e.clientX;
      if (e.timeStamp - since > 1500) { strokes = 0; since = e.timeStamp; }
      if (Math.sign(dx) !== way) { way = Math.sign(dx); strokes++; }
      if (strokes < 5 || pup.classList.contains('happy')) return;
      strokes = 0;
      pup.classList.add('happy');
      clearTimeout(glad);
      glad = setTimeout(() => pup.classList.remove('happy'), 2400);
      find('pet', 'That tickles!');
    });

    // 3: clicking all ten drawings earns a hard hat (counted in the toys below).
    const clicked = new Set();

    // 4: typing sudo.
    let typed = '';
    addEventListener('keydown', e => {
      typed = (typed + e.key).slice(-4).toLowerCase();
      if (typed !== 'sudo') return;
      pup.classList.add('cool');
      find('sudo', 'Access granted.');
    });

    // 5: unplugging the server in the main drawing.
    ['click', 'keyup'].forEach(t => document.addEventListener(t, () => {
      const dark = document.querySelector('#modes [aria-pressed=true]')?.textContent === 'Unplug the server';
      if (dark && !pup.classList.contains('dark')) find('dark', 'Who hit the lights?');
      pup.classList.toggle('dark', dark);
    }));

    const offCenter = t => { const b = t.getBoundingClientRect(); return Math.abs(b.top + b.bottom - innerHeight); };
    // Go where the last click asked, or to the most central drawing if the current one has scrolled away.
    const settle = () => {
      const next = wanted || (seen.has(home) || (home === asked && partly.has(home)) ? null : [...seen].sort((a, b) => offCenter(a) - offCenter(b))[0]);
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
    const fly = [{ transform: 'none' }, { transform: 'translateY(-44px)' }, { transform: 'translateY(-40px) rotate(-3deg)' }, { transform: 'translateY(-46px) rotate(3deg)' }, { transform: 'translateY(-40px)' }, { transform: 'none' }];
    const chatter = ['Beep boop.', 'All systems go.', 'Mudpup 2.0'];
    let trick = 0;
    pup.onclick = async e => {
      e.stopPropagation();
      if (moving) return;
      if (found.size && !pup.classList.contains('talk')) say(pup.classList.contains('bot') ? chatter[trick % chatter.length] : `${found.size} of ${total} secrets found`);
      moving = true;
      for (let i = 0; i < 6 && !calm.matches; i++) {
        const drop = document.createElement('i');
        pup.append(drop);
        const x = (i - 2.5) * 13;
        play(drop, [{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,-${28 - Math.abs(x) / 3}px)`, opacity: 1 }, { transform: `translate(${x * 1.4}px,8px)`, opacity: 0 }], 650).then(() => drop.remove());
      }
      const bot = pup.classList.contains('bot');
      pup.classList.toggle('jet', bot);
      await play(pup, bot ? fly : tricks[trick % tricks.length], bot ? 1300 : 600);
      trick++;
      pup.classList.remove('jet');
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
        clicked.add(name);
        if (clicked.size === 10 && !pup.classList.contains('hardhat')) { pup.classList.add('hardhat'); find('hat', 'Safety first!'); }
        wanted = asked = toy;
        settle();
      };
      band.classList.add('live');
      band.append(toy);
      return toy;
    }));

    // Follow the reader down the page, but stay put while the current drawing is in view.
    const watch = new IntersectionObserver(list => {
      list.forEach(e => {
        seen[e.intersectionRatio >= .95 ? 'add' : 'delete'](e.target);
        partly[e.isIntersecting ? 'add' : 'delete'](e.target);
      });
      settle();
    }, { threshold: [0, .95], rootMargin: '-120px 0px 0px 0px' });
    toys.forEach(t => watch.observe(t));
  };

  // If a drawing can't load, the plain ones from side.css stay.
  const go = () => { if (wide.matches) { wide.removeEventListener('change', go); start().catch(() => {}); } };
  wide.addEventListener('change', go);
  go();
}
