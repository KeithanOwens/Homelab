# Self-Hosted Services

**Skills:** LXC containers, Docker in a VM, DNS filtering, reverse proxy, ZFS storage

A homelab with two separate Proxmox hosts, a Lenovo P710 workstation and a Beelink mini PC, running self-hosted DNS, password management, monitoring and backups. Remote access is through Tailscale, so no service needs a port opened to the internet.

## Architecture

```mermaid
flowchart LR
    remote[Phone or laptop] -.->|Tailscale| p710
    lan[Home devices] --> p710
    subgraph p710[P710: Proxmox VE]
        caddy[Caddy: HTTPS reverse proxy]
        apps[Vaultwarden, Homepage]
        dns[Pi-hole]
        mon[Prometheus, Loki, Alloy, Grafana, Uptime Kuma]
        pbs[Proxmox Backup Server]
        pdm[Datacenter Manager]
        ans[Ansible]
        caddy --> apps
        caddy --> dns
        caddy --> mon
        caddy --> pbs
        caddy --> pdm
    end
    pdm -.-> beelink[Beelink: Proxmox VE, reserved for game servers]
    mon -->|alerts| discord[Discord]
    pbs -->|alerts| discord

    classDef net fill:#475569,stroke:#94A3B8,color:#FFFFFF,rx:8,ry:8
    classDef edge fill:#1D4ED8,stroke:#93C5FD,color:#FFFFFF,rx:8,ry:8
    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    classDef mon fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF,rx:8,ry:8
    classDef store fill:#B45309,stroke:#FCD34D,color:#FFFFFF,rx:8,ry:8
    classDef alert fill:#BE185D,stroke:#F9A8D4,color:#FFFFFF,rx:8,ry:8
    class remote,lan net
    class caddy edge
    class apps,dns app
    class mon,pdm,ans mon
    class pbs store
    class discord alert
    class beelink app
    style p710 fill:#64748B1F,stroke:#64748B,rx:10,ry:10
    linkStyle default stroke:#8B949E,stroke-width:1.5px
```

## Services

| Service | Type | Purpose |
|---|---|---|
| Pi-hole | LXC | DNS filtering, used by the P710 so far |
| Caddy | LXC | Reverse proxy with a wildcard certificate |
| Vaultwarden | LXC | Password manager |
| Uptime Kuma | LXC | Availability and certificate expiry checks |
| Prometheus, Loki, Alloy, Grafana | LXC | Metrics, logs, dashboards, disk alerts |
| Proxmox Backup Server | LXC | Deduplicated backups |
| Homepage | Docker in a VM | Dashboard |
| Proxmox Datacenter Manager | LXC | One view of both hosts |
| Ansible | LXC | Checks and patches the hosts and guests |

## The dashboard

![Homepage dashboard with groups for hosts, network, monitoring, apps and links, and green status dots beside the services](homepage-dashboard.jpg)

Homepage is where I start. It links to both hosts and the main services, and a green dot means the service answered its last check.

## Design decisions

- **No inbound ports needed.** Tailscale with a subnet router provides remote access. See [Secure remote access and HTTPS](../secure-remote-access/README.md).
- **Valid HTTPS internally.** Caddy gets a wildcard certificate through the Cloudflare DNS-01 challenge, so nothing has to be reachable from outside. The API token is scoped to one zone.
- **Docker runs in a VM, not in LXC**, to avoid container runtime breakage from nesting.
- **Storage by importance.** Core services sit on a ZFS mirror (`local-zfs`), replaceable guests on a single SSD (`fast`), and backups on two more pools (`tank`, copied to `scratch`).
- **Backups.** Nightly to Proxmox Backup Server, plus a nightly copy to a second datastore on a separate disk. See [Backup and recovery](../backup-and-recovery/README.md).
- **Monitoring.** Metrics, logs and alerts. See [Monitoring and alerting](../monitoring-and-alerting/README.md).
- **Patching.** Ansible patches the guests one at a time. See [Patch management](../patch-management/README.md).
- **Configs in Git.** [`collect.sh`](collect.sh) copies configs from the P710 and its main guests into a private repo, and stops if it finds a common password or key format.

## Problems solved

- **New containers could not resolve DNS.** Fixed by setting nameservers explicitly at creation.
- **A source build of Vaultwarden failed.** Switched to the packaged Alpine build.
- **Package installs crawled on one pool.** Disk statistics pointed to slow synchronous writes on a budget SSD. I turned sync off on that one container's dataset during the install, then set it back.
- **A duplicate container took the same IP address.** An install script had been run twice. Comparing the container configs exposed it, and I removed both copies.

Full write-ups are on the [Linux and Proxmox troubleshooting](../linux-and-proxmox-troubleshooting/README.md) page.

## About this page

The real configs and internal addresses stay in a private repo. I used AI assistance for planning, scripting and documentation, and ran the build on my own hardware.

---

[All skills](../README.md) | Next: [Backup and Recovery](../backup-and-recovery/README.md)
