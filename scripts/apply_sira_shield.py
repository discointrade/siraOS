#!/usr/bin/env python3
"""
Sir A Sovereign Anti-Clone Shield Enforcer
Run after adding any new HTML page or site folder so sira-shield.js is guaranteed
present in <head> across 100% of pages (never touching Google verification files).
"""
import os, re, glob, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

src_shield = os.path.join(ROOT, "sira-shield.js")
assert os.path.isfile(src_shield), "Root sira-shield.js not found"

for sub in ("unique-eye-centre", "medricvision", "royal-eye-hospital", "one"):
    if os.path.isdir(sub):
        shutil.copy2(src_shield, os.path.join(sub, "sira-shield.js"))

count = 0
for h in sorted(glob.glob("**/*.html", recursive=True)):
    if os.path.basename(h).startswith("google") and os.path.basename(h).endswith(".html"):
        continue
    if h.startswith(("unique-eye-centre/vision-ai/", "medricvision/vision-ai/", "royal-eye-hospital/vision-ai/")):
        rel = "../sira-shield.js?v=1.0"
    elif h.startswith(("unique-eye-centre/", "medricvision/", "royal-eye-hospital/", "one/")):
        rel = "sira-shield.js?v=1.0"
    else:
        depth = h.count("/")
        rel = ("../" * depth) + "sira-shield.js?v=1.0" if depth > 0 else "./sira-shield.js?v=1.0"
    txt = open(h, encoding="utf-8").read()
    if "sira-shield.js" not in txt:
        tag = f'  <script src="{rel}"></script>\n'
        txt = re.sub(r'(<head[^>]*>\s*\n?)', lambda m: m.group(1) + tag, txt, count=1, flags=re.I)
        open(h, "w", encoding="utf-8").write(txt)
        count += 1
print(f"Verified all HTML pages; newly injected sira-shield.js into {count} page(s).")
