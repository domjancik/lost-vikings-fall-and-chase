import test from 'node:test';
import assert from 'node:assert/strict';
import {renderedHero,drawHeroFeedback} from '../../src/app/hero-feedback.js';
import {worldResources} from '../../src/app/world-resources.js';

test('health, pointer, air and strength share the interpolated sprite pixel in either direction',()=>{
 for(const direction of [-1,1])for(const id of [0,1,2])for(let frame=0;frame<=16;frame++){
  const alpha=frame/16;
  const h=Object.freeze({id,x:100+direction*1.6,y:200+direction*4.5,prevX:100,prevY:200,
   hp:3,underwater:true,air:6,shieldUp:id===2});
  const hero=renderedHero(h,alpha),x=2*Math.round((100+direction*1.6*alpha)/2),y=2*Math.round((200+direction*4.5*alpha)/2);
  const heroes=[];heroes[id]=hero;
  const state={heroes,active:id,level:{mechanic:id===2?'warden':'water'},machine:{}};
  const marks=[];
  drawHeroFeedback({...state,heroes:[hero]},(_,x,y)=>marks.push([x,y]),(_,x,y)=>marks.push([x,y]));
  assert.deepEqual(marks,[[x,y-(id===2?58:46)],[x-10,y-38],[x-2,y-38],[x+6,y-38]]);
  const r=worldResources(state)[id];
  assert.deepEqual([r.x,r.y],[x,y-(id===2?86:66)]);
 }
});
test('magnetic rendering follows the snapped pivot without interpolating the last free step',()=>{
 const hero=renderedHero({magnetSole:{x:101.4,y:202.2},x:123.4,y:180.2,prevX:60,prevY:30},0);
 assert.deepEqual(hero.magnetSole,{x:102,y:202});
 assert.deepEqual([hero.x,hero.y],[124,180]);
});
