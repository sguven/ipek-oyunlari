const {chromium}=require('playwright')
const path=require('node:path')
const assert=require('node:assert/strict')

;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true})
    const errors=[],packs=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const {host,pathname}=new URL(route.request().url())
      if(host!=='ipek.test')return route.abort()
      if(pathname.endsWith('.bin'))packs.push(pathname)
      return route.fulfill({path:path.join(__dirname,'..',pathname)})
    })
    const open=async()=>{
      await page.goto('https://ipek.test/bade/index.html?lang=tr')
      await page.waitForFunction(()=>ready&&clips.nap&&clips.dig)
      return page.getAttribute('#stage','data-renderer')
    }
    assert.equal(await open(),'webgl2')
    assert.deepEqual(packs,[])
    await page.evaluate(()=>{nextIdle=100})
    await page.mouse.move(20,300)
    await page.waitForFunction(()=>hand.x<-.7)
    const result=await page.evaluate(()=>{
      const gl=bitmap.getContext('webgl2')
      const angles=[],rig=createBadeMesh()
      let visible=0
      for(const [name,clip] of Object.entries(clips)){
        for(const side of [-1,1]){
          const a=badeMotion(name,.45,side,clip.size/clip.fps,{x:0,y:0,chest:0})
          const m=rig(a)
          if(!m.vertices.every(Number.isFinite)||!m.indices.every(i=>i<m.vertices.length/14))throw Error(name)
          if(m.bounds[2]-m.bounds[0]>10&&m.bounds[3]-m.bounds[1]>10)visible++
        }
      }
      for(const x of [-1,1]){
        const v=model.draw('rest',.1,1,2.5,now+10+x,1,{x,y:0})
        angles.push(v.pose.face)
      }
      return {angles,visible,expected:2*Object.keys(clips).length,glError:gl.getError()}
    })
    assert.equal(result.visible,result.expected)
    assert.equal(result.glError,0)
    assert.ok(result.angles[1]-result.angles[0]>15)
    const simulated=await page.evaluate(()=>{
      const ext=bitmap.getContext('webgl2').getExtension('WEBGL_lose_context')
      if(!ext)return false
      done=1
      ext.loseContext()
      return true
    })
    if(simulated){
      await page.waitForFunction(()=>ready&&canvas.dataset.renderer==='frames'&&bitmap)
      assert.equal(await page.evaluate(()=>done),1)
    }
    await page.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(name,...args){
        return name==='webgl2'?null:get.call(this,name,...args)
      }
    })
    assert.equal(await open(),'frames')
    await page.locator('[data-action=pet]').tap()
    await page.waitForFunction(()=>done===1)
    assert.deepEqual(errors,[])
    console.log('Bade 3D, animation geometry and fallback OK',result)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
