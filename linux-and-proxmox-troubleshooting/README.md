# Linux and Proxmox Troubleshooting

**Skills:** troubleshooting DNS, slow storage, container builds, IP conflicts and package updates

Problems I ran into while building the homelab, what caused them, and how I got past them. Where I am not sure of a cause, I say so.

The wiring story is separate: Ethernet jacks with no signal, a telephone module in the patch box, and a splitter that was limiting MoCA speeds. It has its own page: [Network cabling and diagnostics](../network-cabling-and-diagnostics/README.md).

## New containers could not resolve DNS

**Symptom:** Newly created containers could not resolve names.

**Cause:** Likely, but not proven: they inherited the host's Tailscale resolver configuration.

**Fix:** Set the nameservers explicitly when creating a container.

## Vaultwarden would not build from source

**Symptom:** The source build of Vaultwarden on Debian failed.

**Cause:** I did not track it down.

**Fix:** I switched to the packaged Alpine build.

## Package installs crawled on one pool

**Symptom:** Installing packages was very slow on the single-SSD pool.

**Cause:** `zpool iostat` pointed to slow synchronous writes.

**Fix:** This is a workaround. I turned sync off on that one container's dataset for the length of the install, then set it back to inherited:

```bash
zfs set sync=disabled <dataset>
# install packages
zfs inherit sync <dataset>
```

**Tradeoff:** A power loss during that window could lose recent writes. I changed it on one dataset only and undid it after the install.

## Two Omada containers on one IP address

**Symptom:** Two Omada controller containers were using the same IP address.

**Cause:** The installer had been run twice.

**Fix:** I compared the container list and configs to find the duplicate. I ended up removing both, and the controller login was lost with them. I will reinstall the controller when I set up the access points.

## The phone's browser shell froze during long installs

**Symptom:** A shell open in my phone's browser froze partway through long installs.

**Cause:** The phone suspends background tabs.

**Fix:** Run `tmux` on the host.

It caught me again during my first Ansible run: I closed the window halfway through an upgrade, without `tmux`. Instead of starting over, I checked from the host whether the package manager was still working. It was, so I let it finish and then ran the playbook again to confirm nothing was left.

## Update checks failed on two Proxmox products

**Symptom:** Ansible could not refresh the package list on Proxmox Backup Server and Proxmox Datacenter Manager. The error was `401 Unauthorized`.

**Cause:** Both still had Proxmox's enterprise repository turned on, which needs a paid subscription.

**Fix:** I disabled that repository on each one. The free no-subscription repository was already set up, so updates worked right away.

## ZFS services showed as failed inside containers

**Symptom:** The same two containers listed three failed ZFS services. My patching playbook stops when it finds a failed service, so this would have blocked it.

**Cause:** Most likely, the Proxmox packages install those services, but ZFS runs on the host, so they can't work inside a container.

**Fix:** I masked the three services in those two containers.

---

[All skills](../README.md) | Next: [Network Cabling and Diagnostics](../network-cabling-and-diagnostics/README.md)
