# orthonam.com 작업 규칙 (모든 대화 창 공통)

이 저장소는 GitHub Pages로 바로 공개되는 정적 사이트입니다. 어느 창에서 작업하든 아래 순서를 지켜 주세요.

## 올리기 전 반드시
1. 작업 시작 전 `git pull` — 다른 창에서 동시에 글을 올립니다.
2. 글을 추가·수정한 뒤 **push 전에** `python3 tools/site_check.py --fix` 를 실행하고, "사이트 점검 통과"가 나와야 push 합니다.
   - search-index.json 항목 하나라도 t,u,c,g,d,s,k,b 가 빠지거나 JSON이 깨지면 사이트 검색 전체가 멈춥니다 (2026-12-08 실제 발생).
3. push 직전에 다시 `git pull --rebase` 후 push.

## 새 칼럼을 올릴 때 함께 고칠 파일 (한국어·영어 둘 다)
- columns/<slug>.html, en/columns/<slug>.html, og 이미지
- columns/index.html (목록 + 전체·분야 숫자), area-*.html 분야 목록
- index.html 홈 최신 글·숫자·분야 카드 숫자
- search-index.json (항목에 b=본문 텍스트까지 전부), rss.xml, sitemap.xml
- 기고문은 칼럼이 아니라 press/ 아래에 두고 press.html 목록에 연결합니다.
- 새 글이 맞는 시리즈가 있으면 series.json 해당 시리즈 items에 순서에 맞게 넣습니다 (u, ko, en). 글 끝의 "시리즈 이전·다음 글" 상자와 series.html·en/series.html 목록이 이것을 씁니다 — series.html 목록에도 같은 글을 추가합니다.
- 증상으로 찾을 만한 글이면 symptom.html·en/symptom.html 안 스크립트의 D 데이터(부위 → 증상 → 글 목록)에 넣습니다.
- 새 글에 자주 쓰는 정형외과 용어가 있으면 glossary.json에 넣습니다 (ko·en 각각 id, n=대표 표기, t=찾을 표기들, d=풀이). 칼럼 본문에서 처음 나오는 용어에 풀이가 자동으로 뜹니다. glossary.html 목록에도 같은 항목을 추가합니다.
- 제목 아래 "참고문헌 N편 · 최종 검토" 줄과 검색엔진용 MedicalWebPage·Breadcrumb 정보는 `tools/site_check.py --fix`가 tools/enhance.py로 자동으로 넣습니다. 참고문헌 제목은 `<h2>참고문헌</h2>` / `<h2>References</h2>` 형식을 지키고, 글을 고쳐 다시 검토했다면 저자 상자의 '최종 검토' 날짜를 바꿉니다.
- 골절 회복 계산기(recovery.html)의 부위별 기간은 칼럼 fracture-healing-time의 표와 같아야 합니다. 표를 고치면 계산기도 함께 고칩니다.
- 발행한 글의 내용을 고치면 revisions.json에 {"d": 날짜, "ko": 고친 내용, "en": ...}을 남깁니다 (오탈자·디자인만 바꾼 것은 제외). 제목 아래 '수정 이력', 저자 상자의 최종 검토 날짜, 검색엔진용 dateModified는 site_check가 맞춥니다.
- 칼럼마다 진료실용 QR 코드(assets/qr/…svg)는 site_check가 자동으로 만듭니다. 진료실 QR 모음(clinic-qr.html, 검색 제외)의 목록은 새 글을 올릴 때 함께 추가합니다.
- 칼럼 끝의 질문하기 상자·새 글 알림 신청·QR 버튼은 site.js가 모든 칼럼·기고문에 자동으로 붙입니다. 질문 양식의 '미리 채운 링크' 항목 번호를 알게 되면 site.js의 QA_ENTRY에 넣으면 글 제목이 자동으로 채워집니다.

## 사진
- 본문 사진은 base64로 박지 않고 assets/img/ 의 WebP 파일로 둡니다. base64로 넣어도 `tools/site_check.py --fix`가 파일로 빼내고 loading="lazy"를 붙입니다.

## 보안
- 모든 페이지 <head>에는 보안 meta(Content-Security-Policy, referrer)가 들어갑니다. 새 페이지는 기존 페이지를 복사해 만들면 따라오고, 빠져도 `tools/site_check.py --fix`가 넣어 줍니다.
- 외부 스크립트·iframe·폰트 출처를 새로 쓰려면 tools/site_check.py의 CSP 허용 목록에 먼저 추가해야 브라우저가 막지 않습니다. 꼭 필요한 곳만 추가합니다.
- 저장소에 비밀번호·API 키·환자 정보가 담긴 파일(엑셀, 원본 사진, 메모)을 올리지 않습니다. 이 저장소는 전체가 공개입니다.

## AI 학습 거부
- robots.txt는 AI 학습용 수집기(GPTBot, ClaudeBot, CCBot 등)를 막고, 출처 링크를 다는 AI 검색(OAI-SearchBot, Claude-SearchBot, PerplexityBot)과 일반 검색엔진은 허용합니다. 구글 제미나이(Google-Extended)는 원장님 지시로 2026-12-23부터 허용합니다. 바꿀 때는 원장님과 먼저 상의합니다.
- 모든 페이지의 tdm-reservation·noai 메타와 바닥글의 AI 학습 금지 문장은 `tools/site_check.py --fix`가 tools/ai_guard.py로 넣습니다. ai.txt, .well-known/tdmrep.json도 지우지 않습니다.

## 병원 정보와 증례 (의료광고)
- 병원 이름·주소·전화·진료 일정은 clinic.html·en/clinic.html(진료 안내) 한 곳에만 둡니다. 칼럼, 분야 페이지, site.js의 글 끝 상자에는 넣지 않습니다. (2026-12-23 원장님 결정)
- 새 증례 글을 올리기 전에 다섯 가지를 확인합니다: ① 수술 전·후 사진마다 촬영 시기를 적었는가 ② 그 수술의 부작용·합병증을 본문 크기 글씨로 적었는가 ③ 관절경·절개 등 수술 장면 사진이 꼭 필요한가 ④ 결과를 보장하는 말("깨끗이 나았다", "완치")이 없는가 ⑤ 환자를 알아볼 수 있는 정보(직업, 정확한 날짜, 사고 경위의 조합)가 없는가.
- knee-decision.html(인공관절 결정 노트)에는 점수·성공 확률·수술 권유를 넣지 않습니다. 고른 항목을 질문 문장으로 바꾸는 일만 합니다. 숫자를 고치면 아래 참고문헌도 함께 고칩니다.

## 콘텐츠 원칙
- 임상 사진에는 워터마크, 환자 이름·등록번호·병원 정보는 절대 싣지 않습니다.
- 날짜는 미래로 쓰지 않습니다.

GitHub Actions(.github/workflows/site-check.yml)도 push 때마다 같은 점검을 돌려, 고칠 수 있는 색인 문제는 자동으로 고쳐 다시 커밋합니다. 그래도 2번은 건너뛰지 마세요.
