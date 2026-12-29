"""Makes dist/play.html, the index.html of the private play link: no Y8 script, pretend ads. python3 tools/play.py"""
import os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('dist', exist_ok=True)
h = open('index.html', encoding='utf-8').read(); h = re.sub(r'<script src="https://cdn[^>]*></script>\n', '', h).replace('<script src="game.js">', '<script src="fake-ad.js"></script>\n<script src="game.js">')
assert 'fake-ad' in h and 'cdn.y8' not in h; open('dist/play.html', 'w', encoding='utf-8').write(h); print('dist/play.html')
