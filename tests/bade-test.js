const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try{
    const page=await browser.newPage({viewport:{width:1060,height:740},hasTouch:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const u=new URL(route.request().url())
      if(u.host!=='ipek.test')return route.abort()
      const file=path.resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''))
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Missing'})
      return route.fulfill({path:file})
    })
    await page.goto('https://ipek.test/')
    const card=page.locator('#games a').first()
    for(const l of ['en','tr']){
      await page.locator('[data-lang='+l+']').tap()
      assert.match(await card.innerText(),/Bade/)
      assert.equal(await card.getAttribute('href'),l==='tr'?'bade/?lang=tr':'bade/')
      assert.ok(await card.locator('img').evaluate(i=>i.naturalWidth>0))
    }
    await card.tap()
    await page.waitForFunction(()=>document.querySelector('#loading').hidden)
    assert.equal(await page.title(),'İpek ve Bade')
    assert.ok(await page.locator('#home').isVisible())
    await page.locator('#sound').tap()
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false')
    await page.locator('#help').tap()
    assert.ok(await page.locator('#tips').isVisible())
    await page.locator('#resume').tap()
    const state=()=>page.evaluate(()=>({x:cx,y:floor-154*scale,job,mood,done,dir,ready,scale,stars,idx:renderIndex}))
    const pet=await state()
    await page.touchscreen.tap(pet.x,pet.y)
    await page.waitForFunction(()=>done===1)
    for(const [act,score] of [['jump',3],['feed',7],['ball',15]]){
      await page.locator('[data-action='+act+']').tap()
      await page.waitForFunction(d=>done===d,score)
      console.log('After',act,await state())
    }
    assert.equal((await state()).stars,1)
    await page.waitForFunction(()=>ball!==null&&!job)
    await page.evaluate(()=>{ball.vx=0;ball.vy=0;lastHit=now})
    const b=await page.evaluate(()=>({x:ball.x,y:ball.y}))
    await page.mouse.move(b.x,b.y);await page.mouse.down()
    assert.equal(await page.evaluate(()=>holding!==null),true)
    await page.mouse.move(210,250,{steps:5});await page.mouse.up()
    assert.equal(await page.evaluate(()=>holding===null),true)
    await page.touchscreen.tap(15,430)
    await page.waitForFunction(()=>dir<0&&x<.49)
    // The feather follows the finger and Bade chases it, turning and leaping at it.
    await page.locator('[data-action=jump]').tap()
    await page.waitForFunction(()=>teaser&&teaser.show>=1&&job!=='jump')
    const f=await page.evaluate(()=>({x:teaser.x,y:teaser.y}))
    await page.mouse.move(f.x,f.y);await page.mouse.down()
    assert.equal(await page.evaluate(()=>teaserHold!==null),true)
    await page.mouse.move(140,230,{steps:8})
    assert.deepEqual(await page.evaluate(()=>[Math.round(teaser.x),Math.round(teaser.y)]),[140,230])
    await page.mouse.up()
    await page.waitForFunction(()=>dir<0&&job==='jump'&&Math.abs(teaser.x-(cx-233*normal))<60*normal,null,{timeout:20000})
    await page.waitForFunction(()=>!job)
    await page.locator('[data-action=feed]').tap()
    await page.waitForFunction(()=>teaser===null)
    for(const [width,height] of [[320,568],[390,844],[768,1024],[740,360],[1440,900]]){
      await page.setViewportSize({width,height})
      for(const l of ['en','tr']){
        await page.locator('#lang').tap()
        assert.equal(await page.locator('html').getAttribute('lang'),l)
        const bad=await page.evaluate(()=>[...document.querySelectorAll('header>*:not([hidden]),nav button')].filter(el=>{
          const b=el.getBoundingClientRect()
          return b.x<-.3||b.right>innerWidth+.3||b.bottom>innerHeight||b.top<0||el.scrollWidth>el.clientWidth+5
        }).map(el=>[el.id||el.innerText,el.getBoundingClientRect().x]))
        assert.deepEqual(bad,[],width+' '+l+' '+JSON.stringify(bad))
      }
    }
    await page.reload();await page.waitForFunction(()=>ready)
    assert.equal((await state()).stars,1)
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false')
    await page.waitForFunction(()=>clips.nap)
    // Step the idle planner at clip boundaries while the dialog pauses the real clock.
    await page.locator('#help').tap()
    const activity=await page.evaluate(async()=>{
      const seen=new Set(), positions=new Set(),jobs=new Set()
      for(let i=0;i<65;i++){
        seen.add(mood)
        jobs.add(job)
        positions.add(x.toFixed(2))
        const {at,size,stride}=clips[mood]
        await frame(at+(dir<0?stride:0)+Math.floor(size/2)).ready
        events(0,1)
        still=nextIdle+1
        after()
        if(!habits.length && seen.has('nap') && !job && !pending && seen.has('wash') && seen.has('tail') && seen.has('jump'))break
      }
      return {seen:[...seen],jobs:[...jobs],positions:positions.size,done,stars}
    })
    for(const pose of ['walk','sit','wash','tail','jump','down','nap'])assert.ok(activity.seen.includes(pose),pose)
    assert.ok(activity.positions>1)
    assert.ok(activity.jobs.includes('hopIn'))
    assert.equal(activity.done,0)
    assert.equal(activity.stars,1)
    // Start a real nap by tapping the cushion, then wake Bade with a stroke.
    await page.setViewportSize({width:390,height:844})
    await page.reload()
    await page.waitForSelector('#sleep:visible')
    const pillow=await page.evaluate(()=>[bed.x-.13*bed.w,bed.y])
    await page.touchscreen.tap(...pillow)
    await page.waitForFunction(()=>mood==='nap'&&age/duration()>.19)
    assert.ok(await page.evaluate(()=>inBed&&Math.abs(cx-bed.x)<.1*bed.w&&baseY===bed.y&&done===0))
    assert.ok(await page.locator('#sleep').isHidden())
    const cheek=await page.evaluate(()=>[cx+dir*120*scale,baseY-88*scale])
    await page.touchscreen.tap(...cheek)
    await page.waitForFunction(()=>mood==='nuzzle'&&done===1)
    await page.waitForFunction(()=>mood==='down'&&rev)
    await page.waitForFunction(()=>job==='hopOut')
    await page.locator('#sleep').tap()
    await page.waitForFunction(()=>job==='hopIn')
    assert.equal((await state()).stars,1)
    await page.locator('#home').tap()
    await page.waitForURL('https://ipek.test/')
    assert.equal(page.url(),'https://ipek.test/')
    assert.deepEqual(errors,[])
    console.log('Bade tests OK')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
