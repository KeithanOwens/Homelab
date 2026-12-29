# Hardware and Virtualization

**Skills:** Proxmox VE, choosing and assigning hardware, containers and VMs

This is what's actually running my homelab and home network right now.

| Component | Role |
|---|---|
| Lenovo ThinkStation P710 | Proxmox host, runs the core self-hosted services |
| Beelink EQR6 | Proxmox host, reserved for game servers |
| Xfinity XB10 Gateway | Modem/router (stock mode) |
| TP-Link TL-SG108E | Easy Smart switch with VLAN support (not configured yet), distributes Ethernet to each room |
| MoCA Adapter + Amphenol MoCA 2.5 Splitters | Bridges Ethernet over coax between rooms |
| GL.iNet Comet PoE KVM | Remote console access |
| UPS | Battery backup |

---

## Lenovo ThinkStation P710
This is the main box my core services run on. It has 64 GB of RAM and a ZFS mirror of two SSDs for boot and core services, a single SSD for guests that are easy to replace, and two separate pools for backups. It's running **Proxmox VE** as the hypervisor, and each core service lives on it as its own isolated container or VM instead of being spread across separate machines:

- Pi-hole, with extra HaGeZi blocklists
- Caddy, with a wildcard certificate validated through Cloudflare DNS (DNS-01)
- Vaultwarden (packaged Alpine build)
- Uptime Kuma
- Prometheus, Loki, Alloy and Grafana (native packages, no Docker)
- Proxmox Backup Server
- Proxmox Datacenter Manager
- Ansible, for checking and patching the other machines
- Homepage dashboard (Docker inside a Debian 13 VM)

I picked this route because it lets me experiment with new services with much less risk of breaking the others, and I can back up, restore or rebuild each one on its own.

## Beelink EQR6
A Ryzen 5 6600H mini PC with 16 GB of soldered RAM and a 500 GB NVMe drive, plugged straight into the XB10. It also runs Proxmox VE 9, but it isn't clustered with the P710. Proxmox Datacenter Manager on the P710 shows both hosts in one place.

I reserved it for game servers. No game server is running on it right now. Crafty, the panel I manage Minecraft servers with, is installed and ready for the next one. The world from the last server is saved.

## Xfinity XB10 gateway
This is the ISP-provided modem/router combo, currently running in its **normal stock mode**. It's handling routing, DHCP, and WiFi for the whole house right now.

> This is a known limitation. It means the ISP's hardware is making the routing decisions instead of me, which is exactly why I plan to replace its routing role with OPNsense.

## TP-Link TL-SG108E switch
An Easy Smart 8-port switch that supports 802.1Q VLANs. It takes the Ethernet signal coming out of my MoCA adapter and fans it out to the wall jacks in each room through the patch box. I haven't configured VLANs yet.

These jacks were originally wired into a telephone input module that couldn't pass Ethernet at all, so swapping in this switch was part of actually getting wired internet working around the apartment. Full story: [Network cabling and diagnostics](../network-cabling-and-diagnostics/README.md).

## MoCA adapter + Amphenol MoCA 2.5 splitters
Since my router and the patch box are in different rooms, I use a **MoCA adapter** to send an Ethernet signal over the existing coax wiring instead of running new cable through the walls.

The splitters matter more than I expected here:

- The original splitters could technically pass the right frequency range **on paper**
- They weren't actually rated for MoCA
- That mismatch was quietly killing a lot of throughput
- Swapping to **Amphenol** splitters that are properly MoCA-rated fixed it

---

## Planned additions
*Not part of the current setup yet:*

- [ ] Access points via Omada controller (two TP-Link Omada PoE access points are owned but not set up; the controller will be reinstalled then)
- [ ] OPNsense box: a small fanless Intel N5105 machine with four 2.5G Intel ports, running bare metal (planned, not built yet)

---

[All skills](../README.md) | Next: [Self-Hosted Services](../self-hosted-services/README.md)
