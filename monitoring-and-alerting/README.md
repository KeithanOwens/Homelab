# Monitoring and Alerting

**Skills:** Prometheus, Grafana, Loki, uptime checks, Discord alerts

This page covers what each tool does, where the alerts go, and which of those alert paths I have tested.

## What each tool does

| Tool | What it does for me |
|---|---|
| Prometheus | Collects metrics from the host and Proxmox |
| Alloy | Ships host logs to Loki |
| Loki | Stores those logs |
| Grafana | Dashboards for the host and Proxmox, plus a disk alert |
| Uptime Kuma | Watches every service and certificate expiry |

Prometheus, Loki, Alloy and Grafana are installed as native packages in an LXC, without Docker. Uptime Kuma is also an LXC.

## How it fits together

```mermaid
flowchart LR
    host["Host and Proxmox"] -->|metrics| prom["Prometheus"]
    host -->|host logs| alloy["Alloy"]
    alloy --> loki["Loki"]
    prom --> graf["Grafana"]
    loki --> graf
    kuma["Uptime Kuma"] -->|checks| svc["Services and certificates"]
    graf -->|disk alert| discord["Discord"]
    kuma -->|down alerts| discord
    pve["Proxmox"] -->|warnings and errors| discord
    pbs["Backup Server"] -->|job notifications| discord
```

## Where the alerts go

My alerts go to Discord. There are four sources:

- **Uptime Kuma** sends an alert when something is down.
- **Proxmox** sends its warnings and errors.
- **Proxmox Backup Server** sends job notifications.
- **Grafana** has a rule for a disk going over 85%.

Not every alert comes through one tool. Kuma answers "is it up?", Proxmox and the Backup Server report on themselves, and Grafana watches disk usage.

## What I tested

A configured alert and a working alert are not the same thing, so I am listing them separately.

| Alert path | Tested? |
|---|---|
| Uptime Kuma to Discord | Yes |
| Proxmox to Discord | Yes |
| Backup Server to Discord | Yes |
| Grafana disk rule to Discord | Not yet |

Details of the nightly backups and sync, including what they do not protect against yet, are on the [backups page](../backup-and-recovery/README.md).

---

[All skills](../README.md) | Next: [Linux and Proxmox Troubleshooting](../linux-and-proxmox-troubleshooting/README.md)
