"""Exercise vercel.json rewrites and headers locally with synthetic API responses."""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import tempfile
from threading import Thread
import unittest
from urllib.request import urlopen
from urllib.error import HTTPError
from zipfile import ZipFile
import io

import package_web
from build_static import FILES


class StaticSite(unittest.TestCase):
    def test_static(self):
        with tempfile.TemporaryDirectory() as tmp:
            archive = package_web.build()
            with ZipFile(io.BytesIO(archive)) as z:
                z.extractall(tmp)
            root = Path(tmp)/package_web.NAME
            cfg = json.loads((root/'vercel.json').read_text())
            self.assertEqual(cfg['buildCommand'], 'python3 -B -S build_static.py')
            self.assertIsNone(cfg['framework'])
            self.assertEqual(cfg['installCommand'], '')
            self.assertEqual(cfg['outputDirectory'], 'dist')
            dist = root/'dist'
            (root/'peers.json').write_text('private')
            (root/'catalog.json').write_text('private')
            env = dict(os.environ, GOOGLE_BOOKS_API_KEY='sentinel-key', OCLC_WSKEY='sentinel-key')
            subprocess.run(cfg['buildCommand'].split(), cwd=root, check=True, env=env)
            for asset in dist.iterdir():
                self.assertNotIn(b'sentinel-key', asset.read_bytes())
            self.assertEqual({p.name for p in dist.iterdir()}, FILES)
            self.assertEqual(archive, (dist/'source.zip').read_bytes())
            self.assertEqual(len(cfg['headers']), 1)
            self.assertEqual(cfg['headers'][0]['source'], '/(.*)')
            headers = {h['key']:h['value'] for h in cfg['headers'][0]['headers']}
            rewrites = {r['source']:r['destination'] for r in cfg['rewrites']}
            self.assertEqual(rewrites, {'/catalog':'/catalog.json','/discovery':'/discovery.json'})
            with subprocess.Popen(['python3','-B','-S','solis_web.py','--port','0'],
                                  cwd=root, stdout=subprocess.PIPE, text=True) as server:
                try:
                    origin = server.stdout.readline().strip()
                    with urlopen(origin) as r:
                        self.assertEqual(headers, {k:v for k,v in r.headers.items()
                            if k not in ('Server','Date','Content-Type','Content-Length')})
                    for route, name in rewrites.items():
                        with urlopen(origin+route) as r:
                            self.assertEqual(json.load(r),json.loads((dist/name[1:]).read_text()))
                finally:
                    server.terminate()

            class Handler(SimpleHTTPRequestHandler):
                def __init__(self,*args):
                    super().__init__(*args,directory=dist)

                def do_GET(self):
                    path = self.path.split('?')[0]
                    self.path = rewrites.get(path, path)
                    super().do_GET()

                def end_headers(self):
                    for k,v in headers.items():
                        self.send_header(k,v)
                    super().end_headers()

                def log_message(self,*args):
                    pass

            with ThreadingHTTPServer(('127.0.0.1',0), Handler) as site:
                thread = Thread(target=site.serve_forever,daemon=True)
                thread.start()
                try:
                    url = f'http://127.0.0.1:{site.server_port}'
                    for path in ('/local-cache.js','/peers.json','/catalog-index','/file/1497','/.env'):
                        with self.assertRaises(HTTPError) as failure:
                            urlopen(url+path)
                        self.assertEqual(failure.exception.code,404)
                    subprocess.run(['node','test_public_web.cjs',url,'--static'],check=True,timeout=90)
                finally:
                    site.shutdown()
                    thread.join()
