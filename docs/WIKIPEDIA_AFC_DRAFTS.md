# English Wikipedia Articles for Creation (AfC) Drafts — Strictly Neutral & Policy-Compliant

> **Important Approval Rules (`WP:AFC`, `WP:NPOV`, `WP:GNG`, `WP:COI`):**
> 1. Never remove the historical `{{AfC submission|d|...}}` decline line (`<!-- Do not remove this line! -->`).
> 2. Keep `{{Only primary sources}}` in place until **2–3 independent, reliable secondary sources** (e.g., DistroWatch review, TechCabal, Techpoint Africa, Vanguard, Punch, OSNews, LWN, or Phoronix) are added — **do NOT click "Resubmit" until those independent secondary citations are attached**, or an AfC reviewer will decline again for `WP:GNG` / `WP:NSOFT` / `WP:NBIO`.
> 3. Zero promotional/peacock wording, zero self-scored comparative ratings, and strictly neutral third-person encyclopedic prose.

---

## 1. `Draft:SiraOS` (https://en.wikipedia.org/wiki/Draft:SiraOS)

```wikitext
{{Only primary sources|date=December 2026}}
{{AfC submission|d|nn|u=Nosausiomoifo|ns=118|decliner=Sulfurboy|declinets=20261211105453|reason2=ai|ts=20261211105227}} <!-- Do not remove this line! -->

----
{{Short description|Linux-based desktop operating system}}
{{Draft topics|software|computing|technology}}
{{AfC topic|product}}

{{Infobox OS
| name                   = siraOS
| developer              = [[Draft:Nosakhare Alex Usiomoifo|Nosakhare Alex Usiomoifo]] (Sir A Studios / NT Network Solutions)
| family                 = [[Unix-like]] ([[Linux]])
| working_state          = Current
| latest_release_version = 10.0.7 LTS ("siraOS 10 Kibo", Build r333)
| latest_release_date    = {{Start date and age|2026|12|24}}
| platforms              = [[x86-64]], [[AArch64|ARM64]] ([[UEFI]])
| kernel_type            = [[Linux kernel]] 7.0 with signed loadable module (<code>siraos_platform.ko</code>); experimental C17 microkernel prototype (<code>SiraCore</code>)
| ui                     = C++20 / [[GTK|GTK4]] desktop shell and X11/XRender/XDamage compositor (<code>siraos-wm</code>)
| license                = [[Apache License|Apache License 2.0]] (open engineering components) and proprietary components
| website                = {{URL|https://siraosstudio.com/}}
}}

'''siraOS''' is a [[Linux]]-based desktop [[operating system]] developed by Nigerian software engineer Nosakhare Alex Usiomoifo through Sir A Studios and NT Network Solutions.<ref name="github-siraos">{{cite web |url=https://github.com/discointrade/siraOS |title=siraOS Public Repository and Engineering Documentation |publisher=GitHub |access-date=2026-12-26}}</ref><ref name="zenodo-siraos">{{cite web |url=https://doi.org/10.5281/zenodo.25105582 |title=siraOS Technical Release Archive |publisher=Zenodo |doi=10.5281/zenodo.25105582 |access-date=2026-12-26}}</ref> Targeted at [[x86-64]] and [[AArch64|ARM64]] [[UEFI]] systems, the operating system uses a C++20 and [[GTK|GTK4]] desktop shell rather than [[Electron (software framework)|Electron]], supports local machine-learning inference via <code>llama.cpp</code> and [[ONNX|ONNX Runtime]], and uses [[Btrfs]] subvolumes for system rollback.<ref name="siraos-release">{{cite web |url=https://github.com/discointrade/siraOS/releases/tag/v10.0-lts |title=siraOS 10 Kibo (10.0.7 LTS, Build r333) Release |publisher=GitHub |date=2026-12-24 |access-date=2026-12-26}}</ref>

== Architecture ==
The project documentation separates its shipping Linux-based operating system from two standalone systems-engineering components.<ref name="arch-boundary">{{cite web |url=https://github.com/discointrade/siraOS/blob/main/docs/ARCHITECTURE_ORIGINAL_VS_INHERITED.md |title=siraOS Architecture: Original vs. Inherited Components |publisher=GitHub |access-date=2026-12-26}}</ref>

=== Kernel and experimental microkernel ===
The production release (version 10.0.7 LTS, codenamed ''Kibo'') runs on the upstream [[Linux kernel]] 7.0 (<code>PREEMPT_DYNAMIC</code>) with EEVDF scheduling adjustments, [[TCP BBR]] congestion control, and a signed loadable kernel module (<code>siraos_platform.ko</code>) providing telemetry interfaces under <code>/proc/siraos/</code>.<ref name="arch-boundary"/> Applications run in separate [[cgroups]] v2 slices.<ref name="github-siraos"/>

Separately from the production Linux kernel, the repository includes '''SiraCore''', an experimental C17 capability-based microkernel prototype evaluated through automated conformance tests.<ref name="github-siraos"/> Project documentation notes that SiraCore does not replace Linux in production and requires bare-metal hardware drivers, SMP support, NVMe storage drivers, and POSIX compatibility before production use.<ref name="arch-boundary"/>

=== Desktop shell and applications ===
The desktop environment consists of a C++20 X11/XRender/XDamage window compositor (<code>siraos-wm</code>) and GTK4 shell components.<ref name="github-siraos"/> Version 10.0.7 LTS catalogs 106 applications and utilities, classified in the project's readiness report into 4 compiled native binaries, 7 dedicated application surfaces, 12 enterprise suite applications, 80 integrated workspace modules, and 3 external web bridges.<ref name="app-audit">{{cite web |url=https://github.com/discointrade/siraOS/blob/main/docs/APPLICATION_READINESS_REPORT_106.md |title=siraOS Application Readiness Report (106 Cataloged Applications) |publisher=GitHub |access-date=2026-12-26}}</ref>

=== Web browser ===
siraOS includes '''Sir A Browser''', which uses a hybrid tri-engine architecture:<ref name="arch-boundary"/>
* '''SiraEngine 2.0''', an original C++20 HTML, CSS, layout, and JavaScript rendering core verified via <code>ldd</code> in continuous integration to link against no Chromium, Blink, WebKit, or Gecko libraries.<ref name="github-siraos"/>
* '''Chromium Embedded Framework (CEF 158)''', used for complex single-page web applications, WebGL, and media sites.<ref name="arch-boundary"/>
* '''Mozilla Gecko (162)''', embedded as an isolated execution profile for banking, payment, and strict authentication sites.<ref name="arch-boundary"/>

=== Security and storage ===
The operating system configures [[UEFI]] [[Secure Boot]], [[Trusted Platform Module|TPM 2.0]], [[LUKS|LUKS2]] disk encryption, [[Btrfs]] atomic subvolumes, enforcing [[AppArmor]] profiles, [[nftables]] firewall rules, and [[Ed25519]]/[[SHA-256]] integrity manifests.<ref name="siraos-release"/> It also includes post-quantum cryptographic tooling built on [[OpenSSL]] 3.5.5 implementations of [[NIST Post-Quantum Cryptography Standardization|NIST]] ML-KEM-1024, ML-DSA-87, and SLH-DSA.<ref name="github-siraos"/> Project documentation notes that an independent third-party security audit has not yet been completed.<ref name="github-siraos"/>

== Releases and verification ==
Release images, SPDX 2.3 software bills of materials, checksums, and verification scripts are published on GitHub and SourceForge.<ref name="siraos-release"/><ref name="sf-siraos">{{cite web |url=https://sourceforge.net/projects/siraos/ |title=siraOS on SourceForge |publisher=SourceForge |access-date=2026-12-26}}</ref> Public GitHub Actions workflows compile SiraEngine 2.0, SiraCore, and the GTK4 host on Ubuntu 24.04 runners and execute automated standards and sanitizer test suites.<ref name="github-siraos"/>

== See also ==
* [[Comparison of operating systems]]
* [[List of Linux distributions]]

== References ==
{{Reflist}}

== External links ==
* {{Official website|https://siraosstudio.com/}}
* [https://github.com/discointrade/siraOS siraOS repository on GitHub]
* [https://sourceforge.net/projects/siraos/ siraOS on SourceForge]
```

---

## 2. `Draft:Nosakhare Alex Usiomoifo` (https://en.wikipedia.org/wiki/Draft:Nosakhare_Alex_Usiomoifo)

```wikitext
{{Only primary sources|date=December 2026}}
{{AfC submission|d|bio|u=Nosausiomoifo|ns=118|decliner=Sulfurboy|declinets=20261211105154|reason2=ai|ts=20261211104919}} <!-- Do not remove this line! -->

----
{{Short description|Nigerian software engineer and author}}
{{Draft topics|software|stem}}
{{AfC topic|blp}}

{{Infobox person
| name          = Nosakhare Alex Usiomoifo
| other_names   = Sir A
| nationality   = Nigerian
| alma_mater    = [[University of Lagos]]
| occupation    = {{hlist|Software engineer|Systems architect|Author}}
| known_for     = Creator of [[Draft:SiraOS|siraOS]]; founder of NT Network Solutions and Sir A Studios
| notable_works = ''siraOS''<br/>''The Path Within: Family, Love, and the Cosmic Way Forward''
| website       = {{URL|https://siraosstudio.com/founder/}}
}}

'''Nosakhare Alex Usiomoifo''' (also known as '''Sir A''') is a Nigerian software engineer, systems architect, and author.<ref name="founder-site">{{cite web |url=https://siraosstudio.com/founder/ |title=Nosakhare Alex Usiomoifo — Official Profile |publisher=Sir A Studios |access-date=2026-12-26}}</ref> He is the founder of NT Network Solutions and Sir A Studios, and the principal developer of [[Draft:SiraOS|siraOS]], a Linux-based desktop operating system.<ref name="github-siraos">{{cite web |url=https://github.com/discointrade/siraOS |title=siraOS Public Repository and Engineering Documentation |publisher=GitHub |access-date=2026-12-26}}</ref>

== Background and education ==
Usiomoifo is of [[Edo people|Bini]] heritage from [[Benin City]], [[Edo State]], Nigeria.<ref name="founder-site"/> He studied computer science at the [[University of Lagos]] and operates his software and information technology ventures from [[Abuja]], Nigeria.<ref name="founder-site"/>

== Career ==
Usiomoifo founded '''NT Network Solutions''' in May 2005, providing information technology, cloud hosting, web infrastructure, and cybersecurity services.<ref name="founder-site"/> In January 2024, he founded '''Sir A Studios''' to develop desktop operating system software, browser rendering components, and media tools.<ref name="github-siraos"/>

His primary software project is '''[[Draft:SiraOS|siraOS]]''' (version 10.0.7 LTS, codenamed ''Kibo''), a Linux 7.0-based desktop operating system featuring a C++20/GTK4 shell, a hybrid web browser combining an original C++20 rendering core (''SiraEngine 2.0'') with Chromium Embedded Framework and Mozilla Gecko, an experimental C17 microkernel prototype (''SiraCore''), and Btrfs system rollback.<ref name="siraos-release">{{cite web |url=https://github.com/discointrade/siraOS/releases/tag/v10.0-lts |title=siraOS 10 Kibo (10.0.7 LTS, Build r333) Release |publisher=GitHub |date=2026-12-24 |access-date=2026-12-26}}</ref><ref name="zenodo-siraos">{{cite web |url=https://doi.org/10.5281/zenodo.25105582 |title=siraOS Technical Release Archive |publisher=Zenodo |doi=10.5281/zenodo.25105582 |access-date=2026-12-26}}</ref>

== Publications ==
Usiomoifo wrote ''The Path Within: Family, Love, and the Cosmic Way Forward'', a memoir and philosophical work addressing family values, Bini cultural heritage, and personal ethics.<ref name="founder-site"/>

== See also ==
* [[Draft:SiraOS]]

== References ==
{{Reflist}}

== External links ==
* {{Official website|https://siraosstudio.com/founder/}}
* [https://github.com/discointrade/siraOS siraOS on GitHub]
* [https://sourceforge.net/projects/siraos/ siraOS on SourceForge]
```
