let chapter=0,position=0,mode='double',engine=null,turning=false;
const sequence=chapters.flatMap(c=>c.spreads.flat());
const photoLocation=new Map();locations.forEach((loc,li)=>loc.photos.forEach(i=>photoLocation.set(i,li)));
const photoChapter=new Map();chapters.forEach((c,ci)=>c.spreads.flat().forEach(i=>photoChapter.set(i,ci)));
const stage=document.querySelector('#stage'),indexDialog=document.querySelector('#indexDialog'),lightbox=document.querySelector('#lightbox'),picker=document.querySelector('#chapterPicker');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('.index-note').textContent='收錄 '+photos.length+' 張照片，依章節瀏覽。點照片回到書頁。';
const visiblePhotos=()=>sequence.slice(position,Math.min(position+(mode==='double'?2:1),sequence.length));
function hydrate(center){document.querySelectorAll('.book-page[data-position]').forEach(el=>{if(Math.abs(Number(el.dataset.position)-center)>4)return;const img=el.querySelector('img[data-src]');if(img){img.src=img.dataset.src;delete img.dataset.src;}});}
function syncReader(){
 const items=visiblePhotos(),activeChapters=[...new Set(items.map(i=>photoChapter.get(i)))];chapter=activeChapters[0]||0;
 document.querySelector('#chapterTitle').textContent=activeChapters.map(ci=>chapters[ci].title).join(' / ');
 const activeLocations=[...new Set(items.map(i=>photoLocation.get(i)))];document.querySelector('#chapterSelection').textContent=activeChapters.length===1?chapters[chapter].title+' · '+activeLocations.map(li=>locations[li].title).join(' / '):activeLocations.map(li=>{const loc=locations[li];return chapters.find(c=>c.id===loc.country).title+' · '+loc.title;}).join(' / ');
 document.querySelector('#chapterNumber').textContent='CHAPTER '+String(chapter+1).padStart(2,'0');
 document.querySelector('#chapterLocation').textContent=activeChapters.map(ci=>chapters[ci].location).join(' / ');
 document.querySelector('#chapterCount').textContent=photos.length+' 張照片';
 document.querySelectorAll('#chapters button').forEach(b=>b.setAttribute('aria-current',String(items.some(i=>photoLocation.get(i)===Number(b.dataset.location)))));
 const end=Math.min(position+(mode==='double'?2:1),sequence.length);
 document.querySelector('#pageLabel').textContent=(mode==='double'&&end>position+1?String(position+1).padStart(2,'0')+'–'+String(end).padStart(2,'0'):String(position+1).padStart(2,'0'))+' / '+sequence.length;
 document.querySelector('#prev').disabled=position===0||turning;
 document.querySelector('#next').disabled=end>=sequence.length||turning;
 document.querySelector('#modeSingle').setAttribute('aria-pressed',String(mode==='single'));document.querySelector('#modeDouble').setAttribute('aria-pressed',String(mode==='double'));
 document.querySelectorAll('.reading-modes button').forEach(b=>b.disabled=turning);
 stage.dataset.mode=mode;stage.setAttribute('aria-label',mode==='double'?'雙頁攝影書，可拖曳頁角翻閱':'單頁攝影書');hydrate(position);updatePhotoMap(items);
 // Only the pages currently being read are exposed to keyboard and screen readers.
 document.querySelectorAll('.book-page[data-position]').forEach(el=>{const n=Number(el.dataset.position),active=n>=position&&n<end;el.setAttribute('aria-hidden',String(!active));el.inert=!active;});
}
function buildBook(){
 const anchor=position;if(engine){engine.destroy();engine=null;}stage.replaceChildren();const host=document.createElement('div');host.id='spread';host.className='flipbook';stage.append(host);
 sequence.forEach((i,n)=>{const leaf=document.createElement('div');leaf.className='book-page';leaf.dataset.position=n;const content=document.createElement('div');content.className='book-page-content';const b=document.createElement('button');b.className='book-photo';b.setAttribute('aria-label','放大：'+descriptions[i]);const img=document.createElement('img');img.alt=descriptions[i];img.decoding='async';img.draggable=false;img.dataset.src=photos[i].src;b.append(img);b.onclick=()=>{if(!turning)enlarge(i);};content.append(b);leaf.append(content);host.append(leaf);});
 if(mode==='double'&&sequence.length%2){const blank=document.createElement('div');blank.className='book-page book-blank';blank.setAttribute('aria-hidden','true');host.append(blank);}
 stage.dataset.mode=mode;const width=stage.clientWidth,height=mode==='single'?Math.min(width*1.45,window.innerHeight*.82):width/1.5;stage.style.height=height+'px';
 const book=new St.PageFlip(host,{width:mode==='double'?width/2:width,height,size:'fixed',usePortrait:mode==='single',autoSize:false,showCover:false,drawShadow:mode==='double',maxShadowOpacity:.22,flippingTime:reduced.matches?1:650,mobileScrollSupport:false,clickEventForward:true,disableFlipByClick:true,useMouseEvents:mode==='double',showPageCorners:mode==='double'&&!reduced.matches,startPage:anchor});engine=book;
 book.on('flip',e=>{if(engine!==book)return;position=Math.min(e.data,sequence.length-1);syncReader();});
 book.on('changeState',e=>{if(engine!==book)return;turning=e.data==='flipping'||e.data==='user_fold';stage.dataset.turning=String(turning);syncReader();});
 book.on('init',()=>{if(engine!==book)return;position=Math.min(book.getCurrentPageIndex(),sequence.length-1);syncReader();});
 hydrate(anchor);book.loadFromHTML(host.querySelectorAll('.book-page'));turning=false;position=Math.min(book.getCurrentPageIndex(),sequence.length-1);syncReader();
}
function jumpToPosition(n){if(turning)return;position=Math.max(0,Math.min(n,sequence.length-1));hydrate(position);engine.turnToPage(position);position=Math.min(engine.getCurrentPageIndex(),sequence.length-1);syncReader();}
function jumpToPhoto(i){jumpToPosition(sequence.indexOf(i));}
function switchChapter(ci){jumpToPhoto(chapters[ci].spreads.flat()[0]);}
function turnPage(direction){if(turning)return;const step=mode==='double'?2:1;if(direction<0&&position===0||direction>0&&position+step>=sequence.length)return;hydrate(position+direction*step);if(mode==='single'||reduced.matches){jumpToPosition(position+direction*step);}else if(direction>0)engine.flipNext('bottom');else engine.flipPrev('bottom');}
function switchMode(next){if(next===mode||turning)return;mode=next;buildBook();}
function enlarge(i){document.querySelector('#largePhoto').src=photos[i].src;document.querySelector('#largePhoto').alt=descriptions[i];updatePhotoMap([i]);lightbox.showModal();}
document.querySelector('#prev').onclick=()=>turnPage(-1);document.querySelector('#next').onclick=()=>turnPage(1);
document.querySelector('#modeSingle').onclick=()=>switchMode('single');document.querySelector('#modeDouble').onclick=()=>switchMode('double');
document.querySelector('#openIndex').onclick=()=>indexDialog.showModal();document.querySelector('#closeIndex').onclick=()=>indexDialog.close();document.querySelector('#closeLightbox').onclick=()=>lightbox.close();
chapters.forEach(c=>{const section=document.createElement('section');section.className='index-chapter';const h=document.createElement('h3');h.textContent=c.title;const grid=document.createElement('div');grid.className='index-chapter-grid';c.spreads.flat().forEach(i=>{const b=document.createElement('button');b.className='index-item';b.setAttribute('aria-label',descriptions[i]);const img=document.createElement('img');img.src=photos[i].thumb;img.alt=descriptions[i];img.loading='lazy';b.append(img);b.onclick=()=>{indexDialog.close();jumpToPhoto(i);document.querySelector('#book').scrollIntoView({behavior:'smooth'});};grid.append(b);});section.append(h,grid);document.querySelector('#indexGrid').append(section);});
chapters.forEach((country,ci)=>{const group=document.createElement('section');group.className='chapter-group';const h=document.createElement('h3');const label=document.createElement('span');label.className='country-chapter-number';label.textContent='CHAPTER '+String(ci+1).padStart(2,'0');h.append(label,document.createTextNode(country.title));group.append(h);locations.forEach((loc,li)=>{if(loc.country!==country.id)return;const b=document.createElement('button');b.textContent=loc.title;b.dataset.location=li;b.onclick=()=>{jumpToPhoto(loc.photos[0]);picker.open=false;picker.querySelector('summary').focus({preventScroll:true});};group.append(b);});document.querySelector('#chapters').append(group);});
document.addEventListener('click',e=>{if(!picker.contains(e.target))picker.open=false;});picker.addEventListener('keydown',e=>{if(e.key==='Escape'){picker.open=false;picker.querySelector('summary').focus({preventScroll:true});}});
document.addEventListener('keydown',e=>{if(indexDialog.open||lightbox.open||picker.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;e.preventDefault();turnPage(e.key==='ArrowRight'?1:-1);});
let singleTouch=null;
stage.addEventListener('touchstart',e=>{if(mode==='single')singleTouch={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY};},{passive:true});
stage.addEventListener('touchend',e=>{if(mode!=='single'||!singleTouch)return;const dx=e.changedTouches[0].clientX-singleTouch.x,dy=e.changedTouches[0].clientY-singleTouch.y;singleTouch=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();turnPage(dx<0?1:-1);}},{passive:false});
let resizeFrame=0,lastWidth=0;window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(engine&&!turning)buildBook();});});new ResizeObserver(()=>{const width=stage.clientWidth;if(Math.abs(width-lastWidth)<2)return;lastWidth=width;cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(engine&&!turning)buildBook();});}).observe(stage);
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
function goToPlace(id){const i=photos.findIndex(p=>photoPlaces[p.filename]===id);if(i>=0)jumpToPhoto(i);}
lightbox.addEventListener('close',()=>updatePhotoMap(visiblePhotos()));
buildBook();
