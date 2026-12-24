"use strict";
const $=id=>document.getElementById(id);
const samples={coast:'Terracotta Coast',garden:'Night Garden',orbit:'Orbital Study'};
const storageKey='chromacrate-palettes-v1';
let palette=[], source='coast.svg', sourceName=samples.coast, activeUrl=null, generation=0, saved=[];
try{const v=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(v))saved=v.filter(p=>typeof p.name==='string'&&Array.isArray(p.colors)&&p.colors.every(validHex))}catch(e){}
function validHex(c){return typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)}
let toastTimer;
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600)}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(saved));return true}catch(e){toast('Browser storage is unavailable or full.');return false}}
function hex(rgb){return '#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase()}
function rgb(c){return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16))}
function distance(a,b){return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2}
// Quantize pixels into a histogram, then cluster weighted colors.
function extract(bytes,k){
 const bins=new Map();
 for(let i=0;i<bytes.length;i+=4){
  if(bytes[i+3]<128)continue;
  const r=bytes[i],g=bytes[i+1],b=bytes[i+2], key=((r>>3)<<10)|((g>>3)<<5)|(b>>3);
  let bin=bins.get(key);if(!bin){bin={sum:[0,0,0],n:0};bins.set(key,bin)}
  bin.sum[0]+=r;bin.sum[1]+=g;bin.sum[2]+=b;bin.n++;
 }
 const points=[...bins.values()].map(v=>({c:v.sum.map(x=>x/v.n),n:v.n})).sort((a,b)=>b.n-a.n);
 if(!points.length)return [];
 const centers=[points[0].c];
 while(centers.length<Math.min(k,points.length)){
  let best=null,score=-1;
  for(const p of points){const d=Math.min(...centers.map(c=>distance(c,p.c)))*Math.sqrt(p.n);if(d>score){score=d;best=p}}
  centers.push(best.c);
 }
 let counts=[];
 for(let step=0;step<14;step++){
  const sums=centers.map(()=>[0,0,0]);counts=centers.map(()=>0);
  for(const p of points){let best=0;for(let j=1;j<centers.length;j++)if(distance(p.c,centers[j])<distance(p.c,centers[best]))best=j;
   counts[best]+=p.n;for(let ch=0;ch<3;ch++)sums[best][ch]+=p.c[ch]*p.n;
  }
  centers.forEach((c,j)=>{if(counts[j])centers[j]=sums[j].map(v=>v/counts[j])});
 }
 return centers.map((c,i)=>({color:hex(c),n:counts[i]})).filter(p=>p.n).sort((a,b)=>b.n-a.n).map(p=>p.color);
}
function analyze(){
 const id=++generation, img=new Image();
 img.onload=()=>{
  if(id!==generation)return;
  try{
   const canvas=document.createElement('canvas'),scale=Math.min(1,200/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,canvas.width,canvas.height);
   palette=extract(ctx.getImageData(0,0,canvas.width,canvas.height).data,Number($('size').value));
   if(!palette.length){toast('This image has no visible pixels.');return}
   renderPalette();
  }catch(e){toast('Could not read image pixels. Try a local image file.')}
 };
 img.onerror=()=>{if(id===generation)toast('Could not open this image.')};
 img.src=source;
}
function renderPalette(){
 $('swatches').replaceChildren();
 palette.forEach((c,i)=>{
  const wrap=document.createElement('div');wrap.className='swatch';
  const block=document.createElement('div');block.className='color-block';block.style.background=c;
  const edit=document.createElement('label');edit.className='color-edit';edit.title='Edit color '+(i+1);
  const input=document.createElement('input');input.type='color';input.value=c;input.setAttribute('aria-label','Edit color '+(i+1));
  input.addEventListener('change',()=>{palette[i]=input.value.toUpperCase();renderPalette()});
  edit.append(input);block.append(edit);
  const copy=document.createElement('button');copy.className='hex';copy.textContent=c;copy.title='Copy '+c;copy.onclick=()=>copyColor(c);
  wrap.append(block,copy);$('swatches').append(wrap);
 });
 updateContrastOptions();$('save').disabled=$('export').disabled=!palette.length;
}
async function copyColor(c){
 try{await navigator.clipboard.writeText(c);toast('Copied '+c)}
 catch(e){const box=document.createElement('textarea');box.value=c;box.style.position='fixed';box.style.opacity='0';document.body.append(box);box.select();let ok=false;try{ok=document.execCommand('copy')}catch(err){}box.remove();toast(ok?'Copied '+c:'Copy unavailable. Color: '+c)}
}
function luminance(c){const a=rgb(c).map(v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
function contrastRatio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function updateContrastOptions(){
 const colors=[...new Set([...palette,'#000000','#FFFFFF'])];
 for(const [id,defaultColor] of [['fg','#000000'],['bg','#FFFFFF']]){
  const el=$(id),old=el.value;el.replaceChildren();
  colors.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=c;el.append(o)});
  el.value=colors.includes(old)?old:defaultColor;
 }
 updateContrast();
}
function updateContrast(){
 const a=$('fg').value,b=$('bg').value;if(!validHex(a)||!validHex(b))return;
 const r=contrastRatio(a,b);$('ratio').textContent=r.toFixed(2)+':1';
 $('rating').textContent=r>=7?'AAA · normal text':r>=4.5?'AA · normal text':r>=3?'AA · large text only':'Below AA';
 $('contrast-preview').style.color=a;$('contrast-preview').style.background=b;
}
$('fg').onchange=$('bg').onchange=updateContrast;
function showSource(src,name,sample){
 source=src;sourceName=name;$('preview').src=src;$('preview').alt=name;$('source-name').textContent=name;
 document.querySelectorAll('[data-sample]').forEach(b=>{const on=b.dataset.sample===sample;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))});
 analyze();
}
document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{
 if(activeUrl){URL.revokeObjectURL(activeUrl);activeUrl=null}
 const s=b.dataset.sample;showSource(s+'.svg',samples[s],s);
});
$('upload').onclick=()=>$('file').click();
function loadFile(file){
 if(!file)return;
 if(!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)){toast('Choose a PNG, JPG, WebP or GIF image.');return}
 if(file.size>20*1024*1024){toast('Image must be 20 MB or smaller.');return}
 if(activeUrl)URL.revokeObjectURL(activeUrl);
 activeUrl=URL.createObjectURL(file);showSource(activeUrl,file.name,null);
}
$('file').onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
for(const event of ['dragenter','dragover','dragleave','drop']){
 $('drop').addEventListener(event,e=>{e.preventDefault();e.stopPropagation();$('drop').classList.toggle('drag',event==='dragenter'||event==='dragover');if(event==='drop')loadFile(e.dataTransfer.files[0])});
}
$('size').onchange=analyze;
function updateCount(){$('count').textContent=saved.length}
$('save').onclick=()=>{if(!palette.length)return;$('palette-name').value=sourceName.replace(/\.[^.]+$/,'');$('save-dialog').showModal()};
$('cancel').onclick=()=>$('save-dialog').close();
$('save-form').onsubmit=e=>{
 e.preventDefault();const name=$('palette-name').value.trim();if(!name)return;
 saved.unshift({name,colors:[...palette],date:new Date().toISOString()});
 if(!persist()){saved.shift();return}
 updateCount();$('save-dialog').close();toast('Palette saved locally.');
};
function renderCollection(){
 const area=$('collection');area.replaceChildren();
 if(!saved.length){const p=document.createElement('p');p.className='hint';p.textContent='No saved palettes yet. Save one from the workspace to start your collection.';area.append(p);return}
 saved.forEach((p,i)=>{
  const row=document.createElement('div');row.className='saved-row';
  const name=document.createElement('strong');name.textContent=p.name;
  const colors=document.createElement('div');colors.className='mini-colors';
  p.colors.forEach(c=>{const s=document.createElement('i');s.style.background=c;s.title=c;colors.append(s)});
  const load=document.createElement('button');load.className='outline';load.textContent='Load';load.onclick=()=>{
   ++generation;palette=[...p.colors];renderPalette();sourceName=p.name;
   $('source-name').textContent='Source unchanged · saved palette loaded';location.hash='workspace';navigate('workspace');toast('Palette loaded.');
  };
  const remove=document.createElement('button');remove.className='outline';remove.textContent='Delete';remove.onclick=()=>{
   if(!confirm('Delete this saved palette?'))return;
   const old=saved.splice(i,1)[0];if(!persist()){saved.splice(i,0,old);return}updateCount();renderCollection();
  };
  row.append(name,colors,load,remove);area.append(row);
 });
}
function navigate(tab){
 const isSaved=tab==='saved';$('workspace').hidden=isSaved;$('saved').hidden=!isSaved;
 document.querySelectorAll('[data-tab]').forEach(a=>{const on=a.dataset.tab===(isSaved?'saved':'workspace');a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(isSaved)renderCollection();
}
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
$('export').onclick=()=>{
 if(!palette.length)return;
 const format=$('format').value;let content,type;
 if(format==='css'){content=':root {\n'+palette.map((c,i)=>'  --color-'+(i+1)+': '+c+';').join('\n')+'\n}\n';type='text/css'}
 if(format==='json'){content=JSON.stringify({name:sourceName,colors:palette},null,2)+'\n';type='application/json'}
 if(format==='svg'){content='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(palette.length*120)+' 150">'+palette.map((c,i)=>'<rect x="'+(i*120)+'" width="120" height="150" fill="'+c+'"/><text x="'+(i*120+60)+'" y="130" text-anchor="middle" font-family="sans-serif" font-size="14" fill="'+(contrastRatio(c,'#000000')>=4.5?'#000000':'#FFFFFF')+'">'+c+'</text>').join('')+'</svg>';type='image/svg+xml'}
 const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download='chromacrate-palette.'+format;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Export prepared.');
};
updateCount();navigate(location.hash.slice(1));analyze();
