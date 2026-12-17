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
