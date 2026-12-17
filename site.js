/* 다른 사이트가 이 페이지를 몰래 액자(iframe)로 띄워 클릭을 가로채는 공격(clickjacking) 방어 */
(function(){try{if(window.top!==window.self){window.top.location.replace(window.self.location.href);}}catch(e){document.documentElement.style.display='none';}})();
/* orthonam site helper: search link, font size, clinic notice */
(function(){
  var cs=document.currentScript;
  var base=(cs&&cs.src)?cs.src.slice(0,cs.src.lastIndexOf('/')+1):'/';
  /* 진료 안내 문구는 여기 한 곳만 고치면 모든 글에 반영됩니다. tel/url/hours는 비워 두면 표시되지 않습니다. */
  var CFG={org:'인천힘찬종합병원 정형외과',addr:'인천 남동구 논현로 72',tel:'1899-2220',telLabel:'대표전화 1899-2220',url:'',urlLabel:'진료 예약 안내',hours:''};
  var EN=document.documentElement.lang==='en';
  var pb=EN?base+'en/':base;
  var T=EN?{org:'Orthopedic Surgery, Incheon Himchan General Hospital',addr:'72 Nonhyeon-ro, Namdong-gu, Incheon, Korea',telLabel:'Main line 1899-2220 (within Korea)',
    lv:['Normal','Large','Extra large'],srch:'Search this site',srchTxt:'Search',fsA:'Text size: ',fsB:'. Tap to change',fsC:' (tap to change)',fsx:'A',
    fsrch:'Search site',lang:'한국어',langL:'한국어로 보기',ctaH:'If you need care',ctaP1:'I currently see patients at ',ctaP2:'. Please contact the hospital for appointments and hours.',
    aside:'Clinic information',contact:'Contact and inquiries',note:'I cannot give personal diagnoses or prescriptions by email through this site. For severe trauma or an emergency, call 119 (Korea) or go to the nearest emergency room.'}
   :{org:CFG.org,addr:CFG.addr,telLabel:CFG.telLabel,lv:['보통','크게','아주 크게'],srch:'사이트 안에서 검색',srchTxt:'검색',fsA:'글자 크기: ',fsB:'. 누르면 바뀝니다',fsC:' (누르면 바뀝니다)',fsx:'가',
    fsrch:'사이트 검색',lang:'English',langL:'View in English',ctaH:'진료가 필요하시다면',ctaP1:'현재 ',ctaP2:'에서 진료하고 있습니다. 진료 예약과 시간은 병원으로 문의해 주세요.',
    aside:'진료 안내',contact:'연락처·문의 안내',note:'이 사이트의 이메일로는 개인의 진단과 처방을 해 드릴 수 없습니다. 심한 외상이나 응급 상황은 119 또는 가까운 응급실로 가세요.'};
  var LV=T.lv;
  function otherLang(){var root;try{root=new URL(base).pathname}catch(e){root='/'}var p=location.pathname,rest=p.indexOf(root)===0?p.slice(root.length):p.replace(/^\//,'');
    if(EN){rest=rest.replace(/^en\//,'');return root+rest+location.search+location.hash}
    return root+'en/'+rest+location.search+location.hash}
  function get(){try{var n=parseInt(localStorage.getItem('orthonam-fs'),10);return n>=0&&n<=2?n:0}catch(e){return 0}}
  function put(n){try{localStorage.setItem('orthonam-fs',String(n))}catch(e){}}
  function apply(n){var r=document.documentElement;if(n)r.setAttribute('data-fs',String(n));else r.removeAttribute('data-fs');}
  function tools(){
    var nav=document.querySelector('header nav');if(!nav||nav.querySelector('.site-tools'))return;
    var box=document.createElement('span');box.className='site-tools';
    var a=document.createElement('a');a.href=pb+'search.html';a.setAttribute('aria-label',T.srch);
    a.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>'+T.srchTxt;
    var b=document.createElement('button');b.type='button';b.className='t-fs';
    b.innerHTML='<span aria-hidden="true">'+T.fsx+'</span><b aria-hidden="true">'+T.fsx+'</b>';
    function label(){var n=get();b.setAttribute('aria-label',T.fsA+LV[n]+T.fsB);b.title=T.fsA+LV[n]+T.fsC;}
    b.addEventListener('click',function(){var n=(get()+1)%3;put(n);apply(n);label();});
    var lg=document.createElement('a');lg.className='t-lang';lg.textContent=T.lang;lg.setAttribute('hreflang',EN?'ko':'en');lg.setAttribute('lang',EN?'ko':'en');lg.setAttribute('aria-label',T.langL);lg.href=otherLang();
    label();box.appendChild(a);box.appendChild(b);box.appendChild(lg);nav.appendChild(box);
  }
  function footer(){
    var f=document.querySelector('.fnav');if(!f||f.querySelector('.f-search'))return;
    var a=document.createElement('a');a.href=pb+'search.html';a.className='f-search';a.textContent=T.fsrch;f.insertBefore(a,f.firstChild);
  }
  function cta(){
    if(document.querySelector('.cta-box'))return;
    var slot=document.getElementById('cta-slot'),host=document.querySelector('article .author-box');
    if(!slot&&!host)return;
    var d=document.createElement('aside');d.className='cta-box';d.setAttribute('aria-label',T.aside);
    var h='<h2>'+T.ctaH+'</h2><p>'+T.ctaP1+'<strong>'+T.org+'</strong>'+(T.addr?(EN?' (':'(')+T.addr+')':'')+T.ctaP2+'</p>';
    var row='';
    if(CFG.tel)row+='<a class="p" href="tel:'+CFG.tel.replace(/[^0-9+]/g,'')+'">'+(T.telLabel||CFG.tel)+'</a>';
    if(CFG.url)row+='<a class="'+(CFG.tel?'':'p')+'" href="'+CFG.url+'" target="_blank" rel="noopener">'+CFG.urlLabel+'</a>';
    row+='<a href="'+pb+'contact.html">'+T.contact+'</a>';
    h+='<div class="cta-row">'+row+'</div><p class="cta-note">'+T.note+'</p>';
    d.innerHTML=h;
    if(slot)slot.appendChild(d);else host.parentNode.insertBefore(d,host.nextSibling);
  }
  function run(){tools();footer();cta();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

/* 시리즈 안내: 이 글이 속한 시리즈의 이전·다음 글을 글 끝에 보여 준다 (series.json) */
(function(){
  var cs=document.currentScript;var base=(cs&&cs.src)?cs.src.slice(0,cs.src.lastIndexOf('/')+1):'/';
  var p=location.pathname.replace(/^\/+/,'');var en=false;
  if(p.indexOf('en/')===0){en=true;p=p.slice(3);}
  if(!/^(columns|press)\/[^\/]+\.html$/.test(p)||/\/index\.html$/.test(p))return;
  if(!window.fetch)return;
  fetch(base+'series.json').then(function(r){return r.json()}).then(function(d){
    var L=en?'en':'ko',art=document.querySelector('article');if(!art)return;
    var hits=d.series.filter(function(s){return s.items.some(function(i){return i.u===p})}).slice(0,2);
    hits.forEach(function(s){
      var n=-1;s.items.forEach(function(i,k){if(i.u===p)n=k});
      var e=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
      var a=function(i,cls,lab){return i?'<a class="'+cls+'" href="../'+e(i.u)+'"><small>'+lab+'</small>'+e(i[L])+'</a>':'<span></span>'};
      var box=document.createElement('aside');box.className='series-box';box.setAttribute('aria-label',en?'Series':'시리즈');
      box.innerHTML='<p class="sb-k">'+(en?'Series':'시리즈')+' · '+(n+1)+' / '+s.items.length+'</p>'+
        '<p class="sb-t"><a href="../series.html#'+e(s.id)+'">'+e(s[L])+'</a></p>'+
        '<div class="sb-nav">'+a(s.items[n-1],'pv',en?'← Previous':'← 이전 글')+a(s.items[n+1],'nx',en?'Next →':'다음 글 →')+'</div>'+
        '<p class="sb-all"><a href="../series.html#'+e(s.id)+'">'+(en?'See the whole reading order':'시리즈 전체 순서 보기')+' →</a></p>';
      var sh=art.querySelector('.share');
      if(sh&&sh.parentNode)sh.parentNode.insertBefore(box,sh);else{var w=art.querySelector('.wrap')||art;w.appendChild(box);}
    });
  }).catch(function(){});
})();

/* 용어 풀이: 칼럼·기고문 본문에서 용어 사전(glossary.json)의 용어를 처음 나올 때 한 번씩 점선 밑줄로 표시하고,
   누르거나 손가락을 대면 짧은 풀이를 띄운다 */
(function(){
  var cs=document.currentScript;var base=(cs&&cs.src)?cs.src.slice(0,cs.src.lastIndexOf('/')+1):'/';
  var p=location.pathname.replace(/^\/+/,'');var en=false;
  if(p.indexOf('en/')===0){en=true;p=p.slice(3);}
  if(!/^(columns|press)\/[^\/]+\.html$/.test(p)||/\/index\.html$/.test(p))return;
  if(!window.fetch||!document.createTreeWalker)return;
  fetch(base+'glossary.json').then(function(r){return r.json()}).then(function(G){
    var list=G[en?'en':'ko'],art=document.querySelector('article .wrap')||document.querySelector('article');if(!art||!list)return;
    var map={},terms=[];
    list.forEach(function(g){g.t.forEach(function(t){map[t]=g;terms.push(t)})});
    terms.sort(function(a,b){return b.length-a.length});
    var esc=function(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')};
    var re=new RegExp((en?'\\b(':'(')+terms.map(esc).join('|')+(en?')\\b':')'),'g');
    var refs=document.querySelector('#refs');var refList=refs&&refs.nextElementSibling;
    var SKIP='a,h1,h2,h3,h4,figcaption,figure,button,nav,aside,svg,table thead,.evid,.meta,.eyebrow,.share,.series-box,.related,.author-box,.gl,script,style,label,summary';
    var seen={},nodes=[],w=document.createTreeWalker(art,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var e=n.parentElement;if(!e||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
      if(e.closest(SKIP))return NodeFilter.FILTER_REJECT;
      if(refList&&refList.contains(e))return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT}});
    while(w.nextNode())nodes.push(w.currentNode);
    var n=0;
    nodes.forEach(function(t){
      var s=t.nodeValue,last=0,frag=null,m;re.lastIndex=0;
      while((m=re.exec(s))){var g=map[m[1]];if(!g||seen[g.id])continue;seen[g.id]=1;
        frag=frag||document.createDocumentFragment();
        frag.appendChild(document.createTextNode(s.slice(last,m.index)));
        var sp=document.createElement('span');sp.className='gl';sp.tabIndex=0;sp.setAttribute('role','button');
        sp.setAttribute('data-g',g.id);sp.setAttribute('aria-label',m[1]+(en?': show definition':': 풀이 보기'));sp.textContent=m[1];
        frag.appendChild(sp);last=m.index+m[1].length;n++;}
      if(frag){frag.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(frag,t);}
    });
    if(!n)return;
    var byId={};list.forEach(function(g){byId[g.id]=g});
    var pop=document.createElement('div');pop.className='gl-pop';pop.setAttribute('role','tooltip');pop.id='gl-pop';pop.hidden=true;document.body.appendChild(pop);
    var cur=null,hideT=null;
    function show(el){clearTimeout(hideT);var g=byId[el.getAttribute('data-g')];if(!g)return;cur=el;
      pop.innerHTML='';var b=document.createElement('b');b.textContent=g.n;var d=document.createElement('span');d.textContent=g.d;
      var a=document.createElement('a');a.href='../glossary.html#'+g.id;a.textContent=en?'Glossary →':'용어 사전 →';
      pop.appendChild(b);pop.appendChild(d);pop.appendChild(a);pop.hidden=false;el.setAttribute('aria-describedby','gl-pop');
      var r=el.getBoundingClientRect(),pw=Math.min(320,innerWidth-24);pop.style.width=pw+'px';
      var x=Math.max(12,Math.min(r.left+scrollX,scrollX+innerWidth-pw-12));
      var y=r.bottom+scrollY+8;pop.style.left=x+'px';pop.style.top=y+'px';
      var ph=pop.offsetHeight;if(r.bottom+ph+12>innerHeight&&r.top>ph+12)pop.style.top=(r.top+scrollY-ph-8)+'px';}
    function hide(){hideT=setTimeout(function(){pop.hidden=true;if(cur)cur.removeAttribute('aria-describedby');cur=null},120)}
    document.addEventListener('mouseover',function(e){var el=e.target.closest&&e.target.closest('.gl');if(el)show(el);else if(e.target.closest&&e.target.closest('.gl-pop'))clearTimeout(hideT);});
    document.addEventListener('mouseout',function(e){if(e.target.closest&&(e.target.closest('.gl')||e.target.closest('.gl-pop')))hide();});
    document.addEventListener('focusin',function(e){var el=e.target.closest&&e.target.closest('.gl');if(el)show(el);});
    document.addEventListener('focusout',function(e){if(e.target.closest&&e.target.closest('.gl'))hide();});
    document.addEventListener('click',function(e){var el=e.target.closest&&e.target.closest('.gl');
      if(el){e.preventDefault();if(cur===el&&!pop.hidden){pop.hidden=true;cur=null}else show(el);return;}
      if(!(e.target.closest&&e.target.closest('.gl-pop'))){pop.hidden=true;cur=null;}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){pop.hidden=true;cur=null}
      else if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('gl')){e.preventDefault();show(e.target)}});
  }).catch(function(){});
})();

/* 칼럼·기고문 끝: 질문하기 상자, 새 글 알림 신청, 진료실용 QR 보기 */
(function(){
  var cs=document.currentScript;var base=(cs&&cs.src)?cs.src.slice(0,cs.src.lastIndexOf('/')+1):'/';
  var p=location.pathname.replace(/^\/+/,'');var en=false;
  if(p.indexOf('en/')===0){en=true;p=p.slice(3);}
  var m=p.match(/^(columns|press)\/([^\/]+)\.html$/);
  if(!m||m[2]==='index')return;
  // 질문 양식의 '미리 채우기' 항목 번호(entry.XXXX)를 알면 넣는다. 비어 있으면 제목을 안내만 한다.
  var QA_FORM='https://docs.google.com/forms/d/e/1FAIpQLSfEZ2-pn2-NlrZhwSC9T0uoXE71foQJCI1RFAaj4FwP26x92Q/viewform',QA_ENTRY='';
  var art=document.querySelector('article .wrap')||document.querySelector('article');if(!art)return;
  var h1=art.querySelector('h1');var title=h1?h1.textContent.trim():document.title;
  var e=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var share=art.querySelector('.share');
  // 1) 질문하기
  var href=QA_FORM+(QA_ENTRY?('?usp=pp_url&'+QA_ENTRY+'='+encodeURIComponent((en?'About: ':'글: ')+title+'\n')):'');
  var ask=document.createElement('aside');ask.className='ask-box';ask.setAttribute('aria-label',en?'Ask about this article':'이 글에 대해 질문하기');
  ask.innerHTML=en?
    '<p class="ab-t">Questions about this article?</p><p>Send them through the form. Questions that may help others are answered on the <a href="../qna.html">Q&amp;A</a> page with personal details removed.'+(QA_ENTRY?'':' Please mention the article title, <b>'+e(title)+'</b>, in your question.')+'</p><p class="ab-b"><a class="btn" href="'+e(href)+'" target="_blank" rel="noopener">Ask a question</a></p><p class="ab-n">General questions only; I cannot diagnose or read your images. For emergencies, call 119 or go to an emergency room.</p>':
    '<p class="ab-t">이 글을 읽고 궁금한 점이 있으신가요?</p><p>아래 양식으로 보내 주세요. 여러 분께 도움이 될 질문은 개인 정보를 덜어 내고 <a href="../qna.html">묻고 답하기</a>에 답과 함께 올립니다.'+(QA_ENTRY?'':' 질문에 이 글 제목 <b>「'+e(title)+'」</b>을 함께 적어 주시면 더 정확히 답할 수 있습니다.')+'</p><p class="ab-b"><a class="btn" href="'+e(href)+'" target="_blank" rel="noopener">질문하기</a></p><p class="ab-n">이름과 연락처는 받지 않습니다. 개인의 진단이나 영상 판독은 해 드릴 수 없으며, 응급 상황은 119 또는 가까운 응급실로 가세요.</p>';
  // 2) 새 글 알림 (아래 공통 함수가 입력 칸을 만든다)
  var sub=document.createElement('div');sub.setAttribute('data-sub','');ask.appendChild(sub);
  if(share&&share.parentNode)share.parentNode.insertBefore(ask,share);else art.appendChild(ask);
  // 3) QR 보기 (공유 버튼 옆)
  var qsrc=base+'assets/qr/'+(en?'en':'ko')+'/'+m[1]+'/'+m[2]+'.svg';
  var sb=share&&share.querySelector('.share-b');
  if(sb){
    var b=document.createElement('button');b.type='button';b.className='sb';b.setAttribute('data-s','qr');
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>'+(en?'QR code':'QR 코드')+'</span>';
    sb.appendChild(b);
    var ov=null;
    function close(){if(ov){ov.remove();ov=null;b.focus();}}
    b.addEventListener('click',function(){
      ov=document.createElement('div');ov.className='qr-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label',en?'QR code for this article':'이 글의 QR 코드');
      ov.innerHTML='<div class="qr-card"><button type="button" class="qr-x" aria-label="'+(en?'Close':'닫기')+'">×</button><p class="qr-k">orthonam.com</p><p class="qr-t">'+e(title)+'</p><img src="'+e(qsrc)+'" alt="'+(en?'QR code linking to this article':'이 글로 가는 QR 코드')+'" width="320" height="320"><p class="qr-n">'+(en?'Point your phone camera at the code to open this article.':'휴대폰 카메라로 찍으면 이 글이 열립니다.')+'</p></div>';
      document.body.appendChild(ov);var x=ov.querySelector('.qr-x');x.focus();
      x.addEventListener('click',close);ov.addEventListener('click',function(ev){if(ev.target===ov)close();});
      document.addEventListener('keydown',function k(ev){if(ev.key==='Escape'){close();document.removeEventListener('keydown',k);}});
    });
  }
})();


/* 새 글 알림 신청: data-sub 자리에 이메일 입력 칸을 만든다. 신청은 FormSubmit을 거쳐 운영자 메일로 전달된다. */
(function(){
  var TO='doctorheeseung@gmail.com';
  var path=location.pathname.replace(/^\/+/,'');var en=path.indexOf('en/')===0;
  var depth=path.split('/').length-1;var up=depth>0?Array(depth+1).join('../'):'';
  var PRIV=up+(en?'en/':'')+'privacy.html',RSS=up+'rss.xml';
  function build(slot){
    var f=document.createElement('form');f.className='sub-form';f.setAttribute('novalidate','');
    var sid='sf-'+Math.random().toString(36).slice(2,8);
    f.innerHTML='<label class="sf-l" for="'+sid+'">'+(en?'Get an e-mail when a new article is published':'새 글이 올라오면 이메일로 알려 드립니다')+'</label>'+
      '<div class="sf-row"><input type="email" id="'+sid+'" name="email" autocomplete="email" required placeholder="'+(en?'Your e-mail address':'이메일 주소')+'" aria-label="'+(en?'E-mail address':'이메일 주소')+'">'+
      '<input type="text" name="_honey" tabindex="-1" autocomplete="off" class="sf-hp" aria-hidden="true">'+
      '<button type="submit">'+(en?'Subscribe':'알림 신청')+'</button></div>'+
      '<p class="sf-n">'+(en?'Used only to send new-article notices; unsubscribe any time. <a href="'+PRIV+'">Privacy</a> · <a href="'+RSS+'">RSS</a>':'새 글 소식을 보내는 데만 쓰고, 언제든 그만 받을 수 있습니다. <a href="'+PRIV+'">개인정보 안내</a> · <a href="'+RSS+'">RSS</a>')+'</p>'+
      '<p class="sf-msg" role="status" aria-live="polite"></p>';
    var inp=f.querySelector('input[type=email]');
    var msg=f.querySelector('.sf-msg'),btn=f.querySelector('button');
    f.addEventListener('submit',function(ev){ev.preventDefault();
      var v=inp.value.trim();var hp=f.querySelector('.sf-hp');if(hp&&hp.value)return;
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){msg.className='sf-msg err';msg.textContent=en?'Please enter a valid e-mail address.':'이메일 주소를 확인해 주세요.';inp.focus();return;}
      btn.disabled=true;msg.className='sf-msg';msg.textContent=en?'Sending…':'보내는 중…';
      var ac=window.AbortController?new AbortController():null,timer=setTimeout(function(){if(ac)ac.abort();},20000);
      fetch('https://formsubmit.co/ajax/'+TO,{method:'POST',signal:ac?ac.signal:undefined,headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({email:v,_subject:'[orthonam] 새 글 알림 신청 / New-article notice sign-up',_template:'table',_captcha:'false',
          '신청 페이지':location.href.split('#')[0],'언어':en?'English':'한국어'})})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(d){if(!r.ok||d.success==='false'||d.success===false)throw 0;})})
      .then(function(){f.reset();msg.className='sf-msg ok';msg.textContent=en?'Thank you. You will get an e-mail when a new article is published.':'신청되었습니다. 새 글이 올라오면 이메일로 알려 드리겠습니다.';})
      .catch(function(){msg.className='sf-msg err';
        var mt='mailto:'+TO+'?subject='+encodeURIComponent(en?'[orthonam] Subscribe to new articles':'[orthonam] 새 글 알림 신청')+'&body='+encodeURIComponent((en?'Please notify me of new articles at: ':'새 글 알림 받을 주소: ')+v);
        msg.innerHTML=(en?'It could not be sent just now. Please try again later, or <a href="'+mt+'">sign up by e-mail</a>.':'지금은 신청을 보내지 못했습니다. 잠시 뒤 다시 시도하시거나 <a href="'+mt+'">메일로 신청</a>해 주세요.');})
      .then(function(){clearTimeout(timer);btn.disabled=false;});
    });
    slot.innerHTML='';slot.appendChild(f);
  }
  function run(){document.querySelectorAll('[data-sub]').forEach(build);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  // 칼럼 끝 상자는 다른 스크립트가 나중에 만들 수 있어 한 번 더 찾는다
  setTimeout(function(){document.querySelectorAll('[data-sub]:empty').forEach(build);},0);
})();
