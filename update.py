from pathlib import Path
import re

BASE_DIR = Path(__file__).resolve().parent
HTML_FILE = BASE_DIR / "index.html"
CSS_FILE = BASE_DIR / "style.css"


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

    if ".scroll-progress-bar" not in content:
        content = content.rstrip() + "\n.scroll-progress-bar, #scrollProgress { display: none !important; }\n"

    path.write_text(content, encoding="utf-8")
    print(f"[OK] Verified {path.name}.")


if __name__ == "__main__":
    update_html(HTML_FILE)
    update_css(CSS_FILE)
    print("\nDone! Hard-refresh with Ctrl + Shift + R.")