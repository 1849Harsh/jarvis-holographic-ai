"""Build the standalone source distribution from an explicit list of files."""

import hashlib
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


ROOT = Path(__file__).resolve().parents[1]
FILES = (
    "README.md", "LICENSE", "CHANGELOG.md", "THIRD_PARTY_NOTICES.md",
    "docs/guide.md", "guidelines/guidelines.md",
    "licenses/Apache-2.0.txt", "licenses/lucide.txt", "licenses/react.txt",
    "tsconfig.json", "pnpm-lock.yaml",
    "src/App.tsx", "src/Core.tsx", "src/Board.tsx", "src/Camera.tsx",
    "src/hand.worker.ts", "src/index.css", "src/main.tsx",
    "src/useAssistant.ts", "src/vite-env.d.ts",
)


def main():
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    package["scripts"].pop("bundle:source")
    name = f"{package['name']}-{package['version']}"
    target = ROOT / "releases" / f"{name}.zip"
    target.parent.mkdir(exist_ok=True)
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = html.replace("<!-- figma:lang -->", "en")
    html = "\n".join(line for line in html.splitlines() if "<!-- figma:" not in line)

    files = {path: (ROOT / path).read_bytes() for path in FILES}
    files["package.json"] = (json.dumps(package, indent=2) + "\n").encode()
    files["index.html"] = (html + "\n").encode()
    files["vite.config.ts"] = (ROOT / "scripts/standalone.vite.ts").read_bytes()
    files[".gitignore"] = b"node_modules/\ndist/\n.env*\n*.log\n.DS_Store\n"

    with ZipFile(target, "w") as archive:
        for path, content in sorted(files.items()):
            # Fixed timestamps and permissions keep identical builds reproducible.
            info = ZipInfo(f"{name}/{path}")
            info.external_attr = 0o100644 << 16
            archive.writestr(info, content, compress_type=ZIP_DEFLATED)
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    target.with_suffix(".zip.sha256").write_text(f"{digest}  {target.name}\n", encoding="utf-8")
    print(f"{target.name}  SHA-256: {digest}")


if __name__ == "__main__":
    main()
