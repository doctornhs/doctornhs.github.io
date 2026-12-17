"""칼럼·기고문 페이지 보강 (site_check.py --fix 가 매번 호출)

1. 근거·검토 표시: 제목 아래 meta 줄 다음에 "참고문헌 N편 · 최종 검토 날짜" 줄을 넣는다.
   - 참고문헌 수는 본문의 참고문헌 목록(li)을 센다. 제목에 id="refs" 를 달아 바로 이동한다.
   - 최종 검토 날짜는 글 끝 저자 상자의 '최종 검토' 날짜, 없으면 글 날짜.
2. 검색엔진용 정보: MedicalWebPage(검토자·최종 검토일)와 BreadcrumbList JSON-LD를
   <script type="application/ld+json" id="ld-page"> 하나로 넣는다. Article의 dateModified를 검토일에 맞춘다.
여러 번 돌려도 결과가 같다.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://orthonam.com/'
KO_MONTH = '{y}년 {m}월 {d}일'
EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
             'September', 'October', 'November', 'December']
AUTHOR = {
    'ko': {'@type': 'Person', 'name': '남희승', 'jobTitle': '정형외과 전문의', 'url': SITE + 'about.html'},
    'en': {'@type': 'Person', 'name': 'Hee Seung Nam', 'jobTitle': 'Orthopedic Surgeon', 'url': SITE + 'en/about.html'},
}


def fmt(d, lang):
    y, m, dd = (int(x) for x in d.split('-'))
    if lang == 'ko':
        return KO_MONTH.format(y=y, m=m, d=dd)
    return '%s %d, %d' % (EN_MONTHS[m - 1], dd, y)


def targets():
    for pre in ('', 'en/'):
        for sub in ('columns', 'press'):
            d = os.path.join(ROOT, pre + sub)
            if not os.path.isdir(d):
                continue
            for f in sorted(os.listdir(d)):
                if f.endswith('.html') and f != 'index.html':
                    yield pre + sub + '/' + f, ('en' if pre else 'ko'), sub


def load_revs():
    p = os.path.join(ROOT, 'revisions.json')
    try:
        d = json.load(open(p, encoding='utf-8'))
    except Exception:
        return {}
    return {k: sorted(v, key=lambda r: r['d'], reverse=True) for k, v in d.items() if not k.startswith('_') and isinstance(v, list)}


REVS = {}


def revbox(revs, lang):
    if not revs:
        return ''
    items = ''.join('<li><time datetime="%s">%s</time> %s</li>' % (r['d'], fmt(r['d'], lang), html.escape(r.get(lang) or r.get('ko', ''), quote=False)) for r in revs)
    if lang == 'ko':
        head = '수정 이력 %d건 · 최근 <time datetime="%s">%s</time>' % (len(revs), revs[0]['d'], fmt(revs[0]['d'], 'ko'))
    else:
        head = '%d revision%s · latest <time datetime="%s">%s</time>' % (len(revs), '' if len(revs) == 1 else 's', revs[0]['d'], fmt(revs[0]['d'], 'en'))
    return '<details class="revs"><summary>%s</summary><ul>%s</ul></details>' % (head, items)


def badge(s, lang, kind, rel=''):
    art = s.find('<article')
    if art < 0:
        return s
    # 참고문헌 제목에 id
    s = re.sub(r'<h2(?![^>]*\bid=)([^>]*)>(참고문헌|References)</h2>', r'<h2 id="refs"\1>\2</h2>', s, count=1)
    m = re.search(r'<h2 id="refs"[^>]*>(?:참고문헌|References)</h2>\s*<(ol|ul)[^>]*>(.*?)</\1>', s, re.S)
    n = len(re.findall(r'<li[\s>]', m.group(2))) if m else 0
    rv = re.search(r'<p class="ab-meta">(?:최종 검토|Last reviewed) <time datetime="(\d{4}-\d{2}-\d{2})"', s)
    pm = re.search(r'<p class="meta">.*?<time datetime="(\d{4}-\d{2}-\d{2})"', s[art:], re.S)
    if not pm:
        return s
    pub = pm.group(1)
    rev = rv.group(1) if rv else pub
    if rev < pub:
        rev = pub
    revs = REVS.get(rel[3:] if rel.startswith('en/') else rel, [])
    if revs and revs[0]['d'] > rev:
        rev = revs[0]['d']
        # 저자 상자의 최종 검토 날짜도 맞춘다
        s = re.sub(r'(<p class="ab-meta">(?:최종 검토|Last reviewed) )<time datetime="\d{4}-\d{2}-\d{2}">[^<]*</time>',
                   lambda m: m.group(1) + '<time datetime="%s">%s</time>' % (rev, fmt(rev, lang)), s, count=1)
    if lang == 'ko':
        src = ('<a href="#refs">참고문헌 %d편</a>' % n) if n else ('잡지 기고문' if kind == 'press' else '')
        txt = '%s · 정형외과 전문의 작성·검토 · 최종 검토 <time datetime="%s">%s</time>' % (src, rev, fmt(rev, 'ko'))
    else:
        src = ('<a href="#refs">%d reference%s</a>' % (n, '' if n == 1 else 's')) if n else ('Magazine article' if kind == 'press' else '')
        txt = '%s · Written and reviewed by an orthopedic surgeon · Last reviewed <time datetime="%s">%s</time>' % (src, rev, fmt(rev, 'en'))
    txt = txt.lstrip(' ·')
    new = '<p class="evid">%s</p>' % txt + revbox(revs, lang)
    s = re.sub(r'\s*<p class="evid">.*?</p>', '', s, flags=re.S)
    s = re.sub(r'<details class="revs">.*?</details>', '', s, flags=re.S)
    mm = re.search(r'<p class="meta">.*?</p>', s[art:], re.S)
    i = art + mm.end()
    return s[:i] + '\n' + new + s[i:], rev, n


def ld(s, rel, lang, kind, rev):
    # Article dateModified
    def fix_article(m):
        try:
            d = json.loads(m.group(2))
        except Exception:
            return m.group(0)
        if not isinstance(d, dict) or d.get('@type') != 'Article':
            return m.group(0)
        if d.get('dateModified', '') < rev:
            d['dateModified'] = rev
        d.setdefault('mainEntityOfPage', SITE + rel)
        return m.group(1) + json.dumps(d, ensure_ascii=False) + '</script>'
    s = re.sub(r'(<script type="application/ld\+json">)(.*?)</script>', fix_article, s, count=1, flags=re.S)
    t = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    title = html.unescape(re.sub(r'<[^>]+>', '', t.group(1))).strip() if t else ''
    pre = 'en/' if lang == 'en' else ''
    if kind == 'press':
        crumbs = [('홈' if lang == 'ko' else 'Home', SITE + pre), ('기고·언론' if lang == 'ko' else 'Press & Writing', SITE + pre + 'press.html')]
    else:
        crumbs = [('홈' if lang == 'ko' else 'Home', SITE + pre), ('칼럼' if lang == 'ko' else 'Columns', SITE + pre + 'columns/index.html')]
        c = re.search(r'<p class="eyebrow cat-eyebrow"><a href="index.html#([a-z-]+)">([^<]+)</a>', s)
        if c:
            crumbs.append((html.unescape(c.group(2)), SITE + pre + 'columns/index.html#' + c.group(1)))
    crumbs.append((title, SITE + rel))
    page = {
        '@context': 'https://schema.org',
        '@graph': [
            {'@type': 'MedicalWebPage', 'url': SITE + rel, 'name': title, 'inLanguage': lang,
             'lastReviewed': rev, 'reviewedBy': AUTHOR[lang], 'audience': {'@type': 'PeopleAudience', 'audienceType': 'Patient'},
             'specialty': 'https://schema.org/Musculoskeletal'},
            {'@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(crumbs)]},
        ]}
    block = '<script type="application/ld+json" id="ld-page">%s</script>' % json.dumps(page, ensure_ascii=False)
    s = re.sub(r'<script type="application/ld\+json" id="ld-page">.*?</script>', '', s, flags=re.S)
    return s.replace('</head>', block + '</head>', 1)


def process(fix):
    global REVS
    REVS = load_revs()
    changed = []
    for rel, lang, kind in targets():
        p = os.path.join(ROOT, rel)
        s = open(p, encoding='utf-8').read()
        r = badge(s, lang, kind, rel)
        if isinstance(r, str):
            continue
        s2, rev, n = r
        s2 = ld(s2, rel, lang, kind, rev)
        if s2 != s:
            changed.append(rel)
            if fix:
                open(p, 'w', encoding='utf-8').write(s2)
    return changed


if __name__ == '__main__':
    import sys
    print(len(process('--fix' in sys.argv)))
