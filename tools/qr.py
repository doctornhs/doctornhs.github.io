"""칼럼·기고문마다 QR 코드(SVG)를 만든다 (site_check.py --fix 가 호출)

assets/qr/<ko|en>/<columns|press>/<slug>.svg
QR 주소에는 utm_source=clinic&utm_medium=qr 를 붙여, 진료실에서 찍고 들어온 방문을 애널리틱스에서 따로 볼 수 있게 한다.
reportlab(순수 파이썬 QR 인코더)이 없으면 건너뛴다.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://orthonam.com/'
TAG = '?utm_source=clinic&utm_medium=qr'


def url_for(lang, sub, f):
    return SITE + ('en/' if lang == 'en' else '') + sub + '/' + f + TAG


def svg(data):
    from reportlab.graphics.barcode import qrencoder as q
    c = q.QRCode(None, q.QRErrorCorrectLevel.M)
    c.addData(data)
    c.make()
    n = c.getModuleCount()
    pad = 4
    d = []
    for r in range(n):
        x = 0
        while x < n:
            if c.isDark(r, x):
                s = x
                while x < n and c.isDark(r, x):
                    x += 1
                d.append('M%d %dh%dv1h-%dz' % (s + pad, r + pad, x - s, x - s))
            else:
                x += 1
    w = n + 2 * pad
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" shape-rendering="crispEdges">'
            '<rect width="%d" height="%d" fill="#fff"/><path fill="#1d2430" d="%s"/></svg>') % (w, w, w, w, ''.join(d))


def targets():
    for lang, pre in (('ko', ''), ('en', 'en/')):
        for sub in ('columns', 'press'):
            d = os.path.join(ROOT, pre + sub)
            if not os.path.isdir(d):
                continue
            for f in sorted(os.listdir(d)):
                if f.endswith('.html') and f != 'index.html':
                    yield lang, sub, f


def process(fix):
    try:
        import reportlab  # noqa: F401
    except ImportError:
        return None
    made = []
    for lang, sub, f in targets():
        out = os.path.join(ROOT, 'assets', 'qr', lang, sub, f[:-5] + '.svg')
        if os.path.exists(out):
            continue
        made.append(out)
        if fix:
            os.makedirs(os.path.dirname(out), exist_ok=True)
            open(out, 'w', encoding='utf-8').write(svg(url_for(lang, sub, f)))
    return made


if __name__ == '__main__':
    import sys
    r = process('--fix' in sys.argv)
    print('skipped (no reportlab)' if r is None else len(r))
