import {read,write} from './poses165.mjs';
const dir='assets/vikings167/';
const rig=read(dir+'baleog-stride.png'),guide=read('assets/vikings166/baleog-guide.png');
for(let i=0;i<8;i++)for(let y=0;y<168;y++)for(let x=0;x<216;x++){
 const u=Math.floor(x/3)-6,v=Math.floor(y/3)-6;
 const c=u<0||v<0||u>=56||v>=48?0x36b2aaff:rig.data.readUInt32BE(4*((Math.floor(i/4)*240+v*5)*rig.width+i%4*280+u*5));
 guide.data.writeUInt32BE(c,4*((Math.floor(i/6)*168+y)*guide.width+i%6*216+x));
}
write(dir+'baleog-guide.png',guide);
