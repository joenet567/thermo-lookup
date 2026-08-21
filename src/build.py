import json, io, os, sys
import os as _os
_D = _os.path.dirname(_os.path.abspath(__file__))
_p = lambda f: _os.path.join(_D, f)

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

d = json.load(open(_p('tables.json')))
def rowjs(r):
    out=[]
    for v in r:
        if v is None: out.append('null')
        else:
            s = repr(float(v))
            if s.endswith('.0'): s = s[:-2]
            out.append(s)
    return '[' + ','.join(out) + ']'
def tabjs(name, rows):
    return '  ' + name + ':[\n    ' + ',\n    '.join(rowjs(r) for r in rows) + '\n  ]'
DATA = '{\n' + ',\n'.join([tabjs('water', d['water']), tabjs('air', d['air']), tabjs('steam', d['steam'])]) + '\n}'

body = io.open(_p('body.html'), encoding='utf-8').read()
app  = io.open(_p('app.js'),   encoding='utf-8').read().replace('/*__DATA__*/', DATA)

content = body.rstrip() + '\n\n<script>\n' + app.rstrip() + '\n</script>\n'

# 1) artifact source: content only, no document wrapper
io.open(_p('artifact.html'), 'w', encoding='utf-8').write(content)

# 2) standalone document for laptop + phone
standalone = (
'<!doctype html>\n<html lang="en">\n<head>\n'
'<meta charset="utf-8">\n'
'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
'<meta name="color-scheme" content="light dark">\n'
'<meta name="description" content="Interpolated thermophysical properties of water, air and water vapor at 1 atm, from Cengel Appendix A (SI).">\n'
'<meta name="mobile-web-app-capable" content="yes">\n'
'<meta name="apple-mobile-web-app-capable" content="yes">\n'
'<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n'
'<link rel="icon" href="data:image/svg+xml,'
  '%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E'
  '%3Crect width=%2732%27 height=%2732%27 rx=%275%27 fill=%27%230B6E8F%27/%3E'
  '%3Ctext x=%2716%27 y=%2723%27 font-family=%27monospace%27 font-size=%2719%27 '
  'font-weight=%27bold%27 fill=%27white%27 text-anchor=%27middle%27%3ET%3C/text%3E%3C/svg%3E">\n'
+ content.replace('<title>', '<title>', 1) +
'</body>\n</html>\n')
# move the <title> and <link>/<style> head bits before </head>
head_end = standalone.find('<div class="wrap">')
standalone = standalone[:head_end] + '</head>\n<body>\n' + standalone[head_end:]
out = os.path.join(r'D:\3D Printing\Cycloidal drive\Cycloidal arm\thermo-lookup', 'water-air-1atm.html')
io.open(out, 'w', encoding='utf-8').write(standalone)

print('artifact.html  ', len(content), 'bytes')
print(out, os.path.getsize(out), 'bytes')
print('water/air/steam rows:', len(d['water']), len(d['air']), len(d['steam']))
