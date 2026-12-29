"""Builds dist/grumpy-monster-makeover.zip for Y8: python3 ship.py
Holds only index.html and the scripts it loads. It is opened again and checked at the end: no pretend ads, no outside links but the Y8 script."""
import os, re, sys, time, zipfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SDK = 'https://cdn.y8.com/minimal-sdk/2-0/y8.min.js'
html = re.sub(r'<meta name="claude:search"[^>]*>\n', '', open('index.html', encoding='utf-8').read())
files = [s for s in re.findall(r'<script src="([^"]+)"', html) if not s.startswith('http')]
os.makedirs('dist', exist_ok=True); out = 'dist/grumpy-monster-makeover.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('index.html', html)
    for f in files: z.write(f)
bad = []
with zipfile.ZipFile(out) as z:
    if SDK not in z.read('index.html').decode('utf-8'): bad.append('the Y8 script is missing')
    if not re.search(r"APP_ID: '\w+', GAME_ID: '\d+'", z.read('config.js').decode('utf-8')): bad.append('config.js: Y8 ids missing')
    for n in z.namelist():
        t = z.read(n).decode('utf-8')
        if n == 'fake-ad.js' or re.search(r'MM-FAKE-AD|Pretend ad|fake-ad', t): bad.append(n + ': pretend ads')
        if re.search(r'location\.(search|hash)|URLSearchParams|\bfetch\(|XMLHttpRequest', t): bad.append(n + ': reads the page address or loads something')
        for u in re.findall(r'https?://[^\s"\'<>)]+', t):
            if u != SDK: bad.append(n + ': outside link ' + u)
if os.path.getsize(out) > 1024 * 1024: bad.append('over 1 MB')
if bad: os.remove(out); print('NOT SHIPPED\n' + '\n'.join(bad)); sys.exit(1)
print(f'{out}: {len(files) + 1} files, {os.path.getsize(out) // 1024} KB, {time.strftime("%H:%M:%S")}. No pretend ads inside.')
