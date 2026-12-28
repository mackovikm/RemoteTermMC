#!/usr/bin/env python3
"""Spojí docs/cs a docs/en do NAVOD.md/.docx a MANUAL.md/.docx."""
import shutil, subprocess
from pathlib import Path

root = Path(__file__).resolve().parent.parent
order = ["usage", "installation", "development"]
for lang, name, title in (("cs", "NAVOD", "RemoteTerm MeshCore – dokumentace"),
                          ("en", "MANUAL", "RemoteTerm MeshCore – documentation")):
    body = "\n\n".join((root / "docs" / lang / f"{n}.md").read_text(encoding="utf-8").strip() for n in order)
    md = root / f"{name}.md"
    md.write_text(f'---\ntitle: "{title}"\nlang: {lang}\n---\n\n{body}\n', encoding="utf-8")
    if shutil.which("pandoc"):
        subprocess.run(["pandoc", str(md), "-o", str(root / f"{name}.docx")], check=True)
    else:
        print("pandoc nenalezen, DOCX se nevytvořil")
    print(md.name)
