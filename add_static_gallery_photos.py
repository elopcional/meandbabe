from pathlib import Path
import html as html_mod
import re
import shutil
import subprocess
import sys

PICTURES_DIR = Path("pictures")
GALLERY_FILE = Path("Memories&Galery.html")
VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def title_from_filename(filename: str) -> str:
    stem = Path(filename).stem
    cleaned = re.sub(r"[-_]+", " ", stem).strip()
    return cleaned.title() if cleaned else "Our Memory"


def build_article(rel_src: str, title: str, category: str) -> str:
    safe_src = html_mod.escape(rel_src, quote=True)
    safe_title = html_mod.escape(title)
    safe_cat = html_mod.escape(category, quote=True)
    return (
        f'        <article class="gallery-item static-memory" data-category="{safe_cat}">\n'
        f'            <img src="{safe_src}" alt="{safe_title}" loading="lazy" decoding="async">\n'
        f'            <div class="image-caption">\n'
        f'                <h3>{safe_title}</h3>\n'
        f'                <p>Saved forever ❤️</p>\n'
        f'            </div>\n'
        f'        </article>\n'
    )


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(
            "Usage: python3 add_static_gallery_photos.py <photo1> [photo2 ...] [--category everyday|dates|adventures|special]"
        )

    if not GALLERY_FILE.exists():
        raise SystemExit(f"Missing {GALLERY_FILE} in {Path.cwd()}")

    category = "everyday"
    sources: list[Path] = []
    args = sys.argv[1:]
    i = 0
    while i < len(args):
        if args[i] == "--category" and i + 1 < len(args):
            category = args[i + 1]
            i += 2
        else:
            sources.append(Path(args[i]).expanduser())
            i += 1

    if not sources:
        raise SystemExit("No image files provided.")

    PICTURES_DIR.mkdir(parents=True, exist_ok=True)
    copied_entries: list[tuple[str, str]] = []

    for src in sources:
        if not src.exists() or not src.is_file():
            raise SystemExit(f"File not found: {src}")
        if src.suffix.lower() not in VALID_EXTS:
            raise SystemExit(f"Unsupported image type for {src.name} (use jpg, jpeg, png, webp, or gif)")

        dest = PICTURES_DIR / src.name
        shutil.copy2(src, dest)
        copied_entries.append((f"./pictures/{dest.name}", title_from_filename(dest.name)))

    backup = GALLERY_FILE.with_suffix(".html.bak-static-photos")
    shutil.copy2(GALLERY_FILE, backup)

    try:
        content = GALLERY_FILE.read_text(encoding="utf-8", errors="replace")
        marker_start = "<!-- STATIC_MACBOOK_MEMORIES_START -->"
        marker_end = "<!-- STATIC_MACBOOK_MEMORIES_END -->"

        new_articles = "".join(build_article(src, title, category) for src, title in copied_entries)

        if marker_start in content and marker_end in content:
            pattern = re.compile(rf"{re.escape(marker_start)}.*?{re.escape(marker_end)}", re.S)
            existing_block = pattern.search(content).group(0)
            merged_block = existing_block.replace(marker_end, f"{new_articles}{marker_end}")
            content = pattern.sub(merged_block, content, count=1)
        else:
            grid_close = re.search(
                r"(\s*</section>\s*(?=\s*<!--\s*EMPTY GALLERY MESSAGE|\s*<p id=\"emptyMessage\"))",
                content,
                re.I,
            )
            block = f"\n{marker_start}\n{new_articles}{marker_end}\n"
            if grid_close:
                content = content[:grid_close.start()] + block + content[grid_close.start():]
            else:
                raise SystemExit("Could not find closing </section> of #galleryGrid in Memories&Galery.html")

        GALLERY_FILE.write_text(content, encoding="utf-8")
    finally:
        backup.unlink(missing_ok=True)

    print(f"Added {len(copied_entries)} permanent photo(s) to ./pictures/ and {GALLERY_FILE}.")

    if Path("package.json").exists():
        subprocess.run(["npm", "run", "build"], check=True)

    paths_to_add = [str(GALLERY_FILE)] + [entry[0].lstrip("./") for entry in copied_entries]
    subprocess.run(["git", "add", *paths_to_add], check=True)

    commit = subprocess.run(
        ["git", "commit", "-m", f"Add {len(copied_entries)} permanent gallery photo(s) from MacBook"],
        check=False,
    )
    if commit.returncode == 0:
        stash = subprocess.run(
            ["git", "stash", "push", "-u", "-m", "auto-sync-before-rebase"],
            capture_output=True,
            text=True,
            check=False,
        )
        stashed = "Saved working directory" in (stash.stdout or "")
        subprocess.run(["git", "pull", "--rebase", "origin", "main"], check=True)
        subprocess.run(["git", "push", "origin", "main"], check=True)
        if stashed:
            subprocess.run(["git", "stash", "pop"], check=False)


if __name__ == "__main__":
    main()
