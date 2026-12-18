'use strict';
const $=s=>document.querySelector(s);
const glyph={
 heart:'<path d="M20.5 5.8a5.4 5.4 0 0 0-7.6 0l-.9 1-.9-1a5.4 5.4 0 0 0-7.6 7.7L12 21l8.5-7.5a5.5 5.5 0 0 0 0-7.7Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15h3"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 sliders:'<path d="M3 7h5m4 0h9M3 17h9m4 0h5"/><circle cx="10" cy="7" r="2.5"/><circle cx="14" cy="17" r="2.5"/>',
 all:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 holidays:'<path d="m12 2 6 8h-3l6 8H3l6-8H6zM12 18v4m-5-9q6 2 10-3"/>',
 museums:'<path d="M2 9 12 3l10 6H2Zm2 10h16M2 22h20M6 12v4m6-4v4m6-4v4"/>',
 outdoors:'<path d="M3 14q2-2 4 0t5 0 5 0 5 0M3 19q2-2 4 0t5 0 5 0 5 0M7 10a5 5 0 0 1 10 0M12 1v1M3 5l1.5 1M21 5l-1.5 1"/>',
 food:'<path d="M4 3v6q0 4 3 4t3-4V3M7 3v18M19 3c-4 1-5 5-5 10h5M19 3v18"/>',
 wildlife:'<path d="M6 17q6-12 12 0c2 6-5 2-6 2s-8 4-6-2Z"/><ellipse cx="4" cy="10" rx="1.6" ry="2.4"/><ellipse cx="9" cy="6" rx="1.6" ry="2.4"/><ellipse cx="15" cy="6" rx="1.6" ry="2.4"/><ellipse cx="20" cy="10" rx="1.6" ry="2.4"/>',
 road:'<path d="m4 10 2-5h12l2 5m-17 2v6h18v-6l-1-2H4Zm2 6v2m14-2v2M6 14h2m8 0h2"/>',
 fit:'<path d="M9 3H3v6m18 0V3h-6M3 15v6h6m6 0h6v-6"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3V6Zm7-3v15m6-12v15"/>',
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
 pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 arrow:'<path d="M5 19 19 5H7m12 0v12"/>',
 right:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 share:'<path d="M12 16V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2"/>'
};
const ico=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+glyph[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(n=>n.outerHTML=ico(n.dataset.icon));
const names={all:'All places',holidays:'Holidays',museums:'Museums',outdoors:'Outdoors',wildlife:'Wildlife',food:'Food',road:'Road stops'};
const palette={all:'#165452',holidays:'#b34533',museums:'#645499',outdoors:'#087292',wildlife:'#38754b',food:'#a65c14',road:'#8d513a'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const aLink=(url,label,cls='')=>'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+' '+ico('arrow')+'</a>';
const playPins={chase:'ChIJ7cJp8pET6YARpgrjpv2rM2c',castle:'ChIJA3i5YoYU6YAR27oRLbl_THs',shore:'ChIJcxP_nwcV6YAR_wkjyiaUBU8',tomol:'ChIJsX4S59kO6YARfGBEcJQjeCY'};
const mapLink=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.address)+(playPins[p.id]?'&query_place_id='+playPins[p.id]:'');
const pics=p=>'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(p.name+' '+p.area+' California');
function art(n,cls=''){
 return '<span aria-hidden="true" class="art '+cls+'" style="--image:url(assets/'+['places','events','coast'][Math.floor(n/12)]+'.jpg);--x:'+n%4*100/3+'%;--y:'+Math.floor(n%12/4)*50+'%"></span>';
}
let saved=new Set(),mobileMap=false,view='explore',cat='all',curDay=0,road=2,shown=[],lens='town',shareIds=[],toastHandle;
const KEY='coast-days-sb-26';
try{saved=new Set(JSON.parse(localStorage.getItem(KEY)||'[]').filter(id=>Object.hasOwn(byId,id)))}catch{}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(toastHandle);toastHandle=setTimeout(()=>$('#toast').classList.remove('show'),2700)}
function updateCount(){$('#savedCount').textContent=saved.size}
function saveButton(p){
 const on=saved.has(p.id);
 return '<button class="save" data-save="'+p.id+'" aria-label="'+esc((on?'Remove from saved, ':'Save ')+p.name)+'" aria-pressed="'+on+'">'+ico('heart')+'</button>';
}
function toggleSaved(id){
 if(saved.has(id))saved.delete(id);else saved.add(id);
 try{localStorage.setItem(KEY,JSON.stringify([...saved]))}catch{toast('Saved for this tab only.')}
 updateCount();
 document.querySelectorAll('[data-save="'+id+'"]').forEach(b=>{const focus=b===document.activeElement;const parent=b.parentElement;b.outerHTML=saveButton(forDate(byId[id]));if(focus)parent.querySelector('[data-save="'+id+'"]').focus({preventScroll:true})});
 if(view==='saved')renderList();
}
const cost=p=>p.cost.startsWith('$')?p.cost+' for 4':p.cost;
function reefParking(){
 return '<div class="actions">'+aLink(mapLink(byId.coal),'Lot 45 entrance','primary')+aLink(reefAccess.turn,'Street View')+'</div>'+
 '<details><summary>Lot full? Backup parking &amp; meetup</summary><p>'+esc(reefAccess.backupNote)+'</p><p>'+esc(reefAccess.driveNote)+'</p><p>'+esc(reefAccess.meetNote)+'</p><div class="actions">'+aLink(reefAccess.backup,'Backup parking','primary')+aLink(reefAccess.meet,'Meet on foot')+aLink(reefAccess.trail,'Trail directions')+'</div></details>';
}
function forDate(p){
 if(p?.id==='coal'&&((view==='days'&&curDay===3)||(view==='explore'&&$('#when').value==='22')))return {...p,hours:'Tue 22 · 2–3 pm · Low around 2:45 pm (−1.5 ft) · Instead of the cruise'};
 if(view!=='explore'||!p)return p;
 const d=Number($('#when').value);
 if(!d)return p;
 if(p.id==='sea'&&d!==20)return {...p,name:'Sea Center on Stearns Wharf',desc:'Look for a two-spot octopus, moon jellies and sharks in the tanks above the Pacific.',hours:'10 am–5 pm · Shark feeding is on Sunday only'};
 if(p.id==='paseo'&&d>20)return {...p,name:'Letters to Santa at Paseo Nuevo',desc:'Write a letter to Santa at the Peppermint Parlor. The Santa visits and snow ended on Sunday.',hours:d===23?'Wed 23 · Noon–7 pm':'Dec 21–22 · 11 am–7 pm',tip:'For a second stop, see the free courtyard snowfall at Hotel Californian at 5 pm.',duration:'15–30 min'};
 return p;
}
function card(p){
 return '<article class="card" id="p-'+p.id+'" data-id="'+p.id+'" style="--cat:'+palette[p.cat]+'">'+art(p.art)+
 '<div class="copy"><div class="eyebrow"><span class="mini">'+ico(p.cat)+'</span>'+esc(p.area)+'</div><h3><button class="hit" data-open="'+p.id+'">'+esc(p.name)+'</button></h3><p>'+esc(p.desc)+'</p>'+
 facts(p)+'</div>'+saveButton(p)+'</article>';
}
function showPlace(id){
 const p=forDate(byId[id]),el=$('#detail');
 if(!p)return;
 el.innerHTML='<div class="mainpic">'+art(p.art)+'<button class="close" aria-label="Close" autofocus>'+ico('close')+'</button>'+saveButton(p)+'</div><div class="info" style="--cat:'+palette[p.cat]+'">'+
 '<div class="eyebrow">'+ico(p.cat)+esc(p.area)+'</div><h2 id="placeTitle">'+esc(p.name)+'</h2>'+
 facts(p)+(walks[id]?'<p class="walkNote">From West Beach at an adult pace. Allow '+esc(p.duration)+' here.</p>':'')+
 '<p>'+esc(p.desc)+'</p><div class="hours">'+ico('calendar')+'<strong>'+esc(p.hours)+'</strong></div><p>'+esc(p.tip)+'</p>'+
 '<h4>Getting there</h4><p>'+esc(p.park)+'</p>'+(id==='coal'?reefParking():'')+'<div class="actions">'+(id==='coal'?'':aLink(mapLink(p),'Directions','primary'))+aLink(p.url,'Official site')+(more[id]?aLink(more[id][1],more[id][0]):'')+aLink(pics(p),'Photos')+'</div>'+
 '<div class="near"><h4>Nearby</h4>'+spots.filter(q=>q.id!==p.id&&q.road===p.road).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,2).map(q=>'<button data-open="'+q.id+'">'+esc(q.name)+' '+ico('right')+'</button>').join('')+'</div></div>';
 if(!el.open)el.showModal();el.scrollTop=0;
 $('#detail .close').focus({preventScroll:true});document.body.classList.add('modal');
}
function dist(a,b){return Math.hypot(a.pos[0]-b.pos[0],(a.pos[1]-b.pos[1])*.82)}
$('#detail').onclose=()=>document.body.classList.remove('modal');
$('#detail').onclick=e=>{if(e.target===$('#detail')||e.target.closest('.close'))$('#detail').close()};
let map,markers,items=[];
function initMap(){
 if(!window.L){$('#map').innerHTML='<p>Map unavailable. Open any place for directions.</p>';return}
 map=L.map('map',{zoomControl:false,scrollWheelZoom:false,minZoom:6,maxZoom:18,zoomSnap:.5,attributionControl:true}).setView([34.416,-119.697],13);
 map.attributionControl.setPrefix(false);
 L.control.zoom({position:'bottomright'}).addTo(map);
 const base=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
 let errors=0,loaded=0;
 base.on('tileload',()=>{loaded++;$('#mapHint').hidden=true});
 base.on('tileerror',()=>{
   if(++errors>=4&&!loaded){
    $('#mapHint').textContent='The street map is unavailable. Open a place for directions.';
    $('#mapHint').hidden=false;
   }
 });
 markers=L.layerGroup().addTo(map);
 map.on('zoomend',drawMarkers);
 map.on('popupopen',e=>{
   const menu=e.popup.getElement().querySelector('.choices');
   if(menu)menu.onclick=evt=>{
     const choice=evt.target.closest('[data-open]');
     if(choice){evt.stopPropagation();showPlace(choice.dataset.open)}
   };
 });
}
function drawMarkers(){
 if(!map)return;
 markers.clearLayers();items=[];
 const groups=[];
 for(const p of shown){
  const xy=map.project(p.pos);
  let g=groups.find(g=>xy.distanceTo(g.xy)<33);
  if(g){g.list.push(p);continue}
  groups.push({xy,list:[p]});
 }
 for(const g of groups){
  const [p]=g.list,num=g.list.length;
  const marker=L.marker(p.pos,{title:num>1?num+' places near '+p.area:p.name,icon:L.divIcon({className:'',html:'<span class="pin '+(num>1?'cluster':'')+'" style="--color:'+palette[p.cat]+'">'+(num>1?num:ico(p.cat))+'</span>',iconSize:[34,34],iconAnchor:[17,17],popupAnchor:[0,-17]})});
  const popup='<div class="choices">'+g.list.map(v=>'<button data-open="'+v.id+'">'+art(v.art)+'<span>'+esc(v.name)+'<small>'+(walkLabel(v.id)||v.duration)+' · '+cost(v)+'</small></span></button>').join('')+'</div>';
  marker.addTo(markers);
  marker.bindPopup(popup,{maxWidth:245,minWidth:214,autoPanPaddingTopLeft:[16,70],autoPanPaddingBottomRight:[16,38]});
  marker.on('mouseover',()=>g.list.forEach(v=>$('#p-'+v.id)?.classList.add('highlight')));
  marker.on('mouseout',()=>g.list.forEach(v=>$('#p-'+v.id)?.classList.remove('highlight')));
  items.push({marker,list:g.list});
 }
}
function fit(){
 if(!map||!$('#atlas').offsetWidth||!shown.length)return;
 map.invalidateSize({animate:false});
 let pts=shown.filter(p=>lens==='coast'||!p.road);
 if(!pts.length){lens='coast';pts=shown}
 if(lens==='town'&&pts.length>4&&pts.some(p=>p.id==='farm'))pts=pts.filter(p=>p.id!=='farm');
 if(view==='explore'&&lens==='town'&&cat==='all'&&pts.length>6&&!$('#query').value)pts=pts.filter(p=>!['coal','carp','fortuna','wallis','tomol'].includes(p.id));
 if(lens==='town'&&pts.length>13)pts=pts.filter(p=>p.id!=='garden');
 const coords=pts.map(p=>p.pos);if(view==='drive')coords.push([37.335,-121.89],[34.414,-119.692]);
 map.closePopup();
 map.fitBounds(coords,{paddingTopLeft:[30,83],paddingBottomRight:[32,42],maxZoom:15,animate:false});
 drawMarkers();
 document.querySelectorAll('[data-lens]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.lens===lens);b.hidden=!shown.some(p=>p.road=== (b.dataset.lens==='coast'))});
 $('#lens').hidden=!(shown.some(p=>p.road)&&shown.some(p=>!p.road));
}
function placeHover(e,start){
 const c=e.target.closest('.card');
 if(!c||c.contains(e.relatedTarget)||!map)return;
 const m=items.find(i=>i.list.some(p=>p.id===c.dataset.id))?.marker;
 if(!m)return;
 m.getElement()?.classList.toggle('hot',start);m.setZIndexOffset(start?999:0);
}
$('#results').onmouseover=e=>placeHover(e,true);$('#results').onmouseout=e=>placeHover(e,false);
function filters(){
 $('#categories').innerHTML=Object.keys(names).map(k=>'<button data-cat="'+k+'" style="--cat:'+palette[k]+'" aria-pressed="'+(cat===k)+'">'+ico(k)+names[k]+'</button>').join('');
}
function empty(title,txt){return '<div class="empty"><h2>'+title+'</h2><p>'+txt+'</p><button data-action="clear" class="primary">Explore all places</button></div>'}
function renderList(){
 const q=$('#query').value.trim().toLowerCase(),price=$('#free').checked,rain=$('#inside').checked,date=+$('#when').value;
 const count=[!!q,price,rain,!!date].filter(Boolean).length;
 $('#nf').textContent=count||'';
 let list=view==='shared'?shareIds.map(i=>byId[i]):view==='saved'?[...saved].map(i=>byId[i]):spots;
 if(view==='explore'){
  list=list.filter(p=>(cat==='all'||(cat==='road'?p.road:p.cat===cat))&&(!price||p.cost.startsWith('Free'))&&(!rain||p.inside)&&(!date||p.dates.includes(date))&&(!q||[p.name,p.area,p.desc,p.tip,p.park,p.address,p.hours,p.cat].join(' ').toLowerCase().includes(q)));
 }
 list=list.map(forDate);
 shown=list;
 lens=cat==='road'||cat==='wildlife'||!list.some(p=>!p.road)||(view!=='explore'&&list.some(p=>p.road))?'coast':'town';
 const number=shown.length+' place'+(shown.length===1?'':'s');
 $('#subtitle').innerHTML='<div aria-live="polite"><strong>'+number+'</strong><span> · Prices for 2 adults and 2 kids unless marked</span></div>'+(view==='explore'&&(count||cat!=='all')?(cat==='food'?'<a href="#food">Food map &amp; groceries</a>':'')+'<button data-action="clear">Clear filters</button>':'');
 $('#results').innerHTML=list.length?list.map(card).join(''):view==='saved'?empty('Start a shortlist','Tap the heart on a place to keep it on this device.'):empty('No matching places','Try a different day, or remove a filter.');
 if(view==='saved')$('#shareList').hidden=!list.length;
 syncLayout();
}
function syncLayout(){
 const ready=shown.length>0&&view!=='plan';
 $('#layout').classList.toggle('solo',!ready);
 $('#switch').hidden=!ready;
 $('#atlas').hidden=!ready;
 if(!ready)mobileMap=false;
 $('#layout').classList.toggle('mapMode',mobileMap);
 $('#switch').innerHTML=mobileMap?ico('list')+' Show list':ico('map')+' Map';
 if(ready)requestAnimationFrame(fit);
}
function stopLink(id){
 const p=byId[id];
 return '<button class="stop" data-open="'+id+'">'+art(p.art)+'<span><b>'+esc(p.name)+'</b><small>'+cost(p)+' · '+(walkLabel(p.id)||p.duration)+'</small></span>'+ico('right')+'</button>';
}
function heading(kicker,title,subtitle){
 return '<div class="topcopy"><div class="location"><i></i>'+kicker+'</div><h2>'+title+'</h2><p>'+subtitle+'</p></div>';
}
function walkLabel(id){
 const n=walks[id];
 return n?n+' min walk':'';
}
function facts(p){
 return '<div class="facts">'+(walks[p.id]?'<span class="walk">'+ico('pin')+' '+walkLabel(p.id)+'</span>':ico('time')+p.duration)+' <i></i> '+cost(p)+'</div>';
}
function mealText(note){
 return esc(note).replace(/\{([a-z]+)\}/g,(_,id)=>{
  const p=byId[id];
  return '<button class="mealPlace" data-open="'+id+'">'+esc(p.name)+'</button>'+(walks[id]?' <span class="mealWalk">('+walks[id]+' min)</span>':'');
 });
}
function mealBlock(n){
 return '<dl class="meals">'+mealDays[n].map(([meal,note])=>'<div><dt>'+meal+'</dt><dd>'+mealText(note)+'</dd></div>').join('')+'</dl>';
}
function dailyFood(n){
 return '<section class="dailyFood"><h3>Meals for '+days[n][0]+'</h3><p class="walkNote">Walks are one way from West Beach at an adult pace.</p>'+mealBlock(n)+
 '<div class="mealLinks"><a href="#food">Food map '+ico('right')+'</a><a href="#food/groceries">Grocery checklist '+ico('right')+'</a></div></section>';
}
const pantryKey=KEY+'-groceries';
const pantryItems=new Set(groceries.flatMap(group=>group.items.map(([id])=>id)));
let checkedFood=new Set();
try{checkedFood=new Set(JSON.parse(localStorage.getItem(pantryKey)||'[]').filter(id=>pantryItems.has(id)))}catch{}
function groceryCount(group){
 return group.items.filter(([id])=>checkedFood.has(id)).length+' of '+group.items.length;
}
function groceryList(group,index){
 return '<section class="note grocery" aria-labelledby="list'+index+'"><div class="checkHead"><h3 id="list'+index+'">'+esc(group.title)+'</h3>'+
 '<span class="amount" id="amount'+index+'" aria-live="polite">'+groceryCount(group)+'</span></div><p>'+esc(group.sub)+'</p>'+
 group.items.map(([id,label])=>'<label><input type="checkbox" data-grocery="'+id+'" '+(checkedFood.has(id)?'checked':'')+'><span>'+esc(label)+'</span></label>').join('')+'</section>';
}
function foodChecklist(){
 return '<div class="notes">'+groceries.map(groceryList).join('')+
 '<article class="note"><h3>First grocery run</h3><p>Head to Santa Cruz Market for breakfast and picnic supplies. The store stays open until 9 pm. Check the hot counter earlier for tacos. Drive to Trader Joe’s if you need a larger shop.</p>'+stopLink('santacruz')+stopLink('tj')+'</article>'+
 '<article class="note"><h3>Three easy meals</h3><p>Make toast and eggs for breakfast, then pack hummus and cucumber sandwiches for the beach. Save the tortillas and cheese for a quick dinner before the zoo lights.</p><p>Keep a cooler handy for the drive and use the microwave rice and nori for a backup meal.</p><a href="#food/meals">See the five-day menu '+ico('right')+'</a></article></div>';
}
document.addEventListener('change',e=>{
 const id=e.target.dataset?.grocery;
 if(!pantryItems.has(id))return;
 if(e.target.checked)checkedFood.add(id);else checkedFood.delete(id);
 groceries.forEach((g,i)=>$('#amount'+i).textContent=groceryCount(g));
 try{localStorage.setItem(pantryKey,JSON.stringify([...checkedFood]))}catch{toast('Checklist saved for this tab only.')}
});
function renderFood(section){
 const tab=['groceries','meals'].includes(section)?section:'places';
 const tabs=[['places','Where to eat','#food'],['meals','Meal plan','#food/meals'],['groceries','Groceries','#food/groceries']];
 const title={places:'Food near West Beach',meals:'Five days of family meals',groceries:'Grocery checklist'}[tab];
 const lead={places:'Closest first. Walks are one way from a West Beach base at an adult pace. Allow extra time with little legs. Open a place for menus, directions and pickup options.',meals:'Breakfast, lunch and dinner around each outing. Times in parentheses are walks from West Beach at an adult pace.',groceries:'Tick items as you pack or shop. This browser remembers your checks on this device.'}[tab];
 $('#intro').innerHTML=heading('Santa Barbara with kids',title,lead)+'<div class="foodTabs" role="navigation" aria-label="Food guide">'+tabs.map(([id,label,href])=>'<a href="'+href+'"'+(id===tab?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</div>';
 shown=[];lens='town';
 let body='';
 if(tab==='places'){
  shown=Object.keys(walks).sort((a,b)=>walks[a]-walks[b]).map(id=>byId[id]);
  body=shown.map(p=>card(p)).join('');
 }else if(tab==='meals'){
  body='<div class="notes">'+mealDays.map((_,n)=>'<article class="note"><div class="location">Dec '+(19+n)+'</div><h3>'+days[n][0]+'</h3>'+mealBlock(n)+'<a href="#days/'+(19+n)+'">Full day plan '+ico('right')+'</a></article>').join('')+
  '<article class="note"><div class="location">Close to home</div><h3>Easy backups</h3><p>For an early dinner, try The Brewhouse. If the kids are ready to head home, grab takeout from Rudy’s or the market.</p>'+['brew','rudy','santacruz'].map(stopLink).join('')+'<div class="mealLinks"><a href="#food/groceries">Grocery checklist '+ico('right')+'</a></div></article></div>';
 }else body=foodChecklist();
 $('#results').innerHTML=body;syncLayout();
}

const playAreas=[
 ['town','In town','Start with the castle at Kids’ World. For a shorter outing from West Beach, try the shipwreck by the lagoon. The first three stops are free.', ['castle','chase','shore','garden']],
 ['nearby','Nearby','Pick Wallis for a picnic on the way back from Goleta, Fortuna if parked in Isla Vista, or Tomol for a Carpinteria day.', ['wallis','fortuna','tomol']],
 ['drive','Road stops','Stop under the oaks in Paso Robles on the way down. Save the dinosaur eggs for the ride home. Only use the bayside park if access is dry and open.', ['paso','tidelands','caves']]
];
function renderPlaygrounds(section){
 const [tab,,lead,ids]=playAreas.find(t=>t[0]===section)||playAreas[0];
 $('#intro').innerHTML=heading('Outdoor play · Ages 3 &amp; 5','Playgrounds worth a stop',lead)+
 '<div class="foodTabs" role="navigation" aria-label="Playgrounds by area">'+playAreas.map(([id,label])=>'<a href="#playgrounds'+(id==='town'?'':'/'+id)+'"'+(id===tab?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</div>';
 shown=ids.map(id=>byId[id]);lens=tab==='drive'?'coast':'town';
 $('#results').innerHTML=shown.map(card).join('');
 syncLayout();
}
const playDays=[
 ['/drive','Start with {paso} before turning west. For a pirate ship after lunch, swap the otter stop for {tidelands} only if the waterfront is clear and dry.'],
 ['/nearby','If surf rules out the reef, have your picnic at {wallis}. If you parked near Camino Majorca, walk up to {fortuna} for a spin on the merry-go-round.'],
 ['','Give {castle} 45 minutes instead of the tower. Start in the little kids’ area, then see who can find the handprints. Save time for a rest before the zoo.'],
 ['','If the wind is light, walk to {chase} after MOXI and before lunch. For a quieter outing on a calm day, try the small slides at {shore}.'],
 ['/drive','Look for three dinosaur eggs at {caves} after the butterflies. If the bluff is windy, keep going to {paso} for a break under the oaks.']
];
function dailyPlay(n){
 const [where,note]=playDays[n];
 return '<section class="playBreak"><h3>Playground break</h3><p>'+mealText(note)+'</p><div class="mealLinks"><a href="#playgrounds'+where+'">Playground map '+ico('right')+'</a></div></section>';
}
const forecasts={
 surf:['https://tgftp.nws.noaa.gov/data/raw/fz/fzus56.klox.srf.lox.txt','Local surf'],
 hazard:['https://tgftp.nws.noaa.gov/data/raw/wh/whus46.klox.cfw.lox.txt','Coastal alerts'],
 channel:['https://tgftp.nws.noaa.gov/data/forecasts/marine/coastal/pz/pzz650.txt','Channel forecast'],
 local:['https://forecast.weather.gov/MapClick.php?lat=34.42&lon=-119.70','Santa Barbara'],
 water:['https://www.sbck.org/our-work/field-work/beach-water-quality/','Water quality'],
 rain:['https://www.independent.com/posts/general-rain-advisory-for-countywide-beaches-17','County rain advice'],
 roads:['https://quickmap.dot.ca.gov/','Road conditions']
};
const weatherDays=[
 ['High surf at the coastal stops','The advisory for San Luis Obispo County calls for 14–20 ft breakers through Sunday at 6 pm. Stick to the elevated seal overlook. Skip beaches, jetties and low harbor paths. Stay on US-101 if coastal access is poor.',['hazard','roads']],
 ['Decide before leaving for the reef','Look up Santa Barbara County Southeastern Coast in the surf forecast. Skip the reef for a local hazard, rough sets, a wet escape route or any rain in the last three days. In doubt, stay for shark feeding and picnic inland.',['surf','hazard','water']],
 ['Cool and gusty','Rain is likely overnight into Monday. Expect highs around 60°F. Bring warm layers for the lights and check for wind closures before heading to the zoo.',['local']],
 ['Check before boarding','A gale watch covers the Santa Barbara Channel through Tuesday evening. Confirm with the operator first. If it rained Sunday night or Monday, skip the reef even at low tide.',['channel','hazard']],
 ['Dry drive expected','Coastal flooding is still possible around morning high tide. Check US-101, avoid low waterfront lots and stay off the rocks in Pismo.',['roads','hazard']]
];
function forecastLinks(ids){return '<div class="mealLinks">'+ids.map(id=>aLink(...forecasts[id])).join('')+'</div>'}
function weatherNote(n){
 const [title,tip,links]=weatherDays[n];
 return '<aside class="coastNote"><div class="location">Forecast · Dec 17</div><h3>'+title+'</h3><p>'+tip+'</p>'+forecastLinks(links)+'</aside>';
}
function renderDays(){
 const [day,title,img,hint,route,alts]=days[curDay];
 $('#intro').innerHTML=heading('December 19–23, 2026','Five days on the coast','One main outing each morning, time for a rest and a few ways to change course.')+
 '<div class="dateTabs">'+days.map(([d],i)=>'<button data-day="'+i+'" aria-pressed="'+(curDay===i)+'">'+d.slice(0,3)+' <strong>'+(19+i)+'</strong></button>').join('')+'</div>';
 $('#results').innerHTML='<article class="story">'+art(img,'cover')+'<div class="storybody"><div class="location">'+day+' · Dec '+(19+curDay)+'</div><h2>'+esc(title)+'</h2><p>'+esc(hint)+'</p>'+weatherNote(curDay)+'<ol>'+route.map(([time,id,note,label])=>'<li><span>'+time+'</span><div><button data-open="'+id+'">'+esc(label||byId[id].name)+ico('right')+'</button><p>'+esc(note)+'</p>'+(id==='coal'&&label?reefParking():'')+'</div></li>').join('')+'</ol>'+
 dailyPlay(curDay)+dailyFood(curDay)+'<h3>Other options</h3>'+alts.map(stopLink).join('')+'</div></article><div class="turn">'+(curDay?'<button data-day="'+(curDay-1)+'">← '+days[curDay-1][0]+'</button>':'<a href="#drive">Compare routes</a>')+(curDay<4?'<button data-day="'+(curDay+1)+'">'+days[curDay+1][0]+' →</button>':'<a href="#explore">Explore all →</a>')+'</div>';
 const extras=[...mealDays[curDay],playDays[curDay]].flatMap(([,note])=>Array.from(note.matchAll(/\{([a-z]+)\}/g),m=>byId[m[1]]));
 shown=[...new Set([...route.map(r=>byId[r[1]]),...extras])];lens=shown.some(p=>p.road)?'coast':'town';syncLayout();
}
function roadLink(){
 const line=roads[road],sj='San Jose, CA',sb='Santa Barbara, CA',out=road!==3;
 return 'https://www.google.com/maps/dir/?api=1&'+new URLSearchParams({origin:out?sj:sb,destination:out?sb:sj,waypoints:line[4].join('|'),travelmode:'driving'}).toString();
}
function renderDrive(){
 $('#intro').innerHTML=heading('San Jose to Santa Barbara','Pick a drive','Driving estimates exclude stops and traffic. The elephant seal overlook is north of Cambria, about an extra hour of driving compared with Morro Bay alone.')+
 '<div class="dateTabs routes">'+roads.map(([name,time],i)=>'<button data-road="'+i+'" aria-pressed="'+(road===i)+'">'+esc(name)+'<small>'+time+'</small></button>').join('')+'</div>';
 const [name,time,hint,stops]=roads[road];
 $('#results').innerHTML='<article class="story">'+art(23,'cover')+'<div class="storybody"><div class="location">About '+time+' of driving</div><h2>'+esc(name)+'</h2><p>'+esc(hint)+'</p>'+weatherNote(road===3?4:0)+'<div class="actions">'+aLink(roadLink(),'Open driving route','primary')+'</div><h3>Optional stops in order</h3>'+stops.map(stopLink).join('')+'<p class="small">Choose a couple of breaks. The map shows places to stop. Open the driving route for roads and current travel times.</p></div></article>';
 shown=stops.map(id=>byId[id]);lens='coast';syncLayout();
}
function renderPlan(){
 $('#intro').innerHTML=heading('Practical notes','Plan ahead','The weekend has the most holiday events. Keep one afternoon open for the weather or an extra hour by the water.');
 const topic=(label,body)=>'<article class="note"><h3>'+label+'</h3>'+body+'</article>';
 $('#results').innerHTML='<div class="notes">'+
 topic('Coastal weather · Dec 17 update','<p><strong>Saturday</strong> · San Luis Obispo County faces 14–20 ft breakers through Sunday evening. Use elevated overlooks only. Goleta and Santa Barbara are in a different surf zone.</p><p><strong>Sunday</strong> · Check the Southeastern Coast forecast before heading to the reef. Skip it for local warnings, waves reaching the rocks or no dry way back.</p><p><strong>Monday through Wednesday</strong> · After likely Sunday night rain, expect colder air, gusts and high morning tides. Avoid low parking lots and paths. Keep out of ocean and creek water during rain and for at least three days after.</p>'+forecastLinks(['surf','hazard','channel','rain']))+
 topic('Playgrounds for two ages','<p>Try the castle on Monday, the shipwreck after MOXI or a treehouse picnic in Goleta if the ocean is rough.</p>'+stopLink('castle')+stopLink('chase')+stopLink('wallis')+'<div class="mealLinks"><a href="#playgrounds">Playground map</a><a href="#playgrounds/drive">Road stops</a></div>')+
 topic('Food &amp; groceries','<p>Pick up dinner and breakfast staples on West Montecito Street. Pack sandwiches for Sunday’s picnic and save a loaf for the drive home.</p><div class="mealLinks"><a href="#food">Food map</a><a href="#food/meals">Meal plan</a><a href="#food/groceries">Grocery checklist</a></div>')+
 topic('Sunday parking &amp; tide pools','<p>If seas are calm and access is safe, aim for 11:45 am at UCSB Lot 45. Take the left fork at the palm and buy a permit before walking south to Sands Beach. Picnic before exploring the reef from 12:40 to 1:40 pm.</p>'+reefParking()+stopLink('coal')+stopLink('carp'))+
 topic('Reserve first','<p>Check Tuesday’s marine forecast with the cruise operator before buying tickets. A gale watch covers the channel through that evening. The Sunday ballet is an alternative to a long afternoon outdoors. Garden visits require a reservation.</p>'+['boat','ballet','garden'].map(stopLink).join(''))+
 topic('Holiday timing','<p>Santa’s final weekend at Paseo Nuevo is Dec 19–20. After that, try the nightly Hotel Californian snowfall at 5. Zoo lights require their own ticket and run rain or shine.</p>'+['paseo','snow','lights'].map(stopLink).join(''))+
 topic('If the rain comes','<p>Use the Maritime Museum for a short indoor visit. MOXI and the Sea Center can fill a morning. Save the rooftop and the outdoor dinosaurs for dry weather.</p><div class="actions"><button class="primary" data-action="rain">Indoor ideas '+ico('right')+'</button>'+aLink('https://forecast.weather.gov/MapClick.php?lat=34.42&lon=-119.70','Local forecast')+'</div>')+
 topic('Getting around','<p>On the waterfront, bring a stroller and leave the car for a few hours. Use Lot 13 for MOXI, Harbor Main for Lil’ Toot and the Chapala garage for Paseo Nuevo.</p><p>City gated lots give one free 75-minute period per day, then charge $3 per hour or part. Harbor Main charges $3.50 per hour or part. Follow posted rates during events.</p><div class="actions">'+aLink('https://santabarbaraca.gov/DowntownParkingLots','City lots')+aLink('https://santabarbaraca.gov/things-do/waterfront/waterfront-parking/attendant-parking-system','Harbor parking')+'</div>')+
 topic('A few useful extras','<p>Pack socks for the MOXI roof, binoculars for seals and monarchs, layers for the pier and a spare outfit for sand play. There are no toilets at the seal overlook.</p><p>Save favorites with the heart, then share a link from Saved. Saved places stay in this browser. Anyone with a shared link can see just that selection.</p>')+
 topic('About this guide','<p>Outings checked Dec 14, 2026. Food, walking routes, playgrounds and forecasts checked Dec 17. Weather notes are a snapshot. Follow the linked forecasts and posted closures. Walks start in West Beach and use Google Maps estimates for adults. This sample itinerary uses estimates for two adults and children aged three and five. Admission totals are rounded and exclude parking unless stated. Visit times are suggestions.</p><p>Look inside each entry for the source, tickets and directions. Check the venue before leaving. The illustrations are original AI-generated scenes. Map pins are approximate.</p><p class="small">Map data © '+aLink('https://www.openstreetmap.org/copyright','OpenStreetMap')+' contributors. Set in DM Sans and Fraunces.</p>')+'</div>';
 shown=[];syncLayout();
}
function clean(){
 cat='all';$('#query').value='';$('#inside').checked=$('#free').checked=false;$('#when').value='';
}
function page(){
 if($('#detail').open)$('#detail').close();
 const parts=location.hash.slice(1).split('/');
 view=['explore','drive','days','food','playgrounds','plan','saved','shared'].includes(parts[0])?parts[0]:'explore';
 shareIds=[...new Set((parts[1]||'').split(',').filter(id=>Object.hasOwn(byId,id)))];
 curDay=Number.isInteger(+parts[1])&&+parts[1]>=19&&+parts[1]<=23?+parts[1]-19:0;
 mobileMap=false;
 $('#hero').hidden=view!=='explore';$('#tools').hidden=view!=='explore';
 $('#intro').innerHTML='';$('#subtitle').innerHTML='';$('#intro').hidden=view==='explore';
 document.querySelectorAll('header a:not(.brand)').forEach(b=>b.setAttribute('aria-current',b.hash==='#'+view?'page':'false'));
 if(view==='food')renderFood(parts[1]);
 else if(view==='playgrounds')renderPlaygrounds(parts[1]);
 else if(view==='days')renderDays();
 else if(view==='drive')renderDrive();
 else if(view==='plan')renderPlan();
 else{
  if(view==='saved')$('#intro').innerHTML=heading('On this device','Saved places','Copy a link to share the places on this list. New saves stay on this device until you share another link.')+'<button class="primary" id="shareList" data-action="share">'+ico('share')+' Copy shortlist link</button>';
  if(view==='shared')$('#intro').innerHTML=heading('Shared selection','A Santa Barbara shortlist','Tap a heart to keep an idea in your own saved places.');
  filters();renderList();
 }
 window.scrollTo(0,0);
}
$('#toggle').onclick=()=>{$('#options').hidden=!$('#options').hidden;$('#toggle').setAttribute('aria-expanded',!$('#options').hidden)};
$('#options').oninput=renderList;
$('#reset').onclick=()=>{clean();filters();renderList()};
$('#fit').onclick=fit;
$('#switch').onclick=()=>{
 mobileMap=!mobileMap;syncLayout();$('#layout').scrollIntoView({block:'start'});
};
document.addEventListener('click',e=>{
 if(e.target.closest('header a')?.hash===location.hash)window.scrollTo(0,0);
 const b=e.target.closest('button');if(!b)return;
 const v=b.dataset;
 if(v.open){showPlace(v.open);return}
 if(v.save){toggleSaved(v.save);return}
 if(v.lens){lens=v.lens;fit();return}
 if(v.cat){cat=v.cat;filters();renderList();const curr=$('[data-cat="'+cat+'"]');curr.focus({preventScroll:true});const holder=$('#categories');if(curr.offsetLeft+curr.offsetWidth>holder.scrollLeft+holder.clientWidth||curr.offsetLeft<holder.scrollLeft)holder.scrollLeft=curr.offsetLeft-12;return}
 if(v.day!==undefined){location.hash='days/'+(19+Number(v.day));return}
 if(v.road!==undefined){road=+v.road;renderDrive();return}
 if(v.action==='clear'||v.action==='rain'){
  clean();$('#inside').checked=v.action==='rain';$('#options').hidden=!$('#inside').checked;$('#toggle').setAttribute('aria-expanded',!$('#options').hidden);
  if(view!=='explore')location.hash='explore';else{filters();renderList()}
 }
 if(v.action==='share'){
  const url=location.href.split('#')[0]+'#shared/'+[...saved].join(',');
  if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>toast('Shortlist link copied')).catch(()=>window.prompt('Copy this shortlist link',url));
  else window.prompt('Copy this shortlist link',url);
 }
});
window.addEventListener('hashchange',page);
let resize;
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{if(view!=='plan')fit()},160)});
initMap();updateCount();page();

