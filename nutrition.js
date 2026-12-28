// USDA SR Legacy, per 100 g. Comments give FoodData Central IDs.
const composition={
 poha:[28.0, 0.8, 25.0, 1.09, 0.0, 0.0, 0.0, 0.0, 8.0], // 169756
 oats:[54.0, 4.72, 177.0, 3.97, 0.0, 0.0, 0.0, 0.0, 56.0], // 169705
 atta:[34.0, 3.6, 137.0, 2.6, 0.0, 0.0, 0.0, 0.0, 44.0], // 168893
 rice:[28.0, 0.8, 25.0, 1.09, 0.0, 0.0, 0.0, 0.0, 8.0], // 169756
 besan:[45.0, 4.86, 166.0, 2.81, 2.0, 0.0, 0.0, 0.0, 437.0], // 174288
 dal:[35.0, 6.51, 47.0, 3.27, 2.0, 0.0, 4.5, 0.0, 479.0], // 172420
 chana:[57.0, 4.31, 79.0, 2.76, 3.0, 0.0, 4.0, 0.0, 557.0], // 173756
 rajma:[83.0, 6.69, 138.0, 2.79, 0.0, 0.0, 4.5, 0.0, 394.0], // 173744
 soy:[241.0, 9.24, 290.0, 2.46, 2.0, 0.0, 0.0, 0.0, 305.0], // 174275
 milk:[113.0, 0.03, 10.0, 0.37, 46.0, 0.45, 0.0, 2.0, 5.0], // 172217
 curd:[121.0, 0.05, 12.0, 0.59, 27.0, 0.37, 0.5, 2.0, 7.0], // 171284
 paneer:[566.0, 0.2, 24.0, 2.58, 224.0, 1.68, 0.0, 110.0, 7.0], // 172223
 chicken:[5.0, 0.37, 28.0, 0.68, 9.0, 0.21, 0.0, 1.0, 9.0], // 171077
 egg:[56.0, 1.75, 12.0, 1.29, 160.0, 0.89, 0.0, 82.0, 47.0], // 171287
 spinach:[99.0, 2.71, 79.0, 0.53, 469.0, 0.0, 28.1, 0.0, 194.0], // 168462
 carrot:[33.0, 0.3, 12.0, 0.24, 835.0, 0.0, 5.9, 0.0, 19.0], // 170393
 tomato:[10.0, 0.27, 11.0, 0.17, 42.0, 0.0, 13.7, 0.0, 15.0], // 170457
 cabbage:[40.0, 0.47, 12.0, 0.18, 5.0, 0.0, 36.6, 0.0, 43.0], // 169975
 cucumber:[16.0, 0.28, 13.0, 0.2, 5.0, 0.0, 2.8, 0.0, 7.0], // 168409
 banana:[5.0, 0.26, 27.0, 0.15, 3.0, 0.0, 8.7, 0.0, 20.0], // 173944
 guava:[18.0, 0.26, 22.0, 0.23, 31.0, 0.0, 228.3, 0.0, 49.0], // 173044
 papaya:[20.0, 0.25, 21.0, 0.08, 47.0, 0.0, 60.9, 0.0, 37.0], // 169926
 bread:[161, 2.47, 75, 1.77, 0, 0, 0, 0, 42], // 172688
 nuts:[58, 1.58, 178, 2.77, 0, 0, 0, 0, 97], // 173806, unsalted dry-roasted
 oil:[0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], // 171025
}
// ICMR–NIN 2020, tables 2a, 3 and 4. Older adults use IGNOU table 16.1.
const nutrients=[
 ['Calcium','mg'],['Iron','mg'],['Magnesium','mg'],['Zinc','mg'],
 ['Vitamin A','µg'],['Vitamin B12','µg'],['Vitamin C','mg'],['Vitamin D','IU'],['Folate','µg DFE']
]
function targets({age,weight,sex}){
 if(!Number.isInteger(age)||age<19||!Number.isFinite(weight)||weight<=0||!['female','male'].includes(sex))throw Error('Invalid adult profile')
 const older=age>=60,woman=sex==='female'
 return {
  goal:Math.round(weight*83)/100,
  rda:[older?1200:1000,woman&&!older?29:19,woman?370:440,woman?(older?13.2:13):17,
       woman?840:1000,2.2,woman?65:80,older?800:600,woman?(older?200:220):300]
 }
}
function intake(bag){
 const totals=nutrients.map(()=>0)
 for(const [key,grams] of Object.entries(bag)){
  composition[key].forEach((value,i)=>totals[i]+=value*grams/100)
 }
 return totals
}
// Cap each nutrient at its RDA so surplus in one cannot offset a gap in another.
function gap(totals,rda){
 return rda.reduce((sum,target,i)=>sum+Math.max(0,1-totals[i]/target),0)
}
