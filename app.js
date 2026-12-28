const paths={
help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3v.2',
lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 11v6m0-10v.2',
female:'M19 9A7 7 0 1 1 5 9a7 7 0 1 1 14 0M12 16v6m-3-3h6',
male:'M16 14a7 7 0 1 1-14 0 7 7 0 1 1 14 0M14 9l7-7m-6 0h6v6',
right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',
sync:'M3 10a9 9 0 0 1 15-5l3 3m0-5v5h-5M21 14a9 9 0 0 1-15 5l-3-3m0 5v-5h5',
check:'M5 12l5 5L20 6',
clock:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 6v6l4 2',
filter:'M3 4h18l-7 9v6l-4 2v-8Z',
person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2',
leaf:'M20 3C15 7 3 2 3 14a7 7 0 0 0 7 7C22 21 21 9 20 3ZM2 22 15 10',
calendar:'M5 5h14q2 0 2 2v13H3V7q0-2 2-2M7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m3 0h.1M7 17h2m3 0h2',
cart:'M2 3h3l3 13h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
tag:'M3 3h9l10 10-9 9L3 12ZM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
meat:'M9 15C4 10 12 2 16 3c7 1 7 10 0 13q-4 2-7-1ZM9 14l-4 3q-4-1-3 2l3 3q3 0 2-3l4-3',
spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6',
wallet:'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h15V8M21 12h-6v4h6z',
protein:'M6 4 4 6l6 6 2-2zM3 8l-1 1 4 4 1-1M18 20l2-2-6-6-2 2zM17 12l1-1 4 4-1 1M9 9l6 6',
fire:'M12 2q0 5-5 9l-1-4c-9 19 21 19 13 2l-2 3q0-7-5-10ZM12 14q-6 7 0 7t0-7Z',
shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
arrow:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6 6 18',
sun:'M5 16a7 7 0 0 1 14 0M2 16h20M5 20h14M12 3v2M3 7l2 2m16-2-2 2',
noon:'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
cup:'M3 8h14v6q0 5-7 5t-7-5ZM17 9q9 1 0 6M6 3v2m4-2v2m4-2v2M2 22h17',
moon:'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
const $=id=>document.getElementById(id),money=n=>'₹'+(n/100).toFixed(2).replace(/\.00$/,'')
function loadPreferences(){
 let saved={}
 try{saved=JSON.parse(localStorage.getItem('foodtrein'))||{}}catch{}
 // Accept only known fields. Old or damaged browser data must not block startup.
 const meat=saved.meat===true
 const validTime=n=>Number.isInteger(n)&&n>=(meat?12:8)&&n<=120
 const minutes=saved.minutes===0?120:saved.minutes
 const keys=Object.keys(rates)
 const meals=new Set(Object.values(recipes).flat().map(recipe=>recipe[0]))
 return {
  meat,monthly:saved.monthly===true,
  amount:Number.isFinite(saved.amount)&&saved.amount>=1&&saved.amount<=10000000?saved.amount:150,
  seed:Number.isSafeInteger(saved.seed)&&saved.seed>=0?saved.seed:0,
  minutes:validTime(minutes)?minutes:DEFAULT_MINUTES,
  lastCustom:validTime(saved.lastCustom)?saved.lastCustom:undefined,
  excluded:Array.isArray(saved.excluded)?keys.filter(k=>saved.excluded.includes(k)):[],
  checked:Object.fromEntries(keys.filter(k=>Number.isInteger(saved.checked?.[k])&&saved.checked[k]>0).map(k=>[k,saved.checked[k]])),
  swaps:Object.fromEntries(Object.entries(saved.swaps||{}).filter(([slot,name])=>/^[0-6]-[0-3]$/.test(slot)&&meals.has(name))),
  report:validReport(saved.report)?saved.report:null,
  local:saved.local?overrides(saved.local,{}):overrides(saved.prices,rates)
 }
}
const config=loadPreferences()
config.prices={...basePrices(config.report),...config.local}
let checkingPrices=false,priceMessage=''

updateFilters()
let monthly=config.monthly,week,day=0,page=0
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],times=['Breakfast','Lunch','Snack','Dinner']
$('amount').value=config.amount
$('settings').elements.diet.value=config.meat?'meat':'veg'
function period(m){
 if(monthly!==m)$('amount').value=Number(($('amount').value*(m?30:1/30)).toFixed(2))
 monthly=m
 document.querySelectorAll('.toggle button').forEach((b,i)=>b.setAttribute('aria-pressed',i===+m))
 $('unit').textContent=m?'/ month':'/ day'
 $('conversion').textContent=m?money(Math.floor(Math.round($('amount').value*100)/30))+' per day · 30 days':''
}
$('amount').oninput=()=>period(monthly)
period(monthly)
function build(){
 config.budget=Math.floor(Math.round(config.amount*100)/(config.monthly?30:1))
 week=generate(config)
 if(week.length)applySwaps()
 updateFilters()
 // A grocery check is only valid for the same quantity after a rebuild.
 const bag=sum(week.map(t=>t.bag))
 config.checked=Object.fromEntries(Object.entries(config.checked||{}).filter(([k,g])=>bag[k]===g))
 save()
 view(page)
}

function row(k,g,cost=ingredientCost(config.prices[k],g),showRate=false){
 return '<div class="row"><span>'+foods[k][0]+(showRate?priceLabel(k):'')+'</span><small>'+(k==='egg'?g/50+' eggs':g+(k==='milk'?' ml':' g'))+'</small><b>'+money(cost)+'</b></div>'
}
function view(i){
 if(page!==i)window.scrollTo(0,0)
 page=i
 document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('active',i===j))
 $('heading').textContent=i?'Grocery list':'Meal planner'
 $('what').textContent=i?'Print list':'Print plan'
 $('subtitle').textContent=(config.meat?'Non-vegetarian':'Vegetarian')+'  ·  '+money(config.budget)+' per day  ·  '+(i?'7 days for one person':config.goal+' g daily protein target')
 if(!week.length){
  const missing=menuOptions(config).flatMap((group,j)=>group.length?[]:[times[j].toLowerCase()])
  const unrestricted=menuOptions({...config,minutes:0}).every(group=>group.length)
  const suggestion=unrestricted?'Increase the '+config.minutes+' min limit per meal or allow more foods.':'Allow more foods or adjust your diet preference in plan settings.'
  $('result').innerHTML='<article class="empty"><h2>No complete menu yet</h2><p>No matching recipes for '+missing.join(', ')+'. '+suggestion+'</p><button class="primary" onclick="chooseFoods()">Review excluded foods</button></article>'
  return
 }
 const t=week[day],over=t.cost>config.budget
 const warn=over?'<p class="warn">No full menu fits this budget. The cheapest available day costs '+money(t.cost)+' against '+money(config.budget)+'.</p>':''
 if(i){
 $('result').innerHTML=warn+groceries()
 return
 }
 $('result').innerHTML=statCards(t)+warn+
 (t.p<config.goal?'<p class="warn">This menu falls short of your protein goal by '+Math.ceil((config.goal-t.p)*10)/10+' g.</p>':'')+
 '<div class="between weekly"><h2>This week</h2><button onclick="config.seed++;refresh()">'+icon('shuffle')+'Shuffle meals</button></div>'+
 '<div class="days">'+days.map((d,j)=>'<button aria-pressed="'+(day===j)+'" onclick="day='+j+';view(0)">'+d+'</button>').join('')+'</div>'+
 '<div class="prepSummary">'+icon('clock')+'<b>'+days[day]+' · ~'+t.time+' min total</b><span>· Up to '+config.minutes+' min per meal</span>'+(t.meals.some(m=>m.note==='Soak overnight')?'<span>+ overnight soak</span>':'')+'</div>'+
 '<div class="cards">'+t.meals.map(mealCard).join('')+'</div>'+
 '<div class="between bottom"><span>Estimated weekly cost <b>'+money(week.reduce((s,d)=>s+d.cost,0))+'</b></span><button onclick="view(1)">View grocery list '+icon('arrow')+'</button></div>'+microPanel(t)
}
function modal(title,body){
 $('popup').innerHTML='<div class="between"><h2 id="modalTitle">'+title+'</h2><button aria-label="Close" onclick="popup.close()">'+icon('close')+'</button></div>'+body
 if(!$('popup').open)$('popup').showModal();$('popup').scrollTop=0
}
function detail(j){
 const m=week[day].meals[j]
 modal(m.name,'<div class="dishPreview">'+photo(m)+'</div><p>'+days[day]+' · '+times[j]+' · '+timeLabel(m)+'</p><div class="method"><b>How to prepare</b><p>'+m.method+'</p>'+safetyLink(m)+'</div><small>One serving · quantities before preparation</small>'+Object.keys(m.bag).map(k=>row(k,m.bag[k])).join('')+'<h3>'+money(m.cost)+' · '+Math.round(m.kcal)+' kcal · '+Math.round(m.p)+' g protein</h3><button class="primary" onclick="compare('+j+')">'+icon('shuffle')+'Swap meal</button>')
}
function quoteDate(){
 return new Date(config.report.date+'T00:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
function sourceName(k){
 if(k in config.local)return 'Your price'
 if(config.report && marketKeys.includes(k))return 'National avg.'
 return 'Estimate'
}
function priceLabel(k){
 const value=money(Math.round(config.prices[k]*100/priceFactor(k)))
 return '<small class="rate">'+value+'/'+priceUnit(k)+' · '+sourceName(k)+'</small>'
}
function priceSummary(keys){
 const count=keys.filter(k=>sourceName(k)==='National avg.').length
 const local=keys.filter(k=>sourceName(k)==='Your price').length
 const estimated=keys.length-count-local
 const report=config.report
 const status=report?(reportAge(report.date)>2?'Older report · ':'Retail prices · ')+quoteDate():'Food prices'
 const parts=[count?count+' national':'',local?local+' local':'',estimated?estimated+' estimated':'']
 return '<div class="priceBar"><div><b>'+status+'</b><small>'+parts.filter(Boolean).join(' · ')+'</small></div>'+
  '<button type="button" class="outline" id="sync" onclick="checkPrices(true)" '+(checkingPrices?'disabled':'')+'>'+icon('sync')+(checkingPrices?'Checking…':'Refresh prices')+'</button></div>'+
  '<div class="priceMessage" role="status">'+priceMessage+'</div>'+
  '<small class="priceSource"><a href="https://fcainfoweb.nic.in/Reports/DB/DBprices.aspx" target="_blank" rel="noopener">Daily India averages</a> from Consumer Affairs. Local prices may vary. <button onclick="edit()">Edit prices</button></small>'
}
function displayPriceState(){
 const panel=$('pricePanel')
 if(panel && page===1)panel.innerHTML=priceSummary(Object.keys(sum(week.map(d=>d.bag))))
}
async function checkPrices(manual){
 if(checkingPrices)return
 if(location.protocol==='file:'){
  priceMessage='Open Foodtrein on a web server or GitHub Pages to refresh prices.'
  displayPriceState()
  return
 }
 checkingPrices=true
 priceMessage=''
 if(manual)displayPriceState()
 try{
  const report=await fetchReport(manual)
  const age=reportAge(report.date)
  if(config.report && report.date<config.report.date)throw Error('Older report')
  // Never change a plan beneath someone who is already shopping or editing.
  if((!manual&&currentProfile)||(manual&&($('popup').open||page!==1||!$('onboard').hidden))){
   if(manual||!config.report||report.date>config.report.date)priceMessage='A report is available. Refresh prices to update the plan.'
   return
  }
  const next={...basePrices(report),...config.local}
  const changed=Object.keys(rates).some(k=>next[k]!==config.prices[k])
  config.report=report
  config.prices=next
  if(age>2)priceMessage='The latest available report is '+age+' days old. Verify prices locally.'
  else if(manual)priceMessage=changed?'Prices and plan updated. Your local prices were kept.':'Checked the latest published report. Prices are unchanged.'
  if(manual&&changed)build()
  else save()
 }catch{
  priceMessage='Couldn’t refresh prices. Keeping '+(config.report?'the '+quoteDate()+' report':'your current prices')+'.'
 }finally{
  checkingPrices=false
  displayPriceState()
 }
}
function edit(){
 const base=basePrices(config.report)
 const when=config.report?' India averages are from '+quoteDate()+'.':''
 const rows=Object.keys(foods).map(k=>{
  const value=Number((config.prices[k]/priceFactor(k)).toFixed(2))
  return '<label class="row"><span>'+foods[k][0]+'<small class="rate">'+sourceName(k)+' · ₹/'+priceUnit(k)+'</small></span><input type="number" min="0" max="100000" step=".01" required name="'+k+'" value="'+value+'"></label>'
 })
 modal('Food prices','<p>Enter prices at your shop in rupees. Your edits take priority when prices refresh. Saving recalculates the plan.'+when+'</p><form id="prices">'+rows.join('')+
 '<div class="actions"><button type="button" id="restore">Reset edits</button><button class="primary">Save prices</button></div></form>')
 function applyLocal(local){
  config.local=local
  config.prices={...basePrices(config.report),...local}
  priceMessage=''
  $('popup').close()
  build()
 }
 $('restore').onclick=()=>applyLocal({})
 $('prices').onsubmit=e=>{
  e.preventDefault()
  const values=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,Math.round(+v*100)*priceFactor(k)/100]))
  const local=overrides(values,base)
  // A price can still be pinned when a later report happens to match it.
  for(const k in config.local)if(values[k]===config.local[k])local[k]=values[k]
  applyLocal(local)
 }
}
function save(){
 const {minutes,lastCustom,excluded,amount,monthly,meat,seed,local,report,swaps,checked}=config
 const preferences={minutes,lastCustom,excluded,amount,monthly,meat,seed,local,report,swaps,checked}
 try{localStorage.setItem('foodtrein',JSON.stringify(preferences))}catch{}
}
function applySwaps(){
 const options=menuOptions(config)
 for(const [key,name] of Object.entries(config.swaps||{})){
  const [i,j]=key.split('-')
  const meal=options[j].find(m=>m.name===name)
  if(meal){
   const candidate=withMeal(week[i],+j,meal)
   if(candidate.cost<=config.budget && candidate.p>=Math.min(config.goal,week[i].p))week[i]=candidate
  }
 }
}
function refresh(){
 config.swaps={}
 config.checked={}
 build()
}
function alternative(j,index){
 const next=menuOptions(config)[j][index]
 return withMeal(week[day],j,next)
}
function withMeal(menu,slot,replacement){
 return dailyMenu(menu.meals.map((m,i)=>i===slot?replacement:m),config.prices)
}
function swap(j,index){
 const next=alternative(j,index)
 if(next.cost>config.budget)return
 config.swaps??={}
 config.swaps[day+'-'+j]=next.meals[j].name
 week[day]=next
 $('popup').close()
 save()
 view(0)
}
function compare(j){
 const options=menuOptions(config)[j]
 const rows=options.map((m,index)=>{
  const next=alternative(j,index)
  const current=week[day].meals[j].name===m.name
  const over=next.cost>config.budget
  const label=current?'Current':over?'Over budget':'Select'
  return '<button class="option" '+(current||over?'disabled':'')+' onclick="swap('+j+','+index+')">'+photo(m)+'<span><b>'+m.name+'</b><small class="optionTime">'+timeLabel(m)+'</small><small>'+money(m.cost)+' · '+Math.round(m.p)+' g protein</small><small class="'+(over||next.p<config.goal?'caution':'')+'">Day total '+money(next.cost)+' · '+proteinText(next.p)+' g</small></span><em>'+label+'</em></button>'
 }).join('')
 const hint=options.length===1?'<p>Only one recipe matches. Try a longer time limit or review excluded foods.</p>':''
 modal('Swap '+times[j].toLowerCase(),'<p>'+days[day]+' · '+money(config.budget)+' budget · '+config.goal+' g protein goal</p>'+hint+rows)
}
const sheets=['breakfast','fruit','veg','eggs','curry']
// Start the local sheets while the profile is being filled out. Keep references
// so opening another day or a swap list can reuse the same decoded JPEGs.
const photos=sheets.map(name=>{
 const img=new Image()
 img.fetchPriority='low'
 img.src='assets/'+name+'.jpg'
 return img
})
document.addEventListener('error',event=>{
 const image=event.target
 if(image instanceof HTMLImageElement && image.parentElement?.classList.contains('photo')){
  image.parentElement.classList.add('unavailable')
  image.remove()
 }
},true)
function photo(m){
 const sheet=photos[Math.floor(m.img/9)]
 const src=sheet?sheet.src:'assets/'+['paneer','oats','palak'][m.img-45]+'.jpg'
 const centre=index=>((index+.5)*100/3)+'%'
 const crop=sheet?'class="sheet" style="--x:'+centre(m.img%3)+';--y:'+centre(Math.floor(m.img%9/3))+'"':''
 return '<span class="photo" aria-hidden="true"><img '+crop+' src="'+src+'" alt=""></span>'
}
const shoppingGroups=[
  ['Grains and pulses',['poha','atta','rice','bread','oats','besan','dal','chana','rajma','soy']],
  ['Dairy, eggs and chicken',['milk','curd','paneer','egg','chicken']],
  ['Vegetables and fruit',['spinach','carrot','tomato','cabbage','cucumber','banana','guava','papaya']],
  ['Other staples',['nuts','oil']]
 ]
function groceries(){
 const bag=sum(week.map(d=>d.bag))
 const keys=Object.keys(bag)
 const done=keys.filter(k=>config.checked?.[k]===bag[k])
 // Total the same per-serving charges that appear in recipe details.
 const meals=week.flatMap(d=>d.meals)
 const cost=key=>meals.reduce((total,m)=>total+ingredientCost(config.prices[key],m.bag[key]||0),0)
 const subtotal=items=>money(items.reduce((total,k)=>total+cost(k),0))
 const groups=shoppingGroups.map(([name,ingredients])=>{
  const items=ingredients.filter(k=>bag[k])
  if(!items.length)return ''
  const rows=items.map(k=>'<label class="item"><input type="checkbox" '+(done.includes(k)?'checked':'')+' onchange="checkItem(this,'+bag[k]+')" value="'+k+'">'+row(k,bag[k],cost(k),true)+'</label>').join('')
  return '<article><h3 class="between">'+name+'<span>'+subtotal(items)+'</span></h3>'+rows+'</article>'
 }).join('')
 return '<article class="checkout"><h2 class="between">Weekly groceries <span>'+subtotal(keys)+'</span></h2>'+
  '<div class="between progress"><small>'+done.length+' of '+keys.length+' collected</small><button onclick="config.checked={};save();view(1)">Clear checks</button></div>'+
  '<progress aria-label="Groceries collected" value="'+done.length+'" max="'+keys.length+'"></progress><div id="pricePanel">'+priceSummary(keys)+'</div></article><div class="aisles">'+groups+'</div>'
}
function checkItem(input,qty){
 config.checked??={}
 config.checked[input.value]=input.checked?qty:0
 save()
 view(1)
 document.querySelector('.item input[value="'+input.value+'"]').focus({preventScroll:true})
}
const metrics=[
 ['cost','wallet','Daily cost',n=>money(n)],
 ['p','protein','Protein',n=>proteinText(n)+' g'],
 ['kcal','fire','Calories',n=>Math.round(n).toLocaleString('en-IN')],
 ['f','leaf','Fibre',n=>Math.round(n)+' g']
]
function chart(key){
 const values=week.map(t=>t[key])
 const max=Math.max(...values),min=Math.min(...values)
 const points=values.map((v,i)=>[4+i*12,28-(v-min)/(max-min||1)*22])
 const line=points.map(p=>p.join(',')).join(' ')
 return '<svg class="trend" viewBox="0 0 80 36" aria-hidden="true"><polyline points="'+line+'"/><circle cx="'+points[day][0]+'" cy="'+points[day][1]+'" r="3.7"/></svg>'
}
function breakdown(index){
 const [key,,name,format]=metrics[index]
 const max=Math.max(...week.map(t=>t[key]))
 modal(name+' by day','<p>Choose a day to see its meals.</p>'+week.map((t,i)=>'<button class="metricRow" aria-pressed="'+(i===day)+'" onclick="day='+i+';popup.close();view(0)">'+days[i]+'<progress max="'+(max||1)+'" value="'+t[key]+'"></progress><b>'+format(t[key])+'</b></button>').join(''))
}
function statCards(t){
 const notes=['of '+money(config.budget)+' budget','of '+config.goal+' g RDA','kcal','dietary fibre']
 return '<div class="stats">'+metrics.map(([key,ic,name,format],i)=>
 '<button title="Compare '+name.toLowerCase()+' across the week" onclick="breakdown('+i+')"><span>'+icon(ic)+name+'</span><b>'+format(t[key])+'</b><small>'+notes[i]+'</small>'+chart(key)+'</button>').join('')+'</div>'
}

const profile=$('profile'),settings=$('settings')
let currentProfile
const proteinText=n=>Number(n.toFixed(2))
function readProfile(){
 return {age:+$('age').value,weight:+$('weight').value,sex:profile.elements.sex.value}
}
function setupStep(step){
 const second=step===2
 profile.hidden=second
 settings.hidden=!second
 $('stepOne').setAttribute('aria-current',second?'false':'step')
 $('stepTwo').setAttribute('aria-current',second?'step':'false')
 $('stepOne').classList.toggle('current',!second)
 $('stepTwo').classList.toggle('current',second)
 $('stepOne').querySelector('i').innerHTML=second?icon('check'):'1'
 $('stepOne').classList.toggle('done',second)
 if(second){
  const data=readProfile()
  $('preview').textContent='Daily protein target of '+targets(data).goal+' g ('+data.weight+' kg × 0.83 g/kg).'
 }
}
function showProfile(step=1){
 $('onboard').hidden=false
 $('planner').hidden=$('nav').hidden=true
 $('cancelProfile').hidden=false
 $('age').value=currentProfile.age
 $('weight').value=currentProfile.weight
 profile.elements.sex.value=currentProfile.sex
 resetPreferences()
 setupStep(step)
 window.scrollTo(0,0)
 ;(step===1?profile:settings).querySelector('h1').focus({preventScroll:true})
}
function durationChoice(minutes){
 return [15,30].includes(minutes)?String(minutes):'custom'
}
function setupDuration(){
 const custom=settings.elements.duration.value==='custom'
 const input=$('customTime')
 $('customEntry').hidden=input.disabled=!custom
 input.min=settings.elements.diet.value==='meat'?12:8
 input.placeholder=input.min+'–120'
 $('timeHint').textContent=custom?'Enter '+input.min+'–120 whole minutes, including prep and cooking.':'Includes preparation and cooking for each dish.'
}
settings.addEventListener('change',e=>{
 if(e.target.name==='duration'||e.target.name==='diet')setupDuration()
 if(e.target.name==='duration'&&e.target.value==='custom')$('customTime').focus()
})
function resetPreferences(){
 monthly=config.monthly
 $('amount').value=config.amount
 period(monthly)
 settings.elements.diet.value=config.meat?'meat':'veg'
 settings.elements.duration.value=durationChoice(config.minutes)
 $('customTime').value=config.lastCustom??''
 if(durationChoice(config.minutes)==='custom')$('customTime').value=config.minutes
 setupDuration()
}
function closeProfile(){
 $('onboard').hidden=true
 $('planner').hidden=$('nav').hidden=false
 window.scrollTo(0,0)
 $('heading').focus({preventScroll:true})
}
$('cancelProfile').onclick=closeProfile
profile.onsubmit=e=>{
 e.preventDefault()
 setupStep(2)
 settings.querySelector('h1').focus({preventScroll:true})
}
settings.onsubmit=e=>{
 e.preventDefault()
 const data=readProfile()
 const custom=settings.elements.duration.value==='custom'
 const minutes=custom?$('customTime').valueAsNumber:+settings.elements.duration.value
 if(custom)config.lastCustom=minutes
 const values={monthly,amount:+$('amount').value,meat:settings.elements.diet.value==='meat',minutes}
 const changed=(currentProfile&&Object.keys(data).some(k=>data[k]!==currentProfile[k]))||Object.keys(values).some(k=>config[k]!==values[k])
 currentProfile=data
 Object.assign(config,values,targets(data))
 if(changed){config.seed=0;config.swaps={}}
 page=day=0
 build()
 closeProfile()
}
function switchTheme(){
 const light=document.documentElement.dataset.theme!=='light'
 document.documentElement.dataset.theme=light?'light':'dark'
 try{localStorage.foodtreinTheme=document.documentElement.dataset.theme}catch{}
 themeIcon()
}
function themeIcon(){
 const light=document.documentElement.dataset.theme==='light'
 $('theme').innerHTML=icon(light?'moon':'noon')
 $('theme').setAttribute('aria-label',light?'Use dark mode':'Use light mode')
}
function explainSex(){
 modal('Why we ask for sex','<p>The Indian recommended dietary allowance (RDA) tables use male and female reference groups. Your selection and age determine which micronutrient targets appear. Both adult groups use 0.83 g of protein per kg of body weight for a mixed diet.</p><p><a href="https://nin.res.in/rdabook/brief_note.pdf">Read the ICMR–NIN reference tables</a></p>')
}
function help(){
 modal('How Foodtrein works','<div class="guide"><h3>1. Set your targets</h3><p>Your weight sets a daily protein reference. Your age and sex set your micronutrient targets. These estimates cover healthy adults aged 19+ outside pregnancy and breastfeeding.</p><h3>2. Choose your meals</h3><p>Set your budget, diet and maximum time per dish. You can exclude foods and enter local prices. The grocery list shows daily Indian retail averages for supported foods and estimates for the rest. Monthly budgets are split across 30 days.</p><h3>3. Adjust your week</h3><p>Open a dish for the recipe, swap a meal or select a nutrient to compare days. Check the grocery list for quantities and costs.</p><p>Profile details clear on reload. Food preferences, prices and grocery checks are saved in this browser.</p></div>')
}
const features=[
 [recipes.lunch[2],'Paneer Poha'],
 [recipes.lunch[0],'Palak Chilla'],
 [recipes.breakfast[1],'Banana Oats']
]
const frames=[...$('slides').querySelectorAll('img')]
let slide=0
function feature(direction){
 slide=(slide+direction+features.length)%features.length
 frames.forEach((img,i)=>img.classList.toggle('active',i===slide))
 const [[,,time,bag],title]=features[slide]
 const data=stats(bag,rates)
 $('featured').innerHTML='<h2>'+title+'</h2><div class="dishFacts"><span>'+icon('clock')+time+' min</span><span>'+icon('fire')+Math.round(data.kcal)+' kcal</span><span>'+icon('protein')+Math.round(data.p)+' g protein</span></div>'
}
for(const img of frames){
 img.onerror=()=>img.hidden=true
 if(img.complete&&!img.naturalWidth)img.hidden=true
}
document.querySelectorAll('.slideButtons button').forEach(b=>b.onclick=()=>feature(+b.dataset.step))
$('showcase').onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  feature(e.key==='ArrowLeft'?-1:1)
 }
}
let touchStart
$('showcase').addEventListener('touchstart',e=>{
 touchStart=e.touches.length===1&&!e.target.closest('button')?e.touches[0]:null
},{passive:true})
$('showcase').addEventListener('touchend',e=>{
 if(!touchStart)return
 const dx=e.changedTouches[0].clientX-touchStart.clientX
 const dy=e.changedTouches[0].clientY-touchStart.clientY
 touchStart=null
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)feature(dx<0?1:-1)
},{passive:true})
themeIcon()
resetPreferences()
setupStep(1)
feature(0)
if(location.protocol!=='file:')checkPrices(false)

function microPanel(t){
 const rows=nutrients.map(([name,unit],i)=>{
  const target=config.rda[i],actual=t.micro[i]
  const percent=Math.floor(actual/target*100+1e-8)
  return '<div class="nutrient"><div class="between"><b>'+name+'</b><span>'+Number(actual.toFixed(2))+' / '+target+' '+unit+'</span></div><div class="between"><progress aria-label="'+name+'" max="100" value="'+Math.min(percent,100)+'"></progress><small>'+percent+'%</small></div></div>'
 }).join('')
 const gaps=nutrients.filter((_,i)=>t.micro[i]<config.rda[i]).map(([name])=>name)
 return '<article class="micros"><div class="between"><h2>Micronutrients · '+days[day]+'</h2><button onclick="showProfile()">Edit profile</button></div>'+
 '<p>Estimated intake / recommended dietary allowance (RDA)</p>'+
 '<div class="nutrients">'+rows+'</div><p>Iodine RDA 150 µg. Intake unavailable.</p>'+
 (gaps.length?'<p class="warn">Below the daily reference for '+gaps.join(', ')+'. A single day cannot establish a deficiency.</p>':'')+
 '<details><summary>Sources and calculation notes</summary><p>For adults eating mixed protein sources, both sexes use 0.83 g/kg/day. Age and sex select micronutrient references. The planner filters by time and availability before balancing budget, protein, micronutrient gaps, speed and ingredient reuse. The RDA is a reference, not a maximum.</p>'+
 '<p><a href="https://nin.res.in/rdabook/brief_note.pdf">ICMR–NIN 2020, tables 2a, 3 and 4</a> · <a href="https://www.egyankosh.ac.in/bitstream/123456789/72333/1/Unit-16.pdf#page=8">Age 60+, table 16.1</a> · <a href="https://fdc.nal.usda.gov/">USDA FoodData Central, SR Legacy</a></p>'+
 '<p>Ingredient estimates use white rice for poha, defatted soy flour for soya chunks, queso fresco for paneer, whole milk yogurt for curd and sunflower oil for cooking oil. Milk is approximated at 1 g/ml. Vitamin A uses USDA retinol activity equivalents. Cooking losses, fortification, supplements and individual absorption are excluded. This covers selected nutrients only.</p></details></article>'
}

function updateFilters(){
 document.querySelectorAll('[data-minutes]').forEach(button=>{
  const active=button.dataset.minutes===durationChoice(config.minutes)
  button.setAttribute('aria-pressed',String(active))
  if(button.dataset.minutes==='custom'){
   button.innerHTML=active?config.minutes+' min '+icon('settings'):'Custom'
   button.setAttribute('aria-label','Custom time'+(active?', '+config.minutes+' minutes per meal':''))
  }
 })
 const n=config.excluded.length
 $('skipLabel').textContent=n?n+(n===1?' food excluded':' foods excluded'):'Exclude foods'
}
function rebuildForFilters(){
 config.swaps={}
 build()
}
function changeLimit(minutes){
 if(config.minutes===minutes)return
 config.minutes=minutes
 rebuildForFilters()
}
function customLimit(){
 const min=config.meat?12:8
 modal('Custom time per meal','<p>Set the maximum time for each dish, including prep and cooking. Shorter meals can still appear.</p><form id="durationForm"><label class="entry"><input type="number" id="minutes" aria-label="Minutes per meal" required min="'+min+'" max="120" step="1" inputmode="numeric"><span>minutes</span></label><small>Choose '+min+'–120 whole minutes.</small><button class="primary">Apply time limit</button></form>')
 const input=$('minutes')
 input.value=durationChoice(config.minutes)==='custom'?config.minutes:Math.max(min,config.lastCustom||config.minutes)
 input.focus()
 input.select()
 $('durationForm').onsubmit=e=>{
  e.preventDefault()
  $('popup').close()
  config.lastCustom=input.valueAsNumber
  changeLimit(input.valueAsNumber)
 }
}
document.querySelectorAll('[data-minutes]').forEach(button=>{
 button.onclick=()=>button.dataset.minutes==='custom'?customLimit():changeLimit(+button.dataset.minutes)
})
function chooseFoods(){
 const fields=shoppingGroups.map(([name,keys])=>'<fieldset><legend>'+name+'</legend><div class="foodGrid">'+
  keys.map(k=>'<label><input name="skip" value="'+k+'" type="checkbox" '+(config.excluded.includes(k)?'checked':'')+'>'+foods[k][0]+'</label>').join('')+'</div></fieldset>').join('')
 modal('Exclude foods','<p>Tick ingredients you can’t get. We’ll leave them out of the entire week, including meal swaps and groceries.</p><form id="availability">'+fields+
 '<div class="actions"><button type="button" id="allowAll">Clear all</button><button class="primary">Update plan</button></div></form>')
 const form=$('availability')
 $('allowAll').onclick=()=>form.querySelectorAll('input').forEach(input=>input.checked=false)
 form.onsubmit=e=>{
  e.preventDefault()
  const excluded=new FormData(form).getAll('skip')
  $('popup').close()
  if(excluded.length===config.excluded.length&&excluded.every(k=>config.excluded.includes(k)))return
  config.excluded=excluded
  rebuildForFilters()
 }
}
function timeLabel(m){
 return m.time+' min'+(m.note?' · '+m.note:'')
}
function safetyLink(m){
 if(m.bag.rajma)return '<a href="https://www.canada.ca/en/health-canada/services/food-nutrition/food-safety/chemical-contaminants/natural-toxins/lectins-legumes.html">Kidney bean preparation guidance</a>'
 if(m.bag.chicken||m.bag.egg)return '<a href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures">Safe cooking temperatures</a>'
 return ''
}
function mealCard(m,j){
 const time='<span class="timeBadge">'+icon('clock')+m.time+' min</span>'
 const note=m.note?'<span class="note">'+m.note+'</span>':''
 const caption=times[j]+note
 const info='<span class="info"><small>'+caption+'</small><b>'+m.name+'</b><span class="nutrition">'+Math.round(m.kcal)+' kcal · '+Math.round(m.p)+' g protein</span><strong>'+money(m.cost)+'</strong></span>'
 return '<div class="meal"><button class="card" onclick="detail('+j+')"><span class="picture">'+photo(m)+time+'</span>'+info+'</button><button class="swap" title="Swap '+times[j]+'" aria-label="Swap '+times[j]+'" onclick="compare('+j+')">'+icon('shuffle')+'<span>Swap</span></button></div>'
}
