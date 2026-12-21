import {read,write,dir as old} from './poses165.mjs';
import {PNG} from 'pngjs';
const dir=['166','167','168'].includes(process.argv[2])?'assets/vikings'+process.argv[2]:old;
const rows=[];
for(const name of ['erik','baleog','olaf']){
 const a=read(dir+'/'+name+'-native.png');
 for(let y=0;y<(name==='olaf'?8:name==='erik'?4:5);y++)rows.push([a,y]);
 if(name==='erik')rows.push([read(dir+'/erik-swim-native.png'),0]);
}
const b=new PNG({width:8*62,height:rows.length*52});
for(const [r,[a,y]] of rows.entries())for(let x=0;x<8;x++)PNG.bitblt(a,b,x%(a.width/80)*80+17,(y+Math.floor(x/(a.width/80)))*80+21,62,52,x*62,r*52);
write(dir+'/poses.png',b);
