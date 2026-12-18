import test from 'node:test';
import assert from 'node:assert/strict';
import {animationFor} from '../../src/heroes/sprite-render.js';
import {syncShieldArtPose} from '../../src/heroes/hero-shield-registration.js';
import {heroAnimationCell} from '../../src/heroes/hero-frames.js';

test('raised shield stays on its support plane through landing and hurt',()=>{
 for(const event of [{land:.11},{hurt:.2}]){
  const h={id:2,skin:'imagegen90',shieldUp:true,shieldPose:1,ground:true,...event};
  const a=animationFor(h);
  syncShieldArtPose(h,h.skin,a);
  assert.equal(h.shieldArtPose.y,-36);
  assert.ok(heroAnimationCell(h,a.pose,a.frame).cell>=60);
 }
});
test('lowering uses the same disc center as the corresponding raising image',()=>{
 for(let frame=0;frame<=6;frame++){
  const h={id:2,face:-1};
  syncShieldArtPose(h,'imagegen90',{pose:'shield-raise',frame});
  const up=h.shieldArtPose;
  syncShieldArtPose(h,'imagegen90',{pose:'shield-lower',frame:6-frame});
  assert.equal(h.shieldArtPose.y,up.y);
  assert.equal(h.shieldArtPose.x,up.x);
 }
});
