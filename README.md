# Homelab

My homelab: two Proxmox hosts, with self-hosted DNS filtering, a password manager, HTTPS, monitoring and backups. I'm documenting how I built and troubleshot it, from the physical wiring up through the services running on top of it.

![Proxmox](https://img.shields.io/badge/Proxmox-E57000?logo=proxmox&logoColor=white)
![Tailscale](https://img.shields.io/badge/Tailscale-242424?logo=tailscale&logoColor=white)
![Caddy](https://img.shields.io/badge/Caddy-1F88C0?logo=caddy&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-F46800?logo=grafana&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?logo=prometheus&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

## What this shows

- **Physical layer troubleshooting:** traced [dead Ethernet jacks](01-the-problem/internet-setup-and-solution.md) to a telephone module, then slow speeds to a coax splitter.
- **Virtualization:** run [self-hosted services](04-services/services-overview.md) in Proxmox containers and a VM.
- **Remote access and HTTPS:** set up [Tailscale and a wildcard certificate](05-remote-access-and-https/remote-access-and-https.md) with no inbound ports for any service.
- **Backup and recovery:** schedule backups and [test a restore](06-backups/backups.md).
- **Monitoring:** collect metrics and logs, and [send alerts to Discord](07-monitoring/monitoring.md).
- **Problem solving:** record [symptom, cause and fix](08-troubleshooting/troubleshooting-log.md).

## Architecture

```mermaid
flowchart TD
    net(("Internet")) --> gw["Xfinity XB10<br/>router, DHCP, WiFi"]
    gw --> sw["TP-Link switch"]
    sw --> p710
    remote["Phone or laptop"] -.->|Tailscale| p710
    subgraph p710["ThinkStation P710: Proxmox VE"]
        core["Pi-hole, Caddy,<br/>Vaultwarden, Homepage"]
        ops["Monitoring and backups"]
        pdm["Datacenter Manager"]
    end
    pdm -.->|"shown in one view"| bee["Beelink mini PC: Proxmox VE<br/>reserved for game servers"]
```

## Contents

| Page | What's in it |
|---|---|
| [01 Internet setup](01-the-problem/internet-setup-and-solution.md) | Wiring and MoCA fix at a rental |
| [02 Hardware](02-hardware/hardware-overview.md) | The machines and network gear |
| [03 Network](03-network-foundation/network-topology.md) | Current layout and planned changes |
| [04 Services](04-services/services-overview.md) | What runs and why |
| [Script: collect.sh](04-services/collect.sh) | Copies configs to a private repo and stops on a possible secret |
| [05 Remote access and HTTPS](05-remote-access-and-https/remote-access-and-https.md) | Tailscale, Caddy and certificates |
| [06 Backups](06-backups/backups.md) | Schedule, restore test and open gaps |
| [07 Monitoring](07-monitoring/monitoring.md) | Metrics, logs, uptime checks and alerts |
| [08 Troubleshooting](08-troubleshooting/troubleshooting-log.md) | Problems I hit and how I handled them |

## What's next

- An off-machine backup. Every backup copy is still inside one machine today.
- Access points, managed with Omada.
- OPNsense with VLANs, planned on a separate small box.
- Home Assistant, parked until there are devices for it.

Start reading: [01 Internet setup](01-the-problem/internet-setup-and-solution.md)
