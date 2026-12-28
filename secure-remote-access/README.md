# Secure Remote Access and HTTPS

**Skills:** Tailscale subnet routing, wildcard certificates, DNS-01, scoped API tokens

This is how I reach my services, both at home and away, and how they get valid HTTPS without being opened to the internet.

## What it does

- Lets me get into my home LAN from outside using Tailscale.
- Gives each service its own hostname.
- Serves those hostnames over HTTPS with a wildcard certificate.
- Needs no inbound port for any service.

## How it fits together

```mermaid
flowchart LR
    away["Me, away from home"] -.->|Tailscale| router["P710: Tailscale subnet router"]
    router --> caddy["Caddy"]
    home["Devices at home"] --> caddy
    caddy --> services["Services, one hostname each"]
    caddy -.->|DNS-01 challenge| cf["Cloudflare DNS"]

    classDef net fill:#475569,stroke:#94A3B8,color:#FFFFFF,rx:8,ry:8
    classDef edge fill:#1D4ED8,stroke:#93C5FD,color:#FFFFFF,rx:8,ry:8
    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    class away,home,cf net
    class router,caddy edge
    class services app
    linkStyle default stroke:#8B949E,stroke-width:1.5px
```

**Tailscale** runs on the P710 as a subnet router for the home LAN. When I'm away, my traffic comes in through Tailscale and can reach the LAN from there.

**Caddy** runs in its own container as the reverse proxy. It routes one hostname per service.

**The domain** is on Cloudflare. Caddy proves I control it with a DNS-01 challenge and gets a wildcard certificate.

**The wildcard DNS record** points at a private address. The names resolve publicly, but the services behind them are only reachable at home or over Tailscale.

**Uptime Kuma** checks the main services and the certificate expiry date.

## Why I set it up this way

**No open ports.** Tailscale gives me encrypted access from anywhere without opening ports on the XB10 or exposing anything directly to the internet.

**DNS-01 for certificates.** The challenge is answered through DNS records, so nothing has to be reachable from outside for me to get valid HTTPS inside.

**A limited API token.** Caddy needs a Cloudflare token to complete the challenge. It is limited to one zone, with DNS edit and zone read.

## What's still missing

The Xfinity XB10 still handles routing, DHCP and WiFi, and no VLANs are configured yet. The plan to change that with OPNsense is on the [network page](../network-design/README.md).

---

[All skills](../README.md) | Next: [Hardware and Virtualization](../hardware-and-virtualization/README.md)
