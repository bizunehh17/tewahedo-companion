(()=>{'use strict';
const policy={freeGroups:1,freeLessons:2,monthlyPriceCents:599,currency:'USD',restrictedCourses:['fidel','amharic-beginner'],premiumModes:['words','reading','grammar','audio','fsi']};
const groupAllowed=i=>Number.isInteger(i)&&i>=0&&i<policy.freeGroups;
const lessonAllowed=(id,i)=>!policy.restrictedCourses.includes(id)||(Number.isInteger(i)&&i>=0&&i<policy.freeLessons);
const modeAllowed=mode=>!policy.premiumModes.includes(mode);
if(typeof module!=='undefined'&&module.exports){module.exports={policy,groupAllowed,lessonAllowed,modeAllowed};return;}
function panel(root){const box=document.createElement('section');box.className='card hb-membership';const add=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;box.append(el);return el;};add('small','HIBRE ACADEMY PLUS · አባልነት');add('h2','Continue your Amharic learning');add('p','Your free preview includes 28 Fidel characters, practice exercises and the first two lessons of each introductory Amharic course, and six sample games. Full academy access will require an account and subscription.');add('h3','Introductory membership: $5.99/month (USD)');add('p','Future pricing may change with advance notice.');add('p','Account access is separate from Academy Plus billing. No payment is collected.');for(const [label,mode] of [['Sign in · ግባ','signin'],['Sign up · መለያ ፍጠር','signup']]){const account=add('button',label);account.type='button';account.onclick=()=>window.hibreAccount?.open(mode);}const back=add('button','Return to free preview');back.type='button';back.onclick=()=>{window.openAppSection?.('language-academy');window.openInteractiveAcademy?.('fidel');};root.append(box);}
window.hibreMembership={policy,groupAllowed,lessonAllowed,modeAllowed,panel};
})();
