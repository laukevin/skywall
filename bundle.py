import re
from pathlib import Path
from base64 import b64encode
from hashlib import sha256

base = Path(__file__).parent
index = base / "index.html"
source = index.read_text()
# Keep cached scripts from older releases out of a new lineup. Strip the
# version before inlining the very same files into the offline game.
assets = re.compile(r'((?:src|href)=")([\w.-]+\.(?:css|js))(?:\?v=[\da-f]+)?"')


def versioned(match):
    attr, name = match.groups()
    version = sha256((base / name).read_bytes()).hexdigest()[:12]
    return f'{attr}{name}?v={version}"'


published = assets.sub(versioned, source)
html = assets.sub(r'\1\2"', source)
html, stylesheet_count = re.subn(
    r'<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="arcade.css")[^>]*>',
    "<style>" + (base / "arcade.css").read_text() + "</style>",
    html,
)
if stylesheet_count != 1:
    raise ValueError("Expected exactly one arcade.css stylesheet link")
for name, mime in (("lookout.webp", "webp"), ("crest.svg", "svg+xml")):
    html = html.replace(name, "data:image/" + mime + ";base64," + b64encode((base / name).read_bytes()).decode())
for font in ("luck.ttf", "nunito.ttf"):
    html = html.replace(font, "data:font/ttf;base64," + b64encode((base / font).read_bytes()).decode())
for script in ("three.min.js", "journey.js", "scenery.js", "motion.js", "eyes.js", "titan-art.js", "portraits.js", "figures.js", "grin.js", "bend.js", "ink.js", "cup.js", "viewer.js", "reiner.js", "tilt.js", "game.js"):
    html = html.replace(f'<script src="{script}"></script>', "<script>" + (base / script).read_text() + "</script>")
licenses = "\n".join(p.read_text() for p in sorted(base.glob("*.LICENSE")))
(base / "Skywall-Rush.html").write_text(html + "\n<!--\n" + licenses + "\n-->")
if source != published:
    index.write_text(published)
