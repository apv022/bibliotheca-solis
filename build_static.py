"""Build only the public, profile-free web frontend for static hosting."""
import json
from pathlib import Path

from solis_web import PUBLIC, REGISTRY, assets

ROOT = Path(__file__).resolve().parent
FILES = {'index.html', 'icon.svg', 'style.css', 'app.js', 'peers.js', 'public.js',
         'public.css', 'atalanta-1617.jpg', 'source.zip', 'catalog.json', 'discovery.json'}


def build():
    routes = assets(public=True, sample=False)
    coverage = dict(REGISTRY)
    sources = []
    for key, (name, host, description) in PUBLIC.items():
        sources.append(dict(kind=key, name=name, origin='https://'+host, description=description))
        coverage[key] = 'On demand · ' + description
    files = {path[1:] or 'index.html': body for path, (_, body) in routes.items()}
    if json.loads(files.pop('catalog')) != []:
        raise ValueError('Public catalog must be empty')
    files['catalog.json'] = b'[]'
    files['discovery.json'] = json.dumps(dict(hosted=True, records=[], peers=[],
        publicSources=sources, coverage=coverage), ensure_ascii=False).encode()
    if set(files) != FILES:
        raise ValueError('Review public assets before changing the static build')
    dest = ROOT/'dist'
    if dest.is_symlink() or (dest.exists() and any(p.name not in FILES or p.is_symlink()
                                                 or not p.is_file() for p in dest.iterdir())):
        raise ValueError('Use a clean dist directory')
    dest.mkdir(exist_ok=True)
    for name, data in files.items():
        (dest/name).write_bytes(data)
    print(f'Built {len(files)} public files in dist')


if __name__ == '__main__':
    build()
