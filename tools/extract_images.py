#!/usr/bin/env python3
"""HTML 안에 통째로 박힌 사진(data:image/...;base64)을 assets/img/<해시>.webp 파일로 빼냅니다.

페이지가 가벼워져 휴대폰에서 빨리 열리고, 한국어·영어 페이지가 같은 사진을 쓰면 파일 하나를 함께 씁니다.
site_check.py --fix 가 자동으로 부릅니다. 단독 실행: python3 tools/extract_images.py
"""
import base64
import hashlib
import io
import os
import re
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, 'assets', 'img')
PAT = re.compile(r'(src|poster)="data:image/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=\s]+)"')


def save_webp(raw, kind):
    h = hashlib.sha1(raw).hexdigest()[:16]
    ext = 'gif' if kind == 'gif' else 'webp'
    name = '%s.%s' % (h, ext)
    path = os.path.join(IMG_DIR, name)
    if not os.path.exists(path):
        os.makedirs(IMG_DIR, exist_ok=True)
        if kind == 'gif':
            with open(path, 'wb') as f:
                f.write(raw)
        else:
            im = Image.open(io.BytesIO(raw))
            if kind == 'png':
                im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
                im.save(path, 'WEBP', quality=90, method=4)
            else:
                im.convert('RGB').save(path, 'WEBP', quality=82, method=4)
    return path


def process(fix=True):
    changed_pages, n_img = [], 0
    for dp, dn, fn in os.walk(ROOT):
        dn[:] = [d for d in dn if d not in ('.git', 'tools', '.github', 'node_modules', 'assets')]
        for f in fn:
            if not f.endswith('.html'):
                continue
            full = os.path.join(dp, f)
            with open(full, encoding='utf-8') as fh:
                h = fh.read()
            if 'base64,' not in h:
                continue
            found = PAT.findall(h)
            if not found:
                continue
            if not fix:
                changed_pages.append(os.path.relpath(full, ROOT))
                n_img += len(found)
                continue

            def rep(m):
                attr, kind, b64 = m.group(1), m.group(2), re.sub(r'\s', '', m.group(3))
                path = save_webp(base64.b64decode(b64), 'jpeg' if kind == 'jpg' else kind)
                rel = os.path.relpath(path, dp).replace(os.sep, '/')
                return '%s="%s"' % (attr, rel)

            new = PAT.sub(rep, h)
            # 본문 사진은 화면에 가까워질 때 불러오기
            new = re.sub(r'<img(?![^>]*\bloading=)([^>]*\bsrc="[^"]*assets/img/)', r'<img loading="lazy"\1', new)
            if new != h:
                with open(full, 'w', encoding='utf-8') as fh:
                    fh.write(new)
                changed_pages.append(os.path.relpath(full, ROOT))
                n_img += len(found)
    return changed_pages, n_img


if __name__ == '__main__':
    pages, n = process('--check' not in sys.argv)
    print('사진 %d장, 페이지 %d개 처리' % (n, len(pages)))
