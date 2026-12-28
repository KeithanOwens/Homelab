# Secure Remote Access and HTTPS

**Skills:** Tailscale subnet routing, wildcard certificates, DNS-01, scoped API tokens

This is how I reach my services, both at home and away, and how they get valid HTTPS without being opened to the internet.

## What It Does

- Lets me get into my home LAN from outside using Tailscale.
- Gives each service its own hostname.
- Serves those hostnames over HTTPS with a wildcard certificate.
- Needs no inbound port for any service.

## How It Fits Together

```mermaid
flowchart LR
    away["Me, away from home"] -->|Tailscale| router["P710: Tailscale subnet router"]
    router --> caddy["Caddy"]
    home["Devices at home"] --> caddy
    caddy --> services["Services, one hostname each"]
    caddy -.->|DNS-01 challenge| cf["Cloudflare DNS"]
```

**Tailscale** runs on the P710 as a subnet router for the home LAN. When I'm away, my traffic comes in through Tailscale and can reach the LAN from there.

**Caddy** runs in its own container as the reverse proxy. It routes one hostname per service.

**The domain** is on Cloudflare. Caddy proves I control it with a DNS-01 challenge and gets a wildcard certificate.

**The wildcard DNS record** points at a private address. The names resolve publicly, but the services behind them are only reachable at home or over Tailscale.

**Uptime Kuma** watches every service, including when the certificate expires.

## Why I Set It Up This Way

**No open ports.** Tailscale gives me encrypted access from anywhere without opening ports on the XB10 or exposing anything directly to the internet.

**DNS-01 for certificates.** The challenge is answered through DNS records, so nothing has to be reachable from outside for me to get valid HTTPS inside.

**A limited API token.** Caddy needs a Cloudflare token to complete the challenge. It is limited to one zone, with DNS edit and zone read.

## What's Still Missing

The Xfinity XB10 still handles routing, DHCP and WiFi, and no VLANs are configured yet. The plan to change that with OPNsense is on the [network page](../network-design/README.md).

---

[All skills](../README.md) | Next: [Backup and Recovery](../backup-and-recovery/README.md)
