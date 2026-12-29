# Patch Management with Ansible

**Skills:** Ansible playbooks and inventory, Linux patching, rollback planning, scheduled reporting

One small container on the P710 checks my machines for updates and patches them with Ansible. It covers 11 machines: both Proxmox hosts, eight Debian guests (including the Ansible container itself) and one Alpine guest.

## How it fits together

```mermaid
flowchart LR
    ctl["Ansible container"] -->|"patch.yml, run by hand"| guests["Debian and Alpine guests"]
    ctl -->|"single commands, run by hand"| hosts["Both Proxmox hosts"]
    ctl -->|"report.yml, scheduled weekly"| discord["Discord"]

    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    classDef mon fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF,rx:8,ry:8
    classDef alert fill:#BE185D,stroke:#F9A8D4,color:#FFFFFF,rx:8,ry:8
    class ctl mon
    class guests,hosts app
    class discord alert
    linkStyle default stroke:#8B949E,stroke-width:1.5px
```

| File | What it does |
|---|---|
| [`check.yml`](check.yml) | Lists pending updates and failed services on the Debian guests. Installs nothing. |
| [`patch.yml`](patch.yml) | Patches the guests. Debian guests go one at a time, and a failed upgrade or service stops the run. Never reboots. |
| [`report.yml`](report.yml) | Posts one line per machine to Discord: up to date, updates pending, reboot needed or check failed. Installs nothing. |
| [`inventory.example.ini`](inventory.example.ini) | The machine groups, with placeholder addresses. |
| [`ansible.cfg`](ansible.cfg) | Points Ansible at the inventory and accepts new SSH host keys on first contact. |

## My patching routine

1. Read the report to see what is pending.
2. Check that the upgrade won't remove any packages.
3. Take a snapshot of each guest I'm about to patch.
4. Run `patch.yml` inside `tmux`, so a dropped connection can't hide the run.
5. Restart the guest so its services load the new libraries.
6. Check that Uptime Kuma is all green.
7. Delete the snapshots once everything has settled.

The Proxmox hosts are separate. `patch.yml` never touches them, because a new kernel needs a reboot, and rebooting the P710 takes down everything on it, including Ansible.

## The first round

On 2026-12-29 I brought all 11 machines up to date:

- I started with the monitoring container, because a problem there would only cost me dashboards for a while.
- After patching the backup server, I ran a real backup to prove it still worked.
- Before rebooting the P710, I checked that both boot drives had the new kernel, with the previous one still there as a fallback.
- Both hosts came back on the new kernel, and every guest on the P710 was running again after its reboot.

Some machines, such as the password manager, had nothing pending.

## Problems along the way

- Two Proxmox products failed every update check because of a repository that needs a subscription.
- ZFS services showed as failed inside containers where they can't run.
- I closed the window in the middle of an upgrade and lost sight of it.

Causes and fixes are on the [troubleshooting page](../linux-and-proxmox-troubleshooting/README.md).

## Why I set it up this way

**Reports are automatic, patching is not.** I want to be there when something changes, so I can roll it back.

**One machine at a time.** If an update breaks something, it breaks one guest and the run stops.

**A full upgrade, not a plain `apt upgrade`.** Proxmox packages sometimes need new dependencies, which a plain upgrade holds back.

## What I tested

| Part | Tested? |
|---|---|
| Patching the Debian guests | Yes |
| Patching and rebooting both hosts | Yes |
| Backups after patching the backup server | Yes |
| Report to Discord, run by hand | Yes |
| Report to Discord, on its Saturday schedule | Not yet, first run is due 2027-01-02 |
| Rolling back a snapshot after a bad update | Not yet, I haven't needed to |

## Limits

- **The Ansible container is a high-value target.** Its SSH key gives it root access to every machine it manages. The key and the Discord webhook stay out of Git.
- **Some things still need their own updates:** Docker images, Pi-hole itself and the game server container on the Beelink.

---

[All skills](../README.md) | Next: [Linux and Proxmox Troubleshooting](../linux-and-proxmox-troubleshooting/README.md)
