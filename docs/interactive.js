{
  const repo = 'https://github.com/KeithanOwens/homelab/blob/main/';
  const $ = id => document.getElementById(id);
  const svg = document.querySelector('.rack');
  const tiles = ['Caddy', 'Pi-hole', 'Vaultwarden', 'Homepage', 'Grafana', 'Uptime Kuma', 'Loki', 'Backups'];

  // part: [title, text, write-up folder, link text]
  const parts = {
    internet: ['Internet', 'Nothing here is open to it. No service needs an inbound port, because I connect from outside through Tailscale.', 'secure-remote-access', 'How remote access works'],
    router: ['XB10 router', 'The Xfinity gateway handles routing, DHCP and WiFi for the whole house. I plan to move routing to my own OPNsense box.', 'network-design', 'See the network plan'],
    coax: ['Coax link', 'A MoCA adapter carries Ethernet over the coax already in the walls. Swapping the splitters for MoCA-rated ones took downloads from about 50 to about 1000 Mbps.', 'network-cabling-and-diagnostics', 'How I traced it'],
    switch: ['Switch', 'An 8-port TP-Link TL-SG108E in the patch box. It replaced a telephone module and feeds the wall jacks in each room. It supports VLANs, but I haven\'t set them up yet.', 'network-cabling-and-diagnostics', 'The patch box story'],
    beelink: ['Beelink mini PC', 'A second Proxmox host with a Ryzen 5 and 16 GB of RAM, reserved for game servers. None are running on it right now.', 'hardware-and-virtualization', 'More on the hardware'],
    p710: ['ThinkStation P710', 'The main Proxmox host, with 64 GB of RAM. Each service runs in its own container or VM, so I can restore one without touching the others.', 'hardware-and-virtualization', 'More on the hardware'],
    'Caddy': ['Caddy', 'The reverse proxy. It gives each web service its own hostname and valid HTTPS, using one wildcard certificate checked through Cloudflare DNS.', 'secure-remote-access', 'How the certificate works'],
    'Pi-hole': ['Pi-hole', 'Filters DNS with extra blocklists. Only the P710 uses it so far. The rest of the house moves over once OPNsense is in place.', 'self-hosted-services', 'More on the services'],
    'Vaultwarden': ['Vaultwarden', 'My own password manager. It is backed up every night, but I haven\'t tested restoring it yet.', 'self-hosted-services', 'More on the services'],
    'Homepage': ['Homepage', 'The start page, with links to both hosts and status dots for the main services. It runs in Docker, inside its own VM.', 'self-hosted-services', 'See the start page'],
    'Grafana': ['Grafana', 'Draws the metrics that Prometheus collects from both hosts, on one page. It also has a rule for any disk that goes over 85%.', 'monitoring-and-alerting', 'How the monitoring works'],
    'Uptime Kuma': ['Uptime Kuma', 'Checks whether the main services answer and when certificates expire. It sends a Discord alert when something goes down.', 'monitoring-and-alerting', 'How the alerts work'],
    'Loki': ['Loki', 'Stores the P710\'s logs, so I can read them beside the graphs in Grafana.', 'monitoring-and-alerting', 'How the monitoring works'],
    'Backups': ['Backups', 'Proxmox Backup Server saves the guests every night at 2 AM, then copies them to a second disk. I tested a restore with Pi-hole.', 'backup-and-recovery', 'How I tested it'],
  };

  // step: [title, text, lit parts, lit edges, parts that are off]
  const all = ['p710', ...tiles];
  const scenarios = [
    ['Connect from away', 'secure-remote-access', [
      ['I open my password manager on my phone', 'I\'m away from home, so the phone connects through Tailscale. The traffic is encrypted.', ['internet'], []],
      ['It comes in without an open port', 'The router has no port forwarded to any service. The connection crosses it, the coax and the switch to reach the P710.', ['internet', 'router', 'coax', 'switch', 'p710'], ['isp', 'coax', 'lan']],
      ['Caddy answers', 'The P710 passes the request to Caddy, which picks the service by hostname and serves it over HTTPS.', ['p710', 'Caddy'], ['lan']],
      ['Vaultwarden opens', 'The password manager loads as if I were at home, and nothing was exposed to the internet.', ['p710', 'Caddy', 'Vaultwarden'], []],
    ]],
    ['Nightly backup', 'backup-and-recovery', [
      ['2 AM: the backup starts', 'Proxmox Backup Server saves the containers and VMs on the P710. This is the spike on the dashboard below.', all, []],
      ['A second copy is made', 'A sync job copies the backups to a separate disk, so they aren\'t held on only one.', ['p710', 'Backups'], []],
      ['Discord gets the result', 'The backup server sends its job notifications to Discord. I have tested that path.', ['p710', 'Backups', 'switch', 'coax', 'router', 'internet'], ['lan', 'coax', 'isp']],
      ['What\'s still missing', 'Both copies are inside the P710. A backup outside this machine is on my list.', ['p710', 'Backups'], []],
    ]],
    ['Unplug the P710', 'monitoring-and-alerting', [
      ['Every service stops', 'All eight services here run on this one machine. Remote access stops too, because Tailscale runs on it.', all, [], all],
      ['The house stays online', 'The router still handles routing, DHCP and WiFi, and only the P710 uses Pi-hole for DNS. The Beelink keeps running.', ['internet', 'router', 'coax', 'switch', 'beelink'], ['isp', 'coax', 'bee'], all],
      ['No alert goes out', 'The monitoring runs on the machine that just stopped, so nothing is left to tell me. That is a gap I know about.', ['Grafana', 'Uptime Kuma', 'Loki'], [], all],
      ['What would fix it', 'An off-machine backup is on the list of next work. The alerts need something watching from outside the P710.', ['p710', 'Backups'], [], all],
    ]],
  ];

  const cases = [
    ['Package installs crawl', 'Installing packages in one container takes far longer than it should.',
      ['It only happens on the storage pool that sits on a single SSD.', 'zpool iostat points at synchronous writes.'],
      [['The package mirror is slow', 'A slow mirror would affect every pool, not one.'], ['The disk is slow at synchronous writes'], ['The host is out of memory', 'That would slow every guest on the host.']],
      'I turned sync off for that one dataset during the install, then set it back. A power cut in that window could have lost recent writes.'],
    ['Two machines, one address', 'The Omada controller\'s IP address is in use by something else.',
      ['The container list shows Omada twice.', 'Both configs have the same address.'],
      [['The router handed out a duplicate', 'The address was in the container configs.'], ['A cable is looped into the switch', 'A loop floods the network. It doesn\'t duplicate an address.'], ['The installer was run twice']],
      'I compared the container configs to find the copy. I ended up removing both and lost the controller login with them.'],
    ['New containers can\'t find anything', 'Freshly made containers can\'t resolve any names.',
      ['Only newly created containers have the problem.', 'New containers copy the host\'s DNS settings, and the host runs Tailscale.'],
      [['They copied the wrong DNS settings'], ['The internet is down', 'An outage would hit every container, not only the new ones.'], ['Pi-hole is blocking them', 'The trouble starts earlier, with which DNS server they ask.']],
      'That is the likely cause, though I haven\'t proven it. Setting the DNS servers when I create a container fixed it.'],
    ['The shell freezes mid-install', 'Long installs freeze partway when I run them from my phone.',
      ['The shell is open in the phone\'s browser.', 'Phones suspend tabs that are in the background.'],
      [['The server is overloaded', 'The freeze is on the phone\'s side, not the server\'s.'], ['The phone paused the browser tab'], ['The install needs a reboot', 'A reboot wouldn\'t change what the phone does.']],
      'I run tmux on the host now, so the install keeps going whatever the phone does.'],
  ];

  let mode = -1, step = 0, picked = null;

  const paint = (lit, edges = [], off = []) => {
    svg.classList.toggle('focus', !!lit);
    svg.querySelectorAll('.part').forEach(p => {
      p.classList.toggle('on', !!lit && lit.includes(p.dataset.part));
      p.classList.toggle('off', off.includes(p.dataset.part));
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
        : '<h2>Tap anything in the drawing</h2><p>Each device and service opens a short note on what it does and why it\'s there.</p>';
      return;
    }
    svg.classList.remove('pick');
    const [, dir, steps] = scenarios[mode];
    const [title, text, lit, edges, off] = steps[step];
    paint(lit, edges, off);
    $('panel').innerHTML = `<h2>${title}</h2><p>${text}</p>
      <div class="steps"><button id="back"${step ? '' : ' disabled'}>Back</button>
      <button id="next">${step < steps.length - 1 ? 'Next' : 'Start again'}</button><span>Step ${step + 1} of ${steps.length}</span></div>
      ${step === steps.length - 1 ? link(dir, 'Read the full write-up') : ''}`;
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

  $('quiz').innerHTML = cases.map(([title, text, , picks]) => `<div class="case"><h3>${title}</h3><p>${text}</p>
    <div class="picks">${picks.map(p => `<button>${p[0]}</button>`).join('')}</div>
    <div class="out" aria-live="polite"></div><button class="clue">Give me a clue</button></div>`).join('');
  [...$('quiz').children].forEach((el, c) => {
    const [, , clues, picks, answer] = cases[c];
    const out = el.querySelector('.out'), clue = el.querySelector('.clue');
    let shown = 0;
    const say = (text, cls = '') => out.insertAdjacentHTML('beforeend', `<p class="${cls}">${text}</p>`);
    clue.onclick = () => { say(clues[shown++]); clue.hidden = shown === clues.length; };
    el.querySelectorAll('.picks button').forEach((b, i) => b.onclick = () => {
      if (picks[i][1]) { b.disabled = true; b.className = 'wrong'; say(`Not this one. ${picks[i][1]}`); return; }
      el.querySelectorAll('.picks button').forEach(x => x.disabled = true);
      b.className = 'right'; clue.hidden = true;
      out.innerHTML = '';
      say(`That's it. ${answer}`, 'answer');
      out.insertAdjacentHTML('beforeend', link('linux-and-proxmox-troubleshooting', 'Read the write-up'));
    });
  });

  $('faults').hidden = false;
  render();
}
