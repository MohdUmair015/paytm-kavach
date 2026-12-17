function infer(text){
 const s=' '+text.toLowerCase().normalize('NFC').replace(/[₹\d.,!?।]+/gu,' ').replace(/\s+/gu,' ').trim()+' ';
 const counts=new Set(),score=[0,0,0,0];let sum=0;
 for(let n=2;n<=5;n++)for(let i=0;i<=s.length-n;i++){
  const key=s.slice(i,i+n), row=trained.features[key];
  if(!Array.isArray(row)||counts.has(key))continue;
  counts.add(key);sum+=row[0]**2;
  for(let j=0;j<4;j++)score[j]+=row[0]*row[j+1];
 }
 const logits=score.map((x,i)=>Math.exp(x/Math.sqrt(sum||1)+trained.bias[i])), best=Math.max(...logits);
 const confidence=best/logits.reduce((a,b)=>a+b,0);
 return confidence<.53||counts.size<4?3:logits.indexOf(best)
}
function inspect(raw,req,answer){
 let t=raw.normalize('NFC').toLowerCase().replace(/[०-९೦-೯]/g,c=>String(c.charCodeAt(0)-(c<'೦'?2406:3302))).replace(/(\d),(?=\d)/g,'$1');
 const cleaned=t.replace(/[a-z0-9._-]+@[a-z0-9.-]+/g,' ');
 const classified=infer(cleaned);
 let intent=answer??classified;
 const one=/\b(only once|pay once|one[- ]?time|single payment|just once|once only|just one month|ek baar)\b|एक बार|ಒಮ್ಮೆ/.test(t);
 const recurring=/\b(monthly|every month|each month|recurring|autopay|auto[- ]debit|har mahine)\b|हर महीने|मासिक|ಪ್ರತಿ ತಿಂಗಳು|ಮಾಸಿಕ/.test(t);
 const neg=/\b(cancel|stop|do not|don't|never|not|no|unsure|nahi|disable|unsubscribe|revoke|didn't|avoid|without)\b|नहीं|मत |रद्द(?! किए| हुए)|ಬೇಡ|ರದ್ದು|ಇಲ್ಲ/.test(t);
 const tricky=/\b(otp|pin|password|screen share|remote access|gift card|urgent|immediately|block your|kyc|verification fee|processing fee|release fee)\b|ओटीपी|पिन|ಪಿನ್|ಒಟಿಪಿ/.test(t);
 const credit=/\b(refund|cashback|reward|receive|prize|winnings|get paid|money back|milna|milenge)\b|रिफंड|मिलना|मिलेंगे|ಹಣ ಬರ|ರಿಫಂಡ್|ಮರುಪಾವತಿ/.test(t);
 const ambiguous=neg||credit&&classified===1||one&&recurring||credit&&/\b(pay|send|transfer|sending|paying)\b/.test(t);
 if(answer==null&&ambiguous)intent=3;
 const nums=[...cleaned.matchAll(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(k\b|lakh\b|thousand\b|हजार|ಸಾವಿರ)?/g)].map(m=>Number(m[1])*(m[2]==='lakh'?100000:m[2]?1000:1));
 let target='';
 const names=t.replace(/\b(?:pay|paying|send|sending|transfer|transferring)\s+(?:money|cash|funds|rs\.?\s*[\d,.]+|₹?[\d,.]+)\s+to\s+/g,'to ').replace(/\bto (?=send|pay|transfer|give)/g,'').match(/\b(?:to|paying|pay|send)\s+(?:₹?[\d.]+\s+(?:to\s+)?)?([a-z][a-z.'-]*(?: [a-z][a-z.'-]*){0,3})/i);
 if(names){let v=names[1].replace(/^to /,'').split(/\s+(?:for|from|at|via|to|in|once|today|only|every|using|on|with|by|now|a|just|each|this|monthly)\b/)[0].trim().replace(/[.]+$/,'');
 if(!/^(my|me|you|a|an|the|pay|make|buy|transfer|give|send|receive|get|collect|set|money|this|that|for|once|just|someone|him|her|them|monthly|only|every|one|back|rent|bill|fees|rs|inr|rupees|lunch|dinner|groceries|cash|friend|food|shop|today|now|online|by|using|via|auto|with|each|do|start|subscribe|allow|renew|complete|verify|confirm|know|check|claim|enter|scan|accept|cancel|say|use|go|return|be)\b/.test(v))target=v;}
 let explicit=t.match(/(?:^|\s)([a-z0-9._-]+@[a-z0-9.-]+)/i);
 let local=t.match(/(?:^|\s)([\p{L}\p{M}]+)\s+को\s/u)||t.match(/(?:^|\s)([\p{L}\p{M}]+?)ಗೆ\s/u);
 if(local&&!['ನನ','ನಾನು','ನಿಮ','ಅವರ','ಅವನಿ','ನನಗೆ'].includes(local[1]))target=local[1];
 if(t.includes(req.name.toLowerCase()+' को')||t.includes(req.name.toLowerCase()+' ಗೆ'))target=req.name.toLowerCase();
 if(explicit)target=explicit[1].replace(/\.$/,'');
 const issues=[];
 if(tricky)issues.push('pressure');
 if(intent===0)issues.push('direction');
 if(intent===1&&req.monthly||intent===2&&!req.monthly)issues.push('frequency');
 if(intent===2&&req.monthly&&/weekly|annual|yearly|daily|every week|every day|हर साल|ಪ್ರತಿ ವರ್ಷ/.test(t))issues.push('period');
 if(nums.length===1&&nums[0]!==Number(req.amount))issues.push('amount');
 const match=target&&(target.includes('@')?target===req.id.toLowerCase():target===req.name.toLowerCase());
 if(target&&!match&&intent!==0)issues.push('recipient');
 if((neg||credit&&intent!==0||one&&recurring)&&answer!=null)issues.push('conflict');
 if(nums.length>1)issues.push('numbers');
 return {intent,classified,issues,amount:nums.length===1?nums[0]:null,target,match,ask:intent===3&&answer==null}
}
