# Monitoring and Alerting

**Skills:** Prometheus, Grafana, Loki, uptime checks, Discord alerts

This page covers what each tool does, where the alerts go, and which of those alert paths I have tested.

## What each tool does

| Tool | What it does for me |
|---|---|
| Prometheus | Collects metrics from both hosts, Proxmox and Uptime Kuma |
| Alloy | Ships logs from the P710 to Loki |
| Loki | Stores those logs |
| Grafana | Dashboards for the hosts, guests and services, plus a disk alert |
| Uptime Kuma | Checks the main services and certificate expiry |

Prometheus, Loki, Alloy and Grafana are installed as native packages in an LXC, without Docker. Uptime Kuma is also an LXC.

## How it fits together

```mermaid
flowchart LR
    host["P710 and Proxmox"] -->|metrics| prom["Prometheus"]
    bee["Beelink"] -->|metrics| prom
    host -->|host logs| alloy["Alloy"]
    alloy --> loki["Loki"]
    prom --> graf["Grafana"]
    loki --> graf
    kuma["Uptime Kuma"] -->|service status| prom
    kuma -->|checks| svc["Services and certificates"]
    graf -->|disk alert| discord["Discord"]
    kuma -->|down alerts| discord
    host -->|warnings and errors| discord
    pbs["Backup Server"] -->|job notifications| discord

    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    classDef mon fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF,rx:8,ry:8
    classDef store fill:#B45309,stroke:#FCD34D,color:#FFFFFF,rx:8,ry:8
    classDef alert fill:#BE185D,stroke:#F9A8D4,color:#FFFFFF,rx:8,ry:8
    class host,bee app
    class prom,alloy,loki,graf,kuma mon
    class svc app
    class pbs store
    class discord alert
    linkStyle default stroke:#8B949E,stroke-width:1.5px
```

## The overview dashboard

![Grafana dashboard with service status, CPU, memory and uptime for two hosts, graphs for each guest, storage use, network traffic and log volume](grafana-overview.jpg)

One page for both hosts and the main services, over 24 hours. In the top row, blue is the P710 and purple is the Beelink. Green means up, and amber or red only appear when something needs attention. A few things show up in this one:

- **The nightly backup.** The spike at 2 AM on the network graph is the backup job, and CPU use rises at the same time.
- **The duplicate container.** Omada is listed twice because its installer had been run twice. Memory use drops where I removed both copies. The full story is on the [troubleshooting page](../linux-and-proxmox-troubleshooting/README.md).
- **New data.** The service status lines are short because I connected Uptime Kuma to Prometheus on 2026-12-28, the day of the screenshot.

The dashboard file is here if you want to import it: [homelab-overview.json](homelab-overview.json). Change the data sources and labels to match your own setup.

## Where the alerts go

My alerts go to Discord, along with the [update report from Ansible](../patch-management/README.md). There are four sources:

- **Uptime Kuma** sends an alert when something is down.
- **Proxmox** sends its warnings and errors.
- **Proxmox Backup Server** sends job notifications.
- **Grafana** has a rule for a disk going over 85%.

Not every alert comes through one tool. Kuma answers "is it up?", Proxmox and the Backup Server report on themselves, and Grafana watches disk usage.

**One gap:** all of this runs on the P710. If that machine goes down, nothing is left to send an alert.

## What I tested

A configured alert and a working alert are not the same thing, so I am listing them separately.

| Alert path | Tested? |
|---|---|
| Uptime Kuma to Discord | Yes |
| Proxmox to Discord | Yes |
| Backup Server to Discord | Yes |
| Grafana disk rule to Discord | Yes, on 2026-12-29 |

Details of the nightly backups and sync, including what they do not protect against yet, are on the [backups page](../backup-and-recovery/README.md).

---

[All skills](../README.md) | Next: [Patch Management with Ansible](../patch-management/README.md)
