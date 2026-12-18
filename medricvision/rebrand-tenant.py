#!/usr/bin/env python3
"""
White-Label Clinic Proposal Rebrand Automation Helper
Updates static HTML titles/meta, Vision AI manifests, iOS .mobileconfig URLs,
and service worker cache names after duplicating this folder for a new clinic.

Usage:
  python3 rebrand-tenant.py \
    --old-slug medricvision --new-slug newclinic \
    --old-name MedricVision --new-name "Apex Eye Clinic" \
    --old-email info@medricvision.com --new-email info@apexeye.com \
    --old-phone "0705 565 9622" --new-phone "0809 000 0000"
"""
import argparse
from pathlib import Path

EXTS = {".html", ".js", ".json", ".css", ".mobileconfig", ".svg"}


def main():
    ap = argparse.ArgumentParser(description="Rebrand a duplicated white-label eye clinic folder.")
    ap.add_argument("--old-slug", default="medricvision")
    ap.add_argument("--new-slug", required=True)
    ap.add_argument("--old-name", default="MedricVision")
    ap.add_argument("--new-name", required=True)
    ap.add_argument("--old-email", default="info@medricvision.com")
    ap.add_argument("--new-email", default="")
    ap.add_argument("--old-phone", default="0705 565 9622")
    ap.add_argument("--new-phone", default="")
    args = ap.parse_args()

    root = Path(__file__).resolve().parent
    pairs = [
        (args.old_slug, args.new_slug),
        (args.old_name, args.new_name),
        (args.old_name.upper(), args.new_name.upper()),
    ]
    if args.new_email:
        pairs.append((args.old_email, args.new_email))
    if args.new_phone:
        pairs.append((args.old_phone, args.new_phone))

    changed = 0
    for p in root.rglob("*"):
        if not p.is_file() or p.suffix.lower() not in EXTS or p.name == Path(__file__).name:
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        new_txt = txt
        for a, b in pairs:
            new_txt = new_txt.replace(a, b)
        if new_txt != txt:
            p.write_text(new_txt, encoding="utf-8")
            changed += 1
            print("Updated:", p.relative_to(root))

    print(f"\nDone! Updated {changed} files for {args.new_name} ({args.new_slug}).")
    print("Next: edit tenant-config.js for full services, HMOs, team & photos in media/real/.")


if __name__ == "__main__":
    main()
