// The feed and price editor use ₹ per kg, per litre of milk, or per egg.
// Planner calculations use 50 g per egg and an equivalent price per kg.
const marketKeys=['atta','banana','besan','dal','egg','milk','oil','rice','tomato']
const priceFactor=key=>key==='egg'?20:1
const priceUnit=key=>key==='egg'?'egg':key==='milk'?'L':'kg'
function reportAge(date,now=Date.now()){
 const today=Math.floor((now+5.5*3600000)/86400000) // Indian calendar date
 return today-Date.parse(date+'T00:00:00Z')/86400000
}
function validReport(data,now=Date.now()){
 if(!data || typeof data.date!=='string' || !/^\d{4}-\d\d-\d\d$/.test(data.date) || !data.prices)return false
 if(Object.keys(data).length!==2 || Object.keys(data.prices).length!==marketKeys.length)return false
 const age=reportAge(data.date,now)
 if(!Number.isInteger(age)||age<0||new Date(data.date).toISOString().slice(0,10)!==data.date)return false
 return marketKeys.every(k=>{
  const n=data.prices[k]
  return Number.isFinite(n)&&n>0&&n<=1000&&Math.abs(Math.round(n*100)-n*100)<1e-7
 })
}
function basePrices(report){
 const values={...rates}
 if(report)for(const k of marketKeys)values[k]=Math.round(report.prices[k]*priceFactor(k)*100)/100
 return values
}
function overrides(prices,base){
 return Object.fromEntries(Object.keys(rates).filter(k=>Number.isFinite(prices?.[k])&&prices[k]>=0&&
  prices[k]<=100000*priceFactor(k)&&prices[k]!==base[k]).map(k=>[k,prices[k]]))
}
async function fetchReport(manual=false){
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),12000)
 try{
  const res=await fetch('prices.json'+(manual?'?refresh=1':''),{cache:'no-store',signal:controller.signal})
  if(!res.ok)throw Error('Price report unavailable')
  const report=await res.json()
  if(!validReport(report))throw Error('Invalid price report')
  return report
 }finally{clearTimeout(timeout)}
}
