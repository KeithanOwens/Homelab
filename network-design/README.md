# Network Design

**Skills:** documenting a network, planning a router migration, planning VLANs

This covers how my home network is actually set up right now, plus what I'm planning to build next. I wanted to keep these separate so this doc always reflects what's actually running, not just what I've researched or started planning.

## Current State

```mermaid
flowchart TD
    ISP[("Internet / ISP")]
    XB10["Xfinity XB10 Gateway
(Stock Router Mode)
Handles routing, DHCP, WiFi"]

    SWITCH["Switch"]

    subgraph HOST["Proxmox Host - ThinkStation P710"]
        direction TB
        PIHOLE["Pi-hole
(DNS filtering)"]
        UPTIME["Uptime Kuma
(service monitoring)"]
        VAULT["Vaultwarden
(password manager)"]
        CADDY["Caddy
(reverse proxy / HTTPS)"]
        MON["Prometheus, Loki,
Alloy, Grafana"]
        PBS["Proxmox Backup Server
(nightly guest backups)"]
        PDM["Proxmox Datacenter Manager"]
        TAILSCALE["Tailscale
(remote VPN access, subnet router)"]

        CADDY --> VAULT
    end

    subgraph BEE["Proxmox Host - Beelink EQR6"]
        direction TB
        GAME["Game servers
(reserved, none running now)"]
    end

    CLIENT["Wired + WiFi Clients"]

    ISP --> XB10
    XB10 --> SWITCH
    SWITCH --> HOST
    PDM -.->|"shown in one view"| BEE
    XB10 -.WiFi.-> CLIENT
    SWITCH --> CLIENT
    REMOTE["Phone or laptop, away from home"] -.encrypted remote access.-> TAILSCALE
```

### What's running and why I set it up this way

**XB10 in stock router mode**
Right now the XB10 is handling all the routing, DHCP, and WiFi itself. It's the ISP's all-in-one gateway, so I haven't swapped it out for my own router yet. It works fine day to day, but it also means the ISP's hardware is making the routing and firewall decisions instead of me, which is the main thing I want to change in the next phase.

**Proxmox running my self-hosted services**
Instead of running a separate machine for every service, I'm using Proxmox on the ThinkStation P710 to run everything as isolated containers/VMs. Right now that includes Pi-hole for network-wide DNS filtering and ad blocking, Uptime Kuma so I actually know when something goes down instead of finding out the hard way, Vaultwarden as my own password manager, Caddy sitting in front of it handling HTTPS, and a Prometheus/Loki/Alloy/Grafana stack for system metrics and logs with alerts sent to Discord. Proxmox Backup Server runs there too, taking the nightly guest backups.

**Beelink EQR6 for game servers**
A second Proxmox VE host, reserved for game servers. It isn't clustered with the P710; Proxmox Datacenter Manager on the P710 shows both hosts in one place. No game server is running on it right now.

**Tailscale for remote access**
The P710 runs Tailscale as a subnet router. This gives me encrypted access into my home network from anywhere without opening ports on the XB10 or exposing anything directly to the internet.

## What's Next: OPNsense

```mermaid
flowchart TD
    ISP[("Internet / ISP")]
    XB10["Xfinity XB10 Gateway
(Bridge Mode, planned)"]

    OPN["OPNsense box
(bare metal, planned)
Intel N5105, four 2.5G ports"]

    SWITCH["Easy Smart Switch
(VLAN-capable, not configured yet)"]

    P710["Proxmox Host - ThinkStation P710"]

    APS["Access Points
(owned, not set up)"]
    CLIENT["Wired + Wireless Clients"]

    ISP --> XB10
    XB10 -->|"WAN"| OPN
    OPN -->|"LAN"| SWITCH
    SWITCH --> P710
    SWITCH --> APS
    APS --> CLIENT
    SWITCH --> CLIENT
```

### The plan and why I want to do it

**Why I want to move off the XB10's routing**
Right now the ISP's gateway controls routing and DHCP. Moving that over to OPNsense means I'm the one setting real firewall rules, building VLANs, and actually seeing what's happening on my own network instead of relying on whatever the stock gateway gives me.

**Bridge mode and a separate OPNsense box**
I'd switch the XB10 into bridge mode so it just becomes a modem. OPNsense would run on its own small fanless box, bare metal, not as a VM on the P710. The plan is a box with an Intel N5105 and four 2.5G Intel ports.

**Easy Smart switch and VLANs**
The TL-SG108E is an Easy Smart switch that supports 802.1Q VLANs. VLANs would let me split devices into their own networks, like keeping IoT or guest devices separate from my trusted devices. VLANs aren't configured yet.

**Where this stands:** Planned, not built yet. The two Omada access points are owned but not set up yet. It's the next big project after what's already running above.

---

[All skills](../README.md) | Next: [Self-Hosted Services](../self-hosted-services/README.md)
