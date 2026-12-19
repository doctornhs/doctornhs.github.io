#!/usr/bin/env python3
"""orthonam.com 사이트 점검·자동 수리 스크립트.

글을 올린 뒤 push 전에 실행하세요:
    python3 tools/site_check.py --fix

검사하는 것 (한국어·영어 모두):
  1. search-index.json 이 올바른 JSON 인지 (깨지면 검색 전체가 멈춤)
  2. 모든 항목에 t,u,c,g,d,s,k,b 가 문자열로 들어 있는지 -> 빠지면 페이지에서 채움
  3. 항목의 u 가 실제 파일을 가리키는지
  4. columns/, press/ 의 모든 글이 색인에 있는지 -> 없으면 페이지에서 만들어 추가
  5. 같은 u 가 두 번 들어 있지 않은지 -> 중복 제거
  6. columns/ 의 글이 칼럼 목록(columns/index.html)에 있는지 (경고만)
  7. 모든 페이지 <head>에 보안 meta(Content-Security-Policy, referrer)가 있는지 -> 없으면 넣음
  8. 본문에 base64로 박힌 사진이 있는지 -> assets/img/<해시>.webp 파일로 빼냄 (페이지 속도)

--fix 없이 실행하면 문제만 보고하고, 문제가 있으면 종료 코드 1을 돌려줍니다.
GitHub Actions(.github/workflows/site-check.yml)가 push 때마다 --fix 로 자동 실행합니다.
"""
import html
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIELDS = 'tucgdskb'

# 보안 헤더 (GitHub Pages는 서버 헤더를 못 바꾸므로 모든 페이지 <head>에 meta로 넣는다)
CSP = ("default-src 'self'; "
       "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.googletagmanager.com; "
       "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src 'self' https://fonts.gstatic.com data:; "
       "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.g.doubleclick.net https://www.google.com https://www.google.co.kr; "
       "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://formsubmit.co; "
       "media-src 'self'; frame-src 'self' https://docs.google.com https://www.youtube-nocookie.com https://www.youtube.com; "
       "object-src 'none'; base-uri 'self'; form-action 'self' https://docs.google.com; upgrade-insecure-requests")
SEC_META = ('<meta http-equiv="Content-Security-Policy" content="%s">'
            '<meta name="referrer" content="strict-origin-when-cross-origin">' % CSP)
CAT = {
    'ko': {'knee': '무릎', 'fracture': '골절·뼈 건강', 'foot': '발과 발목', 'shoulder': '어깨',
           'hip': '고관절·골반', 'hand': '손·손목', 'tumor': '종양', 'essay': '진료 이야기'},
    'en': {'knee': 'Knee', 'fracture': 'Fractures and Bone Health', 'foot': 'Foot and Ankle',
           'shoulder': 'Shoulder', 'hip': 'Hip and Pelvis', 'hand': 'Hand and Wrist',
           'tumor': 'Tumor', 'essay': 'Clinical Stories'},
}
KIND = {'ko': {'columns': '칼럼', 'press': '기고'}, 'en': {'columns': 'Column', 'press': 'Press'}}


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def strip(h):
    h = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', h, flags=re.S)
    h = re.sub(r'<[^>]+>', ' ', h)
    return re.sub(r'\s+', ' ', html.unescape(h)).strip()


def meta(pg, name):
    for pat in (r'<meta content="([^"]*)" (?:name|property)="%s"' % name,
                r'<meta (?:name|property)="%s" content="([^"]*)"' % name):
        m = re.search(pat, pg)
        if m:
            return html.unescape(m.group(1))
    return ''


def from_page(lang, u):
    """페이지 HTML에서 색인 항목을 만든다."""
    pre = '' if lang == 'ko' else 'en/'
    pg = read(pre + u)
    e = {}
    m = re.search(r'<h1[^>]*>(.*?)</h1>', pg, re.S)
    e['t'] = strip(m.group(1)) if m else ''
    e['u'] = u
    sec = u.split('/')[0]
    e['c'] = KIND[lang].get(sec, '')
    m = re.search(r'<p class="eyebrow cat-eyebrow"><a href="[^"#]*#([a-z]+)"', pg)
    if m:
        e['g'] = CAT[lang].get(m.group(1), '')
    elif sec == 'press':
        e['g'] = '기고·언론' if lang == 'ko' else 'Press & Writing'
    else:
        e['g'] = ''
    m = re.search(r'"datePublished": "(\d{4})-(\d{2})-(\d{2})', pg)
    e['d'] = '.'.join(m.groups()) if m else ''
    e['s'] = meta(pg, 'description')
    e['k'] = meta(pg, 'keywords')
    i = pg.find('<article')
    a = pg[i:] if i >= 0 else pg
    m = re.search(r'<div[^>]*class="share"', a)
    if m:
        a = a[:m.start()]
    a = re.sub(r'<div class="refs-box">.*?</div>', '', a, flags=re.S)
    e['b'] = strip(a)
    return e


def last_good(path):
    """git 기록에서 마지막으로 정상이던 색인을 찾는다."""
    try:
        hs = subprocess.run(['git', 'log', '--format=%H', '-n', '80', '--', path], cwd=ROOT,
                            capture_output=True, text=True).stdout.split()
    except Exception:
        return None
    for h in hs:
        r = subprocess.run(['git', 'show', '%s:%s' % (h, path)], cwd=ROOT, capture_output=True, text=True)
        try:
            return r.stdout, json.loads(r.stdout), h
        except Exception:
            continue
    return None


def check(lang, fix):
    pre = '' if lang == 'ko' else 'en/'
    path = pre + 'search-index.json'
    problems, fixed = [], []
    try:
        raw = read(path)
        data = json.loads(raw)
    except Exception as ex:
        lg = last_good(path) if fix else None
        if not lg:
            return ['%s: JSON이 깨졌습니다 (%s) — 직접 고쳐야 합니다' % (path, ex)], [], False
        raw, data, h = lg
        problems.append('%s: JSON이 깨져 %s 커밋의 정상 색인으로 되돌린 뒤 빠진 글을 다시 채웁니다' % (path, h[:7]))
        fixed.append('복원 %s' % h[:7])
    compact = raw.count('","u":') > raw.count('", "u": ')

    seen, out = set(), []
    for e in data:
        u = e.get('u') if isinstance(e, dict) else None
        if not isinstance(u, str) or not u:
            problems.append('%s: u 가 없는 항목 %r' % (path, e if not isinstance(e, dict) else e.get('t')))
            fixed.append('u 없는 항목 삭제')
            continue
        if u in seen:
            problems.append('%s: 중복 항목 %s' % (path, u))
            fixed.append('중복 삭제 %s' % u)
            continue
        seen.add(u)
        target = u.split('?')[0].split('#')[0]
        if not os.path.exists(os.path.join(ROOT, pre + target)):
            problems.append('%s: 파일이 없는 항목 %s' % (path, u))
            fixed.append('없는 파일 항목 삭제 %s' % u)
            continue
        miss = [k for k in FIELDS if not isinstance(e.get(k), str) or (k in 'tsb' and not e.get(k))]
        if miss:
            problems.append('%s: %s 항목에 %s 빠짐' % (path, u, ','.join(miss)))
            pe = from_page(lang, u)
            for k in FIELDS:
                if not isinstance(e.get(k), str) or (k in 'tsb' and not e.get(k)):
                    e[k] = pe.get(k, '')
            fixed.append('채움 %s (%s)' % (u, ','.join(miss)))
        out.append(e)

    # columns/, press/ 의 글이 색인에 다 있는지
    for sec in ('columns', 'press'):
        d = os.path.join(ROOT, pre + sec)
        if not os.path.isdir(d):
            continue
        for fn in sorted(os.listdir(d)):
            if not fn.endswith('.html') or fn == 'index.html':
                continue
            u = sec + '/' + fn
            if u not in seen:
                problems.append('%s: 색인에 없는 글 %s' % (path, u))
                e = from_page(lang, u)
                out.insert(0, e)
                seen.add(u)
                fixed.append('추가 %s' % u)

    # 칼럼 목록에 없는 칼럼 (경고만)
    warn = []
    ci = os.path.join(ROOT, pre + 'columns/index.html')
    if os.path.exists(ci):
        listed = set(re.findall(r'href="([^"/]+\.html)"', read(pre + 'columns/index.html')))
        for fn in sorted(os.listdir(os.path.join(ROOT, pre + 'columns'))):
            if fn.endswith('.html') and fn != 'index.html' and fn not in listed:
                warn.append('%scolumns/index.html: 칼럼 목록에 없는 글 %s (경고)' % (pre, fn))

    changed = bool(fixed)
    if fix and changed:
        txt = json.dumps(out, ensure_ascii=False, separators=(',', ':') if compact else None)
        json.loads(txt)
        with open(os.path.join(ROOT, path), 'w', encoding='utf-8') as f:
            f.write(txt)
    return problems, warn, changed


def security(fix):
    """모든 HTML 페이지에 보안 meta(CSP, referrer)가 있는지 확인하고, 없으면 넣는다."""
    problems = []
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if d not in ('.git', 'tools', '.github', 'node_modules')]
        for f in fn:
            if not f.endswith('.html'):
                continue
            full = os.path.join(dp, f)
            rel = os.path.relpath(full, ROOT)
            with open(full, encoding='utf-8') as fh:
                h = fh.read()
            if '<head' not in h:
                continue  # 네이버 소유 확인 파일 같은 조각 파일
            if 'http-equiv="Content-Security-Policy"' in h and 'name="referrer"' in h:
                continue
            problems.append('%s: 보안 meta(CSP/referrer) 없음' % rel)
            if fix:
                h = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', h)
                h = re.sub(r'<meta name="referrer"[^>]*>', '', h)
                m = re.search(r'<meta charset="[^"]*"\s*/?>', h) or re.search(r'<head[^>]*>', h)
                h = h[:m.end()] + SEC_META + h[m.end():]
                with open(full, 'w', encoding='utf-8') as fh:
                    fh.write(h)
    return problems


def main():
    fix = '--fix' in sys.argv
    bad = False
    # 본문에 박힌 사진(base64)은 assets/img/ 의 WebP 파일로 빼낸다 (페이지 속도)
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    try:
        import extract_images
        pages, n = extract_images.process(fix)
        if pages:
            if fix:
                print('  -> 사진 %d장을 파일로 빼냈습니다 (페이지 %d개).' % (n, len(pages)))
            else:
                print('문제: 본문에 박힌 사진 %d장 (페이지 %d개) — --fix 로 파일로 빼내세요' % (n, len(pages)))
                bad = True
    except ImportError as ex:
        print('경고: 사진 분리 도구를 불러오지 못했습니다 (%s)' % ex)
    # 칼럼·기고문 근거·검토 표시와 검색엔진용 구조화 정보 (tools/enhance.py)
    try:
        import enhance
        ch = enhance.process(fix)
        if ch:
            if fix:
                print('  -> %d개 글에 근거·검토 표시/구조화 정보를 맞췄습니다.' % len(ch))
            else:
                print('문제: 근거·검토 표시나 구조화 정보가 맞지 않는 글 %d개 — --fix 로 고치세요' % len(ch))
                bad = True
    except ImportError as ex:
        print('경고: 보강 도구를 불러오지 못했습니다 (%s)' % ex)
    # 칼럼마다 진료실용 QR 코드 (tools/qr.py)
    try:
        import qr
        made = qr.process(fix)
        if made is None:
            print('경고: reportlab이 없어 QR 코드를 만들지 못했습니다 (pip install reportlab)')
        elif made:
            if fix:
                print('  -> QR 코드 %d개를 만들었습니다.' % len(made))
            else:
                print('문제: QR 코드가 없는 글 %d개 — --fix 로 만드세요' % len(made))
                bad = True
    except ImportError as ex:
        print('경고: QR 도구를 불러오지 못했습니다 (%s)' % ex)
    # AI 학습·데이터 수집 거부 표시 (tools/ai_guard.py)
    try:
        import ai_guard
        ch = ai_guard.process(fix)
        if ch:
            if fix:
                print('  -> %d개 페이지에 AI 학습 거부 표시를 맞췄습니다.' % len(ch))
            else:
                print('문제: AI 학습 거부 표시가 빠진 페이지 %d개 — --fix 로 고치세요' % len(ch))
                bad = True
    except ImportError as ex:
        print('경고: AI 거부 도구를 불러오지 못했습니다 (%s)' % ex)
    sp = security(fix)
    for p in sp[:10]:
        print('문제:', p)
    if len(sp) > 10:
        print('문제: ... 외 %d개 페이지' % (len(sp) - 10))
    if sp:
        if fix:
            print('  -> %d개 페이지에 보안 meta를 넣었습니다.' % len(sp))
        else:
            bad = True
    for lang in ('ko', 'en'):
        problems, warn, changed = check(lang, fix)
        for p in problems:
            print('문제:', p)
        for w in warn:
            print('경고:', w)
        if problems:
            if fix and changed and not any('직접 고쳐야' in p for p in problems):
                print('  -> %s 색인을 자동으로 고쳤습니다.' % lang)
            else:
                bad = True
    # 검색 페이지가 빈 항목에도 멈추지 않도록 방어 코드가 있는지
    for p in ('search.html', 'en/search.html'):
        if os.path.exists(os.path.join(ROOT, p)) and "e.b=e.b||''" not in read(p):
            print('문제: %s 에 빈 항목 방어 코드가 없습니다' % p)
            bad = True
    # 시리즈(series.json)와 증상 길잡이(symptom.html)가 가리키는 글이 실제로 있는지
    sj = os.path.join(ROOT, 'series.json')
    if os.path.exists(sj):
        try:
            data = json.loads(read('series.json'))
            for s in data['series']:
                for it in s['items']:
                    for pre in ('', 'en/'):
                        if not os.path.exists(os.path.join(ROOT, pre + it['u'])):
                            print('문제: series.json [%s] 의 글 %s%s 파일이 없습니다 (직접 고쳐야 함)' % (s['id'], pre, it['u']))
                            bad = True
        except Exception as ex:
            print('문제: series.json 을 읽을 수 없습니다 (%s) — 시리즈 안내가 멈춥니다' % ex)
            bad = True
    for p, pre in (('symptom.html', ''), ('en/symptom.html', 'en/')):
        if os.path.exists(os.path.join(ROOT, p)):
            for u in set(re.findall(r'"u": ?"((?:columns|press)/[^"]+\.html)"', read(p))):
                if not os.path.exists(os.path.join(ROOT, pre + u)):
                    print('문제: %s 가 없는 글 %s 를 가리킵니다 (직접 고쳐야 함)' % (p, u))
                    bad = True
    if not bad:
        print('사이트 점검 통과')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
