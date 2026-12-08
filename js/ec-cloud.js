/* 영어 교실 클라우드 백업 연결 (선택). 저장 키 eclass.v1과 형식은 그대로예요.
   맞추는 것: 설정, 내가 넣은 기사(예시 기사 제외), 수업 기록, 내 생각 노트, 단어장
   이 기기에만: 지금 보고 있는 기사, 사용 통계 설정 */
(function(){'use strict';
const EC=window.EC;if(!EC||!EC.store||!window.CloudSync)return;
const S=EC.store,KEY=S.KEY;
const wkey=w=>'word:'+String(w.w||'').toLowerCase()+'|'+(w.articleId||'')+'|'+(w.savedAt||'');
const LISTS=[['articles','art:',a=>!a.isExample,a=>a.createdAt||0],['sessions','ses:',()=>true,s=>s.startedAt||0],['notes','note:',()=>true,n=>n.date||n.saved||0]];
function read(){const d=S.data,m=new Map();if(!d)return Promise.resolve(m);
 m.set('settings',d.settings);
 LISTS.forEach(([f,p,ok])=>(d[f]||[]).forEach(x=>{if(x&&x.id&&ok(x))m.set(p+x.id,x)}));
 (d.words||[]).forEach(w=>{if(w&&w.w)m.set(wkey(w),w)});
 return Promise.resolve(m)}
function rebuild(arr,keyOf,keep,M,prefix,order){const seen=new Set(),out=[];
 arr.forEach(x=>{if(keep&&keep(x)){out.push(x);return}const k=keyOf(x);if(M.has(k)){out.push(M.get(k));seen.add(k)}});
 const add=[];M.forEach((v,k)=>{if(k.startsWith(prefix)&&!seen.has(k))add.push(v)});add.sort((a,b)=>String(order(a)).localeCompare(String(order(b)),undefined,{numeric:true}));
 return out.concat(add)}
function write(M){const d=S.data;
 if(M.has('settings'))d.settings=Object.assign({},d.settings,M.get('settings'));
 LISTS.forEach(([f,p,ok,ord])=>{d[f]=rebuild(d[f]||[],x=>p+x.id,x=>!ok(x),M,p,ord)});
 d.words=rebuild(d.words||[],wkey,null,M,'word:',w=>w.savedAt||0);
 if(!d.articles.some(a=>a.id===d.currentArticleId))d.currentArticleId=(d.articles[0]||{}).id;
 S.save();
 if(location.hash!=='#3')dispatchEvent(new HashChangeEvent('hashchange'));   // 지금 화면 다시 그리기
 return Promise.resolve()}
const set=Storage.prototype.setItem,del=Storage.prototype.removeItem;
Storage.prototype.setItem=function(k,v){set.call(this,k,v);if(this===localStorage&&k===KEY)CloudSync.changed()};
Storage.prototype.removeItem=function(k){del.call(this,k);if(this===localStorage&&k===KEY)CloudSync.changed()};
CloudSync.init({app:'english-classroom',title:'영어 교실',
 what:'넣은 기사·수업 기록·내 생각 노트·단어장',
 note:'기사·수업 기록·노트·단어장·설정이 맞춰져요. 음성과 사용 통계 설정은 보내지 않아요.',
 theme:{bg:'var(--glass)',fg:'var(--tx)',sub:'var(--sub)',line:'var(--edge)',accent:'#7FA7FF',acfg:'#0E0F12'},
 start:{title:'가상 영어 교실',icon:'icons/icon-192.png',
  lead:'뉴스 기사로 <b>영어 토론</b>을 연습해요.',
  feats:['폰·아이패드·PC에서 같은 단어장과 노트','기기를 바꿔도 클라우드에서 복구'],
  theme:{bg:'#0E0F12',fg:'#F2F2F4',sub:'#9A9CA5',line:'rgba(255,255,255,.18)',ac:'#7FA7FF',acfg:'#0E0F12',btn:'#7FA7FF',btnfg:'#0E0F12',bd:'0',r:'16px'}},
 mount:()=>document.getElementById('s1'),
 place:(p,el)=>{const g=p.querySelector('.gaset');p.insertBefore(el,g||null)},
 canApply:()=>location.hash!=='#3'&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&!document.activeElement.closest('.cs')),
 resolve:(k,l,c,first)=>k==='settings'&&first?c:l,
 read,write});
})();
