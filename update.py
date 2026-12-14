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

    # Remove earlier SCROLL DOWN bottom override if present
    content = re.sub(
        r"\n/\*\s*Keep SCROLL DOWN clear of the hero bottom date/venue banner text\s*\*/.*?(?=\n/\*|\Z)",
        "",
        content,
        flags=re.DOTALL,
    )

    fix_css = """
/* Hide top yellow progress bar */
.scroll-progress-bar,
#scrollProgress {
  display: none !important;
}

/* Move SCROLL DOWN below the hero bottom text so it never covers JANUARY 2027 • JHALAWAR */
.hero-section {
  padding-bottom: 18px !important;
  overflow: visible !important;
}

.scroll-down,
.scroll-down-btn,
.scroll-indicator,
[class*="scroll-down"] {
  position: relative !important;
  top: auto !important;
  bottom: auto !important;
  left: auto !important;
  transform: none !important;
  margin: 12px auto 16px auto !important;
  display: flex !important;
  align-items: center;
  justify-content: center;
  width: fit-content;
  z-index: 6;
}
"""
    if "/* Move SCROLL DOWN below the hero bottom text" not in content:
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