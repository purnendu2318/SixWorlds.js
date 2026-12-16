import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const run=promisify(execFile);
const portfolio=false;
function inspect(portfolio){
  const frame=document.querySelector('iframe');
  const d=frame.contentDocument;
  const get=s=>d.querySelector(s);
  const win=frame.contentWindow;
  const check=(ok,msg)=>{if(!ok) throw Error(msg)};
  const change=(el,value)=>{
    el.value=value;
    el.dispatchEvent(new win.Event('input',{bubbles:true}));
  };
  let blob;
  win.URL.createObjectURL=file=>{blob=file;return 'blob:test'};
  win.HTMLAnchorElement.prototype.click=function(){};
  async function verify(){
    check(d.documentElement.scrollWidth<=win.innerWidth,'page overflow');
      get('[data-theme=ivory]').click();
      change(get('input'),'#abcdef');
      get('#save').click();
      check((await blob.text()).includes('--bg: #abcdef'),'css export');
      get('#reset').click();
      check(get('input').value==='#f8f1df','reset');
  }
  verify().then(()=>document.title='Passed').catch(err=>document.title=String(err));
}
test('Chromium layout and export checks',async t=>{
  try{await run('google-chrome',['--version'])}catch{
    if(process.env.GITHUB_ACTIONS) assert.fail('Google Chrome unavailable');
    return t.skip('Install Google Chrome for browser checks');
  }
  const server=createServer(async(req,res)=>{
    const path=req.url.split('?')[0];
    if(path==='/'){
      res.setHeader('Content-Type','text/html');
      return res.end(`<!doctype html><title>Pending</title><iframe width="${req.url.endsWith('320')?320:1200}" height="840" src="/${portfolio?'editor':'index'}.html"></iframe><script>window.onload=()=> (${inspect})(${portfolio})</script>`);
    }
    if(!/^\/[\w.-]+\.(js|css|html)$/.test(path))return res.writeHead(404).end();
    try{
      res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html');
      res.end(await readFile('.'+path));
    }catch{res.writeHead(404).end()}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  for(const width of [320,1200]){
    const dir=await mkdtemp(join(tmpdir(),'studio-'));
    try{
      const {stdout}=await run('google-chrome',['--headless','--disable-gpu','--no-first-run','--user-data-dir='+dir,'--virtual-time-budget=6000','--dump-dom','http://127.0.0.1:'+server.address().port+'/?'+width],{timeout:25000});
      assert.equal(stdout.match(/<title>(.*?)<\/title>/)?.[1],'Passed','Width '+width+' '+stdout.slice(0,150));
    }finally{await rm(dir,{recursive:true,force:true,maxRetries:3})}
  }
});
