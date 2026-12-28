# Services

A two-node Proxmox homelab built on a Lenovo P710 workstation and a Beelink mini PC, running self-hosted DNS, password management, monitoring and backups. Remote access is through Tailscale, so no service needs a port opened to the internet.

## Architecture

```mermaid
flowchart LR
    remote[Phone or laptop] -->|Tailscale| p710
    lan[Home devices] --> p710
    subgraph p710[P710: Proxmox VE]
        caddy[Caddy: HTTPS reverse proxy]
        apps[Vaultwarden, Homepage]
        dns[Pi-hole]
        mon[Prometheus, Loki, Grafana, Uptime Kuma]
        pbs[Proxmox Backup Server]
        pdm[Datacenter Manager]
        caddy --> apps
        caddy --> dns
        caddy --> mon
        caddy --> pbs
    end
    pdm --> beelink[Beelink: Proxmox VE, game server host]
    mon -->|alerts| discord[Discord]
    pbs -->|alerts| discord
```

## Services

| Service | Type | Purpose |
|---|---|---|
| Pi-hole | LXC | DNS filtering |
| Caddy | LXC | Reverse proxy with a wildcard certificate |
| Vaultwarden | LXC | Password manager |
| Uptime Kuma | LXC | Availability and certificate expiry checks |
| Prometheus, Loki, Alloy, Grafana | LXC | Metrics, logs, dashboards, disk alerts |
| Proxmox Backup Server | LXC | Deduplicated backups |
| Homepage | Docker in a VM | Dashboard |
| Proxmox Datacenter Manager | LXC | One view of both hosts |

## Design decisions

- **No inbound ports needed.** Tailscale with a subnet router provides remote access.
- **Valid HTTPS internally.** Caddy gets a wildcard certificate through the Cloudflare DNS-01 challenge, so nothing has to be reachable from outside. The API token is scoped to one zone.
- **Docker runs in a VM, not in LXC**, to avoid container runtime breakage from nesting.
- **Storage by importance.** Core services sit on a ZFS mirror; replaceable guests sit on a single SSD.
- **Backups.** Nightly to Proxmox Backup Server, then a nightly sync to a second datastore on a separate disk. I tested a restore by bringing a container back under a spare ID with its network link down, so it could not clash with the live one.
- **Configs in Git.** [`collect.sh`](collect.sh) copies configs from the host and guests into a private repo, and stops if it finds what looks like a secret.

## Problems solved

- **New containers could not resolve DNS.** Setting nameservers explicitly at creation fixed it. The likely cause was the host's Tailscale resolver being inherited.
- **A source build of Vaultwarden failed.** Switched to the packaged Alpine build.
- **Package installs crawled on one pool.** Disk statistics pointed to slow synchronous writes on a budget SSD.
- **A duplicate container took the same IP address.** An install script had been run twice. Comparing the container configs exposed it, and removing the duplicate cleared the conflict.

## About this page

The real configs, domain and addresses stay in a private repo. I used AI assistance for planning, scripting and documentation, and ran the build on my own hardware.
