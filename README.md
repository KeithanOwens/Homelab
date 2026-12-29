# Homelab

My homelab: two Proxmox hosts, with self-hosted DNS filtering, a password manager, HTTPS, monitoring and backups. I'm documenting how I built and troubleshot it, from the physical wiring up through the services running on top of it.

![Proxmox](https://img.shields.io/badge/Proxmox-E57000?logo=proxmox&logoColor=white)
![Tailscale](https://img.shields.io/badge/Tailscale-242424?logo=tailscale&logoColor=white)
![Caddy](https://img.shields.io/badge/Caddy-1F88C0?logo=caddy&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-F46800?logo=grafana&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?logo=prometheus&logoColor=white)
![Ansible](https://img.shields.io/badge/Ansible-EE0000?logo=ansible&logoColor=white)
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
| [Patch management with Ansible](patch-management/README.md) | One place to check and patch 11 machines, with a report to Discord |
| [Linux and Proxmox troubleshooting](linux-and-proxmox-troubleshooting/README.md) | Real faults, written up as symptom, cause and fix |
| [Config backup scripting](self-hosted-services/collect.sh) | Copies configs to a private repo and stops on common password and key formats |

## Dashboard

[![Grafana dashboard showing service status, CPU, memory, storage and network for both hosts](monitoring-and-alerting/grafana-overview.jpg)](monitoring-and-alerting/README.md)

Both hosts and the main services on one page. How it works is on the [monitoring page](monitoring-and-alerting/README.md).

## Architecture

Blue is networking, teal is services and hosts, purple is monitoring and management, amber is backups, pink is Discord alerts, and gray is anything outside the lab. A dashed outline means planned or not set up yet. The diagrams on the other pages use the same colors.

```mermaid
flowchart TD
    net(("Internet")) --> gw["Xfinity XB10<br/>router, DHCP, WiFi"]
    gw -->|"MoCA over coax"| sw["TP-Link switch"]
    gw --> bee
    sw --> p710
    remote["Phone or laptop"] -.->|Tailscale| p710
    subgraph p710["ThinkStation P710: Proxmox VE"]
        proxy["Caddy"]
        core["Pi-hole, Vaultwarden,<br/>Homepage"]
        ops["Monitoring"]
        bk["Backups"]
        pdm["Datacenter Manager"]
        ans["Ansible"]
    end
    pdm -.->|"shown in one view"| bee["Beelink: Proxmox VE<br/>reserved for game servers"]

    classDef net fill:#475569,stroke:#94A3B8,color:#FFFFFF,rx:8,ry:8
    classDef edge fill:#1D4ED8,stroke:#93C5FD,color:#FFFFFF,rx:8,ry:8
    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    classDef mon fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF,rx:8,ry:8
    classDef store fill:#B45309,stroke:#FCD34D,color:#FFFFFF,rx:8,ry:8
    class net,remote net
    class gw,sw,proxy edge
    class core app
    class ops,pdm,ans mon
    class bk store
    class bee app
    style p710 fill:#64748B1F,stroke:#64748B,rx:10,ry:10
    linkStyle default stroke:#8B949E,stroke-width:1.5px
```

## What's next

- Access points, managed with Omada.
- OPNsense with VLANs, planned on a separate small box. The rest of the house moves to Pi-hole then.
- An off-machine backup. Every backup copy is still inside one machine today.
- Home Assistant, parked until there are devices for it.
