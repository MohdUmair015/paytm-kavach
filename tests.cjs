const fs=require('node:fs'),assert=require('node:assert/strict')
const code=['weights','intent','app'].map(n=>fs.readFileSync('docs/'+n+'.js','utf8')).join('\n')
const {scenarios,inspect}=new Function(code.split("$('#language').value='0'")[0]+';return {scenarios,inspect}')()
let count=0
function test(t,req,expected,choice){
 const r=inspect(t,req,choice)
 try{assert.deepEqual([r.intent,...r.issues],expected);count++}catch{console.log('FAIL',t,r,expected);process.exitCode=1}
}
scenarios.forEach(([,,,,amount,name,id,monthly,s],i)=>{
 for(const t of s.split('|'))test(t,{amount,name,id,monthly},[[0,'direction'],[1,'frequency'],[1,'recipient'],[1]][i])
})
const req={amount:5000,name:'Rahul',id:'rahul@demo',monthly:false}
for(const [s,expected,ans] of [
 ['I am expecting a refund',[0,'direction']],['I want to send ₹5000 to Rahul',[1]],['pay 5k to Rahul',[1]],['pay ₹500 to Rahul',[1,'amount']],['I want to send ₹5,000 to Priya',[1,'recipient']],['I got a call',[3]],['I got a call',[0,'direction'],0],['I got a call',[1],1],['setting up a monthly payment',[2,'frequency']],['मुझे पैसे वापस मिलेंगे',[0,'direction']],['ನನಗೆ ಹಣ ಬರಬೇಕು',[0,'direction']],['I do not want to pay',[3]],['Please enter your PIN to get a refund',[0,'pressure','direction']],['I want to send 5000 to rahul@demo',[1]],['I will pay ₹5,000 to priya@demo',[1,'recipient']],['I want to pay ₹5000',[1]],['I’m not sure',[3]],['mujhe refund milna hai',[0,'direction']],['pay ५०००',[1]],['ನಾನು ₹೫೦೦೦ ಪಾವತಿಸಬೇಕು',[1]]])test(s,req,expected,ans)
console.log(count,'checks passed')
