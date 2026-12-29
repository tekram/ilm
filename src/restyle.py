"""Re-render every existing page with the current templates, without calling an LLM.

Usage: python -m src.restyle
"""
import glob
import html
import os
import re

from .config import load_config
from .sitegen import CONTENT_START, MeetingPage, SiteGenerator


def main() -> None:
    cfg = load_config()
    site = SiteGenerator(cfg.templates_dir, cfg.docs_dir, None, cfg.meeting_types)
    pages = site.load_manifest()
    by_file = {p.filename.replace("\\", "/"): p for p in pages}

    count = 0
    for path in glob.glob(os.path.join(cfg.docs_dir, "*", "meetings", "*.html")):
        with open(path, encoding="utf-8") as f:
            text = f.read()
        if CONTENT_START not in text:  # "Moved" redirect stubs
            continue
        name = os.path.relpath(path, cfg.docs_dir).replace("\\", "/")
        page = by_file.get(name)
        if page is None:  # on disk but not in the manifest: take details from the page itself
            title = html.unescape(re.search(r"<title>(.*?)</title>", text, re.S).group(1))
            day = re.search(r"\d{4}-\d{2}-\d{2}", text[text.index("<body"):]).group(0)
            page = MeetingPage(name, title, day, name, name.split("/")[0])
            print("not in manifest:", name)
        site.rerender_meeting(page)
        count += 1

    site.build_index(pages)
    site.build_type_indexes(pages)
    print(f"Re-rendered {count} lesson pages and all indexes")


if __name__ == "__main__":
    main()
