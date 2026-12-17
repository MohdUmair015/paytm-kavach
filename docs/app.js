const $=s=>document.querySelector(s)
const paths={
shield:'M12 2q4 3 9 4v5q0 7-9 11Q3 18 3 11V6q5-1 9-4Z M8 12l3 3 5-6',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2 M12 17h.01',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
chev:'M6 9l6 6 6-6',edit:'M4 16 16 4a3 3 0 0 1 4 4L8 20l-5 1ZM14 6l4 4',
pay:'M4 3h16v19l-4-2-4 2-4-2-4 2ZM8 7h8M8 10h8M11 7c5 0 5 6-1 6H9l5 4',
store:'M4 11v10h16V11M3 9l2-6h14l2 6q0 5-6 2-3 3-6 0-6 3-6-2M9 21v-6h6v6',
out:'M5 19 19 5M6 5h13v13',mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',
lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
refund:'M3 5v5h5M3 10a9 9 0 1 1 1 7M10 8h5M10 11h5M11 8q5 3-1 5l4 4',
repeat:'M3 10V8q0-3 3-3h14l-3-3m3 3-3 3M21 14v2q0 3-3 3H4l3 3m-3-3 3-3',
person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 6 0 0 1 16 0',
cup:'M3 8h14v6q0 6-5 6H8q-5 0-5-6ZM17 9h2a3 3 0 1 1 0 6h-2M6 3v2m4-2v2m4-2v2',
close:'M6 6l12 12M6 18 18 6',warn:'M10 4q2-3 4 0l9 16H1ZM12 10v4M12 17h.01',check:'M4 12l5 5L20 6',
info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7h.01',flag:'M5 22V3q4-2 8 0t7 0v11q-3 2-7 0t-8 0'}
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
let lang=0,sel=0,req,text,view='form',answer=null,recording=null,custom=false
const L=(...a)=>a[lang], tr=s=>s.split('|')[lang], money=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2})
const scenarios=[
['Refund request|रिफंड अनुरोध|ಮರುಪಾವತಿ','Refund|रिफंड|ಮರುಪಾವತಿ','refund','blue',5000,'Rohit Sharma','rohit@demo',false,'I’m supposed to receive a ₹5,000 refund for a cancelled order.|मुझे रद्द किए गए ऑर्डर के लिए ₹5,000 का रिफंड मिलना है।|ರದ್ದಾದ ಆರ್ಡರ್‌ಗೆ ನನಗೆ ₹5,000 ಮರುಪಾವತಿ ಬರಬೇಕು.'],
['AutoPay setup|ऑटोपे सेटअप|ಆಟೋಪೇ','Subscription|सदस्यता|ಚಂದಾದಾರಿಕೆ','repeat','purple',499,'StreamBox','streambox@demo',true,'I only want to pay ₹499 once for a trial.|मैं केवल एक बार ₹499 का भुगतान करना चाहता हूँ।|ನಾನು ಒಮ್ಮೆ ಮಾತ್ರ ₹499 ಪಾವತಿಸಬೇಕು.'],
['Money transfer|पैसे भेजना|ಹಣ ಕಳುಹಿಸಿ','Transfer|ट्रांसफ़र|ವರ್ಗಾವಣೆ','person','orange',800,'Rohan Rao','rohan@demo',false,'I want to send ₹800 to Priya for the train tickets.|मुझे प्रिया को ₹800 भेजने हैं।|ನಾನು ಪ್ರಿಯಾಗೆ ₹800 ಕಳುಹಿಸಬೇಕು.'],
['Café payment|कैफ़े भुगतान|ಕೆಫೆ ಪಾವತಿ','Café|कैफ़े|ಕೆಫೆ','cup','teal',350,'Blue Bean Cafe','bluebean@demo',false,'I want to pay ₹350 to Blue Bean Cafe for lunch.|मुझे Blue Bean Cafe को ₹350 देने हैं।|ನಾನು Blue Bean Cafe ಗೆ ₹350 ಪಾವತಿಸಬೇಕು.']]
const labels=()=>[tr('Receive money|पैसे पाना|ಹಣ ಪಡೆಯುವುದು'),tr('Pay once|एक बार भुगतान|ಒಮ್ಮೆ ಪಾವತಿ'),tr('Pay monthly|हर महीने भुगतान|ಮಾಸಿಕ ಪಾವತಿ'),tr('I’m not sure|मुझे नहीं पता|ಗೊತ್ತಿಲ್ಲ')]
const reset=()=>tr('Reset|रीसेट|ಮರುಹೊಂದಿಸಿ'), help=()=>tr('How it works|यह कैसे काम करता है|ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ'), report=()=>tr('Report fraud|धोखाधड़ी की शिकायत|ವಂಚನೆ ವರದಿ'), edit=()=>tr('Edit|बदलें|ಬದಲಿಸಿ'), freq=()=>tr('Payment type|भुगतान का प्रकार|ಪಾವತಿ ವಿಧ'),type=m=>m?tr('Monthly AutoPay|मासिक ऑटोपे|ಮಾಸಿಕ ಆಟೋಪೇ'):tr('One-time|एक बार|ಒಮ್ಮೆ'),sim=()=>tr('Simulation only. No real money moves.|केवल डेमो। असली पैसे नहीं भेजे जाते।|ಇದು ಡೆಮೊ ಮಾತ್ರ. ನಿಜವಾದ ಹಣ ವರ್ಗಾವಣೆಯಾಗುವುದಿಲ್ಲ.')
function init(){
 $('.logomark').innerHTML='<svg viewBox="0 0 36 40" aria-hidden="true"><path d="M18 0Q27 5 34 6V17Q34 31 18 40Q2 31 2 17V6Q9 5 18 0Z" fill="#066aea"/><path d="M18 0Q27 5 34 6V17Q34 31 18 40Z" fill="#0647bf"/><path d="M18 0L2 6V17L18 8 34 17V6Z" fill="#10c5f3"/><path d="M10 19L16 25 26 14" fill="none" stroke="white" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 $('.demo').textContent=tr('Demo mode|डेमो|ಡೆಮೊ')
 $('#globe').innerHTML=icon('globe');$('#chev').innerHTML=icon('chev')
 $('#how').innerHTML=icon('help')+'<span>'+help()+'</span>';$('#how').ariaLabel=help()
 $('h1').textContent=tr('Check a payment|भुगतान जाँचें|ಪಾವತಿ ಪರಿಶೀಲಿಸಿ')
 $('.hero p').textContent=tr('See if a UPI request matches what you intend to do.|देखें कि यह UPI अनुरोध आपके इरादे से मेल खाता है या नहीं।|ಈ UPI ವಿನಂತಿ ನಿಮ್ಮ ಉದ್ದೇಶಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆಯೇ ನೋಡಿ.')
 $('footer').innerHTML='<span>Paytm Kavach · '+tr('Independent hackathon prototype|स्वतंत्र हैकथॉन प्रोटोटाइप|ಸ್ವತಂತ್ರ ಹ್ಯಾಕಥಾನ್ ಮಾದರಿ')+'</span><button onclick="reporting()">'+icon('flag')+report()+'</button>'
}
function choose(i){
 stop();sel=i;custom=false;let [,,,,amount,name,id,monthly,t]=scenarios[i];req={amount,name,id,monthly};text=tr(t);view='form';answer=null;draw()
 if(innerWidth<=760&&scrollY>120)$('#receipt').scrollIntoView({block:'start'})
}
function draw(){
 $('#receipt').innerHTML='<svg class="wave" viewBox="0 0 400 360" preserveAspectRatio="none" fill="none">'+Array.from({length:35},(_,i)=>'<path d="M'+(90+i*6)+' -70 C 690 '+(190-i*6)+' '+(55+i*6)+' '+(220+i*4)+' 460 '+(390-i*4)+'" stroke="#54bfff" opacity=".32" stroke-width=".8"/>').join('')+'</svg><div class="row"><h2>'+icon('pay')+tr('UPI request|UPI अनुरोध|UPI ವಿನಂತಿ')+'</h2><button id="edit" onclick="editRequest()">'+icon('edit')+edit()+'</button></div><div class="sum"><span>'+tr('Payment amount|भुगतान राशि|ಪಾವತಿ ಮೊತ್ತ')+'</span><strong>'+money(req.amount)+'</strong></div><div class="person"><span class="face">'+icon(sel===0||sel===2?'person':'store')+'</span><div><b>'+esc(req.name)+'</b><small>'+esc(req.id)+'</small></div></div><div class="meta"><div class="row"><span>'+tr('Direction|दिशा|ದಿಕ್ಕು')+'</span><b>'+icon('out')+tr('Money out|पैसे भेजना|ಹಣ ಹೋಗುತ್ತದೆ')+'</b></div><div class="row"><span>'+freq()+'</span><b>'+type(req.monthly)+'</b></div></div>'
 $('#scenarios').innerHTML='<div class="shead"><h2>'+tr('Try a scenario|उदाहरण आज़माएँ|ಉದಾಹರಣೆ ಆಯ್ಕೆ ಮಾಡಿ')+'</h2><button class="link" onclick="choose(0)">'+icon('reset')+reset()+'</button></div><div class="cases">'+scenarios.map(([title,sub,ic,c,amt,n],i)=>'<button class="case" aria-pressed="'+(i===sel&&!custom)+'" onclick="choose('+i+')"><span class="tile '+c+'">'+icon(ic)+'</span><span><b>'+tr(title)+'</b><small>'+money(amt)+' · '+(i===3?'Blue Bean':n.split(' ')[0])+'</small></span>'+(i===sel&&!custom?'<span class="picked"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="currentColor"/><path d="M5 10l3 3 7-7" stroke="white" fill="none" stroke-width="2"/></svg></span>':'')+'</button>').join('')+'</div>'
 if(view==='form')form();else result()
}
function form(){
 $('#check').innerHTML='<h2><label for="why">'+tr('What are you trying to do?|आप क्या करना चाहते हैं?|ನೀವು ಏನು ಮಾಡಲು ಬಯಸುತ್ತೀರಿ?')+'</label></h2><p>'+tr('Describe it in your own words or paste a message.|अपने शब्दों में लिखें या संदेश पेस्ट करें।|ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಬರೆಯಿರಿ ಅಥವಾ ಸಂದೇಶವನ್ನು ಅಂಟಿಸಿ.')+'</p><div class="field"><textarea id="why" maxlength="500" rows="3" placeholder="'+tr('Use a sample. Never enter a PIN or OTP.|उदाहरण लिखें। PIN या OTP न लिखें।|ಉದಾಹರಣೆ ಬಳಸಿ. PIN ಅಥವಾ OTP ಬೇಡ.')+'"></textarea><div class="row"><button id="speak" class="mic" onclick="voice()">'+icon('mic')+tr('Speak|बोलें|ಮಾತನಾಡಿ')+'</button><button id="clear">'+tr('Clear|हटाएँ|ಅಳಿಸಿ')+'</button></div></div><div class="warn" role="status" hidden></div><button class="primary" id="run" onclick="run()">'+icon('shield')+tr('Check payment|भुगतान जाँचें|ಪಾವತಿ ಪರಿಶೀಲಿಸಿ')+'</button><div class="note">'+icon('lock')+sim()+'</div>'
 const area=$('#why');area.value=text
 area.oninput=()=>{text=area.value;$('#run').disabled=!text.trim();$('.warn').hidden=true;answer=null}
 $('#clear').onclick=()=>{stop();area.value='';area.oninput();area.focus()};$('#run').disabled=!text.trim()
}
function run(){
 stop()
 if(!text.trim())return
 if(/(?:otp|pin|पासवर्ड|पिन|ಒಟಿಪಿ|ಪಿನ್|password|cvv)\D{0,12}\d{3,}|\d{9,}/i.test(text)){warning(tr('Remove personal numbers and codes. Use sample data only.|निजी नंबर और कोड हटाएँ।|ಖಾಸಗಿ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಕೋಡ್‌ಗಳನ್ನು ತೆಗೆದುಹಾಕಿ.'));return}
 view='result';result();focusPanel()
}
function focusPanel(){let title=$('#check h2');title.tabIndex=-1;title.focus({preventScroll:true});if(innerWidth<=760)$('#check').scrollIntoView({block:'start'})}
function back(){answer=null;view='form';form();$('#why').focus({preventScroll:true})}
function result(){
 const r=inspect(text,req,answer),amt=money(req.amount),want=money(r.amount),name=esc(req.name),target=esc(r.target.includes('@')?r.target:r.target.replace(/\b[a-z]/g,c=>c.toUpperCase()))
 const lines={
 direction:L('You expect money in. This request would send '+amt+' to '+name+'.','आप पैसे पाना चाहते हैं। इस अनुरोध से '+name+' को '+amt+' भेजे जाएँगे।','ನೀವು ಹಣ ಪಡೆಯಲು ಬಯಸುತ್ತೀರಿ. ಈ ವಿನಂತಿ '+name+' ಅವರಿಗೆ '+amt+' ಕಳುಹಿಸುತ್ತದೆ.'),
 frequency:req.monthly?L('You described a single payment. This would allow '+amt+' every month.','आप एक बार भुगतान चाहते हैं। यह हर महीने '+amt+' की अनुमति देगा।','ನೀವು ಒಮ್ಮೆ ಮಾತ್ರ ಪಾವತಿಸಲು ಬಯಸುತ್ತೀರಿ. ಇದು ಪ್ರತಿ ತಿಂಗಳು '+amt+' ಪಾವತಿಗೆ ಅನುಮತಿ ನೀಡುತ್ತದೆ.'):tr('You expected a subscription. This is a single payment.|आप मासिक भुगतान चाहते हैं। यह एक बार का भुगतान है।|ನೀವು ಮಾಸಿಕ ಪಾವತಿ ಬಯಸಿದ್ದೀರಿ. ಇದು ಒಮ್ಮೆ ಮಾತ್ರ.'),
 period:tr('This request repeats monthly. Verify the interval.|यह अनुरोध हर महीने दोहराया जाएगा।|ಇದು ಪ್ರತಿ ತಿಂಗಳು ಮರುಕಳಿಸುತ್ತದೆ.'),
 amount:L('You mentioned '+want+'. The request is for '+amt+'.','आपने '+want+' कहा। अनुरोध '+amt+' का है।','ನೀವು ಹೇಳಿದ್ದು '+want+'. ವಿನಂತಿ '+amt+'.'),
 recipient:L('You mentioned “'+target+'”. The payee is '+name+' ('+esc(req.id)+').','आपने “'+target+'” कहा। भुगतान '+name+' को जाएगा।','ನೀವು “'+target+'” ಎಂದಿದ್ದೀರಿ. ಹಣ '+name+' ಅವರಿಗೆ ಹೋಗುತ್ತದೆ.'),
 pressure:tr('The message contains a possible pressure or verification cue. Never share a PIN or OTP.|संदेश में दबाव या सत्यापन का संकेत है। PIN या OTP साझा न करें।|ಸಂದೇಶದಲ್ಲಿ ಒತ್ತಡ ಅಥವಾ ಪರಿಶೀಲನೆಯ ಸೂಚನೆ ಇದೆ. PIN ಅಥವಾ OTP ಹಂಚಬೇಡಿ.'),
 conflict:tr('Your message may conflict with this choice. Verify independently.|संदेश और विकल्प अलग हो सकते हैं। अलग से जाँचें।|ಸಂದೇಶ ಮತ್ತು ಆಯ್ಕೆ ಹೊಂದದಿರಬಹುದು. ಪ್ರತ್ಯೇಕವಾಗಿ ಪರಿಶೀಲಿಸಿ.'),
 numbers:tr('Several numbers appear in your message. Check the amount separately.|संदेश में कई संख्याएँ हैं। राशि की जाँच करें।|ಸಂದೇಶದಲ್ಲಿ ಹಲವು ಸಂಖ್ಯೆಗಳಿವೆ. ಮೊತ್ತ ಪರಿಶೀಲಿಸಿ.')}
 const issue=r.issues.length>0,unsure=r.intent===3
 const title=r.ask?tr('Are you sending or receiving money?|आप पैसे भेज रहे हैं या ले रहे हैं?|ಹಣ ಕಳುಹಿಸುತ್ತೀರಾ ಅಥವಾ ಪಡೆಯುತ್ತೀರಾ?'):unsure?tr('Pause and verify|रुकें और जाँचें|ನಿಲ್ಲಿಸಿ ಪರಿಶೀಲಿಸಿ'):r.issues.includes('direction')?tr('Money would leave your account|आपके खाते से पैसे जाएँगे|ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೋಗುತ್ತದೆ'):issue?tr('Check before you continue|आगे बढ़ने से पहले जाँचें|ಮುಂದುವರಿಯುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ'):tr('Payment direction matches|भुगतान की दिशा मेल खाती है|ಪಾವತಿ ದಿಕ್ಕು ಹೊಂದಿದೆ')
 const head=(c,i,t)=>'<div class="result"><span class="tile '+c+'">'+icon(i)+'</span><h2>'+t+'</h2></div>'
 const change='<button class="secondary" onclick="back()">'+tr('Edit intent|इरादा बदलें|ಉದ್ದೇಶ ಬದಲಿಸಿ')+'</button>'
 const stopButton='<button class="primary" onclick="cancelDemo()">'+tr('Cancel request|अनुरोध रद्द करें|ವಿನಂತಿ ರದ್ದುಮಾಡಿ')+'</button>'
 if(r.ask){
 $('#check').innerHTML=head('orange','help',title)+'<p>'+tr('I couldn’t establish your intent. Choose what you expect.|आपका इरादा स्पष्ट नहीं है। एक विकल्प चुनें।|ನಿಮ್ಮ ಉದ್ದೇಶ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ಆಯ್ಕೆ ಮಾಡಿ.')+'</p>'+(r.issues.includes('pressure')?'<div class="warn">'+lines.pressure+'</div>':'')+'<div class="question">'+labels().map((s,i)=>'<button class="secondary" onclick="answer='+i+';result();focusPanel()">'+s+'</button>').join('')+'</div><button class="link" onclick="back()">'+edit()+'</button>';return
 }
 let desc=r.issues.map(k=>'<div>'+lines[k]+'</div>').join('')
 if(unsure)desc+='<div>'+tr('You’re unsure why this request was sent. Leave it unapproved.|अनुरोध स्पष्ट नहीं है। स्वीकृति न दें।|ವಿನಂತಿ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ಅನುಮೋದಿಸಬೇಡಿ.')+'</div>'
 if(!issue&&!unsure)desc=type(req.monthly)+' · '+amt+' · '+name+'<div>'+(!r.match?tr('Confirm the recipient yourself.|प्राप्तकर्ता की जाँच करें।|ಸ್ವೀಕರಿಸುವವರನ್ನು ಪರಿಶೀಲಿಸಿ.')+' ':'')+(r.amount==null?tr('Amount not specified in your message.|संदेश में राशि नहीं है।|ಸಂದೇಶದಲ್ಲಿ ಮೊತ್ತ ಇಲ್ಲ.'):'')+'</div>'
 const next=r.intent===0?tr('You don’t need to enter a UPI PIN to receive a refund. Contact the seller through its official app.|रिफंड पाने के लिए UPI PIN नहीं चाहिए। विक्रेता के आधिकारिक ऐप से संपर्क करें।|ಮರುಪಾವತಿ ಪಡೆಯಲು UPI PIN ಅಗತ್ಯವಿಲ್ಲ. ಮಾರಾಟಗಾರರ ಅಧಿಕೃತ ಆ್ಯಪ್ ಬಳಸಿ.'):issue||unsure?tr('Pause here. Contact the payee using a number you already trust.|रुकें। पहले से विश्वसनीय नंबर पर संपर्क करें।|ನಿಲ್ಲಿಸಿ. ವಿಶ್ವಾಸಾರ್ಹ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ.'):tr('This doesn’t verify the payee or rule out fraud. Confirm the details independently.|यह पहचान या सुरक्षा का प्रमाण नहीं है। विवरण स्वयं जाँचें।|ಇದು ಗುರುತು ಅಥವಾ ಸುರಕ್ಷತೆಯ ಭರವಸೆ ಅಲ್ಲ. ವಿವರ ಪರಿಶೀಲಿಸಿ.')
 $('#check').innerHTML=head(issue||unsure?'red':'blue',issue||unsure?'warn':'info',title)+'<div class="mini" style="justify-content:start">'+(answer==null?tr('Detected intent|अनुमानित इरादा|ಗುರುತಿಸಿದ ಉದ್ದೇಶ'):tr('Your choice|आपकी पसंद|ನಿಮ್ಮ ಆಯ್ಕೆ'))+' · <b>'+labels()[r.intent]+'</b></div><div class="info '+(issue||unsure?'danger':'')+'">'+desc+'</div><p>'+next+'</p><div class="btns">'+change+(issue||unsure?stopButton:'<button class="primary" onclick="cancelDemo(true)">'+tr('Finish review|समीक्षा पूरी करें|ಪರಿಶೀಲನೆ ಮುಗಿಸಿ')+'</button>')+'</div><button class="link more" onclick="reporting()">'+report()+'</button>'
}
function cancelDemo(done=false){
 view='done'
 $('#check').innerHTML='<div class="result"><span class="tile teal">'+icon('check')+'</span><h2>'+(done?tr('Review complete|समीक्षा पूरी हुई|ಪರಿಶೀಲನೆ ಪೂರ್ಣಗೊಂಡಿದೆ'):tr('Demo request cancelled|डेमो अनुरोध रद्द हुआ|ಡೆಮೊ ವಿನಂತಿ ರದ್ದಾಗಿದೆ'))+'</h2></div><p>'+sim()+'</p><button class="primary" onclick="choose((sel+1)%4)">'+tr('Next scenario|अगला उदाहरण|ಮುಂದಿನ ಉದಾಹರಣೆ')+'</button><button class="link more" onclick="choose(sel)">'+tr('Try again|फिर कोशिश करें|ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ')+'</button>'
 focusPanel()
}
function modal(title,body){
 stop()
 $('#contents').innerHTML='<div class="row"><h2 id="dia">'+title+'</h2><button class="x" aria-label="Close" onclick="closeDialog()">'+icon('close')+'</button></div>'+body
 $('dialog').setAttribute('aria-labelledby','dia');$('dialog').showModal()
}
function closeDialog(){$('dialog').close()}
function editRequest(){
 modal(tr('Edit UPI request|UPI अनुरोध बदलें|UPI ವಿನಂತಿ ಬದಲಿಸಿ'),'<p>'+tr('Use fictional details. This demo models outgoing requests only.|काल्पनिक विवरण भरें। केवल पैसे भेजने का डेमो है।|ಕಾಲ್ಪನಿಕ ವಿವರಗಳನ್ನು ಬಳಸಿ. ಹಣ ಕಳುಹಿಸುವ ಡೆಮೊ ಮಾತ್ರ.')+'</p><form id="editForm"><label>'+tr('Amount (₹)|राशि (₹)|ಮೊತ್ತ (₹)')+'<input name="amt" type="number" required min="0.01" max="9999999" step=".01" value="'+req.amount+'"></label><label>'+tr('Payee name|प्राप्तकर्ता|ಸ್ವೀಕರಿಸುವವರು')+'<input name="payee" required maxlength="34" value="'+esc(req.name)+'"></label><label>'+tr('Demo UPI ID|डेमो UPI ID|ಡೆಮೊ UPI ID')+'<input name="upi" required maxlength="42" pattern="[A-Za-z0-9._\\-]+@demo" title="name@demo" value="'+esc(req.id)+'"></label><label>'+freq()+'<select name="monthly"><option value="0">'+type(false)+'</option><option value="1" '+(req.monthly?'selected':'')+'>'+type(true)+'</option></select></label><button class="primary">'+tr('Update request|अनुरोध बदलें|ವಿನಂತಿ ನವೀಕರಿಸಿ')+'</button></form>')
 const f=$('#editForm');f.payee.oninput=()=>f.payee.setCustomValidity(f.payee.value.trim()?'':'Enter a name')
 f.onsubmit=e=>{e.preventDefault();req={amount:Number(f.amt.value),name:f.payee.value.trim(),id:f.upi.value,monthly:f.monthly.value==='1'};custom=true;answer=null;view='form';closeDialog();draw()}
}
function reporting(){
 modal(report(),'<p>'+tr('If you lost money in India, call the national financial cyber fraud helpline at <b>1930</b> immediately and notify your bank through its official support channel.|भारत में वित्तीय धोखाधड़ी पर तुरंत <b>1930</b> पर कॉल करें और अपने बैंक को आधिकारिक माध्यम से सूचित करें।|ಭಾರತದಲ್ಲಿ ಹಣ ಕಳೆದುಕೊಂಡರೆ ತಕ್ಷಣ <b>1930</b> ಗೆ ಕರೆ ಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಬ್ಯಾಂಕ್‌ಗೆ ಅಧಿಕೃತವಾಗಿ ತಿಳಿಸಿ.')+'</p><p>'+tr('Keep the transaction reference and any messages. This demo has not filed a report.|लेनदेन का संदर्भ और संदेश सुरक्षित रखें। डेमो से रिपोर्ट नहीं हुई है।|ವಹಿವಾಟಿನ ಉಲ್ಲೇಖ ಮತ್ತು ಸಂದೇಶಗಳನ್ನು ಉಳಿಸಿ. ಡೆಮೊ ವರದಿ ಸಲ್ಲಿಸುವುದಿಲ್ಲ.')+'</p><a href="https://cybercrime.gov.in/" rel="noopener noreferrer" target="_blank">cybercrime.gov.in</a>')
}
function about(){
 modal(help(),'<p>'+sim()+'</p><ol><li>'+tr('Choose a fictional request or edit its details.|डेमो अनुरोध चुनें या बदलें।|ಡೆಮೊ ವಿನಂತಿ ಆಯ್ಕೆ ಮಾಡಿ ಅಥವಾ ಬದಲಿಸಿ.')+'</li><li>'+tr('Describe your goal in English, Hindi or Kannada. Use sample data only. Never enter a PIN or OTP.|अपना इरादा अंग्रेज़ी, हिन्दी या कन्नड़ में लिखें। केवल उदाहरण दें। PIN या OTP न लिखें।|ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಅಥವಾ ಕನ್ನಡದಲ್ಲಿ ನಿಮ್ಮ ಉದ್ದೇಶ ತಿಳಿಸಿ. ಮಾದರಿ ಡೇಟಾ ಮಾತ್ರ ಬಳಸಿ. PIN ಅಥವಾ OTP ಬೇಡ.')+'</li><li>'+tr('Kavach compares your intent to the request. If anything is unclear, pause and verify independently.|कवच आपके इरादे की अनुरोध से तुलना करता है। संदेह हो तो अलग से जाँचें।|ಕವಚ ಉದ್ದೇಶ ಮತ್ತು ವಿನಂತಿಯನ್ನು ಹೋಲಿಸುತ್ತದೆ. ಸಂದೇಹವಿದ್ದರೆ ಪ್ರತ್ಯೇಕವಾಗಿ ಪರಿಶೀಲಿಸಿ.')+'</li></ol><details><summary>'+tr('Model and privacy|मॉडल और गोपनीयता|ಮಾದರಿ ಮತ್ತು ಗೌಪ್ಯತೆ')+'</summary><p>'+L('A local logistic regression model trained on '+trained.samples+' example phrases estimates intent from character patterns. Rules compare amounts, frequency and some explicit names or IDs. Typos, translations and complex instructions can cause errors. Typed text stays in this tab. Voice may use your browser’s online transcription service.','स्थानीय मॉडल इरादे का अनुमान लगाता है। नियम राशि, आवृत्ति और कुछ नाम जाँचते हैं। त्रुटियाँ संभव हैं। टाइप किया पाठ यहीं रहता है। आवाज़ ब्राउज़र की ऑनलाइन सेवा इस्तेमाल कर सकती है।','ಸ್ಥಳೀಯ ಮಾದರಿ ಉದ್ದೇಶ ಅಂದಾಜಿಸುತ್ತದೆ. ನಿಯಮಗಳು ಮೊತ್ತ, ಅವಧಿ ಮತ್ತು ಕೆಲವು ಹೆಸರುಗಳನ್ನು ಹೋಲಿಸುತ್ತವೆ. ತಪ್ಪುಗಳಾಗಬಹುದು. ಟೈಪ್ ಮಾಡಿದ ಪಠ್ಯ ಇಲ್ಲೇ ಇರುತ್ತದೆ. ಧ್ವನಿ ಬ್ರೌಸರ್‌ನ ಆನ್‌ಲೈನ್ ಸೇವೆ ಬಳಸಬಹುದು.')+'</p></details><p>'+tr('Independent prototype. No connection to Paytm, a bank or UPI.|स्वतंत्र डेमो। Paytm, बैंक या UPI से जुड़ा नहीं है।|ಸ್ವತಂತ್ರ ಮಾದರಿ. Paytm, ಬ್ಯಾಂಕ್ ಅಥವಾ UPI ಸಂಪರ್ಕವಿಲ್ಲ.')+'</p>')
}
function warning(s){if($('.warn')){$('.warn').hidden=false;$('.warn').textContent=s}}
function stop(){if(recording){const a=recording;recording=null;a.abort();if($('#speak'))$('#speak').innerHTML=icon('mic')+tr('Speak|बोलें|ಮಾತನಾಡಿ')}}
function voice(){
 if(recording){stop();return}
 const C=window.SpeechRecognition||window.webkitSpeechRecognition
 const unavailable=tr('Voice is unavailable here. Type your example instead.|आवाज़ उपलब्ध नहीं है। टाइप करें।|ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ಟೈಪ್ ಮಾಡಿ.')
 if(!C){warning(unavailable);return}
 modal(tr('Use voice input?|आवाज़ से बोलें?|ಧ್ವನಿ ಬಳಸಬೇಕೇ?'),'<p>'+tr('Your browser may send audio to its speech service. Use a fictional example only. Your transcript will replace the current text.|ब्राउज़र ऑडियो अपनी सेवा को भेज सकता है। काल्पनिक उदाहरण ही बोलें। नया पाठ पुराने को बदलेगा।|ಬ್ರೌಸರ್ ಧ್ವನಿಯನ್ನು ತನ್ನ ಸೇವೆಗೆ ಕಳುಹಿಸಬಹುದು. ಕಾಲ್ಪನಿಕ ಉದಾಹರಣೆ ಮಾತ್ರ ಹೇಳಿ. ಹೊಸ ಪಠ್ಯ ಹಳೆಯದನ್ನು ಬದಲಿಸುತ್ತದೆ.')+'</p><button class="primary" id="listen">'+tr('Start listening|बोलना शुरू करें|ಪ್ರಾರಂಭಿಸಿ')+'</button>')
 $('#listen').onclick=()=>{closeDialog();const a=recording=new C();a.lang=['en-IN','hi-IN','kn-IN'][lang];$('#speak').textContent=tr('Stop listening|रोकें|ನಿಲ್ಲಿಸಿ');$('.warn').hidden=true
 a.onresult=e=>{if(recording!==a)return;$('#why').value=e.results[0][0].transcript.slice(0,500);$('#why').oninput()}
 a.onerror=()=>{if(recording===a)warning(unavailable)}
 a.onend=()=>{if(recording===a)stop()}
 try{a.start()}catch{stop();warning(unavailable)}}
}
$('#language').value='0'
$('#how').onclick=about
$('#language').onchange=e=>{stop();const preset=text===tr(scenarios[sel][8]);lang=Number(e.target.value);document.documentElement.lang=['en','hi','kn'][lang];if(preset)text=tr(scenarios[sel][8]);init();if(view==='done')view='form';draw()}
init();choose(0)
