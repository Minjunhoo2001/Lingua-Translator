"""Validate the source-only release without loading providers or credentials."""
from pathlib import Path
import json, re
root = Path(__file__).resolve().parents[1]
m = json.loads((root / 'manifest.json').read_text(encoding='utf-8'))
assert m['manifest_version'] == 3
assert all(0 <= int(x) <= 65535 for x in m['version'].split('.'))
refs = [m['action']['default_popup'], m['background']['service_worker'], *m['icons'].values()]
for group in m['content_scripts']:
    refs.extend(group.get('js', []))
for name in refs:
    assert (root / name).is_file(), name
for html in root.glob('*.html'):
    text = html.read_text(encoding='utf-8')
    for src in re.findall(r'<script[^>]+src="([^"]+)"', text):
        assert not src.startswith(('http:', 'https:')), (html, src)
        assert (root / src).is_file(), (html, src)
for page in ('popup.html', 'pdf.html', 'ocr.html', 'guide.html'):
    assert m['version_name'] in (root / page).read_text(encoding='utf-8'), page
print('PASS manifest, referenced assets, local script paths, and version labels')
