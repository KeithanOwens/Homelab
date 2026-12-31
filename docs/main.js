{
  const repo = 'https://github.com/KeithanOwens/homelab/blob/main/';

  // [name, color, plain label]
  const bays = [
    ['Caddy', 'net', 'Secure web'], ['Pi-hole', 'app', 'Ad blocking'],
    ['Vaultwarden', 'app', 'Passwords'], ['Homepage', 'app', 'Start page'],
    ['Grafana', 'mon', 'Dashboards'], ['Uptime Kuma', 'mon', 'Status'],
    ['Loki', 'mon', 'Logs'], ['Backups', 'store', 'Backups'],
  ];
  document.getElementById('bays').innerHTML = bays.map(([name, kind, label], i) => {
    const x = 250 + (i % 2) * 132, y = 368 + Math.floor(i / 2) * 68;
    return `<g class="part" data-part="${name}" role="button" tabindex="0" aria-label="${label}"><rect class="tile" x="${x}" y="${y}" width="126" height="60" rx="6" fill="#0d1018"/>
      <rect class="${kind}" x="${x}" y="${y + 18}" width="4" height="24" rx="2"/>
      <circle class="led" cx="${x + 116}" cy="${y + 11}" r="3.5"/>
      <text class="s label" x="${x + 13}" y="${y + 27}">${label}</text>
      <text class="tool" x="${x + 13}" y="${y + 46}">${name === 'Backups' ? 'Proxmox Backup' : name}</text></g>`;
  }).join('');

  const groups = [
    ['Networking', [
      ['network-cabling-and-diagnostics', 'Network cabling and diagnostics', 'How I got dead network jacks working'],
      ['network-design', 'Network design', 'How everything connects today, and what I plan to change'],
      ['secure-remote-access', 'Secure remote access', 'Getting in from anywhere without opening my network to the internet'],
    ]],
    ['Servers', [
      ['hardware-and-virtualization', 'Hardware and virtualization', 'The two servers and what each one is for'],
      ['self-hosted-services', 'Self-hosted services', 'The apps I run myself, such as my password manager'],
    ]],
    ['Keeping it running', [
      ['backup-and-recovery', 'Backup and recovery', 'Nightly backups, and a test that one really restores'],
      ['monitoring-and-alerting', 'Monitoring and alerting', 'How I find out when something breaks'],
      ['patch-management', 'Updates with Ansible', 'How I check and update 11 machines from one place'],
      ['linux-and-proxmox-troubleshooting', 'Troubleshooting', 'Real problems, what caused them and how I got past them'],
    ]],
  ];
  document.getElementById('list').innerHTML = groups.map(([title, items]) =>
    `<div><h3>${title}</h3>${items.map(([dir, name, text]) =>
      `<a href="${repo}${dir}/README.md"><b>${name}</b><span>${text}</span></a>`).join('')}</div>`).join('');
}
