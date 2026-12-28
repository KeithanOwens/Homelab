{
  const repo = 'https://github.com/KeithanOwens/homelab/blob/main/';

  const bays = [
    ['Caddy', 'net'], ['Pi-hole', 'app'],
    ['Vaultwarden', 'app'], ['Homepage', 'app'],
    ['Grafana', 'mon'], ['Uptime Kuma', 'mon'],
    ['Loki', 'mon'], ['Backups', 'store'],
  ];
  document.getElementById('bays').innerHTML = bays.map(([name, kind], i) => {
    const x = 258 + (i % 2) * 132, y = 310 + Math.floor(i / 2) * 68;
    return `<g class="part" data-part="${name}" role="button" tabindex="0" aria-label="${name}"><rect class="tile" x="${x}" y="${y}" width="126" height="60" rx="6" fill="#0d1018"/>
      <rect class="${kind}" x="${x}" y="${y + 18}" width="4" height="24" rx="2"/>
      <text class="s" x="${x + 13}" y="${y + 36}">${name}</text></g>`;
  }).join('');

  const groups = [
    ['Networking', [
      ['network-cabling-and-diagnostics', 'Network cabling and diagnostics', 'Dead jacks and slow MoCA speeds in a rental'],
      ['network-design', 'Network design', 'The network today, and the OPNsense and VLAN plan'],
      ['secure-remote-access', 'Secure remote access and HTTPS', 'Tailscale and a wildcard certificate, with no inbound ports'],
    ]],
    ['Servers', [
      ['hardware-and-virtualization', 'Hardware and virtualization', 'Two Proxmox hosts, each with its own role'],
      ['self-hosted-services', 'Self-hosted services', 'DNS filtering, passwords, reverse proxy and a start page'],
    ]],
    ['Operations', [
      ['backup-and-recovery', 'Backup and recovery', 'Nightly backups, a second copy and a tested restore'],
      ['monitoring-and-alerting', 'Monitoring and alerting', 'Metrics, logs and uptime checks'],
      ['linux-and-proxmox-troubleshooting', 'Linux and Proxmox troubleshooting', 'Real faults: symptom, cause and fix'],
    ]],
  ];
  document.getElementById('list').innerHTML = groups.map(([title, items]) =>
    `<div><h3>${title}</h3>${items.map(([dir, name, text]) =>
      `<a href="${repo}${dir}/README.md"><b>${name}</b><span>${text}</span></a>`).join('')}</div>`).join('');
}
