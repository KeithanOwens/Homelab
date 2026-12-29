# Backup and Recovery

**Skills:** Proxmox Backup Server, scheduled and synced backups, restore testing

This covers how my guests (the containers and VMs) get backed up, what I've tested, and where the gap is.

## What it does

- Backs up guests to Proxmox Backup Server every night at 2 AM.
- Copies the main datastore to a second datastore on a separate disk, also nightly.
- Backs up the backup server itself weekly to the mirrored SSDs.
- Sends backup server job notifications to Discord.

## How it fits together

```mermaid
flowchart LR
    guests["Guests on the P710"] -->|nightly, 2 AM| main["Main datastore"]
    main -->|nightly sync| second["Second datastore, separate disk"]
    pbs["Backup server container"] -->|weekly| mirror["Mirrored SSDs"]
    pbs -->|job notifications| discord["Discord"]

    classDef app fill:#0F766E,stroke:#5EEAD4,color:#FFFFFF,rx:8,ry:8
    classDef store fill:#B45309,stroke:#FCD34D,color:#FFFFFF,rx:8,ry:8
    classDef alert fill:#BE185D,stroke:#F9A8D4,color:#FFFFFF,rx:8,ry:8
    class guests app
    class main,second,mirror,pbs store
    class discord alert
    linkStyle default stroke:#8B949E,stroke-width:1.5px
```

**Proxmox Backup Server** runs in a container on the P710. It stores deduplicated backups.

**Two datastores.** The main store and its second copy sit on their own ZFS pools. A sync job copies from the first to the second each night.

**Configs** are handled separately. [`collect.sh`](../self-hosted-services/collect.sh) gathers them into a private repo and stops if it finds a common password or key format.

## Testing a restore

On 2026-12-24 I tested a restore with the Pi-hole container:

1. Restored it as a copy under a spare ID.
2. Took the copy's network link down.
3. Started it and confirmed the Pi-hole service was active.
4. Deleted the copy.

On 2026-12-29 I did a practice restore of Vaultwarden too, because the Pi-hole test alone didn't prove that my password manager would come back. It restored with no errors.

I also tested the backup server's Discord alert path.

## Why I set it up this way

**A second datastore on a separate disk.** This means the backups are not held on only one disk.

**Spare ID and network link down.** The restored copy could not clash with the live Pi-hole while I checked it.

**A secret check on configs.** The script stops before I commit something that looks like a password or token.

## What's still missing

**An off-machine copy.** This is the big gap. The guests, both datastores and the weekly backup of the backup server are all inside one machine. A second disk does not help if I lose the whole P710.

The options I'm looking at are Backblaze B2 or a spare laptop. Neither is set up yet.

---

[All skills](../README.md) | Next: [Monitoring and Alerting](../monitoring-and-alerting/README.md)
