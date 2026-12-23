// Pofi the Talking Cat: home card, start, mic copy-back, touch reactions, feeding, toys.
// A speech-like file is fed to Chromium's fake microphone, so the copy-back path really runs.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const os=require('node:os')
const root=path.resolve(__dirname,'..')
function voiceWav(){
  const sr=48000,s=[],tone=(d,f)=>{const n=sr*d|0;for(let i=0;i<n;i++){const e=Math.sin(Math.PI*i/n);s.push(.5*e*(Math.sin(2*Math.PI*f*i/sr)+.3*Math.sin(4*Math.PI*f*i/sr)))}},sil=d=>{for(let i=0;i<sr*d;i++)s.push((Math.random()-.5)*.004)}
  sil(1);for(const f of [220,260,200,240]){tone(.28,f);sil(.07)}sil(4)
  const b=Buffer.alloc(44+s.length*2);b.write('RIFF',0);b.writeUInt32LE(36+s.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(s.length*2,40)
  s.forEach((v,i)=>b.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32000),44+i*2))
  const f=path.join(os.tmpdir(),'pofi-voice.wav');fs.writeFileSync(f,b);return f
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+voiceWav(),'--autoplay-policy=no-user-gesture-required']})
  try{
    const ctx=await browser.newContext({viewport:{width:1180,height:820},hasTouch:true,permissions:['microphone']})
    const page=await ctx.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text())})
    await ctx.route('**/*',route=>{
      const u=new URL(route.request().url())
      if(u.host!=='ipek.test')return route.abort()
      const file=path.resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''))
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Missing'})
      return route.fulfill({path:file})
    })
    await page.goto('https://ipek.test/')
    const card=page.locator('#games a[href^="konusan-kedi/"]')
    for(const l of ['en','tr']){
      await page.locator('[data-lang='+l+']').tap()
      assert.match(await card.innerText(),/Pofi/)
      assert.equal(await card.getAttribute('href'),l==='tr'?'konusan-kedi/?lang=tr':'konusan-kedi/')
      assert.ok(await card.locator('img').evaluate(i=>i.naturalWidth>0))
    }
    await Promise.all([page.waitForURL('**/konusan-kedi/?lang=tr'),card.tap()])
    await page.waitForLoadState('load')
    assert.equal(await page.title(),'Konuşan Kedi Pofi')
    await page.locator('#go').tap({force:true})
    await page.waitForFunction(()=>__kedi.K.micState==='on')
    // the fake mic "says" four syllables; Pofi must hear them and say them back
    await page.waitForFunction(()=>__kedi.K.talks>=1,null,{timeout:15000})
    await page.waitForFunction(()=>__kedi.st.mouth>.2,null,{timeout:5000}).catch(()=>{})
    const K=()=>page.evaluate(()=>({...__kedi.K,reactions:[...__kedi.K.reactions]}))
    await page.waitForFunction(()=>!__kedi.K.playing)
    // taps on body parts
    const tapPart=async sel=>{const b=await page.locator(sel).first().boundingBox();await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(150)}
    await tapPart('#belly');await tapPart('[data-part=nose] >> nth=1');
    const tp=await page.evaluate(()=>{const p=document.querySelector('#tail path'),q=p.getPointAtLength(p.getTotalLength()*.45),m=p.getScreenCTM();return {x:q.x*m.a+q.y*m.c+m.e,y:q.x*m.b+q.y*m.d+m.f}})
    await page.touchscreen.tap(tp.x,tp.y);await page.waitForTimeout(150)
    let k=await K()
    for(const r of ['belly','nose','tail'])assert.ok(k.reactions.includes(r),r+' reaction missing: '+k.reactions)
    // stroking the head purrs and closes the eyes
    const h=await page.locator('#head ellipse.ln >> nth=0').boundingBox()
    await page.mouse.move(h.x+h.width*.3,h.y+h.height*.25);await page.mouse.down()
    for(let i=0;i<12;i++)await page.mouse.move(h.x+h.width*(.3+(i%2)*.4),h.y+h.height*.25,{steps:3})
    assert.equal(await page.evaluate(()=>__kedi.st.pet),true)
    await page.waitForFunction(()=>purr?.source.loop,null,{timeout:2000})
    assert.ok(await page.evaluate(()=>purr.source.loopStart>0 &&
      purr.source.loopEnd<=purr.source.buffer.duration && purr.source.loopEnd-purr.source.loopStart>3))
    await page.mouse.up()
    assert.ok(await page.evaluate(()=>purr===null))
    // five snacks make Pofi burp
    for(const f of ['fish','milk','cake','berry','fish']){await page.locator(`[data-food=${f}]`).tap();await page.waitForFunction(n=>__kedi.K.fed>=n,['fish','milk','cake','berry','fish'].indexOf(f)+1);await page.waitForTimeout(1500)}
    await page.waitForFunction(()=>__kedi.K.reactions.includes('burp'))
    // toys
    await page.locator('[data-toy=bubbles]').tap()
    const bub=page.locator('.bub').first();await bub.waitFor();await bub.dispatchEvent('pointerdown')
    await page.locator('[data-toy=dance]').tap()
    assert.ok(await page.evaluate(()=>__kedi.st.dance>0))
    // the mic button switches listening off and on
    await page.locator('#mic').tap();assert.equal(await page.locator('#mic').getAttribute('aria-pressed'),'false')
    await page.locator('#mic').tap();await page.waitForFunction(()=>__kedi.K.micState==='on')
    // language toggle
    await page.locator('#lang').tap();assert.equal(await page.title(),'Pofi the Talking Cat')
    assert.equal(await page.locator('[data-food=fish]').getAttribute('aria-label'),'Fish')
    const voice=await K()
    // A child can also play without opening the microphone. Check the new
    // controls and pose hitboxes in portrait, landscape and the artwork fallback.
    await page.locator('#mic').tap()
    await page.addInitScript(() => {
      window.micRequests=0
      navigator.mediaDevices.getUserMedia=async()=>{window.micRequests++;throw new Error('Permission denied')}
    })
    for(const [width,height,noGL] of [[390,844,false],[740,360,false],[820,1180,true]]){
      if(noGL)await page.addInitScript(()=>{
        const get=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          return type.startsWith('webgl')?null:get.call(this,type,...args)
        }
      })
      await page.setViewportSize({width,height})
      await page.goto('https://ipek.test/konusan-kedi/?lang=tr')
      await page.waitForFunction(()=>__kedi.st.t>0)
      assert.equal(await page.locator('#stage').evaluate(el=>el.classList.contains('live')),!noGL)
      await page.locator('#quiet').tap()
      // Audio should play and move Pofi's jaw even when the microphone is off.
      await page.waitForFunction(()=>lastCall==='hello' && currentCall && __kedi.st.mouth>.2,null,{timeout:4000})
      const clips=await page.evaluate(async()=>{
        const bank=await loadRecordings(),pcm=bank.getChannelData(0),rate=bank.sampleRate
        return Object.values(cues).map(([offset,duration])=>{
          const part=pcm.subarray(Math.round(offset*rate),Math.round((offset+duration)*rate))
          return part.length>0 && offset+duration<=bank.duration && part.some(x=>Math.abs(x)>.1)
        })
      })
      assert.ok(clips.length>=10 && clips.every(Boolean))
      await page.waitForFunction(()=>!currentCall)
      assert.equal(await page.evaluate(()=>window.micRequests),0)
      assert.equal((await K()).micState,'off')
      const covered=await page.locator('header .btn, .food').evaluateAll(buttons=>buttons.filter(el=>{
        const {left,top,width,height,right,bottom}=el.getBoundingClientRect()
        return left<0||top<0||right>innerWidth||bottom>innerHeight||!el.contains(document.elementFromPoint(left+width/2,top+height/2))
      }).map(el=>el.getAttribute('aria-label')))
      assert.deepEqual(covered,[],width+'px controls')
      await tapPart('[data-part=star]')
      assert.equal(await page.locator('#sky').getAttribute('aria-pressed'),'true')
      await page.locator('#sky').tap()
      assert.equal(await page.locator('#sky').getAttribute('aria-pressed'),'false')
      await tapPart('[data-part=feet]')
      assert.ok((await K()).reactions.includes('feet'))
      await page.locator('#mic').tap()
      await page.waitForFunction(()=>__kedi.K.micState==='denied')
      await page.locator('[data-food=milk]').tap()
      await page.waitForFunction(()=>__kedi.K.fed===1)
    }
    assert.deepEqual(errors,[])
    console.log('kedi-test: OK',JSON.stringify(voice))
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
