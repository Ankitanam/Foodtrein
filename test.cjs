const assert=require('node:assert/strict')
const source=['nutrition.js','planner.js','market.js'].map(path=>require('fs').readFileSync(__dirname+'/'+path,'utf8')).join('\n')
const {generate,rates,stats,targets,intake,menuOptions,ingredientCost,basePrices,overrides,validReport,reportAge}=
 new Function(source+';return {generate,rates,stats,targets,intake,menuOptions,ingredientCost,basePrices,overrides,validReport,reportAge}')()
const profile={age:25,weight:65,sex:'female'}
const adult=targets(profile)
assert.equal(adult.goal,53.95)
assert.equal(targets({...profile,sex:'male'}).goal,53.95)
assert.equal(targets({...profile,age:59}).rda[1],29)
assert.equal(targets({...profile,age:60}).rda[1],19)
assert.equal(targets({...profile,age:60}).rda[0],1200)
assert.equal(targets({...profile,age:60}).rda[7],800)
assert.throws(()=>targets({...profile,age:18}))
assert.throws(()=>targets({...profile,weight:0}))
assert.throws(()=>targets({...profile,sex:''}))
assert.equal(intake({milk:200})[0],226)
assert.ok(Object.keys(rates).every(key=>intake({[key]:100}).every(Number.isFinite)))
for(const meat of [true,false]){
 const options={meat,prices:rates,goal:80,seed:0,budget:15000}
 const personalised=generate({...options,...adult})
 assert.ok(personalised.every(t=>t.micro.length===9&&t.p>=adult.goal&&t.cost<=options.budget))
 const week=generate(options)
 assert.equal(week.length,7)
 for(const day of week){
 assert.equal(!!(day.bag.egg||day.bag.chicken),meat)
 assert.ok(day.cost<=options.budget && day.p>=80)
 assert.equal(day.meals.reduce((n,m)=>n+m.cost,0),day.cost)
 assert.equal(stats(day.bag,rates).cost,day.cost)
 }
 assert.notDeepEqual(week,generate({...options,seed:1}))
 const cheap=generate({...options,budget:1})
 assert.ok(cheap.every(t=>t.cost===cheap[0].cost&&t.cost>1))
 assert.ok(generate({...options,budget:cheap[0].cost,goal:130}).every(t=>t.cost<=cheap[0].cost))
 assert.ok(generate({...options,prices:{...rates,banana:10000}}).every(t=>!t.bag.banana))
}
for(const meat of [true,false]){
 const base={...adult,prices:rates,meat,seed:0,budget:15000}
 assert.deepEqual(generate(base),generate({...base,minutes:15}))
 for(const minutes of [15,20,25,30,0]){
  const menu=menuOptions({...base,minutes})
  for(const group of menu){
   assert.ok(group.length)
   assert.equal(new Set(group.map(m=>m.name)).size,group.length)
   for(const m of group){
    assert.ok(m.time>0 && m.method && Number.isFinite(m.cost))
    assert.ok(!minutes || (m.time<=minutes && !m.bag.rajma && !m.bag.chana))
    assert.ok(Object.keys(m.bag).every(k=>k in rates))
   }
  }
  for(const excluded of [['paneer','oats','soy','bread'],['nuts','milk','curd'],['tomato','spinach'],['poha'],['besan']]){
   const config={...base,minutes,excluded}
   const result=generate(config)
   assert.equal(result.length,7)
   assert.ok(menuOptions(config).flat().every(m=>excluded.every(k=>!(k in m.bag))))
   for(const t of result){
    assert.equal(t.time,t.meals.reduce((total,m)=>total+m.time,0))
    assert.ok(!minutes || t.meals.every(m=>m.time<=minutes))
    assert.ok(excluded.every(k=>!(k in t.bag)))
    assert.ok(t.cost<=config.budget)
    assert.deepEqual(t.micro,intake(t.bag))
   }
  }
 }
 assert.deepEqual(generate({...base,excluded:Object.keys(rates)}),[])
 assert.ok(menuOptions({...base,minutes:0})[1].some(m=>m.bag.rajma && m.note==='Soak overnight'))
}
// Check report units, validation, local overrides and rounding across views.
const report=require('./prices.json')
const reportTime=Date.parse(report.date+'T00:00:00Z')
assert.ok(validReport(report,reportTime))
assert.equal(reportAge(report.date,reportTime+19*3600000),1)
assert.ok(!validReport(report,reportTime-86400000))
for(const egg of [null,0,'7',-1,8.005,Infinity]){
 assert.ok(!validReport({...report,prices:{...report.prices,egg}},reportTime))
}
const retail=basePrices(report)
assert.equal(ingredientCost(retail.egg,50),Math.round(report.prices.egg*100))
assert.equal(ingredientCost(retail.milk,1000),Math.round(report.prices.milk*100))
assert.equal(ingredientCost(62.33,150),935)
assert.equal(retail.paneer,rates.paneer)
assert.deepEqual(overrides({...retail,oil:100},retail),{oil:100})
assert.deepEqual(overrides({...rates,egg:120},rates),{egg:120})
for(const meat of [true,false]){
 const base={...targets({age:23,weight:46,sex:'female'}),prices:retail,meat,seed:0,budget:10000}
 const quick=generate({...base,prices:rates,minutes:15})
 const longer=generate({...base,prices:rates,minutes:30})
 assert.notDeepEqual(quick[0].meals,longer[0].meals)
 assert.ok(longer.some(d=>d.meals.some(m=>m.time>15)))
 for(const minutes of [meat?12:8,14,15,17,20,25,30,35,40,120]){
  const result=generate({...base,minutes})
  const cheapest=menuOptions({...base,minutes}).reduce((n,g)=>n+Math.min(...g.map(m=>m.cost)),0)
  assert.equal(result.length,7)
  for(const d of result){
   assert.ok(d.meals.every(m=>m.time<=minutes))
   assert.equal(d.time,d.meals.reduce((n,m)=>n+m.time,0))
   assert.equal(d.cost,d.meals.reduce((n,m)=>n+m.cost,0))
   assert.ok(d.cost<=Math.max(base.budget,cheapest))
  }
  const meals=result.flatMap(d=>d.meals)
  const groceries=Object.keys(rates).map(key=>meals.reduce((n,m)=>n+ingredientCost(retail[key],m.bag[key]||0),0))
  assert.equal(groceries.reduce((a,b)=>a+b,0),result.reduce((n,d)=>n+d.cost,0))
 }
}
const allRecipes=new Function(source+';return Object.values(recipes).flat()')()
const slots=new Set(allRecipes.map(recipe=>recipe[1]))
assert.equal(slots.size,allRecipes.length,'Each dish uses its own photograph')

// A project site lives below the domain root. Absolute asset paths break on Pages.
const fs=require('node:fs')
const path=require('node:path')
const {files}=require('./scripts/pages.cjs')
const project=new URL('https://example.github.io/Foodtrein/')
function checkAsset(ref,from){
 const url=new URL(ref,new URL(from,project))
 assert.ok(url.href.startsWith(project.href),ref+' must stay under /Foodtrein/')
 const relative=decodeURIComponent(url.pathname.slice(project.pathname.length))
 assert.ok(files.includes(relative),'Missing from Pages deployment: '+relative)
 let location=__dirname
 for(const part of relative.split('/')){
  assert.ok(fs.readdirSync(location).includes(part),'Missing or incorrectly capitalised file: '+relative)
  location=path.join(location,part)
 }
 assert.ok(fs.statSync(location).size>0,'Empty asset: '+relative)
}
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
const css=fs.readFileSync(path.join(__dirname,'style.css'),'utf8')
for(const [,ref] of html.matchAll(/<(?:link|img|script)\b[^>]*?\b(?:href|src)=["']([^"']+)["']/gi)){
 checkAsset(ref,'index.html')
}
for(const [,ref] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)){
 checkAsset(ref,'style.css')
}
for(const file of files){
 if(file==='.nojekyll')continue
 checkAsset(file,'index.html')
 if(/\.(html|css|js|json|svg)$/.test(file)){
  const body=fs.readFileSync(path.join(__dirname,file),'utf8')
  assert.doesNotMatch(body,/localhost|127\.0\.0\.1|0\.0\.0\.0|file:\/\/|\/Users\/|\/home\//i,file)
 }
}
assert.ok(files.includes('.nojekyll'))
assert.equal(fs.statSync(path.join(__dirname,'.nojekyll')).size,0)
for(const slot of slots){
 const filename=slot>=45?['paneer','oats','palak'][slot-45]:['breakfast','fruit','veg','eggs','curry'][Math.floor(slot/9)]
 checkAsset('assets/'+filename+'.jpg','index.html')
}
const market=fs.readFileSync(path.join(__dirname,'market.js'),'utf8')
const fetches=[...market.matchAll(/\bfetch\(['"]([^'"]+)['"]/g)]
assert.equal(fetches.length,1)
checkAsset(fetches[0][1],'market.js')
assert.ok(!validReport({...report,extra:'unexpected field'},reportTime))
assert.ok(!validReport({...report,prices:{...report.prices,extra:1}},reportTime))
assert.deepEqual([...html.matchAll(/data-minutes="(.*?)"/g)].map(m=>m[1]),['15','30','custom'])
assert.deepEqual([...html.matchAll(/name="duration" value="(.*?)"/g)].map(m=>m[1]),['15','30','custom'])
console.log('Planner and GitHub Pages checks passed')
