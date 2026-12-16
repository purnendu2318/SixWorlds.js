import test from 'node:test';
import assert from 'node:assert/strict';
import {mount, themes} from './sixworlds.js';

for(const saved of ['blueprint','old-theme',null,'blocked']) {
  test('Initialize, switch, persist and unmount with '+saved, () => {
    let stored = saved;
    const previous = Object.getOwnPropertyDescriptor(globalThis,'localStorage');
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){
      if(saved==='blocked') throw Error('storage disabled');
      return {getItem:()=>stored,setItem:(key,value)=>{stored=value}};
    }});
    try {
      const root={dataset:{}};
      const picker={children:[],append(b){this.children.push(b)},ownerDocument:{
        createElement:()=>({dataset:{},setAttribute(k,v){this[k]=v},
          addEventListener(k,v){this[k]=v},removeEventListener(k){delete this[k]},
          remove(){picker.children.splice(picker.children.indexOf(this),1)}})
      }};
      const api=mount(root,picker);
      assert.equal(api.current,saved==='blueprint'?saved:'obsidian');
      assert.equal(picker.children.length,6);
      assert.equal(api.select('missing'),false);
      for(const b of picker.children){
        b.click({currentTarget:b});
        assert.equal(root.dataset.world,b.dataset.theme);
        assert.deepEqual(picker.children.filter(x=>x['aria-pressed']==='true'),[b]);
        if(saved!=='blocked')assert.equal(stored,b.dataset.theme);
      }
      api.destroy();
      assert.equal(picker.children.length,0);
      assert.equal(api.select('tokyo'),false);
      assert.throws(()=>mount(root,picker,{initial:'bad'}),RangeError);
      const fresh=mount(root,picker,{key:null,initial:'ivory'});
      assert.equal(fresh.current,'ivory');
      assert.equal(themes.length,6);
      fresh.destroy();
      const custom=mount(root,picker,{key:null,extra:["citrus"],initial:"citrus"});
      assert.equal(custom.current,"citrus");
      assert.equal(picker.children.length,7);
      custom.destroy();
    } finally {
      if(previous) Object.defineProperty(globalThis,'localStorage',previous);
      else delete globalThis.localStorage;
    }
  });
}

import {themeCSS} from './sixworlds.js';
test('serialize only scoped hex colours',()=>{
  const colors={ink:'#ffffff',bg:'#101010',accent:'#ff8800'};
  assert.match(themeCSS('citrus',colors),/--accent: #ff8800;/);
  assert.throws(()=>themeCSS('x]{}',colors));
  assert.throws(()=>themeCSS('x',{...colors,bg:'red;'}));
});
test('onChange fires only when the theme actually changes',()=>{
  const root={dataset:{}};
  const picker={children:[],append(b){this.children.push(b)},ownerDocument:{
    createElement:()=>({dataset:{},setAttribute(k,v){this[k]=v},
      addEventListener(k,v){this[k]=v},removeEventListener(k){delete this[k]},
      remove(){picker.children.splice(picker.children.indexOf(this),1)}})
  }};
  const calls=[];
  const api=mount(root,picker,{key:null,onChange:id=>calls.push(id)});
  assert.deepEqual(calls,['obsidian']);
  const current=picker.children.find(b=>b.dataset.theme===api.current);
  current.click({currentTarget:current});
  assert.deepEqual(calls,['obsidian']);
  assert.equal(api.select('tokyo'),true);
  assert.deepEqual(calls,['obsidian','tokyo']);
  api.destroy();
  assert.equal(api.select('ivory'),false);
  assert.deepEqual(calls,['obsidian','tokyo']);
});

import './browser.mjs';
