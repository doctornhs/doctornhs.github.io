"""AI 학습·데이터 수집 거부 표시를 모든 페이지에 맞춘다 (site_check.py --fix 가 호출)

- <meta name="tdm-reservation" content="1">  (TDM 권리 유보, W3C TDMRep)
- <meta name="robots" ...> 에 noai, noimageai 추가 (지원하는 수집기만 따름)
- 바닥글 저작권 문장 바로 뒤에 AI 학습 금지 문장
robots.txt, ai.txt, .well-known/tdmrep.json 은 저장소에 고정 파일로 둔다.
"""
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TDM = '<meta name="tdm-reservation" content="1">'
NOTE = {
    'ko': '<p class="copyright ai-note">인공지능(AI) 학습이나 데이터 수집을 위해 이 사이트의 글과 사진을 자동으로 수집·복제·이용하는 것을 허락하지 않습니다.</p>',
    'en': '<p class="copyright ai-note">Automated collection, copying or use of this site’s text and photographs for AI training or data mining is not permitted.</p>',
}
SKIP_DIRS = {'.git', 'tools', '.github', 'node_modules', 'assets'}


def fix_page(s, rel):
    if '<head' not in s:
        return s
    lang = 'en' if rel.startswith('en/') else 'ko'
    # 1) TDM 메타
    if 'name="tdm-reservation"' not in s:
        m = re.search(r'<meta charset[^>]*>', s, re.I)
        if m:
            s = s[:m.end()] + '\n' + TDM + s[m.end():]
    # 2) robots 메타에 noai
    m = re.search(r'<meta name="robots" content="([^"]*)"\s*/?>', s)
    if m:
        toks = [t.strip() for t in m.group(1).split(',') if t.strip()]
        for t in ('noai', 'noimageai'):
            if t not in toks:
                toks.append(t)
        new = '<meta name="robots" content="%s">' % ', '.join(toks)
        if m.group(0) != new:
            s = s[:m.start()] + new + s[m.end():]
    else:
        i = s.find(TDM)
        if i >= 0:
            s = s[:i + len(TDM)] + '\n<meta name="robots" content="noai, noimageai">' + s[i + len(TDM):]
    # 3) 바닥글 문장
    if 'class="copyright ai-note"' not in s:
        m = re.search(r'<p class="copyright">.*?</p>', s, re.S)
        if m:
            s = s[:m.end()] + NOTE[lang] + s[m.end():]
    return s


def process(fix):
    changed = []
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if d not in SKIP_DIRS]
        for f in fn:
            if not f.endswith('.html'):
                continue
            p = os.path.join(dp, f)
            rel = os.path.relpath(p, ROOT).replace(os.sep, '/')
            if rel.startswith('naver') or rel.startswith('google'):
                continue  # 검색엔진 소유 확인 파일은 건드리지 않음
            s = open(p, encoding='utf-8').read()
            s2 = fix_page(s, rel)
            if s2 != s:
                changed.append(rel)
                if fix:
                    open(p, 'w', encoding='utf-8').write(s2)
    return changed


if __name__ == '__main__':
    import sys
    print(len(process('--fix' in sys.argv)))
