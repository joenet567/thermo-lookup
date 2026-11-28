import pdfplumber, re, json, sys, io
import os as _os
_D = _os.path.dirname(_os.path.abspath(__file__))
_p = lambda f: _os.path.join(_D, f)

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
if len(sys.argv) != 2:
    sys.exit('usage: python src/parse.py <path-to-Appendix-A.pdf>\n'
             'Writes tables.json next to this script. The PDF is Cengel, Appendix A '
             '(Property Tables and Charts, SI Units); it is not included in this repo.')
PDF = sys.argv[1]

def norm(s):
    s = s.replace('\u2212', '-').replace('\u00d7', 'x').replace('\u2013','-')
    # "x 10 -3"  ->  "e-3"   (also positive exponents)
    s = re.sub(r'x\s*10\s*-\s*(\d+)', r'e-\1', s)
    s = re.sub(r'x\s*10\s*(\d+)',     r'e\1',  s)
    # glue the exponent onto the mantissa:  "1.792 e-3" -> "1.792e-3"
    s = re.sub(r'(\d)\s+e([+-]?\d+)', r'\1e\2', s)
    # thousands separators inside numbers: 1,002.1 -> 1002.1
    s = re.sub(r'(\d),(\d{3})', r'\1\2', s)
    # leading minus split from its digits: "- 150" -> "-150"
    s = re.sub(r'-\s+(?=[\d.])', '-', s)
    return s

NUM = re.compile(r'^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$')
def tok(line):
    """Return list of floats / None (for em-dash placeholders), or None if not a data row."""
    out = []
    for t in norm(line).split():
        if NUM.match(t):
            out.append(float(t))
        elif t in ('-', '\u2014', '--'):
            out.append(None)
        else:
            return None
    return out or None

def page_lines(n):
    with pdfplumber.open(PDF) as pdf:
        return (pdf.pages[n-1].extract_text() or '').split('\n')

# ---------- A-15 : saturated water (14 columns) ----------
water = []
for ln in page_lines(26):
    r = tok(ln)
    if r and len(r) in (12, 13, 14) and r[0] is not None and 0 < r[0] <= 375:
        r = r + [None] * (14 - len(r))
        water.append(r)

# ---------- A-22 : air @ 1 atm (8 columns) ----------
air = []
for ln in page_lines(34):
    r = tok(ln)
    if r and len(r) == 8 and r[0] is not None and -200 <= r[0] <= 2000:
        air.append(r)

# ---------- A-23 : water vapour @ 1 atm (8 columns, last block of pp.35-36) ----------
steam = []
grab = False
for pg in (35, 36):
    for ln in page_lines(pg):
        if 'Water vapor' in ln:
            grab = True
            continue
        if grab:
            r = tok(ln)
            if r and len(r) == 8:
                steam.append(r)

print('water rows:', len(water), ' air rows:', len(air), ' steam rows:', len(steam))
print('water T :', [r[0] for r in water])
print('air   T :', [r[0] for r in air])
print('steam T :', [r[0] for r in steam])
print()
print('water first:', water[0]); print('water T=100:', [r for r in water if r[0]==100][0])
print('water last :', water[-1])
print('air   first:', air[0]);   print('air   T=20 :', [r for r in air if r[0]==20][0])
print('air   last :', air[-1])
print('steam first:', steam[0]); print('steam last :', steam[-1])

json.dump({'water': water, 'air': air, 'steam': steam}, open(_p('tables.json'),'w'), indent=0)
