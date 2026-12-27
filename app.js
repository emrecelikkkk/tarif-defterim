{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const norm=s=>String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const T=window.TARIF,KEYS=Object.values(window.GRUP).flat(),reyon={};
for(const g in GRUP)for(const k of GRUP[g])reyon[k]=g;
const KAT=[...new Set(['Çorba','Meze','Salata','Ara sıcak','Ana yemek','Pilav ve makarna','Hamur işi','Kahvaltı','Tatlı','İçecek'])];
const ZOR=['','Kolay','Orta','Usta işi'];
const ET=new Set(GRUP['Et, tavuk, balık']);
const etsiz=r=>r.etsiz??=!r.m.some(m=>!m.o&&(ET.has(m.k)||m.k==='balık sosu'||m.k==='jelatin'||/et suyu|tavuk suyu|balık|kemi|dashi/i.test(m.p+m.n+m.s)&&!/su veya|veya su/.test(m.n)));
// Dolapta yoksa yerine geçebilecekler
const YERINE={lime:['limon'],'ekşi krema':['yoğurt'],parmesan:['kaşar'],mozzarella:['kaşar'],'konserve domates':['domates'],domates:['konserve domates'],'biber salçası':['domates salçası'],'domates salçası':['biber salçası'],'taze soğan':['soğan'],'arpacık soğan':['soğan'],'kırmızı biber':['yeşil biber'],'yeşil biber':['kırmızı biber'],'acı biber':['yeşil biber'],'çam fıstığı':['badem','ceviz'],'antep fıstığı':['ceviz'],'yer fıstığı':['badem'],'kuş üzümü':['kuru üzüm'],'füme et':['pastırma','sucuk'],pastırma:['füme et','sucuk'],noodle:['makarna'],'pirinç eriştesi':['noodle','makarna'],'nar ekşisi':['limon'],sirke:['limon'],kişniş:['maydanoz'],bal:['pekmez'],'kuzu eti':['dana eti'],'dana eti':['kuzu eti'],barbunya:['kuru fasulye'],'kuru fasulye':['barbunya'],'siyah fasulye':['barbunya'],'baklava yufkası':['yufka'],'pirinç yufkası':['yufka'],'hamburger ekmeği':['ekmek'],lavaş:['yufka'],roka:['marul'],karbonat:['kabartma tozu'],'galeta unu':['ekmek'],şehriye:['makarna'],ıspanak:['roka'],kalamar:['karides'],midye:['karides'],hamsi:['balık'],'krem peynir':[],pekmez:['bal'],'taze fasulye':['bezelye']};

/* Kayıt: her öğe {v,t}; en son değişen kazanır, böylece telefon ve bilgisayar birleşir */
const AD=['dolap','fav','liste','not','benim'],S={};let bulut=null;
for(const d of AD){try{S[d]=JSON.parse(localStorage.getItem('tarif-'+d))||{}}catch{S[d]={}}}
const val=(d,k)=>S[d][k]?.v,keys=d=>Object.keys(S[d]).filter(k=>S[d][k].v!=null);
const yerel=d=>{try{localStorage.setItem('tarif-'+d,JSON.stringify(S[d]))}catch{}};
const kuyruk={};
function yaz(d){yerel(d);if(!bulut?.hazir[d])return;clearTimeout(kuyruk[d]);kuyruk[d]=setTimeout(async()=>{if(bulut.mesgul[d])return yaz(d);bulut.mesgul[d]=1;try{await bulut.c.doc(d).set({j:JSON.stringify(S[d])})}catch{}bulut.mesgul[d]=0},500)}
function put(d,k,v){S[d][k]={v,t:Date.now()};yaz(d)}
function birles(d,uzak){let geldi=0,fazla=0;
 for(const k in uzak)if(!S[d][k]||uzak[k].t>S[d][k].t){S[d][k]=uzak[k];geldi=1}
 for(const k in S[d])if(!uzak[k]||S[d][k].t>uzak[k].t)fazla=1;
 if(geldi){yerel(d);ciz()}if(fazla)yaz(d)}
(async()=>{try{const c=window.claude;if(!c?.use)return;
 c.use('sample').then(s=>{if(s){sample=s;$('ai').hidden=false}}).catch(()=>{});
 const [db,u]=await Promise.all([c.use('db'),c.use('user')]);const id=await u?.id();if(!db||!id)return;
 bulut={c:db.collection('data/users/'+id),hazir:{},mesgul:{}};
 for(const d of AD)bulut.c.doc(d).onSnapshot(s=>{if(s.metadata?.fromCache)return;bulut.hazir[d]=1;let u={};try{if(s.exists)u=JSON.parse(s.data().j)}catch{}birles(d,u)},()=>{});
}catch{}})();
let sample=null;

const hepsi=()=>[...T,...keys('benim').map(k=>val('benim',k))],bul=id=>T.find(r=>r.id===id)||val('benim',id);
const var_=k=>val('dolap',k)!=null;
const yer=k=>(YERINE[k]||[]).find(var_);
function eslesme(r){const g=[...new Set(r.m.filter(m=>m.k&&!m.o).map(m=>m.k))];const ek=g.filter(k=>!var_(k)&&!yer(k)),ik=g.filter(k=>!var_(k)&&yer(k));return{g,ek,ik,oran:g.length?(g.length-ek.length)/g.length:1}}
const sure=d=>d<60?d+' dk':Math.floor(d/60)+' sa'+(d%60?' '+d%60+' dk':'');
const kesir=n=>{if(n>=20)return String(Math.round(n));let t=Math.floor(n),f=n-t;const F=[[0,''],[.25,'¼'],[1/3,'⅓'],[.5,'½'],[2/3,'⅔'],[.75,'¾'],[1,'']];const b=F.reduce((a,c)=>Math.abs(c[0]-f)<Math.abs(a[0]-f)?c:a);if(b[0]===1)t++;return (t||'')+(t&&b[1]?' ':'')+b[1]||'¼'};
const mik=(m,o)=>[m.a!=null?kesir(m.a*o):'',m.p].filter(Boolean).join(' ');
const foto=(r,l=1)=>r.f?`<img src="img/${esc(r.id)}.jpg" alt="${esc(r.ad)}"${l?' loading="lazy"':''}>`:`<div class="no">${esc(r.ad)}</div>`;
const kalp=r=>`<button class="fav${val('fav',r.id)?' on':''}" data-fav="${esc(r.id)}" aria-pressed="${!!val('fav',r.id)}" aria-label="${esc(r.ad)} favori"><svg viewBox="0 0 24 24"><path d="M12 20s-8-5-9-10a4.900 4.900 0 0 1 9-3 4.900 4.900 0 0 1 9 3c-1 5-9 10-9 10z"/></svg></button>`;
const kart=(r,alt='')=>`<article class="c"><a href="#t-${esc(r.id)}"><div class="im">${foto(r)}</div><h3>${esc(r.ad)}</h3><p>${esc(r.un||r.mut)}, ${sure(r.dk)}, ${(ZOR[r.z]||'').toLocaleLowerCase('tr')}</p>${alt}</a>${kalp(r)}</article>`;
function haber(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(haber.t);haber.t=setTimeout(()=>e.hidden=true,2600)}

/* Tarifler */
const UN='~';let kat='';const mutfaklar=[...new Set(T.map(r=>r.mut))].sort((a,b)=>a==='Türk'?-1:b==='Türk'?1:a.localeCompare(b,'tr'));
const say=(f)=>T.filter(f).length;
const mops=()=>'<option value="">Tüm mutfaklar</option>'+mutfaklar.map(m=>`<option value="${m}">${m} (${say(r=>r.mut===m)})</option>`).join('');
$('fm').innerHTML=mops();
$('hs').textContent=`${T.length} tarif, ${mutfaklar.length} mutfak. Çorbadan tatlıya, malzemesi ve adımlarıyla.`;
{const d=new Date(),ana=T.filter(r=>r.f&&r.kat==='Ana yemek'),r=ana[(d.getFullYear()*372+d.getMonth()*31+d.getDate())%ana.length]||T[0];
$('day').href='#t-'+r.id;$('day').innerHTML=foto(r,0)+`<span>Günün tarifi: ${esc(r.ad)}</span>`}
const ara=r=>r._a??=norm([r.ad,r.mut,r.kat,r.un||'',...r.m.map(m=>m.n+' '+(m.k||''))].join(' '));
function tarifler(){
 $('cats').innerHTML=['',UN,...KAT].map(k=>`<button data-kat="${k}" class="${k===kat?'on':''}" aria-pressed="${k===kat}">${k===UN?'Unutulan lezzetler':k||'Hepsi'}</button>`).join('');$('unb').hidden=kat!==UN;$('fm').hidden=kat===UN;
 const q=norm($('q').value).split(/\s+/).filter(Boolean),m=kat===UN?'':$('fm').value,t=+$('ft').value,v=$('fv').value,s=$('fs').value;
 let l=hepsi().filter(r=>(!kat||(kat===UN?r.un:r.kat===kat))&&(!m||r.mut===m)&&(!t||r.dk<=t)&&(!v||etsiz(r))&&q.every(w=>ara(r).includes(w)));
 if(s)l=[...l].sort((a,b)=>s==='ad'?a.ad.localeCompare(b.ad,'tr'):a[s]-b[s]||a.dk-b.dk);
 else if(q.length)l=[...l].sort((a,b)=>norm(b.ad).includes(q[0])-norm(a.ad).includes(q[0]));
 $('cnt').textContent=l.length?l.length+' tarif':'Bu süzgeçlere uyan tarif yok. Birini kaldırmayı dene.';$('grid').innerHTML=l.map(r=>kart(r)).join('')}
$('cats').onclick=e=>{const b=e.target.closest('button');if(b){kat=b.dataset.kat;if(location.hash==='#unutulan')history.replaceState(null,'','#tarifler');tarifler()}};
$('q').oninput=()=>{tarifler()};$('q').onkeydown=e=>{if(e.key==='Enter')$('cats').scrollIntoView({block:'start'})};
for(const i of['fm','ft','fv','fs'])$(i).onchange=tarifler;
$('rnd').onclick=()=>location.hash='t-'+T[Math.random()*T.length|0].id;

/* Dolap */
let pkat='',acik=new Set(['Sebze ve ot','Et, tavuk, balık']);
const TEMEL=['soğan','sarımsak','domates','patates','yumurta','süt','yoğurt','tereyağı','un','pirinç','makarna','domates salçası','limon','şeker','ekmek'];
function dolap(){const q=norm($('pq').value),n=KEYS.filter(var_).length;
 $('pc').textContent=n?n+' malzeme':'Henüz boş';$('pclr').hidden=!n;$('pbas').hidden=TEMEL.every(var_);
 $('pg').innerHTML=Object.entries(GRUP).map(([g,ks])=>{const l=ks.filter(k=>!q||norm(k).includes(q));if(!l.length)return'';const s=ks.filter(var_).length;
  return `<details data-g="${g}"${q||acik.has(g)?' open':''}><summary>${g}${s?` (${s})`:''}</summary><div class="chips">${l.map(k=>`<button class="chip${var_(k)?' on':''}" data-k="${k}" aria-pressed="${var_(k)}">${k}</button>`).join('')}</div></details>`}).join('')||'<p class="soft">Bu adla malzeme yok.</p>';
 $('pcats').innerHTML=['',...KAT].map(k=>`<button data-kat="${k}" class="${k===pkat?'on':''}">${k||'Hepsi'}</button>`).join('');
 if(!n){$('pr').innerHTML='<div class="empty"><h2>Malzeme seçerek başla</h2><p>İki üç malzeme bile yeter. Çoğu evde bulunanları tek seferde ekleyip olmayanları çıkarabilirsin.</p><button class="b" data-temel>Temelleri ekle</button></div>';return}
 const L=hepsi().filter(r=>!pkat||r.kat===pkat).map(r=>({r,e:eslesme(r)})).filter(x=>x.e.g.length>x.e.ek.length).sort((a,b)=>a.e.ek.length-b.e.ek.length||b.e.g.length-a.e.g.length);
 const B=[['Hemen yapabilirsin',x=>!x.e.ek.length],['Tek eksik var',x=>x.e.ek.length===1],['İki üç eksikle',x=>x.e.ek.length>1&&x.e.ek.length<4]];
 $('pr').innerHTML=B.map(([t,f])=>{const l=L.filter(f).slice(0,24);return l.length?`<h2 class="sec">${t}</h2><div class="grid">${l.map(({r,e})=>kart(r,`<p class="mt">${e.ek.length?`Eksik: <em>${e.ek.map(esc).join(', ')}</em>`:'<b>Malzemeler tamam</b>'}${e.ik.length?`<br>${e.ik.map(k=>`${esc(k)} yerine ${esc(yer(k))}`).join(', ')}`:''}</p>`)).join('')}</div>`:''}).join('')||'<div class="empty"><h2>Üç eksiğin altında tarif çıkmadı</h2><p>Birkaç malzeme daha ekle veya başka bir bölüm seç.</p></div>'}
$('pg').addEventListener('toggle',e=>{if(!$('pq').value){const g=e.target.dataset.g;e.target.open?acik.add(g):acik.delete(g)}},true);
$('pg').onclick=e=>{const b=e.target.closest('[data-k]');if(b){const k=b.dataset.k;put('dolap',k,var_(k)?null:1);dolap();$('pg').querySelector(`[data-k="${k}"]`)?.focus({preventScroll:true})}};
$('pq').oninput=dolap;$('pcats').onclick=e=>{const b=e.target.closest('button');if(b){pkat=b.dataset.kat;dolap()}};
const temel=()=>{TEMEL.forEach(k=>var_(k)||put('dolap',k,1));dolap()};$('pbas').onclick=temel;
$('pr').onclick=e=>{if(e.target.closest('[data-temel]'))temel()};
$('pclr').onclick=()=>{const eski=keys('dolap');eski.forEach(k=>put('dolap',k,null));dolap();haber('Dolap boşaltıldı')};

/* Claude ile yeni tarif */
$('aib').onclick=async()=>{const m=KEYS.filter(var_),i=$('wish').value.trim(),b=$('aib'),s=$('ais');
 if(!m.length&&!i){s.hidden=false;s.textContent='Önce birkaç malzeme seç ya da isteğini yaz.';return}
 b.disabled=true;s.hidden=false;s.textContent='Tarif yazılıyor, bir dakikayı bulabilir.';
 try{const r=await sample.json(`Deneyimli bir ev aşçısısın. Türkçe, gerçekten çalışan, gıda güvenliğine uygun TEK bir tarif yaz.
Evdeki malzemeler: ${m.join(', ')||'belirtilmedi'}. Tuz, yağ, su, kuru baharat var. En fazla 2 eksik malzeme kullan; hepsini kullanmak zorunda değilsin.
Kullanıcının isteği: ${i||'yok'}
Şu tarifler zaten var, tekrar etme: ${T.filter(r=>eslesme(r).ek.length<2).slice(0,25).map(r=>r.ad).join(', ')}
Yalnızca şu JSON'u döndür: {"ad":string,"kategori":biri ${JSON.stringify(KAT)},"mutfak":string,"dakika":number,"kisi":number,"zorluk":1|2|3,"malzemeler":[{"miktar":number|null,"birim":string,"ad":string}],"adimlar":[string],"ipucu":string}. Malzeme adlarında mümkünse evdeki listedeki yazımı kullan. Süreleri "20 dk" biçiminde yaz. 4-7 adım.`,{modelTier:'default'});
  if(!r?.ad||!Array.isArray(r.malzemeler)||!Array.isArray(r.adimlar))throw{};
  const id='c'+Date.now();
  put('benim',id,{id,ad:String(r.ad),kat:KAT.includes(r.kategori)?r.kategori:'Ana yemek',mut:String(r.mutfak||'Ev usulü'),dk:+r.dakika||30,ki:+r.kisi||4,z:[1,2,3].includes(r.zorluk)?r.zorluk:1,claude:1,
   m:r.malzemeler.map(x=>{const ad=String(x.ad||''),k=KEYS.find(k=>norm(k)===norm(ad));return{a:typeof x.miktar==='number'?x.miktar:null,p:String(x.birim||''),n:ad,s:'',...(k?{k}:{})}}),s:r.adimlar.map(String),ip:String(r.ipucu||'')});
  put('fav',id,1);s.hidden=true;location.hash='t-'+id;
 }catch(e){s.textContent=e?.code==='rate_limited'?'Şu an çok istek var, birkaç dakika sonra dene.':e?.code==='not_granted'?'İzin verilmediği için tarif yazılamadı.':'Tarif yazılamadı, yeniden dene.'}
 b.disabled=false};

/* Tarif sayfası */
let acikId='',kisi=0,geri='tarifler';
const adim=t=>esc(t).replace(/(\d+) (dk|dakika|saniye|saat)(?![a-zçğıöşü])/g,(x,n,b)=>`<button class="tm" data-sn="${n*(b==='saniye'?1:b==='saat'?3600:60)}" title="Zamanlayıcı kur">${x}</button>`);
function tarif(r){if(acikId!==r.id){acikId=r.id;kisi=r.ki}
 const o=kisi/r.ki,e=eslesme(r),dolu=keys('dolap').length;
 $('v-tarif').innerHTML=`<div class="dh"><div class="im">${foto(r,0)}</div><div class="t"><div><a href="#${geri}" style="color:#ecd9e4">Geri dön</a></div><h1>${esc(r.ad)}</h1>
 <div class="fx"><span><b>${sure(r.dk)}</b>süre</span><span><b>${ZOR[r.z]}</b>zorluk</span><span><b>${esc(r.un||r.mut)}</b>${esc(r.kat)}</span></div>
 <div class="row"><button class="b" data-pisir>Pişirmeye başla</button><button class="b2" data-fav="${esc(r.id)}">${val('fav',r.id)?'Favorilerden çıkar':'Favorilere ekle'}</button></div>
 ${r.f?`<p class="cr">Fotoğraf: ${esc(r.f.a||'Wikimedia Commons')}, ${esc(r.f.l)}, <a href="${esc(r.f.p)}">kaynak</a></p>`:''}${r.claude?'<p class="cr">Bu tarifi Claude yazdı, mutfakta denenmedi.</p>':''}</div></div>
 <div class="w db"><section><h2>Malzemeler</h2><div class="st"><button data-ki="-1" aria-label="Azalt">−</button><b>${kisi} kişilik</b><button data-ki="1" aria-label="Artır">+</button></div>
 <ul class="ing">${r.m.map(m=>`<li><span>${esc(mik(m,o))} <b>${esc(m.n)}</b>${esc(m.s)}${m.o?' <span class="soft">(isteğe bağlı)</span>':''}</span>${dolu&&m.k?var_(m.k)?'<small>var</small>':yer(m.k)?`<small class="y">${esc(yer(m.k))} kullan</small>`:m.o?'':'<small class="x">eksik</small>':''}</li>`).join('')}</ul>
 <button class="b2" data-liste>${dolu&&e.ek.length<e.g.length?(e.ek.length?`Eksik ${e.ek.length} malzemeyi listeye ekle`:'Malzemelerin tamam'):'Malzemeleri listeye ekle'}</button></section>
 <section><h2>Yapılışı</h2><ol class="steps">${r.s.map(s=>`<li>${adim(s)}</li>`).join('')}</ol>${r.ip?`<p class="tip"><b>Püf noktası:</b> ${esc(r.ip)}</p>`:''}
 <label for="nt"><h3 style="margin-bottom:8px">Notlarım</h3></label><textarea id="nt" rows="3" placeholder="Tuzu az gelmişti, fırında 5 dakika fazla kaldı…">${esc(val('not',r.id))}</textarea>
 ${r.claude?'<p style="margin-top:16px"><button class="b2" data-sil>Bu tarifi sil</button></p>':''}</section></div>`}
let nt;$('v-tarif').addEventListener('input',e=>{if(e.target.id==='nt'){const id=acikId,v=e.target.value;clearTimeout(nt);nt=setTimeout(()=>put('not',id,v||null),400)}});
function ekle(r,o,hep){const l=r.m.filter(m=>m.k&&(!m.o||hep)&&(hep||!var_(m.k)&&!yer(m.k)));
 l.forEach(m=>{const k=m.k,v=val('liste',k),mk=mik(m,o),y=(mk?mk+', ':'')+r.ad;const n=v&&!v.d?v.n||[]:[];put('liste',k,{ad:k,d:0,n:[...n.filter(x=>!x.endsWith(', '+r.ad)&&x!==r.ad),y]})});return l.length}
$('v-tarif').onclick=e=>{const r=bul(acikId),b=e.target.closest('button');if(!b||!r)return;
 if(b.dataset.ki){kisi=Math.min(40,Math.max(1,kisi+ +b.dataset.ki));const s=`[data-ki="${b.dataset.ki}"]`;tarif(r);$('v-tarif').querySelector(s).focus()}
 else if('liste'in b.dataset){const n=ekle(r,kisi/r.ki,!keys('dolap').length);haber(n?n+' malzeme listeye eklendi':'Eksik malzemen yok');rozet()}
 else if('pisir'in b.dataset)pisir(r,0)
 else if('sil'in b.dataset){put('benim',r.id,null);put('fav',r.id,null);location.hash=geri;haber('Tarif silindi')}};
document.addEventListener('click',e=>{const f=e.target.closest('[data-fav]');if(f){const id=f.dataset.fav;put('fav',id,val('fav',id)?null:1);ciz();haber(val('fav',id)?'Favorilere eklendi':'Favorilerden çıkarıldı')}
 const t=e.target.closest('[data-sn]');if(t)kur(+t.dataset.sn,bul(acikId)?.ad||'Zamanlayıcı')});

/* Pişirme ekranı ve zamanlayıcı */
let kilit=null,odak=null;
function pisir(r,i){const c=$('cook');if(c.hidden){odak=document.activeElement;navigator.wakeLock?.request('screen').then(l=>kilit=l).catch(()=>{})}c.hidden=false;document.body.style.overflow='hidden';
 c.innerHTML=`<div class="row"><b>${esc(r.ad)}: ${i+1}. adım, toplam ${r.s.length}</b><button class="b2" data-c="x">Kapat</button></div><div class="big">${adim(r.s[i])}</div><div class="row"><button class="b2" data-c="-1"${i?'':' disabled style="visibility:hidden"'}>Önceki adım</button><button class="b" data-c="1">${i<r.s.length-1?'Sonraki adım':'Afiyet olsun'}</button></div>`;
 c.onclick=e=>{const d=e.target.closest('[data-c]')?.dataset.c;if(!d)return;const n=i+ +d;if(d==='x'||n>=r.s.length)kapat();else pisir(r,n)};
 c.onkeydown=e=>{if(e.key==='Escape')kapat();if(e.key==='ArrowRight'&&i<r.s.length-1)pisir(r,i+1);if(e.key==='ArrowLeft'&&i)pisir(r,i-1)
  if(e.key==='Tab'){const l=[...c.querySelectorAll('button:not(:disabled)')],a=e.shiftKey?l[0]:l.at(-1);if(document.activeElement===a){e.preventDefault();(e.shiftKey?l.at(-1):l[0]).focus()}}};
 c.querySelector('[data-c="1"]').focus()}
function kapat(){$('cook').hidden=true;document.body.style.overflow='';kilit?.release?.().catch(()=>{});kilit=null;odak?.focus?.()}
let zam=[],ses;function kur(sn,ad){try{ses??=new AudioContext;ses.resume()}catch{}zam.push({id:Date.now(),son:Date.now()+sn*1000,ad});tik();haber('Zamanlayıcı başladı')}
function bip(){try{for(let i=0;i<4;i++){const o=ses.createOscillator(),g=ses.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g).connect(ses.destination);o.start(ses.currentTime+i*.4);o.stop(ses.currentTime+i*.4+.2)}}catch{}}
function tik(){const t=$('tray');zam.forEach(z=>{let e=$('z'+z.id);if(!e){e=document.createElement('div');e.id='z'+z.id;e.innerHTML='<span></span><b aria-live="off"></b><button>Kapat</button>';e.firstChild.textContent=z.ad;e.lastChild.onclick=()=>{zam=zam.filter(x=>x!==z);e.remove()};t.append(e)}
 const k=Math.max(0,Math.ceil((z.son-Date.now())/1000));e.children[1].textContent=k?`${k>=3600?Math.floor(k/3600)+':':''}${String(Math.floor(k/60)%60).padStart(2,'0')}:${String(k%60).padStart(2,'0')}`:'Süre doldu';if(!k&&!z.bitti){z.bitti=1;e.className='end';bip()}})}
setInterval(()=>zam.length&&tik(),500);

/* Sofra */
const SIRA=['Çorba','Meze','Salata','Ara sıcak','Ana yemek','Pilav ve makarna','Tatlı','İçecek'];let sofra={};
$('sm').innerHTML=mops().replace('</option>','</option><option value="~">Unutulan lezzetler</option>');$('sk').innerHTML=[2,3,4,5,6,8,10,12].map(n=>`<option value="${n}"${n===4?' selected':''}>${n} kişi</option>`).join('');
function sec(k){const m=$('sm').value,v=$('sv').value,uy=T.filter(r=>r.kat===k&&(!v||etsiz(r)));let l=m===UN?uy.filter(r=>r.un):m?uy.filter(r=>r.mut===m):uy;if(!l.length&&m===UN)l=uy.filter(r=>r.mut==='Türk');if(!l.length)l=uy;const b=l.filter(r=>r.id!==sofra[k]);l=b.length?b:l;return l[Math.random()*l.length|0]?.id}
function kurSofra(){for(const k of SIRA)sofra[k]=sec(k);sofraCiz()}
function sofraCiz(){const m=$('sm').value;$('sf').innerHTML=SIRA.map(k=>{const r=bul(sofra[k]);return r?`<div>${r.f?foto(r):`<span class="bos"></span>`}<span class="soft">${k}</span><div><a href="#t-${r.id}">${esc(r.ad)}</a><p class="soft">${esc(r.un||r.mut)}, ${sure(r.dk)}${m===UN?(r.un?'':'. Bu bölümde unutulan tarif yok, Türk mutfağından seçildi.'):m&&r.mut!==m?`. ${m} mutfağında bu bölümde tarif yok, yakın bir seçim.`:''}</p></div><button class="b2" data-deg="${k}">Değiştir</button></div>`:''}).join('')}
$('sf').onclick=e=>{const k=e.target.closest('[data-deg]')?.dataset.deg;if(k){sofra[k]=sec(k);sofraCiz();$('sf').querySelector(`[data-deg="${k}"]`)?.focus()}};
$('snew').onclick=kurSofra;$('sm').onchange=$('sv').onchange=kurSofra;
$('sadd').onclick=()=>{let n=0;for(const k of SIRA){const r=bul(sofra[k]);if(r)n+=ekle(r,$('sk').value/r.ki,false)}rozet();haber(n?'Eksik malzemeler listeye eklendi':'Hepsi dolabında var')};

/* Liste */
const rozet=()=>{const n=keys('liste').filter(k=>!val('liste',k).d).length;$('nl').textContent=n?`(${n})`:''};
function liste(){const l=keys('liste').map(k=>({k,...val('liste',k)}));rozet();$('lb').hidden=!l.length;
 const g={};for(const x of l)(g[reyon[x.k]||'Diğer']??=[]).push(x);
 $('ll').innerHTML=l.length?[...Object.keys(GRUP),'Diğer'].filter(n=>g[n]).map(n=>`<section><h2>${n}</h2><ul class="li">${g[n].map(x=>`<li class="${x.d?'d':''}"><label><input type="checkbox" data-l="${esc(x.k)}"${x.d?' checked':''}><span>${esc(x.ad)}${x.n?.length?`<small>${x.n.map(esc).join('<br>')}</small>`:''}</span></label></li>`).join('')}</ul></section>`).join(''):'<div class="empty"><h2>Liste boş</h2><p>Bir tarifin eksiklerini ya da kurduğun sofranın bütün malzemesini buraya aktarabilirsin.</p></div>'}
$('ll').onchange=e=>{const k=e.target.dataset.l;if(k){put('liste',k,{...val('liste',k),d:e.target.checked?1:0});liste();[...document.querySelectorAll('[data-l]')].find(x=>x.dataset.l===k)?.focus()}};
$('lf').onsubmit=e=>{e.preventDefault();const v=$('la').value.trim();if(!v)return;const k=KEYS.find(k=>norm(k)===norm(v))||v;put('liste',k,{ad:v,d:0,n:val('liste',k)?.n||[]});$('la').value='';liste()};
$('lmove').onclick=()=>{let n=0;for(const k of keys('liste'))if(val('liste',k).d){if(reyon[k])put('dolap',k,1);put('liste',k,null);n++}liste();haber(n?n+' ürün listeden çıktı, malzemeler dolabında':'Önce aldıklarını işaretle')};
$('lcopy').onclick=async()=>{const t=keys('liste').map(k=>val('liste',k)).filter(x=>!x.d).map(x=>'- '+x.ad+(x.n?.length?' ('+x.n.join('; ')+')':'')).join('\n');try{await navigator.clipboard.writeText(t);haber('Liste kopyalandı')}catch{haber('Kopyalanamadı')}};
let silB;$('lclr').onclick=e=>{const b=e.currentTarget;if(b.dataset.emin){keys('liste').forEach(k=>put('liste',k,null));liste();delete b.dataset.emin;b.textContent='Hepsini sil'}else{b.dataset.emin=1;b.textContent='Emin misin? Sil';clearTimeout(silB);silB=setTimeout(()=>{delete b.dataset.emin;b.textContent='Hepsini sil'},4000)}};

function favoriler(){const l=keys('fav').map(bul).filter(Boolean);$('fg').innerHTML=l.length?l.map(r=>kart(r)).join(''):'<div class="empty" style="grid-column:1/-1"><h2>Henüz favori yok</h2><p>Bir tarifin kalbine dokun, burada bulursun.</p></div>'}

/* Yönlendirme */
const V={tarifler,dolabim:dolap,sofra:()=>{if(!sofra['Çorba'])kurSofra();else sofraCiz()},liste,favoriler};let simdi='';
function ciz(){if(simdi==='tarif'){if(document.activeElement?.id!=='nt'){const r=bul(acikId);if(r)tarif(r)}}else V[simdi]?.();rozet()}
const kay={};
function git(){const h=location.hash.slice(1);if(h==='unutulan')kat=UN;const r=h.startsWith('t-')&&bul(h.slice(2)),y=r?'tarif':V[h]?h:'tarifler';
 if(!$('cook').hidden)kapat();if(simdi)kay[simdi]=scrollY;if(simdi&&simdi!=='tarif')geri=simdi;
 const once=simdi;simdi=y;for(const v of[...Object.keys(V),'tarif'])$('v-'+v).hidden=v!==y;
 document.querySelectorAll('nav a').forEach(a=>{const on=a.hash==='#'+(r?geri:y);a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(r)tarif(r);else V[y]();rozet();if(h==='unutulan')$('cats').scrollIntoView();else if(once)scrollTo(0,once==='tarif'&&!r?kay[y]||0:0)}
addEventListener('hashchange',git);git();
/* Kurulabilir uygulama: yalnız kendi adresinde açılınca, Claude içinde değil */
if('serviceWorker'in navigator&&!window.claude&&self===top)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>r.active.postMessage({foto:T.filter(x=>x.f).map(x=>'img/'+x.id+'.jpg')})).catch(()=>{});
}
