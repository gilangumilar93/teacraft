function surface(size=1024){
 const c=document.createElement('canvas')
 c.width=c.height=size
 return c
}
function sample(n,dark=false){
 const c=surface(900),g=c.getContext('2d'), navy='#142d40'
 function circle(x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()}
 function shape(d,color){g.fillStyle=color;g.fill(new Path2D(d))}
 function word(text,x,y,size,color,spacing=0,width=870){
  g.fillStyle=dark?"#fff1ce":color;g.font='900 '+size+'px Inter, Arial';g.textAlign='center';g.letterSpacing=spacing+'px';g.fillText(text,x,y,width)
 }
 if(n===0){
  if(dark){g.shadowColor="#fff0cf";g.shadowBlur=8}
  // Arch the lettering one glyph at a time
  g.save();g.translate(450,910)
  Array.from('WILD PEAKS').forEach((ch,i)=>{
    g.save();g.rotate((i-4.5)*.112);word(ch,0,-690,133,navy,0,80);g.restore()
  });g.restore()
  g.save();circle(450,519,265,'#ffbd42');g.clip()
  ;['#ff9738','#fa7028','#ef4d26','#da3624'].forEach((color,i)=>{g.fillStyle=color;g.fillRect(100,337+i*52,700,47)})
  g.restore()
  shape('M65 626 L302 397 352 452 460 311 618 490 674 420 851 642 647 717 234 712Z',navy)
  shape('M164 550L302 417 245 528 283 498 214 609ZM334 513L460 333 438 412 470 392 554 498 481 441 492 475 429 440 378 535 415 451ZM571 590L674 440 645 516 663 507 622 573Z','#fff4da')
  shape('M52 626Q245 549 441 614Q602 664 847 605L727 713Q484 798 172 711Z','#247276')
  shape('M25 641Q215 588 429 688Q602 593 870 641L746 718Q450 830 125 708Z',navy)
  shape('M528 610Q336 641 496 664Q630 691 319 749L475 766Q680 690 508 654Q397 639 528 610Z','#fff1ce')
  g.shadowBlur=0;for(let i=0;i<26;i++){
   g.save();g.translate(i<13?45+i*23:855-(i-13)*23,665+Math.cos(i)*14)
   const s=.26+.88*Math.pow(Math.cos(i*.71),4);g.scale(s,s)
   shape('M0 -228L-36 -148H-20L-51 -92H-30L-68 -22H-10V15H10V-22H68L30 -92H51L20 -148H36Z',dark?'#285663':navy);g.restore()
  }
  word('ADVENTURE CLUB',455,857,54,navy,10)
  for(const x of [101,799])word('✦',x,835,68,'#ef5829')
 }else if(n===1){
  g.translate(450,450)
  for(let i=0;i<12;i++){g.rotate(Math.PI/6);circle(0,-306,113,'#5351ea')}
  circle(0,0,226,'#ffd440')
  g.rotate(-.23);g.scale(1,2);for(const x of [-72,72])circle(x,-21,24,navy)
  g.scale(1,.5);g.beginPath();g.arc(0,5,136,.24,2.9);g.lineWidth=22;g.lineCap='round';g.strokeStyle=navy;g.stroke()
 }else{
  g.translate(450,450);g.rotate(-.17);g.transform(1,0,-.14,1,0,0)
  word('GOOD',0,-16,330,'#ee4523',-20)
  word('DAYS',0,243,330,'#ee4523',-20)
  word('✦   SOCIAL CLUB   ✦',0,346,75,navy,6)
 }
 return c
}

