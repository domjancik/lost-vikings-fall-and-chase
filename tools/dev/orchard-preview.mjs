// Build a private offline playtest file. Kept out of the release manifest.
import fs from 'node:fs/promises';
const read=file=>fs.readFile('src/levels/orchard/'+file,'utf8');
const code=(await Promise.all(['model.js','paint.js','play.js'].map(read))).join('\n')
 .replace(/^import .*;\r?$/gm,'').replace(/^export /gm,'');
const sheets={};
for(const n of ['stage','heroes','mill','details','rest']){
 const path=n==='rest'?'assets/vikings173/rest.png':'assets/concepts/orchard/'+n+'.png';
 sheets[n]='data:image/png;base64,'+(await fs.readFile(path)).toString('base64');
}
const inline=code.replace(/im.src='\.\.\/[^;]+;/,'im.src=embedded[n];');
if(!inline.includes('im.src=embedded[n]'))throw Error('Missing inline asset binding');
const page=(await read('index.html')).replace('<script type=module src="./play.js"></script>',
 ()=>'<script type=module>const embedded='+JSON.stringify(sheets)+';\n'+inline+'</script>');
await fs.mkdir('output/orchard',{recursive:true});
await fs.writeFile('output/orchard/Clockwork-Orchard.html',page);
console.log('Offline build ready in output/orchard/Clockwork-Orchard.html');
