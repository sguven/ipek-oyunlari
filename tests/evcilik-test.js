const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
  const raw=new URL(req.url,'http://localhost').pathname.replace(/^\/ipek-oyunlari\//,'/');
  const file=path.resolve(root,'.'+(raw.endsWith('/')?raw+'index.html':raw));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  const types={'.js':'application/javascript','.css':'text/css','.mp3':'audio/mpeg','.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
  fs.readFile(file,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data));
});
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader']});
  try{
    for(const [width,height,touch] of [[320,568,true],[390,844,true],[768,1024,true],[1280,800,false]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      const click=sel=>touch?page.locator(sel).tap():page.locator(sel).click();
      const base='http://127.0.0.1:'+server.address().port+'/ipek-oyunlari/';
      await page.goto(base);
      assert.match(await page.locator('#games a[href^="evcilik/"]').first().getAttribute('href'),/^evcilik\//);
      assert.match(await page.locator('#games a[href^="evcilik/"]').first().innerText(),/Little House/);
      await click('.lang [data-lang="tr"]');await click('#games a[href="evcilik/?lang=tr"]');
      await page.waitForURL('**/evcilik/?lang=tr');await page.waitForSelector('#tabs button');
      assert.equal(await page.locator('html').getAttribute('lang'),'tr');
      await page.waitForSelector('canvas');const msg=()=>page.locator('#message').innerText();
      await click('#speech');await page.waitForFunction(()=>voice.currentTime>0);
      await click('.hot[data-action="0"]');assert.match(await msg(),/Miyav/);
      await click('#actions [data-action="1"]');assert.equal(await page.locator('.hot[data-action="1"]').getAttribute('aria-pressed'),'true');
      await click('.hot[data-action="1"]');assert.match(await msg(),/söndü/);
      await click('#actions [data-action="2"]');assert.match(await msg(),/Müzik/);
      await click('[data-room="1"]');await click('#actions [data-action="3"]');assert.match(await msg(),/Hamur/);
      await click('.hot[data-action="4"]');assert.match(await msg(),/Kurabiyeler/);
      await click('#actions [data-action="5"]');assert.match(await msg(),/Çay/);
      await click('[data-room="2"]');await click('#actions [data-action="6"]');assert(await page.evaluate(()=>state.flowers));
      await click('.hot[data-action="7"]');assert(await page.evaluate(()=>state.butterfly));
      await click('#actions [data-action="8"]');assert.match(await msg(),/Kuş/);
      await click('#sound');assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');await click('#sound');assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
      assert.match(await page.locator('#score').innerText(),/9\/9/);await click('#language');assert.equal(await page.locator('html').getAttribute('lang'),'en');
      assert.match(await page.locator('#title').innerText(),/Little House/);
      assert.equal(await page.locator('#actions button').count(),3);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
      const hits=await page.locator('#actions button').evaluateAll(bs=>bs.map(b=>[b.offsetWidth,b.offsetHeight]));
      for(const [w,h] of hits)assert(w>=44&&h>=44);
      await click('[data-room="0"]');
      if(width===390){await page.waitForTimeout(700);fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});await page.screenshot({path:path.join(__dirname,'out/evcilik-phone.png'),fullPage:true});}
      // tüm oyunlar düğmesi (tools/oyunlar-dugmesi.js): 1 sn basılı tutunca ana sayfaya gider
      await Promise.all([page.waitForURL(base),page.locator('.ipek-oyunlar').dispatchEvent('pointerdown')]);
      assert.deepEqual(errors,[]);
      console.log('PASS',width,height,touch?'touch':'mouse');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
