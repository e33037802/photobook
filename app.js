let chapter=0,page=0;
const chapterMemory=new Map();
const chapterPhotos=()=>chapters[chapter].spreads.flat();
const stage=document.querySelector('#stage'),spread=document.querySelector('#spread'),indexDialog=document.querySelector('#indexDialog'),lightbox=document.querySelector('#lightbox');
const pages=()=>chapterPhotos().map(i=>[i]);
function setPage(n,focus=false){page=Math.max(0,Math.min(n,pages().length-1));render();if(focus)stage.focus({preventScroll:true});}
function render(){const items=pages()[page];renderChapter();updatePhotoMap(items);spread.className='spread solo';spread.replaceChildren();items.forEach(i=>{const f=document.createElement('figure');f.className='photo';const b=document.createElement('button');b.setAttribute('aria-label','放大：'+descriptions[i]);const img=document.createElement('img');img.src=photos[i].src;img.alt=descriptions[i];img.decoding='async';b.append(img);b.onclick=()=>enlarge(i);f.append(b);spread.append(f);});document.querySelector('#pageLabel').textContent=String(page+1).padStart(2,'0')+' / '+String(pages().length).padStart(2,'0');document.querySelector('#prev').disabled=page===0&&chapter===0;document.querySelector('#next').disabled=page===pages().length-1&&chapter===chapters.length-1;const dots=document.querySelector('#dots');dots.replaceChildren();pages().forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','第 '+(i+1)+' 頁');b.setAttribute('aria-current',String(i===page));b.onclick=()=>setPage(i);dots.append(b);});}
function enlarge(i){document.querySelector('#largePhoto').src=photos[i].src;document.querySelector('#largePhoto').alt=descriptions[i];updatePhotoMap([i]);lightbox.showModal();}
function turnPage(direction){const nextPage=page+direction;if(nextPage>=0&&nextPage<pages().length){setPage(nextPage);return;}if(direction>0&&chapter<chapters.length-1){switchChapter(chapter+1);setPage(0);}else if(direction<0&&chapter>0){switchChapter(chapter-1);setPage(pages().length-1);}}
document.querySelector('#prev').onclick=()=>turnPage(-1);document.querySelector('#next').onclick=()=>turnPage(1);
for(const id of ['openIndex','indexBottom'])document.getElementById(id).onclick=()=>indexDialog.showModal();document.querySelector('#closeIndex').onclick=()=>indexDialog.close();document.querySelector('#closeLightbox').onclick=()=>lightbox.close();
chapters.forEach((c,ci)=>{const section=document.createElement('section');section.className='index-chapter';const heading=document.createElement('h3');heading.textContent=c.title;const grid=document.createElement('div');grid.className='index-chapter-grid';c.spreads.flat().forEach(i=>{const p=photos[i];const b=document.createElement('button');b.className='index-item';b.setAttribute('aria-label',descriptions[i]);const img=document.createElement('img');img.src=p.thumb;img.alt=descriptions[i];img.loading='lazy';b.append(img);b.onclick=()=>{indexDialog.close();switchChapter(ci);setPage(chapterPhotos().indexOf(i));document.querySelector('#book').scrollIntoView({behavior:'smooth'});};grid.append(b);});section.append(heading,grid);document.querySelector('#indexGrid').append(section);});
document.addEventListener('keydown',e=>{if(indexDialog.open||lightbox.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;e.preventDefault();turnPage(e.key==='ArrowRight'?1:-1);});let touch=null;stage.addEventListener('touchstart',e=>touch={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY},{passive:true});stage.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){turnPage(dx<0?1:-1);}touch=null;},{passive:true});

function switchChapter(i){if(i<0||i>=chapters.length)return;chapterMemory.set(chapters[chapter].id,{photo:pages()[page][0]});chapter=i;const remembered=chapterMemory.get(chapters[i].id)?.photo;page=remembered===undefined?0:chapterPhotos().indexOf(remembered);render();}
function renderChapter(){const c=chapters[chapter];document.querySelector('#chapterTitle').textContent=c.title;document.querySelector('#chapterSelection').textContent=c.title;document.querySelector('#chapterNumber').textContent='CHAPTER '+String(chapter+1).padStart(2,'0');document.querySelector('#chapterLocation').textContent=c.location;document.querySelector('#chapterCount').textContent=chapterPhotos().length+' 張照片';document.querySelectorAll('#chapters button').forEach((b,i)=>b.setAttribute('aria-current',String(i===chapter)));const prev=document.querySelector('#prevChapter'),next=document.querySelector('#nextChapter');prev.disabled=chapter===0;next.disabled=chapter===chapters.length-1;prev.textContent=chapter===0?'已在第一章':'上一章 / '+chapters[chapter-1].title;next.textContent=chapter===chapters.length-1?'已在最後一章':'下一章 / '+chapters[chapter+1].title;}
const picker=document.querySelector('#chapterPicker');
const chapterGroups=new Map();
chapters.forEach((c,i)=>{const region=c.mapRegion==='japan'?'日本':c.mapRegion==='europe'?'歐洲':'台灣';if(!chapterGroups.has(region)){const group=document.createElement('section');group.className='chapter-group';const h=document.createElement('h3');h.textContent=region;group.append(h);document.querySelector('#chapters').append(group);chapterGroups.set(region,group);}const b=document.createElement('button');b.textContent=c.title;b.onclick=()=>{switchChapter(i);picker.open=false;picker.querySelector('summary').focus({preventScroll:true});};chapterGroups.get(region).append(b);});
document.addEventListener('click',e=>{if(!picker.contains(e.target))picker.open=false;});
picker.addEventListener('keydown',e=>{if(e.key==='Escape'){picker.open=false;picker.querySelector('summary').focus({preventScroll:true});}});
document.querySelector('#prevChapter').onclick=()=>{switchChapter(chapter-1);document.querySelector('#book').scrollIntoView({behavior:'smooth'});};document.querySelector('#nextChapter').onclick=()=>{switchChapter(chapter+1);document.querySelector('#book').scrollIntoView({behavior:'smooth'});};
const ns='http://www.w3.org/2000/svg';
const mapRegions={
 taiwan:{label:'TAIWAN',bounds:[118.7,123,21.5,26.3]},
 japan:{label:'JAPAN',bounds:[129,146,29,44]},
 europe:{label:'CENTRAL EUROPE',bounds:[9,24,44.5,51.5]},
 world:{label:'THE PLACES',bounds:[-180,180,-58,85]}
};
let mapRegion='world';
function svgEl(tag,attrs){const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e;}
function project([lon,lat]){const [west,east,south,north]=mapRegions[mapRegion].bounds;const cos=Math.cos((south+north)/2*Math.PI/180);const scale=Math.min(485/((east-west)*cos),330/(north-south));return [325+(lon-(west+east)/2)*cos*scale,220-(lat-(south+north)/2)*scale];}
function drawLand(){
 const group=document.querySelector('#mapOutline');group.replaceChildren();
 const land=mapRegion==='taiwan'?[...worldLand,taiwanGeometry]:worldLand;
 land.forEach(geometry=>{const polygons=geometry.type==='MultiPolygon'?geometry.coordinates:[geometry.coordinates];polygons.forEach(poly=>{const d=poly.map(ring=>ring.map((point,i)=>{const [x,y]=project(point);return (i?'L':'M')+x.toFixed(2)+','+y.toFixed(2);}).join('')+'Z').join('');group.append(svgEl('path',{d,fill:'#233243',stroke:'#43566c','stroke-width':.7,'fill-rule':'evenodd'}));});});
 document.querySelector('.map-ocean').textContent=mapRegions[mapRegion].label;
}
function drawMarkers(active){
 const activeRegions=new Set(Array.from(active,id=>places[id].mapRegion));
 mapRegion=activeRegions.size===1?Array.from(activeRegions)[0]:activeRegions.size>1?'world':chapters[chapter].mapRegion||'world';
 drawLand();
 const visible=Object.entries(places).filter(([id,p])=>mapRegion==='world'||p.mapRegion===mapRegion).sort(([a],[b])=>Number(active.has(a))-Number(active.has(b)));
 const group=document.querySelector('#mapMarkers');group.replaceChildren();
 visible.forEach(([id,p])=>{
  const [x,y]=project([p.lon,p.lat]);
  const g=svgEl('g',{class:'map-marker '+(active.has(id)?'active':''),tabindex:0,role:'button','aria-label':'查看'+p.region});
  const left=['tainan','alishan','prague','hallstatt'].includes(id);
  g.append(svgEl('circle',{cx:x,cy:y,r:20,fill:'transparent'}),svgEl('circle',{cx:x,cy:y,r:14,class:'marker-halo'}),svgEl('circle',{cx:x,cy:y,r:5,class:'marker-dot'}));
  if(active.has(id)){
   g.append(svgEl('rect',{x:left?x-170:x-12,y:y-18,width:182,height:36,fill:'transparent'}),svgEl('path',{d:`M${x+(left?-14:14)} ${y}h${left?-24:24}`,fill:'none',stroke:'#75869c','stroke-width':1}));
   const t=svgEl('text',{x:x+(left?-47:47),y:y+4,'text-anchor':left?'end':'start',class:'marker-label'});t.textContent=p.label;g.append(t);
  }
  const activate=()=>goToPlace(id);g.onclick=activate;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}};group.append(g);
 });
}
function updatePhotoMap(items){
 const active=new Set(items.map(i=>photoPlaces[photos[i].filename]).filter(id=>places[id]));
 const missing=items.filter(i=>!places[photoPlaces[photos[i].filename]]).length;
 const broad=items.every(i=>photoRegionHints[photos[i].filename]==='europe');
 document.querySelector('#placeName').textContent=active.size?Array.from(active,id=>places[id].region).join(' ／ ')+(missing?' · 部分地點待補':''):broad?'歐洲・地點待細分':'拍攝地點待補';
 document.querySelector('#locationMap').setAttribute('aria-label',active.size?'目前照片拍攝地點：'+Array.from(active,id=>places[id].region).join('、'):'目前照片拍攝地點待補');
 const note=document.querySelector('.place-map figcaption span');
 const regional=Array.from(active,id=>places[id]).some(p=>p.approximate);
 note.textContent=active.size?(regional?'城市／區域代表點・非精確拍攝座標':'景點位置示意・非精確拍攝站位'):'拍攝地點待確認';
 drawMarkers(active);
}
function goToPlace(id){const i=photos.findIndex(p=>photoPlaces[p.filename]===id);if(i<0)return;switchChapter(chapters.findIndex(c=>c.spreads.flat().includes(i)));setPage(chapterPhotos().indexOf(i));}
lightbox.addEventListener('close',()=>updatePhotoMap(pages()[page]));
render();
