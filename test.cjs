const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1366,height:800}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e)})
 await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/standalone.html').href)
 await p.waitForSelector('#samples button',{timeout:4000})
 assert(await p.locator('svg.lucide').count()>10);await p.screenshot({path:'desktop.png'})
 const click=s=>p.click(s,{timeout:3000})
 const png=async()=>{
  const download=p.waitForEvent('download',{timeout:4000})
  await click('#download')
  const file=await download
  assert(file.suggestedFilename().endsWith((await p.getAttribute('#back','aria-pressed')==='true'?'back':'front')+'.png'))
  const bytes=fs.readFileSync(await file.path())
  assert.equal(bytes.readUInt32BE(16),1024);assert.equal(bytes.readUInt32BE(20),1024)
  return bytes
 }
 const a=await png();await click('#guide');assert(a.equals(await png()))
 await click('[data-mode=black]');assert(!a.equals(await png()))
 await click('#guide')
 await p.locator('canvas#mockup').screenshot({path:'black.png'})
 await click('[data-mode=custom]');await click('#colors button:nth-child(2)')
 await click('#samples button:nth-child(2)');await click('#placements button:nth-child(3)')
 await p.selectOption('#finish','Vintage Wash')
 await p.mouse.move(660,375);await p.mouse.down();await p.mouse.move(695,400);await p.mouse.up();await p.mouse.wheel(0,-100)
 await p.waitForTimeout(150)
 assert.equal(await p.inputValue('#size'),'39')
 await click('#reset')
 await p.setInputFiles('#file','assets/shirt_white.jpg')
 await p.waitForSelector('#filename')
 await click('#remove')
 for(const ext of ['png','webp']){
  const encoded=await p.evaluate(type=>document.querySelector('#samples canvas').toDataURL(type).split(',')[1],'image/'+ext)
  await p.setInputFiles('#file',{name:'art.'+ext,mimeType:'image/'+ext,buffer:Buffer.from(encoded,'base64')})
  await p.waitForFunction(name=>document.querySelector('#filename span').textContent===name,'art.'+ext,{timeout:3000})
 }
 for(const target of ['#drop','#mockup']){
  await p.dispatchEvent(target,'drop',{dataTransfer:await p.evaluateHandle(name=>{
    const dt=new DataTransfer();dt.items.add(new File(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12"><rect width="12" height="12" fill="red"/></svg>'],name,{type:'image/svg+xml'}));return dt
  },target+'.svg')})
  await p.waitForFunction(name=>document.querySelector('#filename span').textContent===name,target+'.svg',{timeout:3000})
 }
 await click('#samples button')
 const front=await png()
 await click('#back')
 assert(await p.isDisabled('#clear'))
 await click('#samples button:nth-child(3)')
 await click('#placements button:nth-child(3)')
 await click('#lock')
 await p.locator('#preview').screenshot({path:'rear.png'})
 const rear=await png()
 assert(!front.equals(rear))
 for(const [id,before] of [['#front',front],['#back',rear]]){
  await click(id)
  assert(await p.evaluate(()=>[...document.querySelectorAll('aside button,aside input,aside select,#reset,#guide')].every(el=>el.disabled)))
  const box=await p.locator('#mockup').boundingBox()
  await p.mouse.move(box.x+180,box.y+240);await p.mouse.down();await p.mouse.move(box.x+260,box.y+290);await p.mouse.up()
  await p.mouse.wheel(0,-100)
  await p.locator('#mockup').press('ArrowRight')
  await p.dispatchEvent('#mockup','drop',{dataTransfer:await p.evaluateHandle(()=>{
   const dt=new DataTransfer();dt.items.add(new File(['<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"/>'],'new.svg',{type:'image/svg+xml'}));return dt
  })})
  await p.waitForTimeout(120)
  assert(before.equals(await png()),'locked '+id)
 }
 await click('#lock')
 await click('#clear')
 assert(!rear.equals(await png()))
 await click('[data-mode=white]')
 await p.locator('#preview').screenshot({path:'rearWhite.png'})
 await click('[data-mode=black]')
 await p.locator('#preview').screenshot({path:'rearBlack.png'})
 await click('#front')
 assert.equal(await p.getAttribute('[data-mode=black]','aria-pressed'),'true')
 await click('[data-mode=white]')
 for(const width of [1024,768,390,320]){
  await p.setViewportSize({width,height:844})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
  if(width===390){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'mobile.png'})}
 }
 assert.equal(errors.length,0);console.log('Tests passed')
}finally{await browser.close()}
})()


