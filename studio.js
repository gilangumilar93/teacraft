const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const canvas=$('#mockup'),ctx=canvas.getContext('2d'),base=surface(),fabric=surface(),layer=surface()
const bg=base.getContext('2d'),ink=layer.getContext('2d'),fold=fabric.getContext('2d')
const defaults={mode:'white',color:'#344e75',size:100,rotation:0,blend:75,opacity:95,x:512,y:452,finish:0,guide:false,remove:false}
let state={...defaults},art,source,cache='',drag,timer,version=0
let side='front',locked=false
const sides={front:state,back:{...defaults}}
const rearPresets=[[512,452,100],[512,505,120],[512,316,36]]
const frontPresets=[[512,452,100],[512,505,120],[615,359,36]]
let presets=frontPresets
function switchSide(next){
 if(next===side)return
 drag=null
 version++
 const {mode,color,guide}=state
 side=next
 state=Object.assign(sides[side],{mode,color,guide})
 source=state.image
 presets=side==='front'?frontPresets:rearPresets
 const labels=side==='front'?['Center Chest','Full Front','Left Chest']:['Center Back','Full Back','Upper Back']
 labels.forEach((label,i)=>all('#placements button')[i].lastChild.textContent=label)
 sync();prepare()
}
$('#front').onclick=()=>switchSide('front')
$('#back').onclick=()=>switchSide('back')
$('#clear').onclick=()=>choose(null)
$('#lock').onclick=()=>{
 locked=!locked
 drag=null
 version++
 document.body.classList.toggle('locked',locked)
 $('#lock span').textContent=locked?'Unlock':'Lock'
 $('#lock').title=locked?'Unlock both sides':'Lock both sides'
 pressed($('#lock'),locked)
 sync()
}
function notify(msg){
 clearTimeout(timer);$('#notice').textContent=msg;$('#notice').hidden=false
 timer=setTimeout(()=>$('#notice').hidden=true,3000)
}
function prepare(){
 if(!source){art=null;render();return}
 const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height
 const ratio=Math.min(1,2048/Math.max(w,h))
 art=surface();art.width=Math.max(1,Math.round(w*ratio));art.height=Math.max(1,Math.round(h*ratio))
 const a=art.getContext('2d')
 a.filter=['none','contrast(1.12) saturate(1.12)','contrast(.85) saturate(.72) sepia(.12)'][state.finish]
 a.drawImage(source,0,0,art.width,art.height)
 if(state.remove||state.finish===2){
  const pixels=a.getImageData(0,0,art.width,art.height),d=pixels.data
  let seed=127
  for(let i=0;i<d.length;i+=4){
   if(state.remove)d[i+3]*=Math.min(1,Math.max(0,(249-Math.min(d[i],d[i+1],d[i+2]))/36))
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   if(state.finish===2&&seed<6e8)d[i+3]*=.17
  }
  a.putImageData(pixels,0,0)
 }
 render()
}
let light, darkSample
function garment(){
 const key=side+state.mode+state.color
 if(cache===key)return true
 if(state.mode==='custom')drawCustomColorShirt(bg,state.color,side==='back')
 else{
  const photo=$('[data-mode='+state.mode+'] img')
  if(!photo.naturalWidth)return false
  bg.drawImage(photo,0,0,1024,1024)
  if(side==='back')drawStudioBack(bg,photo,state.mode==='black')
 }
 cache=key
 const pixels=bg.getImageData(0,0,1024,1024),d=pixels.data
 let sum=0
 for(let y=300;y<800;y+=5)for(let x=320;x<720;x+=5){
  const i=4*(y*1024+x);sum+=.299*d[i]+.587*d[i+1]+.114*d[i+2]
 }
 const average=sum/8000
 light=average>172
 // Neutral gray is the midpoint of soft-light. Center the actual fabric texture there.
 for(let i=0;i<d.length;i+=4){
  const l=.299*d[i]+.587*d[i+1]+.114*d[i+2]
  d[i]=d[i+1]=d[i+2]=light?l:128+(l-average)*5
 }
 fold.putImageData(pixels,0,0)
 return true
}
function render(exporting=false){
 if(!garment())return
 ctx.drawImage(base,0,0)
 if(art){
  const print=!light && source===$("#samples canvas") && !state.remove && !state.finish ? (darkSample ||= sample(0,true)) : art
  const scale=state.size/100*Math.min(350/art.width,392/art.height)
  const w=art.width*scale,h=art.height*scale
  ink.clearRect(0,0,1024,1024)
  ink.save();ink.translate(state.x,state.y);ink.rotate(state.rotation*Math.PI/180)
  ink.drawImage(print,-w/2,-h/2,w,h);ink.restore()
  ctx.save();ctx.beginPath()
  const edge={black:311,custom:298,white:286}[state.mode]
  ctx.rect(edge,255,1024-2*edge,588);ctx.clip()
  ctx.globalAlpha=state.opacity/100*[1,1,.81][state.finish]
  ctx.drawImage(layer,0,0)
  // Only the printed pixels receive the grayscale cotton texture.
  if(state.blend){
   ink.save();ink.globalCompositeOperation='source-in';ink.drawImage(fabric,0,0);ink.restore()
   ctx.globalAlpha*=state.blend/100
   ctx.globalCompositeOperation=light?'multiply':'soft-light'
   ctx.drawImage(layer,0,0)
  }
  ctx.restore()
 }
 if(state.guide&&!exporting){
  ctx.save();ctx.setLineDash([10,7]);ctx.strokeStyle=light?'#6840ee':'#fff';ctx.lineWidth=2
  ctx.strokeRect(325,255,374,470);ctx.beginPath();ctx.moveTo(512,255);ctx.lineTo(512,725);ctx.stroke();ctx.restore()
 }
}
const pressed=(el,value)=>el.setAttribute('aria-pressed',value)
const ranges=[['size','Print Size',20,170],['rotation','Rotation',-45,45],['blend','Fabric Fold Blend',0,100],['opacity','Ink Opacity',35,100]]
ranges.forEach(([key,label,min,max],i)=>{
 const box=document.createElement('div');box.className='control'
 box.innerHTML='<label class="flex justify-between items-center" for="'+key+'">'+label+'<output id="'+key+'Value"></output></label><input type="range" id="'+key+'" min="'+min+'" max="'+max+'">'
 $(i<2?'#transform':'#ink').append(box)
 box.querySelector('input').oninput=e=>{state[key]=+e.target.value;update()}
})
function sync(){
 pressed($('#front'),side==='front');pressed($('#back'),side==='back')
 $('#filename').hidden=!state.filename
 $('#filename span').textContent=state.filename||''
 all('aside button,aside input,aside select,#reset,#guide').forEach(el=>el.disabled=locked)
 $('#clear').disabled=locked||!source
 canvas.setAttribute('aria-label',side+' preview. '+(locked?'Both sides locked.':'Drag artwork to move or use arrow keys.'))
 $('#download').title='Download '+side+' PNG'
 for(const [key,,min,max] of ranges){
  const input=$('#'+key);input.value=state[key];input.style.setProperty('--p',(state[key]-min)*100/(max-min)+'%')
  $('#'+key+'Value').value=state[key]+(key==='rotation'?'°':'%')
 }
 all('#samples button').forEach(b=>pressed(b,b.firstChild===source))
 all('#garments button').forEach(b=>pressed(b,b.dataset.mode===state.mode))
 all('#placements button').forEach((b,i)=>pressed(b,i<3&&presets[i].every((v,j)=>v===[state.x,state.y,state.size][j])&&!state.rotation))
 $('#colors').hidden=state.mode!=='custom';$('#colors input').value=state.color
 all('#colors button').forEach(b=>pressed(b,b.title===state.color))
 $('#finish').selectedIndex=state.finish;$('#remove').checked=state.remove
 pressed($('#guide'),state.guide)
}
function update(){sync();render()}
all('#garments button').forEach(b=>b.onclick=()=>{state.mode=b.dataset.mode;update()})
for(const color of ['#344e75','#254b3f','#8d314c','#e47957','#ebbd56','#c5aff3','#ece1ca']){
 const b=document.createElement('button');b.style.background=color;b.title=color
 b.onclick=()=>{state.color=color;update()};$('#colors').insertBefore(b,$('#colors input'))
}
$('#colors input').oninput=e=>{state.color=e.target.value;update()}
$('#finish').onchange=e=>{state.finish=e.target.selectedIndex;prepare()}
$('#remove').onchange=e=>{state.remove=e.target.checked;prepare()}
$('#guide').onclick=()=>{state.guide=!state.guide;update()}
all('#placements button').forEach((b,i)=>b.onclick=()=>{
 if(i===3){state.x=512;notify('Centered horizontally')}
 else{[state.x,state.y,state.size]=presets[i];state.rotation=0}
 update()
})
$('#reset').onclick=()=>{Object.assign(state,defaults,{mode:state.mode,color:state.color});sync();prepare();notify('Placement and finish reset')}
$('#download').onclick=()=>{
 if(!garment())return notify('Shirt image unavailable')
 const filename='TeeCraft-'+state.mode+'-'+side+'.png'
 render(true)
 canvas.toBlob(blob=>{
  if(!blob)return notify('Could not create PNG')
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
 render()
}
function choose(img,name){
 if(locked)return
 version++;source=img;state.image=img;state.filename=name
 state.remove=false;sync();prepare()
}
async function upload(file){
 if(locked||!file)return
 const id=++version
 if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type))return notify('Choose a PNG, JPG, WebP or SVG image')
 const img=new Image(),url=URL.createObjectURL(file)
 try{
  img.src=url;await img.decode()
  if(id===version)choose(img,file.name)
 }catch{notify('Unable to read this image')}
 finally{URL.revokeObjectURL(url)}
}
$('#filename button').onclick=()=>choose(null)
$('#drop').onclick=()=>$('#file').click()
$('#file').onchange=e=>{upload(e.target.files[0]);e.target.value=''}
for(const zone of [$('#drop'),$('#preview')]){
 zone.ondragover=e=>{e.preventDefault();if(!locked)zone.classList.add('over')}
 zone.ondragleave=()=>zone.classList.remove('over')
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');upload(e.dataTransfer.files[0])}
}
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
function move(x,y){
 state.x=clamp(Math.round(x),325,699);state.y=clamp(Math.round(y),255,795);update()
}
canvas.onpointerdown=e=>{
 if(locked||!art||!e.isPrimary||e.button!==0)return
 canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:state.x,top:state.y}
}
canvas.onpointermove=e=>{
 if(locked||drag?.id!==e.pointerId)return
 const k=1024/canvas.clientWidth
 move(drag.left+(e.clientX-drag.x)*k,drag.top+(e.clientY-drag.y)*k)
}
canvas.onlostpointercapture=()=>drag=null
canvas.onwheel=e=>{
 if(locked||e.ctrlKey||!art)return
 e.preventDefault();state.size=clamp(state.size-Math.sign(e.deltaY)*3,20,170);update()
}
canvas.onkeydown=e=>{
 if(locked||!art)return
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(dir){e.preventDefault();const step=e.shiftKey?10:1;move(state.x+step*dir[0],state.y+step*dir[1])}
}
all('#garments img').forEach(img=>img.onload=()=>render())
document.fonts.load('900 133px Inter').then(()=>{
 ;['Wild Peaks','Happy Bloom','Good Days'].forEach((name,i)=>{
  const b=document.createElement('button'),design=sample(i)
  b.title=name;b.setAttribute('aria-label',name);b.append(design);b.onclick=()=>choose(design);$('#samples').append(b)
 })
 if(!version)choose($('#samples canvas'))
 else sync()
})
lucide.createIcons()
