const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
  const raw=new URL(req.url,'http://localhost').pathname.replace(/^\/ipek-oyunlari\//,'/');
  const file=path.resolve(root,'.'+(raw.endsWith('/')?raw+'index.html':raw));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  const types={'.html':'text/html; charset=utf-8','.mp3':'audio/mpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
  fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data));
});


async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const page = await browser.newPage({ hasTouch: true })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await new Promise(r=>server.listen(0,'127.0.0.1',r))
    await page.goto(process.env.GAME_BASE || 'http://127.0.0.1:'+server.address().port+'/')
    const shop = page.locator('#games a').filter({ hasText: /Dondurmacısı|Ice Cream Shop/ })
    for (const lang of ['tr', 'en']) {
      await page.locator('[data-lang="'+lang+'"]').first().tap()
      assert.equal(await shop.getAttribute('href'), 'dondurma/')
    }
    await shop.tap()
    await page.waitForURL('**/dondurma/')

    for (const [width,height] of [[320,568],[390,844],[768,1024],[844,390],[1280,720]]) {
      await page.setViewportSize({width,height})
      assert(await page.evaluate(()=>[...document.querySelectorAll('button:not([hidden]),a')].every(b=>{
        const r=b.getBoundingClientRect()
        return r.width>=40 && r.height>=40 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })))
    }
    await page.tap('#ask')
    await page.waitForFunction(()=>voice.currentTime>0)
    await page.tap('#sound')
    assert(await page.evaluate(()=>voice.paused))
    await page.clock.install()
    const choose = async i=>{
      await page.tap('[data-id="'+i+'"]')
      await page.clock.fastForward(500)
    }
    await choose(1)
    assert.equal(await page.locator('#stack svg').count(),0)
    assert.equal(await page.locator('.hint').getAttribute('data-id'),'0')
    for(const order of [[0,3],[1,5],[2,0,4],[1,2,3],[0,2,1,5],[2,2,2,3]]){
      for(const id of order) await choose(id)
      assert.equal(await page.locator('#stack svg').count(),order.length)
      await page.clock.fastForward(5000)
    }
    await page.tap('#again')
    assert.equal(await page.locator('#stack svg').count(),0)
    assert.equal(await page.locator('.choice').count(),3)
    assert.deepEqual(errors,[])
    console.log('Ice Cream Shop passed')
  } finally { server.close(); await browser.close() }
}
run().catch(e=>{ console.error(e); process.exitCode=1 })
