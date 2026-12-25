import test from 'node:test';import assert from 'node:assert/strict';import * as api from '../../src/app/controls.js';import {createState,step} from '../../src/core/engine.js';
test('clicking active HUD hero cycles all four slots and wraps without changing hero',()=>{assert.equal(typeof api.selectHudHero,'function');const s=createState();s.heroes[0].inventory=['apple','meat','apple','meat'];for(const slot of [1,2,3,0]){api.selectHudHero(s,0);assert.equal(s.active,0);assert.equal(s.heroes[0].itemSlot,slot);}});
test('switching HUD heroes preserves their independently selected inventory slots',()=>{assert.equal(typeof api.selectHudHero,'function');const s=createState();s.heroes[0].itemSlot=2;s.heroes[1].inventory=['apple',null,null,'meat'];s.heroes[1].itemSlot=3;api.selectHudHero(s,1);assert.equal(s.active,1);assert.equal(s.heroes[1].itemSlot,3);api.selectHudHero(s,1);assert.equal(s.heroes[1].itemSlot,0);api.selectHudHero(s,0);assert.equal(s.heroes[0].itemSlot,2);});
test('holding fourth touch action uses selected item once and leaves other slots alone',()=>{const s=createState(8,'cycle'),c=api.createControls(),h=s.heroes[0];h.inventory=['apple','magneticShoes',null,null];h.itemSlot=1;c.press('item','touch:4');step(s,c.consume(0),1/120);assert.equal(h.boots,true);for(let i=0;i<10;i++)step(s,c.consume(0),1/120);assert.equal(h.boots,true);assert.equal(h.inventory[0],'apple');c.release('touch:4');c.press('item','touch:4');step(s,c.consume(0),1/120);assert.equal(h.boots,false);});

test('HUD and keyboard skip gaps in both directions without moving items',()=>{
 const s=createState(),h=s.heroes[0];
 h.inventory=[null,'apple',null,'meat'];
 api.selectHudHero(s,0);assert.equal(h.itemSlot,1);
 api.cycleItem(h,-1);assert.equal(h.itemSlot,3);
 api.selectHudHero(s,0);assert.equal(h.itemSlot,1);
 assert.deepEqual(h.inventory,[null,'apple',null,'meat']);
 h.inventory[1]=null;
 api.cycleItem(h);assert.equal(h.itemSlot,3);
 api.selectHudHero(s,0);assert.equal(h.itemSlot,3);
 h.inventory[3]=null;
 api.cycleItem(h,-1);assert.equal(h.itemSlot,3);
});
