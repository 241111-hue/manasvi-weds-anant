from pathlib import Path
import re
import shutil

BASE_DIR = Path(__file__).resolve().parent
BACKUP_DIR = BASE_DIR / "backup_originals"

HTML_FILE = BASE_DIR / "index.html"
CSS_FILE = BASE_DIR / "style.css"
JS_FILE = BASE_DIR / "script.js"


def backup_file(path: Path) -> None:
    if not path.exists():
        return
    BACKUP_DIR.mkdir(exist_ok=True)
    backup_target = BACKUP_DIR / path.name
    if not backup_target.exists():
        shutil.copy2(path, backup_target)


def restore_from_backup() -> None:
    if not BACKUP_DIR.exists():
        return
    for name in ("index.html", "style.css", "script.js"):
        src = BACKUP_DIR / name
        dst = BASE_DIR / name
        if src.exists():
            shutil.copy2(src, dst)


def update_html(path: Path) -> None:
    if not path.exists():
        print(f"[SKIP] {path.name} not found.")
        return

    content = path.read_text(encoding="utf-8")

    # 1. Hero palace image
    content = re.sub(
        r'(<img\b[^>]*\bid=["\']heroPalaceImg["\'][^>]*\bsrc=["\'])([^"\']+)(["\'])',
        r"\g<1>images/palace.jpeg\g<3>",
        content,
    )
    content = re.sub(
        r'(<img\b[^>]*\bid=["\']heroPalaceImg["\'][^>]*)alt=["\'][^"\']*["\']',
        r'\1alt="Mansingh Palace & Resort Jhalawar"',
        content,
    )

    # 2. Ganpati Sthapana timing: 11:25 AM -> 11:15 AM
    content = re.sub(
        r"(FRIDAY\s*(?:&bull;|•)\s*)11:25\s*AM",
        r"\g<1>11:15 AM",
        content,
    )

    # 3. Our Story last sentence: remove "in Jhalawar"
    content = re.sub(
        r"(\bwith you)\s+in\s+Jhalawar(\s*\.)",
        r"\g<1>\g<2>",
        content,
    )

    path.write_text(content, encoding="utf-8")
    print(f"[OK] Updated {path.name}.")


def update_css(path: Path) -> None:
    if not path.exists():
        print(f"[SKIP] {path.name} not found.")
        return

    content = path.read_text(encoding="utf-8")

    # Hide top yellow progress bar & stop SCROLL DOWN from covering bottom banner text
    fix_css = """
/* Hide top yellow progress bar */
.scroll-progress-bar,
#scrollProgress {
  display: none !important;
}

/* Keep SCROLL DOWN clear of the hero bottom date/venue banner text */
.hero-section {
  padding-bottom: 58px;
}

.scroll-down-btn,
.scroll-indicator,
[class*="scroll-down"] {
  bottom: 10px !important;
  z-index: 5;
}
"""
    if "/* Keep SCROLL DOWN clear of the hero bottom date/venue banner text */" not in content:
        content = content.rstrip() + "\n" + fix_css + "\n"

    path.write_text(content, encoding="utf-8")
    print(f"[OK] Updated {path.name}.")


if __name__ == "__main__":
    backup_file(HTML_FILE)
    backup_file(CSS_FILE)
    backup_file(JS_FILE)
    restore_from_backup()
    update_html(HTML_FILE)
    update_css(CSS_FILE)
    print("\nDone! Hard-refresh with Ctrl + Shift + R.")