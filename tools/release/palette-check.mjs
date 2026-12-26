import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {PNG} from 'pngjs';
import {planes} from '../art/fall-palette.mjs';

// The art gate checks the input. Also pin the reviewed output, independently
// of differences in PNG compression between Windows and the deployment host.
export async function palettePrints(root,files){
 const prints={};
 for(const {source,sha256,sourceSha256} of files){
  if(!source.endsWith('.png')||sha256===sourceSha256)continue;
  const name=source.slice(7,-4);
  const raw=planes.has(name)?'assets/palette-source/'+name+'.png':source;
  const original=PNG.sync.read(await fs.readFile(path.join(root,raw)));
  const result=PNG.sync.read(await fs.readFile(path.join(root,'dist',source)));
  if(result.width!==original.width||result.height!==original.height)throw Error('Palette dimensions changed '+source);
  for(let j=3;j<result.data.length;j+=4){
   if(result.data[j]!==original.data[j])throw Error('Palette alpha changed '+source);
  }
  prints[source]=createHash('sha256').update(original.data).update(result.data).digest('hex');
 }
 return prints;
}

export async function checkPalette(root,files){
 const review=JSON.parse(await fs.readFile(path.join(root,'config/art-reviews/palette-g.json'),'utf8'));
 const prints=await palettePrints(root,files);
 for(const file of new Set([...Object.keys(prints),...Object.keys(review.pixels)])){
  if(prints[file]!==review.pixels[file])throw Error('Palette G needs review for '+file);
 }
 if(!review.approved)throw Error('Missing palette G approval');
}
