// Illustrative INR/kg, kcal, protein and fibre per 100 g of edible ingredients.
const foods={
 poha:['Poha (flattened rice)',65,350,7,2],oats:['Oats',160,379,13,10],atta:['Atta (whole wheat)',45,340,13,11],rice:['Rice',60,360,7,1],
 bread:['Whole wheat bread',100,252,12.45,6],
 besan:['Besan (gram flour)',100,387,22,11],dal:['Split masoor dal',110,352,25,11],chana:['Chana (chickpeas)',95,364,19,17],rajma:['Rajma (kidney beans)',160,333,24,15],soy:['Soya chunks',140,345,52,13],
 milk:['Milk',62,61,3.2,0],curd:['Dahi (plain curd)',80,61,3.5,0],paneer:['Paneer',400,265,18,0],chicken:['Boneless chicken',300,120,23,0],egg:['Eggs',140,143,12.6,0],
 spinach:['Palak (spinach)',50,23,3,2.2],carrot:['Carrot',50,41,1,2.8],tomato:['Tomato',40,18,0.9,1.2],cabbage:['Cabbage',30,25,1.3,2.5],cucumber:['Cucumber',40,15,.7,.5],
 banana:['Banana',55,89,1.1,2.6],guava:['Guava',75,68,2.6,5.4],papaya:['Papaya',45,43,.5,1.7],nuts:['Roasted peanuts',150,587,24.35,8.4],oil:['Sunflower oil',160,884,0,0]
}
const rates=Object.fromEntries(Object.entries(foods).map(([k,v])=>[k,v[1]]))
function sum(bags){
 const total={}
 for(const bag of bags)for(const [key,g] of Object.entries(bag))total[key]=(total[key]||0)+g
 return total
}
// Round each ingredient in a serving once, using integer paise per kilogram.
function ingredientCost(rate,grams){
 return Math.round(Math.round(rate*100)*grams/1000)
}
function stats(bag,prices){
 let cost=0,kcal=0,p=0,f=0
 for(const [k,g] of Object.entries(bag)){
 const [,,energy,protein,fibre]=foods[k]
 cost+=ingredientCost(prices[k],g)
 kcal+=energy*g/100;p+=protein*g/100;f+=fibre*g/100
 }
 return {cost,kcal,p,f}
}
// Timings are prep + cooking for one serving. No precooked grains or pulses assumed.
const DEFAULT_MINUTES=15
const chilla='Whisk the flour with water and seasoning into a pourable batter. Mix in the finely chopped vegetables. Spread thin pancakes on an oiled pan and cook both sides until cooked through.'
const poha='Rinse the poha briefly and drain. Sauté the finely chopped vegetables in oil. Add poha, season and cook covered until soft.'
const roti='Knead the atta with water. Roll out thin rotis and cook on a hot pan on both sides.'
const rice='Rinse the rice and simmer with water according to the packet until tender.'
const eggScramble='Stir in beaten eggs and cook until fully set (71°C).'
const chickenStep='Cook thin strips of chicken in oil until the centre reaches 74°C.'
const chickpeas='Soak the chickpeas overnight and drain. Simmer in fresh water until completely tender.'
const soya='Boil the soya chunks according to the packet and drain.'
const dal='Simmer rinsed split masoor dal in water until soft. Sauté chopped vegetables in oil, then stir into the dal.'
const recipes={
 breakfast:[
  ['Vegetable poha',0,12,{poha:80,carrot:60,nuts:15,oil:5,milk:150},poha+' Top with peanuts and serve with milk.'],
  ['Banana oats',46,10,{oats:75,banana:80,nuts:10,milk:200},'Simmer oats in milk with a little water until soft. Slice the banana on top and scatter over the peanuts.'],
  ['Besan chilla',1,15,{besan:90,tomato:60,oil:8,curd:100},chilla+' Serve with curd.'],
  ['Peanut poha',2,12,{poha:85,cabbage:60,nuts:25,oil:5},poha+' Stir in the peanuts.'],
  ['Dahi poha',3,7,{poha:80,carrot:70,cucumber:60,curd:200},'Rinse and drain thin poha. Let it soften in the curd while you grate the carrot and dice the cucumber, then stir together.','No cook'],
  ['Cabbage besan chilla',4,15,{besan:95,cabbage:80,oil:8},chilla],
  ['Carrot poha',5,10,{poha:90,carrot:80,oil:10},poha],
  ['Carrot atta chilla',6,15,{atta:90,carrot:80,oil:10,milk:150},chilla+' Serve with milk.']
 ],
 lunch:[
  ['Palak chilla',47,15,{besan:100,spinach:100,oil:10,curd:150,cucumber:100},chilla.replace('chopped vegetables','chopped spinach')+' Serve with sliced cucumber and curd.'],
  ['Dahi sandwich',7,8,{bread:120,carrot:80,cucumber:100,curd:180,nuts:20},'Grate carrot, dice cucumber and crush the peanuts. Mix with a few spoons of thick curd. Fill the bread and serve the rest of the curd alongside.','No cook'],
  ['Paneer poha',45,15,{poha:85,paneer:75,carrot:100,tomato:100,oil:6},poha+' Fold in diced paneer and heat through.'],
  ['Cabbage chilla',41,15,{atta:60,besan:50,cabbage:120,tomato:80,oil:10},chilla],
  ['Masoor dal & toast',8,20,{dal:80,bread:100,spinach:120,tomato:100,oil:8},'Rinse split red lentils and simmer until completely soft. Stir in finely chopped spinach, diced tomato and oil. Simmer until tender and serve with toast.'],
  ['Masoor poha',17,20,{dal:65,poha:80,carrot:80,spinach:100,oil:8},'Simmer rinsed split red lentils with grated carrot in water until completely soft. Stir in chopped spinach and oil. Rinse and drain thin poha, fold it in and heat until tender.'],
  ['Dal & rice',34,25,{dal:70,rice:85,spinach:80,tomato:90,oil:10},rice+' At the same time, simmer rinsed split masoor dal in a second pot. Chop the spinach and tomato as the dal cooks. Once the dal is soft, stir in the vegetables and oil and simmer until tender.','Two burners'],
  ['Chana & roti',36,110,{chana:70,atta:90,cucumber:100,tomato:70,oil:8},chickpeas+' Sauté tomato in oil and fold in the cooked chana. '+roti+' Serve with sliced cucumber.','Soak overnight'],
  ['Rajma chawal',35,110,{rajma:75,rice:85,carrot:80,tomato:90,oil:8},'Soak dry rajma overnight (at least 5 hours). Discard soaking water. Boil vigorously in fresh water for at least 10 minutes, then simmer until fully tender. Sauté chopped carrot and tomato in oil and mix with cooked rajma. '+rice,'Soak overnight'],
  ['Masoor dal & rice',40,30,{dal:75,rice:80,cabbage:110,tomato:60,oil:8},rice+' Meanwhile, simmer rinsed split masoor dal in a second pot until soft. Shred the cabbage and dice the tomato while the pots simmer. Set the rice aside, covered. Sauté the vegetables in oil until tender and serve with the dal and rice.','Two burners']
 ],
 snack:[
  ...['banana','guava','papaya'].map((k,i)=>[foods[k][0]+' & curd',[9,10,11][i],4,{[k]:130,curd:200,nuts:20},'Slice the fruit over plain curd and top with roasted peanuts.','No cook']),
  ['Banana & milk',12,2,{banana:150,milk:250},'Peel the banana and serve with a glass of milk.','No cook'],
  ['Guava & peanuts',13,3,{guava:150,nuts:35},'Slice the guava and serve with roasted peanuts.','No cook'],
  ['Papaya dahi bowl',14,4,{papaya:180,curd:220},'Peel, deseed and dice the papaya. Spoon over the curd.','No cook'],
  ['Fresh guava',15,3,{guava:180},'Wash and slice the guava.','No cook'],
  ['Banana',16,1,{banana:180},'Peel the banana and serve.','No cook']
 ],
 vegetarian:[
  ['Paneer bhurji toast',18,15,{paneer:90,bread:100,spinach:120,tomato:100,oil:6},'Toast the bread in a dry pan. Sauté chopped spinach and tomato in oil. Stir in crumbled paneer, heat through and spoon onto toast.'],
  ['Tomato chilla',19,15,{besan:95,tomato:100,carrot:80,curd:150,oil:10},chilla+' Serve with curd.'],
  ['Dahi poha bowl',20,8,{poha:90,curd:220,cucumber:100,carrot:90,nuts:25},'Rinse and drain thin poha. Soften it in curd. Mix in diced cucumber and grated carrot, then top with peanuts.','No cook'],
  ['Palak atta chilla',21,15,{atta:95,spinach:120,carrot:80,oil:10,nuts:25},chilla+' Top with crushed peanuts.'],
  ['Soya poha',22,20,{soy:50,poha:85,cabbage:120,carrot:100,oil:10},soya+' '+poha+' Mix in the cooked soya and heat through.'],
  ['Carrot dal bowl',23,20,{dal:85,poha:70,carrot:120,tomato:100},'Simmer rinsed split red lentils and grated carrot in water until completely soft. Add diced tomato. Fold in rinsed thin poha and simmer until tender.'],
  ['Dal with palak',24,20,{dal:90,spinach:120,carrot:80,oil:10,bread:90},dal+' Serve with bread.'],
  ['Palak paneer & roti',25,40,{paneer:90,atta:85,spinach:160,tomato:70,oil:7},roti+' Sauté chopped spinach and tomato in oil until soft. Mash and simmer with paneer cubes.'],
  ['Soya masala & roti',26,30,{soy:55,atta:95,cabbage:130,tomato:100,oil:10},soya+' While the soya boils, knead the atta with water. Shred the cabbage and dice the tomato. Sauté both in oil and stir in the drained soya. While the masala simmers, roll thin rotis and cook on both sides in a hot pan.','Two burners'],
  ['Palak soya & roti',37,35,{soy:55,atta:90,spinach:150,tomato:80,oil:10},soya+' Sauté spinach and tomato in oil, then add cooked soya. '+roti],
  ['Chana masala',38,110,{chana:80,atta:80,spinach:130,tomato:100,oil:8},chickpeas+' Sauté tomato and spinach in oil. Stir in cooked chana. '+roti,'Soak overnight']
 ],
 nonveg:[
  ['Egg bhurji toast',27,12,{egg:150,bread:100,tomato:100,spinach:100,oil:8},'Toast bread in a dry pan. Sauté chopped spinach and tomato in oil. '+eggScramble+' Serve on toast.'],
  ['Egg poha',28,15,{egg:100,poha:95,cabbage:120,carrot:80,oil:10},poha+' '+eggScramble],
  ['Masala omelette',29,15,{egg:150,besan:50,spinach:100,tomato:90,oil:10},'Whisk eggs, besan and a splash of water until smooth. Mix in finely chopped vegetables. Cook in two thin batches in an oiled pan until set throughout (71°C).'],
  ['Chicken sandwich',30,20,{chicken:130,bread:120,cucumber:110,carrot:80,curd:50,oil:8},'Slice cucumber and grate carrot before handling raw chicken. '+chickenStep+' Layer cooked chicken, vegetables and curd between bread slices.'],
  ['Chicken & rice',31,30,{chicken:150,rice:85,spinach:150,tomato:80,oil:10},rice+' While the rice cooks, chop the spinach and tomato before handling raw chicken. Heat a pan on the second burner. '+chickenStep+' Stir in the vegetables and simmer until tender.','Two burners'],
  ['Egg curry & roti',32,40,{egg:100,atta:90,spinach:130,tomato:100,oil:10},roti+' Hard-boil eggs until fully set and peel. Sauté spinach and tomato in oil, add water and simmer with the eggs.'],
  ['Chicken masala',33,35,{chicken:110,rice:90,cabbage:130,tomato:100,oil:10},rice+' '+chickenStep+' Stir in shredded cabbage and diced tomato and cook until tender.'],
  ['Egg & soya curry',39,40,{egg:50,soy:45,rice:85,spinach:140,tomato:90,oil:10},rice+' '+soya+' Sauté chopped vegetables in oil. Add soya and a little water. '+eggScramble]
 ]
}
function menuOptions({meat,prices,minutes=DEFAULT_MINUTES,excluded=[]}){
 const groups=[recipes.breakfast,recipes.lunch,recipes.snack,meat?recipes.nonveg:recipes.vegetarian]
 return groups.map(group=>group
  .filter(([,,time,bag])=>(!minutes||time<=minutes)&&!excluded.some(key=>key in bag))
  .map(([name,img,time,bag,method,note])=>({name,img,time,bag,method,note,...stats(bag,prices)})))
}
function dailyMenu(meals,prices){
 const bag=sum(meals.map(m=>m.bag))
 const cost=meals.reduce((total,m)=>total+m.cost,0)
 return {...stats(bag,prices),cost,bag,meals,micro:intake(bag),time:meals.reduce((s,m)=>s+m.time,0)}
}
function generate(config){
 const {budget,goal,prices,seed}=config
 const groups=menuOptions(config)
 if(groups.some(g=>!g.length))return []
 const [breakfasts,lunches,snacks,dinners]=groups
 let cheapest=Infinity
 const choices=[]
 for(const b of breakfasts)for(const l of lunches)for(const s of snacks)for(const d of dinners){
  const cost=b.cost+l.cost+s.cost+d.cost
  if(cost>budget && cost>cheapest)continue
  cheapest=Math.min(cheapest,cost)
  choices.push(dailyMenu([b,l,s,d],prices))
 }
 const pool=choices.filter(t=>t.cost<=Math.max(cheapest,budget))
 // First satisfy the protein target, or minimise any unavoidable shortfall.
 const achievable=Math.min(goal,pool.reduce((best,t)=>Math.max(best,t.p),0))
 const eligible=pool.filter(t=>t.p>=achievable)
 const base=eligible.map(t=>{
  const deficit=config.rda?gap(t.micro,config.rda):0
  const staples=Number(!!t.bag.paneer)+Number(!!t.bag.soy)+Number(!!t.bag.oats)
  const repeatedBase=['bread','poha','besan','atta'].reduce((n,k)=>n+Math.max(0,t.meals.filter(m=>m.bag[k]).length-1),0)
  // Favour quick meals without penalising every extra minute the user allowed.
  const timePenalty=t.meals.reduce((s,m)=>s+Math.min(m.time,DEFAULT_MINUTES),0)
  return deficit*13+Math.abs(t.kcal-2000)/95+t.cost/850+staples*2+repeatedBase*6+timePenalty*.32+
   (t.bag.spinach?0:3)+(t.bag.curd>=300||t.bag.milk?0:2)
 })
 // Give newly available dishes an early turn in the rotation. Keep the
 // existing order for quick meals and leave the swap list untouched.
 for(const group of groups){
  group.sort((a,b)=>Math.max(b.time,DEFAULT_MINUTES)-Math.max(a.time,DEFAULT_MINUTES))
 }
 const week=[],used=new Set()
 for(let i=0;i<7;i++){
  let best,minimum=Infinity
  const preferred=groups.map(g=>g[(i+seed)%g.length])
  const recent=week.slice(-2)
  eligible.forEach((t,index)=>{
   let score=base[index]
   t.meals.forEach((m,j)=>{
    if(m===preferred[j])score-=6
    for(const prev of recent)if(prev.meals[j]===m)score+=10
   })
   if(i)for(const k in t.bag)if(!used.has(k))score+=(['guava','papaya','banana'].includes(k)?4:8)
   if(score<minimum){minimum=score;best=t}
  })
  week.push(best)
  Object.keys(best.bag).forEach(k=>used.add(k))
 }
 return week
}
