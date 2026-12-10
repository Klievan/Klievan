import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1280, "height": 900}, device_scale_factor=1.5)
    for html, png in zip(sys.argv[1::2], sys.argv[2::2]):
        pg.goto("file://" + html)
        pg.screenshot(path=png, full_page=True)
    b.close()
