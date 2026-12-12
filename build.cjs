const fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8')
const data=(f,type)=>'data:'+type+';base64,'+fs.readFileSync(f).toString('base64')
const css=read('compiled.css').replace('FONT',data('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','font/woff2'))
const js=['node_modules/lucide/dist/umd/lucide.min.js','garment.js','samples.js','studio.js'].map(read).join('\n;\n')
const html=read('studio.html').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js)
fs.writeFileSync('index.html',html.replace('<head>',"<head><script>if(location.protocol==='file:')location.replace('./standalone.html')</script>"))
fs.writeFileSync('standalone.html',html.replace(/\.\/assets\/shirt_\w+.jpg/g,path=>data(path,'image/jpeg')))


fs.mkdirSync('dist/assets',{recursive:true})
for(const file of ['index.html','assets/shirt_black.jpg','assets/shirt_white.jpg','THIRD-PARTY.txt']){
 fs.copyFileSync(file,'dist/'+file)
}
