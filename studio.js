import {mount,themeCSS} from './sixworlds.js';
const root=document.documentElement;
function luminance(hex){
  const channels=hex.match(/[0-9a-f]{2}/gi).map(c=>parseInt(c,16)/255)
    .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return channels.reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
}
const $ = s => document.querySelector(s);
const fields = {};
const storageKey = 'sixworlds:studio:2';
let palette, base;
for (const [key,name] of Object.entries({bg:'Background',ink:'Text',accent:'Accent'})) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'color';
  label.append(name,input,document.createElement('code'));
  $('#fields').append(label);
  fields[key] = input;
  input.oninput = () => { palette[key] = input.value; render(); };
}
function contrast(key) {
  const [low,high] = [palette.bg,palette[key]].map(luminance).sort((a,b)=>a-b);
  return (high+.05)/(low+.05);
}
function render() {
  for (const [key,input] of Object.entries(fields)) {
    root.style.setProperty('--'+key,palette[key]);
    input.value = palette[key];
    input.nextSibling.textContent = palette[key];
  }
  const css = themeCSS('custom',palette);
  $('pre').textContent = '/* Load after themes.css */\n'+css+
    "\n// In your JavaScript module\nimport { mount } from './sixworlds.js';\nmount(document.documentElement, document.querySelector('.sixworlds'), { extra: ['custom'], initial: 'custom', key: 'my-site' });";
  $('#ratio').textContent = contrast('ink').toFixed(2)+':1';
  $('#feedback').textContent = 'Text '+$('#ratio').textContent+'  ·  Accent '+contrast('accent').toFixed(2)+':1'+
    (Math.min(contrast('ink'),contrast('accent'))<4.5?' — Low contrast for normal text. Adjust the colours.':' — Both meet 4.5:1 on this background.');
  try { localStorage.setItem(storageKey,JSON.stringify({base,palette})); } catch {}
}
function reset(id,restore=false) {
  base=id;
  palette={};
  for(const key of Object.keys(fields)) {
    root.style.removeProperty('--'+key);
    palette[key]=getComputedStyle(root).getPropertyValue('--'+key).trim();
  }
  if(restore) try {
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved?.base===base) {
      themeCSS('custom',saved.palette);
      palette=saved.palette;
    }
  } catch {}
  $('output').textContent='Base theme · '+base;
  render();
}
let first=true;
mount(root,$('.sixworlds'),{onChange(id){reset(id,first);first=false;}});
$('#reset').onclick=()=>reset(base);
$('#save').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([themeCSS('custom',palette)],{type:'text/css'}));
  a.download='custom.css';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
