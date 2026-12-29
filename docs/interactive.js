{
  const repo = 'https://github.com/KeithanOwens/homelab/blob/main/';
  const $ = id => document.getElementById(id);
  const svg = document.querySelector('.rack');
  const tiles = ['Caddy', 'Pi-hole', 'Vaultwarden', 'Homepage', 'Grafana', 'Uptime Kuma', 'Loki', 'Backups'];

  // part: [title, text, write-up folder, link text]
  const parts = {
    internet: ['Internet', 'None of my services are open to it. When I\'m away, I connect through a private, encrypted link called Tailscale.', 'secure-remote-access', 'How remote access works'],
    router: ['Router', 'The box from my internet provider. It runs the WiFi and directs traffic for the whole home. I plan to have my own router take over directing the traffic.', 'network-design', 'See the network plan'],
    coax: ['TV cable', 'The network runs over the TV cable already in the walls, so I didn\'t have to run new wires. The right splitters took it from about 50 to about 1000 Mbps.', 'network-cabling-and-diagnostics', 'How I tracked it down'],
    switch: ['Network switch', 'It connects the wall jacks in every room. It took the place of a telephone box that couldn\'t carry a network at all.', 'network-cabling-and-diagnostics', 'Read the full story'],
    beelink: ['Second server', 'A Beelink mini PC set aside for game servers, so games stay apart from everything else. None are running right now, but it\'s set up and ready for the next Minecraft server.', 'hardware-and-virtualization', 'More on the hardware'],
    p710: ['Main server', 'A Lenovo ThinkStation P710 workstation. Each service runs in its own separate space, so I can fix or restore one without touching the others.', 'hardware-and-virtualization', 'More on the hardware'],
    'Caddy': ['Secure web', 'Caddy gives each service its own web address and an encrypted connection, the padlock you see in a browser.', 'secure-remote-access', 'How it works'],
    'Pi-hole': ['Ad blocking', 'Pi-hole blocks ads and known harmful sites. Only the main server uses it so far. The rest of my home comes next, once I have my own router.', 'self-hosted-services', 'More on the services'],
    'Vaultwarden': ['Passwords', 'Vaultwarden is a password manager that I run myself. It is backed up every night, and I\'ve practiced restoring it.', 'self-hosted-services', 'More on the services'],
    'Homepage': ['Start page', 'One page with links to my main services, and a dot that shows whether each main service is up.', 'self-hosted-services', 'See the start page'],
    'Grafana': ['Dashboards', 'Grafana turns numbers from both servers into graphs, so I can see how they are doing at a glance.', 'monitoring-and-alerting', 'How the monitoring works'],
    'Uptime Kuma': ['Status checks', 'Uptime Kuma keeps checking that each main service answers. If one stops, I get a message on Discord.', 'monitoring-and-alerting', 'How the alerts work'],
    'Loki': ['Logs', 'Loki keeps a record of what the main server has been doing, which helps when I need to work out what went wrong.', 'monitoring-and-alerting', 'How the monitoring works'],
    'Backups': ['Backups', 'The services on this server are copied at 2 AM every night, then copied again to a second disk. I\'ve tested that a backup really restores.', 'backup-and-recovery', 'How I tested it'],
  };

  // step: [title, text, lit parts, lit edges, parts that are off]
  const all = ['p710', ...tiles];
  const scenarios = [
    ['Connect from away', 'secure-remote-access', [
      ['I need a password while I\'m out', 'My phone connects home through Tailscale, a private and encrypted link.', ['internet'], []],
      ['It gets in without an open door', 'The router doesn\'t let strangers in. Only my own devices can use the private link to reach the main server.', ['internet', 'router', 'coax', 'switch', 'p710'], ['isp', 'coax', 'lan']],
      ['The request finds the right service', 'Caddy looks at the web address and passes the request to the password manager over a secure connection.', ['p710', 'Caddy'], ['lan']],
      ['The password manager opens', 'It works just as it does at home, and nothing had to be opened to the internet.', ['p710', 'Caddy', 'Vaultwarden'], []],
    ]],
    ['Nightly backup', 'backup-and-recovery', [
      ['2 AM: the backup starts', 'The services on the main server are saved while I sleep. You can see the spike in the graph below.', all, []],
      ['A second copy is made', 'The backup is copied to a separate disk, so one failed disk can\'t take both copies.', ['p710', 'Backups'], []],
      ['I get a message', 'The backup system reports to me on Discord, so I don\'t have to go and check.', ['p710', 'Backups', 'switch', 'coax', 'router', 'internet'], ['lan', 'coax', 'isp']],
      ['What comes next', 'Both copies are still inside one machine. Keeping one somewhere else is on my list.', ['p710', 'Backups'], []],
    ]],
    ['Install updates', 'patch-management', [
      ['Which machines need updates?', 'A tool called Ansible checks all 11 machines, counting both servers and the separate spaces inside them. It sends me the list on Discord.', [...all, 'beelink', 'switch', 'coax', 'router', 'internet'], ['lan', 'coax', 'bee', 'isp']],
      ['First, a way back', 'I save a snapshot of each service before I update it. If an update goes wrong, that gives me a way to undo it. I haven\'t needed it yet.', all, []],
      ['One at a time', 'The services are updated one after another. If one has a problem, the rest are left alone until I\'ve had a look.', ['p710', 'Grafana'], []],
      ['Check that it all still works', 'The status checks show me that everything came back. After updating the backup system, I also ran a real backup to be sure.', ['p710', 'Uptime Kuma', 'Backups'], []],
      ['The servers go last', 'Restarting the main server takes everything on it down for a few minutes, so I do that by hand when I\'m at home.', ['p710', 'beelink'], []],
    ]],
    ['Unplug the server', 'monitoring-and-alerting', [
      ['Everything on it stops', 'Everything in this box runs on one machine, so it all goes down together. So does my way in from outside.', all, [], all],
      ['The home stays online', 'The internet and WiFi don\'t depend on this server, so everyone else can carry on. The second server keeps running too.', ['internet', 'router', 'coax', 'switch', 'beelink'], ['isp', 'coax', 'bee'], all],
      ['The alerts stop too', 'The system that watches for problems runs on the same machine, so it can\'t report its own outage.', ['Grafana', 'Uptime Kuma', 'Loki'], [], all],
      ['What I take from it', 'Something outside this machine should be watching it. Playing through failures like this shows me what to improve.', ['p710'], [], all],
    ]],
  ];

  let mode = -1, step = 0, picked = null;

  const paint = (lit, edges = [], off = []) => {
    svg.classList.toggle('focus', !!lit);
    svg.querySelectorAll('.part').forEach(p => {
      p.classList.toggle('on', !!lit && lit.includes(p.dataset.part));
      p.classList.toggle('off', off.includes(p.dataset.part));
      p.setAttribute('aria-pressed', !lit && p.dataset.part === picked);
    });
    svg.querySelectorAll('.edge').forEach(e => e.classList.toggle('on', edges.includes(e.dataset.edge)));
  };
  const link = (dir, text) => `<p><a href="${repo}${dir}/README.md">${text}</a></p>`;

  const render = () => {
    [...$('modes').children].forEach((b, i) => b.setAttribute('aria-pressed', i - 1 === mode));
    if (mode < 0) {
      paint(null);
      svg.querySelectorAll('.part').forEach(p => p.classList.toggle('on', p.dataset.part === picked));
      svg.classList.add('pick');
      const p = parts[picked];
      $('panel').innerHTML = p ? `<h2>${p[0]}</h2><p>${p[1]}</p>${link(p[2], p[3])}`
        : '<h2>Pick anything in the drawing</h2><p>You\'ll get a short note on what it does.</p>';
      return;
    }
    svg.classList.remove('pick');
    const [, dir, steps] = scenarios[mode];
    const [title, text, lit, edges, off] = steps[step];
    paint(lit, edges, off);
    $('panel').innerHTML = `<h2>${title}</h2><p>${text}</p>
      <div class="steps"><button id="back"${step ? '' : ' disabled'}>Back</button>
      <button id="next">${step < steps.length - 1 ? 'Next' : 'Start again'}</button><span>Step ${step + 1} of ${steps.length}</span></div>
      ${step === steps.length - 1 ? link(dir, 'Read more about it') : ''}`;
    const go = (n, id) => { step = n; render(); const b = $(id); (b.disabled ? $('next') : b).focus({ preventScroll: true }); };
    $('back').onclick = () => go(step - 1, 'back');
    $('next').onclick = () => go((step + 1) % steps.length, 'next');
  };
  const reveal = () => $('panel').scrollIntoView({
    block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });

  // Make the gaps between shapes and labels tappable too.
  svg.querySelectorAll('.part').forEach(p => {
    const b = p.getBBox();
    p.insertAdjacentHTML('afterbegin', `<rect class="hit" x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}"/>`);
  });

  $('modes').innerHTML = ['Explore', ...scenarios.map(s => s[0])].map(t => `<button>${t}</button>`).join('');
  [...$('modes').children].forEach((b, i) => b.onclick = () => { mode = i - 1; step = 0; picked = null; render(); if (mode >= 0) reveal(); });

  const choose = e => {
    const p = e.target.closest('.part');
    if (!p) return;
    mode = -1; picked = p.dataset.part; render(); reveal();
  };
  svg.addEventListener('click', choose);
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(e); } });

  render();
}

// The timeline. Without JavaScript the months show as a plain list.
{
  const stages = [...document.querySelectorAll('#stages li')];
  const months = stages.map(li => li.querySelector('h3').textContent);
  // [month it arrives, name, detail, icon, month it steps back]
  const gear = [
    [0, 'Gaming PC', 'First server', '<rect x="11" y="4" width="22" height="36" rx="3"/><circle cx="22" cy="15" r="6"/><circle cx="22" cy="30" r="5"/>', 1],
    [1, 'Workstation', 'Main server', '<rect x="9" y="4" width="26" height="36" rx="3"/><path d="M14 11h16M14 17h16M14 23h16"/><circle cx="29" cy="33" r="2"/>'],
    [2, 'TV cable link', 'Carries the network', '<path d="M4 22h10M30 22h10"/><rect x="14" y="13" width="16" height="18" rx="3"/><path d="M19 22h6"/>'],
    [2, 'Network switch', 'Connects the rooms', '<rect x="4" y="13" width="36" height="18" rx="3"/><path d="M10 25v-5h4v5zM20 25v-5h4v5zM30 25v-5h4v5z"/>'],
    [3, 'Mini PC', 'Second server', '<rect x="7" y="12" width="30" height="20" rx="4"/><path d="M13 19h12"/><circle cx="30" cy="26" r="2"/>'],
    [3, 'Remote control', 'Screen and keyboard', '<rect x="8" y="7" width="28" height="19" rx="3"/><path d="M12 35h20M22 26v4"/>'],
    [4, 'Nightly backups', 'With tested restores', '<ellipse cx="22" cy="11" rx="13" ry="5"/><path d="M9 11v22c0 3 6 5 13 5s13-2 13-5V11M9 22c0 3 6 5 13 5s13-2 13-5"/>'],
    [4, 'Alerts and updates', 'From one place', '<path d="M22 6c-8 0-11 6-11 13 0 8-3 10-5 13h32c-2-3-5-5-5-13 0-7-3-13-11-13zM18 36a4 4 0 0 0 8 0"/>'],
  ];
  document.getElementById('kit').innerHTML = gear.map(([, name, text, icon]) =>
    `<div><svg viewBox="0 0 44 44">${icon}</svg><b>${name}</b><span>${text}</span></div>`).join('');
  document.getElementById('when').innerHTML =
    `<input type="range" id="month" min="0" max="${months.length - 1}" value="${months.length - 1}" aria-label="Month in 2026">
    <div>${months.map(m => `<button tabindex="-1" aria-hidden="true">${m.slice(0, 3)}</button>`).join('')}</div>`;
  const slider = document.getElementById('month');
  const cards = [...document.getElementById('kit').children], labels = [...document.querySelectorAll('#when button')];
  const show = () => {
    const now = +slider.value;
    slider.setAttribute('aria-valuetext', months[now]);
    slider.style.setProperty('--at', now / (months.length - 1) * 100 + '%');
    stages.forEach((li, i) => li.classList.toggle('now', i === now));
    labels.forEach((b, i) => b.classList.toggle('now', i === now));
    cards.forEach((c, i) => {
      const [from, , , , rest] = gear[i];
      c.className = now < from ? 'soon' : now === from ? 'new' : now >= rest ? 'rest' : '';
    });
  };
  slider.oninput = show;
  labels.forEach((b, i) => b.onclick = () => { slider.value = i; show(); });
  document.getElementById('grow').classList.add('ready');
  show();
}
