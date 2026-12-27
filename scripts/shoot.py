#!/usr/bin/env python3
"""SatuSopir shoot: satu harness screenshot bersama untuk semua pemeriksa.

Mengambil screenshot di lebar 320, 390, 768, 1440, 1920 dan mengukur
overflow horizontal serta error console. Butuh Playwright Python.
Browser dicari dari env SATU_CHROME, lalu jalur umum headless shell.

Pakai: python3 scripts/shoot.py <file.html|url> [--out folder]
"""
import argparse
import json
import os
import sys

for k in list(os.environ):
    if "proxy" in k.lower():
        del os.environ[k]

LEBAR = [(320, 700), (390, 844), (768, 1024), (1440, 900), (1920, 1080)]


def cari_chrome():
    kandidat = [
        os.environ.get("SATU_CHROME"),
        os.path.expanduser("~/workspace/cinetic/browsers/chrome-headless-shell-linux64/chrome-headless-shell"),
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
        "/usr/bin/google-chrome",
    ]
    for k in kandidat:
        if k and os.path.exists(k):
            return k
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("target")
    ap.add_argument("--out", default=".satusopir/shots")
    args = ap.parse_args()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Playwright Python belum ada. Pasang: pip install playwright", file=sys.stderr)
        return 2

    url = args.target
    if not url.startswith("http"):
        url = "file://" + os.path.abspath(url)
    os.makedirs(args.out, exist_ok=True)
    chrome = cari_chrome()

    import hashlib, glob
    h = hashlib.sha256()
    folder = os.path.dirname(os.path.abspath(args.target)) if not args.target.startswith("http") else "."
    for f in sorted(glob.glob(os.path.join(folder, "*.html")) + glob.glob(os.path.join(folder, "*.css")) + glob.glob(os.path.join(folder, "*.js"))):
        h.update(os.path.basename(f).encode())
        h.update(open(f, "rb").read())
    hasil = {"target": args.target, "chrome": chrome, "hash": h.hexdigest()[:16], "lebar": []}
    with sync_playwright() as p:
        launch = {"args": ["--no-sandbox", "--no-proxy-server"]}
        if chrome:
            launch["executable_path"] = chrome
        browser = p.chromium.launch(**launch)
        for lebar, tinggi in LEBAR:
            page = browser.new_page(viewport={"width": lebar, "height": tinggi})
            errors = []
            tersaring = []
            def catat_console(m):
                if m.type != "error":
                    return
                url = (m.location or {}).get("url", "")
                if "fonts.googleapis.com" in url or "fonts.gstatic.com" in url:
                    tersaring.append(m.text)
                else:
                    errors.append(m.text)
            page.on("console", catat_console)
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(url)
            page.wait_for_timeout(400)
            shot = os.path.join(args.out, f"{lebar}.png")
            page.screenshot(path=shot)
            metrik = page.evaluate(
                """() => ({
                  scrollWidth: document.documentElement.scrollWidth,
                  innerWidth: window.innerWidth,
                  h1: document.querySelector('h1')?.innerText || null,
                  judul: document.title,
                })"""
            )
            hasil["lebar"].append(
                {
                    "lebar": lebar,
                    "screenshot": shot,
                    "overflow": metrik["scrollWidth"] > metrik["innerWidth"],
                    "scrollWidth": metrik["scrollWidth"],
                    "errorConsole": errors,
                    "errorTersaring": tersaring,
                }
            )
            page.close()
        browser.close()

    laporan = os.path.join(args.out, "metrics.json")
    with open(laporan, "w") as f:
        json.dump(hasil, f, indent=2)
    for item in hasil["lebar"]:
        status = "OVERFLOW" if item["overflow"] else "aman"
        print(f"{item['lebar']}px {status} scrollWidth={item['scrollWidth']} error={len(item['errorConsole'])} {item['screenshot']}")
    print(f"metrik: {laporan}")
    return 1 if any(i["overflow"] or i["errorConsole"] for i in hasil["lebar"]) else 0


if __name__ == "__main__":
    sys.exit(main())
