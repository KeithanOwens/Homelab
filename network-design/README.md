# Network Design

**Skills:** documenting a network, planning a router migration, planning VLANs

This covers how my home network is actually set up right now, plus what I'm planning to build next. I wanted to keep these separate so this doc always reflects what's actually running, not just what I've researched or started planning.

## Current state

```mermaid
flowchart TD
    ISP[("Internet / ISP")]
    XB10["Xfinity XB10 Gateway
(Stock Router Mode)
Handles routing, DHCP, WiFi"]

    SWITCH["TP-Link TL-SG108E switch"]

    subgraph HOST["Proxmox Host - ThinkStation P710"]
        direction TB
        PIHOLE["Pi-hole
(DNS filtering)"]
        UPTIME["Uptime Kuma
(service monitoring)"]
        VAULT["Vaultwarden
(password manager)"]
        CADDY["Caddy
(HTTPS reverse proxy
for the web services)"]
        MON["Prometheus, Loki,
Alloy, Grafana"]
        PBS["Proxmox Backup Server
(nightly guest backups)"]
        PDM["Proxmox Datacenter Manager"]
        TAILSCALE["Tailscale
(remote VPN access, subnet router)"]

        HOME["Homepage dashboard
(Docker in a VM)"]

        CADDY --> VAULT
        CADDY --> HOME
        TAILSCALE ~~~ PIHOLE
        PIHOLE ~~~ PBS
        UPTIME ~~~ MON
        MON ~~~ PDM
    end

    subgraph BEE["Proxmox Host - Beelink EQR6"]
        direction TB
        GAME["Game servers
(reserved, none running now)"]
    end

    CLIENT["Wired + WiFi Clients"]

    ISP --> XB10
    XB10 -->|"MoCA over coax"| SWITCH
    XB10 --> BEE
    SWITCH --> HOST
    PDM -.->|"shown in one view"| BEE
    XB10 -.WiFi.-> CLIENT
    SWITCH --> CLIENT
    REMOTE["Phone or laptop, away from home"] -.encrypted remote access.-> TAILSCALE

    classDef net fill:#475569,stroke:#94A3B8,color:#FFFFFF,rx:8,ry:8
    classDef edge fill:#1D4ED8,stroke:#93C5FD,color:#FFFFFF,rx:8,ry:8
    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    classDef mon fill:#6D28D9,stroke:#C4B5FD,color:#FFFFFF,rx:8,ry:8
    classDef store fill:#B45309,stroke:#FCD34D,color:#FFFFFF,rx:8,ry:8
    class ISP,CLIENT,REMOTE net
    class XB10,SWITCH,TAILSCALE,CADDY edge
    class PIHOLE,VAULT,HOME,GAME app
    class UPTIME,MON,PDM mon
    class PBS store
    style HOST fill:#64748B1F,stroke:#64748B,rx:10,ry:10
    style BEE fill:#64748B1F,stroke:#64748B,rx:10,ry:10
    linkStyle default stroke:#8B949E,stroke-width:1.5px
    linkStyle 2,3,4,5 stroke:none,stroke-width:0px
```

### What's running and why I set it up this way

**XB10 in stock router mode**
Right now the XB10 is handling all the routing, DHCP, and WiFi itself. It's the ISP's all-in-one gateway, and I haven't moved routing to my own router yet. It works fine day to day, but it also means the ISP's hardware is making the routing and firewall decisions instead of me, which is the main thing I want to change with OPNsense.

**Proxmox running my self-hosted services**
Instead of running a separate machine for every service, I'm using Proxmox on the ThinkStation P710 to run everything as isolated containers/VMs. Right now that includes Pi-hole for DNS filtering and ad blocking, Uptime Kuma so I actually know when something goes down instead of finding out the hard way, Vaultwarden as my own password manager, Caddy as the reverse proxy that gives each web service its own hostname over HTTPS, a Homepage dashboard in a Docker VM, and a Prometheus/Loki/Alloy/Grafana stack for system metrics and logs with alerts sent to Discord. Proxmox Backup Server runs there too, taking the nightly guest backups.

Only the P710 uses Pi-hole for DNS so far. The rest of the house doesn't use it yet. I plan to move it over once OPNsense is in place.

**Beelink EQR6 for game servers**
A second Proxmox VE host, reserved for game servers and plugged straight into the XB10. It isn't clustered with the P710; Proxmox Datacenter Manager on the P710 shows both hosts in one place. No game server is running on it right now, but Crafty is installed and ready for the next one.

**Tailscale for remote access**
The P710 runs Tailscale as a subnet router. This gives me encrypted access into my home network from anywhere without opening ports on the XB10 or exposing anything directly to the internet.

## What's next: access points, then OPNsense

```mermaid
flowchart TD
    ISP[("Internet / ISP")]
    XB10["Xfinity XB10 Gateway
(Bridge Mode, planned)"]

    OPN["OPNsense box
(bare metal, planned)
Intel N5105, four 2.5G ports"]

    SWITCH["TP-Link TL-SG108E switch
(VLAN-capable, not configured yet)"]

    P710["Proxmox Host - ThinkStation P710"]
    BEE["Proxmox Host - Beelink EQR6"]

    APS["Access Points
(owned, not set up)"]
    CLIENT["Wired + Wireless Clients"]

    ISP --> XB10
    XB10 -->|"WAN"| OPN
    OPN -->|"LAN"| SWITCH
    SWITCH --> P710
    SWITCH --> BEE
    SWITCH --> POE["PoE injectors
or PoE switch"]
    POE --> APS
    APS --> CLIENT
    SWITCH --> CLIENT

    classDef net fill:#475569,stroke:#94A3B8,color:#FFFFFF,rx:8,ry:8
    classDef edge fill:#1D4ED8,stroke:#93C5FD,color:#FFFFFF,rx:8,ry:8
    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    classDef planned stroke-dasharray:5 4,stroke-width:2px
    class ISP,CLIENT net
    class XB10,OPN,SWITCH,POE,APS edge
    class P710,BEE app
    class XB10,OPN,POE,APS planned
    linkStyle default stroke:#8B949E,stroke-width:1.5px
```

### The plan and why I want to do it

**Why I want to move off the XB10's routing**
Right now the ISP's gateway controls routing and DHCP. Moving that over to OPNsense means I'm the one setting real firewall rules, building VLANs, and actually seeing what's happening on my own network instead of relying on whatever the stock gateway gives me.

**Bridge mode and a separate OPNsense box**
I'd switch the XB10 into bridge mode so it just becomes a modem. OPNsense would run on its own small fanless box, bare metal, not as a VM on the P710. The plan is a box with an Intel N5105 and four 2.5G Intel ports.

**The switch and VLANs**
The TL-SG108E is an Easy Smart switch that supports 802.1Q VLANs. VLANs would let me split devices into their own networks, like keeping IoT or guest devices separate from my trusted devices. VLANs aren't configured yet.

**Where this stands:** Planned, not built yet. The access points come first, then OPNsense. I own two Omada access points, but they aren't set up yet. They need PoE, which the TL-SG108E doesn't supply, so they'll need injectors or a PoE switch.

---

[All skills](../README.md) | Next: [Secure Remote Access and HTTPS](../secure-remote-access/README.md)
