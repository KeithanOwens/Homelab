# Homelab

My homelab: two Proxmox hosts, with self-hosted DNS filtering, a password manager, HTTPS, monitoring and backups. I'm documenting how I built and troubleshot it, from the physical wiring up through the services running on top of it.

![Proxmox](https://img.shields.io/badge/Proxmox-E57000?logo=proxmox&logoColor=white)
![Tailscale](https://img.shields.io/badge/Tailscale-242424?logo=tailscale&logoColor=white)
![Caddy](https://img.shields.io/badge/Caddy-1F88C0?logo=caddy&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-F46800?logo=grafana&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?logo=prometheus&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

## Skills

### Networking

| Skill | What I set up or solved |
|---|---|
| [Network cabling and diagnostics](network-cabling-and-diagnostics/README.md) | Got dead Ethernet jacks working and fixed slow MoCA speeds in a rental |
| [Network design](network-design/README.md) | Mapped my current network and planned an OPNsense and VLAN migration |
| [Secure remote access and HTTPS](secure-remote-access/README.md) | Tailscale access and a wildcard certificate, with no inbound ports |

### Servers and virtualization

| Skill | What I set up or solved |
|---|---|
| [Hardware and virtualization](hardware-and-virtualization/README.md) | Two Proxmox hosts, each with its own role |
| [Self-hosted services](self-hosted-services/README.md) | DNS filtering, password manager, reverse proxy and dashboard |

### Operations

| Skill | What I set up or solved |
|---|---|
| [Backup and recovery](backup-and-recovery/README.md) | Nightly backups, a second copy and a tested restore |
| [Monitoring and alerting](monitoring-and-alerting/README.md) | Metrics, logs and uptime checks with Discord alerts |
| [Linux and Proxmox troubleshooting](linux-and-proxmox-troubleshooting/README.md) | Real faults, written up as symptom, cause and fix |
| [Config backup scripting](self-hosted-services/collect.sh) | Copies configs to a private repo and stops on a possible secret |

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

## What's next

- An off-machine backup. Every backup copy is still inside one machine today.
- Access points, managed with Omada.
- OPNsense with VLANs, planned on a separate small box.
- Home Assistant, parked until there are devices for it.
