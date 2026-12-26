(()=>{
'use strict';
const key='project155-local-v1', $=id=>document.getElementById(id);
const fresh=()=>({week:1,day:'Tuesday',weights:[15,20,30,40,50,60],logs:{},daily:{},dates:{},versions:{},schedule:{}});
let s;try{s={...fresh(),...JSON.parse(localStorage.getItem(key)||'{}')}}catch{s=fresh()}
let baseline=JSON.parse(JSON.stringify(s));
const save=()=>{try{for(const group of ['logs','daily','dates','schedule'])for(const k of Object.keys(s[group]||{})){if(JSON.stringify(s[group][k])!==JSON.stringify(baseline[group]?.[k]))s.versions[group+'|'+k]=Date.now()}baseline=JSON.parse(JSON.stringify(s));localStorage.setItem(key,JSON.stringify(s));$('p155status').textContent='Saved locally · cloud pending';window.p155CloudSave?.();refreshCoaches();if(!$('p155progress').hidden)progress()}catch{$('p155status').textContent='Save failed — export a backup now'}};
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const plus=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const slot=d=>d==='Sunday home'?'Sunday':d;
function activeWeek(){const start=s.schedule?.start;if(!start)return 1;let w=1;const rr=records();for(let i=0;i<5300&&plus(start,7*(i+1))<=today()&&w<52;i++){const a=plus(start,7*i),b=plus(a,7);if(rr.some(r=>r.week===w&&r.date>=a&&r.date<b&&["Tuesday","Thursday","Saturday","Sunday"].includes(slot(r.day))))w++;}return w;}
// Use the device's local weekday, not the next unfinished strength session.
let openedDate='', followCurrent=true;
const localWeekday=()=>new Date().toLocaleDateString('en-US',{weekday:'long'});
function openCurrent(){
  openedDate=today();followCurrent=true;s.week=activeWeek();
  const day=localWeekday();
  // Reopen an already logged Sunday home workout rather than a blank gym variant.
  s.day=day==='Sunday'&&records().some(r=>r.week===s.week&&r.day==='Sunday home'&&r.date===openedDate)?'Sunday home':day;
  $('p155sessiondate').value=openedDate;
  $('p155date').value=openedDate;
  render();daily();
}
function refreshOnNewDay(){if(!document.hidden&&openedDate!==today())openCurrent();}
document.addEventListener('visibilitychange',refreshOnNewDay);
window.addEventListener('pageshow',refreshOnNewDay);
window.addEventListener('focus',refreshOnNewDay);
window.p155CurrentWeek=activeWeek;
window.p155OpenCurrent=openCurrent;
const ex=(name,load,kind='db',lo=8,hi=12)=>({name,load,kind,lo,hi});
const days={Tuesday:[ex('Flat DB Bench Press',40),ex('Chest-Supported DB Row',40),ex('Incline DB Bench Press',30),ex('Cable Lat Pulldown',null,'cable'),ex('Cable Lateral Raise',null,'cable',12,15),ex('EZ Bar Curl',20),ex('Cable Triceps Pushdown',null,'cable')],Thursday:[ex('Goblet Squat',40),ex('DB Romanian Deadlift',30),ex('Reverse Lunge',15),ex('DB Calf Raise',20,'db',15,20),ex('Dead Bug',null,'body',8,12),ex('Bird Dog',null,'body',8,12)],Saturday:[ex('Incline DB Bench Press',30),ex('Seated DB Shoulder Press',20),ex('Seated Cable Row',null,'cable'),ex('Push-Up',null,'body',10,15),ex('Cable Face Pull',null,'cable',12,15),ex('DB Hammer Curl',20),ex('Cable Triceps Extension',null,'cable')],Sunday:[ex('Leg Press',null,'machine'),ex('Seated Leg Curl',null,'machine'),ex('Leg Extension',null,'machine'),ex('Hip Thrust',null,'machine'),ex('Calf Raise',null,'machine',15,20),ex('Pallof Press',null,'cable',10,12)]};
// Phase prescriptions preserve exercise identifiers and historical records.
const phase=w=>w===1?['Rebuild',1900,45]:w<=12?['Progressive foundation',1950,75]:w<=24?['Hypertrophy',2150,100]:w<=36?['Strength and size',2250,125]:w<=48?['Advanced hypertrophy',2250,125]:['Consolidation',2200,150];
const recovery=w=>w>1&&w%6===0;
const count=w=>w===1||recovery(w)?2:3;
const bodySkill=e=>['Push-Up','Pull-Up'].includes(e.name);
const skill=(name)=>ex(name,null,'body',name==='Pull-Up'?1:8,name==='Pull-Up'?2:15);
// Keep existing exercises; add skill practice and targeted isolation.
days.Tuesday.unshift(skill('Pull-Up'));days.Tuesday.push(skill('Push-Up'));
days.Thursday.push(skill('Pull-Up'),skill('Push-Up'));
days.Saturday.unshift(skill('Pull-Up'));days.Saturday.push(ex('High-to-Low Cable Fly',null,'cable',12,15),ex('Incline DB Curl',15,'db',10,15));
const planFor=(w,d)=>{const list=d==='Sunday home'?days.Thursday.filter(e=>!bodySkill(e)):days[d]||[];return list.filter(e=>w>1||!['High-to-Low Cable Fly','Incline DB Curl'].includes(e.name)).map(e=>{let n=count(w),lo=e.lo,hi=e.hi;if(bodySkill(e)){n=w===1||recovery(w)?2:e.name==='Pull-Up'?(d==='Thursday'?4:5):3;lo=e.name==='Pull-Up'?1:d==='Thursday'?8:10;hi=e.name==='Pull-Up'?2:d==='Thursday'?10:d==='Saturday'?15:12;}else if(w>1&&!recovery(w)){if(['High-to-Low Cable Fly','Incline DB Curl'].includes(e.name))n=2;if(w>=13&&w<=48&&['Chest-Supported DB Row','Seated Leg Curl','DB Calf Raise','Cable Lateral Raise','Cable Triceps Pushdown'].includes(e.name))n=4;if(w>=25&&w<=36&&['Flat DB Bench Press','Incline DB Bench Press','Chest-Supported DB Row','Leg Press'].includes(e.name)){lo=6;hi=10;}if(w>=37&&w<=48&&['Cable Lateral Raise','Cable Face Pull','High-to-Low Cable Fly','Incline DB Curl'].includes(e.name)){lo=12;hi=20;}}if(d==='Thursday'&&bodySkill(e)&&w===1)n=1;return {...e,n,lo,hi};});};
const logKey=(w,d,e)=>`${w}|${d}|${e.name}`;
// Recommendations are derived from actual sets, never written back as completed work.
const dayRank=d=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].indexOf(slot(d));
const hasRir=x=>x.rir!==''&&x.rir!=null&&Number.isFinite(Number(x.rir));
const loadText=(x,e)=>e.kind==='body'?'bodyweight':x==null?'choose load':x+' lb';
// Muscle overlap is used for workload/readiness context, never as a load conversion.
const muscleMap={
 'Flat DB Bench Press':[['chest'],['front delts','triceps']],
 'Incline DB Bench Press':[['chest','front delts'],['triceps']],
 'Push-Up':[['chest'],['front delts','triceps']],
 'High-to-Low Cable Fly':[['chest'],[]],
 'Seated DB Shoulder Press':[['front delts','side delts'],['triceps']],
 'Cable Lateral Raise':[['side delts'],[]],
 'Cable Triceps Pushdown':[['triceps'],[]],
 'Cable Triceps Extension':[['triceps'],[]],
 'Pull-Up':[['lats'],['upper back','biceps','forearms']],
 'Cable Lat Pulldown':[['lats'],['upper back','biceps']],
 'Chest-Supported DB Row':[['upper back','lats'],['rear delts','biceps']],
 'Seated Cable Row':[['upper back','lats'],['rear delts','biceps']],
 'Cable Face Pull':[['rear delts','upper back'],[]],
 'EZ Bar Curl':[['biceps'],['forearms']],
 'DB Hammer Curl':[['biceps','forearms'],[]],
 'Incline DB Curl':[['biceps'],[]],
 'Goblet Squat':[['quads','glutes'],['core']],
 'Leg Press':[['quads','glutes'],[]],
 'Leg Extension':[['quads'],[]],
 'Reverse Lunge':[['quads','glutes'],['hamstrings','core']],
 'DB Romanian Deadlift':[['hamstrings','glutes'],['core','forearms']],
 'Seated Leg Curl':[['hamstrings'],[]],
 'Hip Thrust':[['glutes'],['hamstrings']],
 'DB Calf Raise':[['calves'],[]],
 'Calf Raise':[['calves'],[]],
 'Dead Bug':[['core'],[]],
 'Bird Dog':[['core'],['glutes']],
 'Pallof Press':[['core'],[]]
};
function relatedMuscles(a,b){
 const x=muscleMap[a],y=muscleMap[b];if(!x||!y)return [];
 // Shared muscle must be a prime mover in at least one movement.
 return [...new Set([...x[0].filter(m=>y.flat().includes(m)),...y[0].filter(m=>x.flat().includes(m))])];
}
const dayDiff=(a,b)=>(Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/86400000;
function relatedHistory(e,w,d,date){
 const current=logKey(w,d,e),cutoff=s.dates[current]||date||today(),order=planFor(w,d).map(x=>x.name),index=order.indexOf(e.name);
 const entries=Object.entries(s.logs).flatMap(([k,a])=>{
  const [ww,day,name]=k.split('|'),week=Number(ww),recordDate=s.dates[k]||'',muscles=relatedMuscles(e.name,name);
  if(k===current||name===e.name||!muscles.length||week<1||week>w||!Array.isArray(a))return [];
  const sameSlot=week===w&&day===d;
  const otherIndex=order.indexOf(name);
  const earlierInSession=sameSlot&&otherIndex>=0&&otherIndex<index;
  // Same-date results are used only for an earlier exercise in this selected session.
  // Other same-date sessions have no reliable time/order, so don't guess.
  const earlier=recordDate?(recordDate<cutoff||recordDate===cutoff&&earlierInSession):week<w||week===w&&dayRank(day)<dayRank(d)||earlierInSession;
  if(!earlier)return [];
  const rows=a.filter(valid);if(!rows.length)return [];
  return [{name,week,day,date:recordDate,muscles,rows,age:recordDate?dayDiff(cutoff,recordDate):null}];
 }).sort((a,b)=>a.date&&b.date?a.date.localeCompare(b.date)||a.week-b.week||dayRank(a.day)-dayRank(b.day):a.week-b.week||dayRank(a.day)-dayRank(b.day));
 const latest=new Map();for(const x of entries){
  const prev=latest.get(x.name);let comparison='';
  if(prev){
   const e=catalog.find(y=>y.name===x.name);
   const sameLoads=[...new Set(x.rows.filter(loaded).map(y=>Number(y.load)))].filter(load=>prev.rows.some(y=>loaded(y)&&Number(y.load)===load));
   const best=rows=>Math.max(...rows.map(y=>Number(y.reps)));
   if(e?.kind==='body'||sameLoads.length){
    const load=e?.kind==='body'?null:Math.max(...sameLoads);
    const select=rows=>load==null?rows:rows.filter(y=>loaded(y)&&Number(y.load)===load);
    const change=best(select(x.rows))-best(select(prev.rows));
    comparison=(load==null?'Bodyweight':load+' lb')+' best-set reps: '+(change>0?'+':'')+change+' vs previous result';
   }else comparison='Different or unlogged resistance; compare sets individually.';
  }
  latest.set(x.name,{...x,comparison});
 }
 const recent=entries.filter(x=>x.age!==null&&x.age>=0&&x.age<7);
 const hard=recent.filter(x=>x.age<=2).flatMap(x=>x.rows.filter(r=>hasRir(r)&&Number(r.rir)<=1).map(()=>x.name));
 return {latest:[...latest.values()].reverse(),sessions:entries.length,recentSets:recent.reduce((n,x)=>n+x.rows.length,0),hardSets:hard.length,hardExercises:[...new Set(hard)]};
}
function priorSessions(e,w,d,date){
  const current=logKey(w,d,e), cutoff=s.dates[current]||date||today();
  return Object.entries(s.logs).flatMap(([k,a])=>{
    const [week,day,name]=k.split('|'),n=Number(week),recordDate=s.dates[k]||'';
    if(k===current||name!==e.name||n<1||n>w||!Array.isArray(a))return [];
    // Actual dates take precedence over schedule slots. Undated legacy logs use week/day order.
    const earlier=recordDate?recordDate<cutoff:n<w||(n===w&&dayRank(day)<dayRank(d));
    if(!earlier)return [];
    const rows=a.filter(valid);
    if(!rows.length)return [];
    return [{week:n,day,date:recordDate,rows,expected:planFor(n,day).find(x=>x.name===e.name)?.n||rows.length}];
  }).sort((a,b)=>a.date&&b.date?a.date.localeCompare(b.date)||a.week-b.week||dayRank(a.day)-dayRank(b.day):a.week-b.week||dayRank(a.day)-dayRank(b.day));
}
function exactTarget(e,w,d,date){
  const all=priorSessions(e,w,d,date),last=all.at(-1);
  const ref=all.filter(x=>!recovery(x.week)).at(-1)||last;
  const weights=[...new Set((s.weights||fresh().weights).map(Number).filter(x=>Number.isFinite(x)&&x>0))].sort((a,b)=>a-b);
  const legacy=window.p155LegacyBest?.(e.name);
  let initial=e.load;
  if(e.kind==='db'&&legacy&&initial!=null)initial=Math.min(initial,legacy);
  const available=x=>weights.includes(x)?x:weights.filter(y=>y<=x).at(-1)??weights[0]??x;
  if(e.kind==='db'&&initial!=null)initial=available(initial);
  const make=(load,reps)=>({load,reps});
  const build=(load,reps)=>Array.from({length:e.n},()=>make(load,reps));
  let goals=build(initial,e.lo),action='Establish baseline',note='Record your actual sets, load and reps in reserve (RIR).';
  const result=()=>({goals,action,note,last,ref});
  if(!ref){
    if(recovery(w)){action='Recovery';note='Use a comfortable load and leave about 4 reps in reserve.';}
    return result();
  }
  const rows=ref.rows, prior=rows.slice(0,ref.expected), complete=prior.length>=ref.expected;
  const knownLow=prior.some(x=>hasRir(x)&&Number(x.rir)<2);
  const confirmed=prior.every(x=>hasRir(x)&&Number(x.rir)>=2);
  const strength=e.kind!=='body', anyLoad=prior.some(loaded), allLoad=prior.every(loaded);
  const fallback=prior.find(loaded);
  const baseLoad=x=>strength?(loaded(x)?Number(x.load):fallback?Number(fallback.load):initial):null;
  const orig=Array.from({length:e.n},(_,i)=>prior[i]||prior.at(-1));
  goals=orig.map(x=>make(baseLoad(x),Math.min(Number(x.reps),Math.max(e.hi,e.kind==='db'?20:0,bodySkill(e)?(e.name==='Pull-Up'?30:80):0))));
  const minRep=Math.min(...prior.map(x=>Number(x.reps)));
  if(recovery(w)){
    goals=goals.map(g=>make(e.kind==='db'&&g.load!=null?(weights.filter(x=>x<g.load).at(-1)??g.load):strength&&g.load!=null?null:g.load,Math.min(g.reps,e.lo)));
    action='Recovery';note='Use an easier resistance than your last regular session and leave about 4 reps in reserve. Do not chase a record.';
    return result();
  }
  if(strength&&!allLoad){
    action='Confirm load';note=anyLoad?'Some previous loads were not recorded. Confirm the actual working load before increasing it.':'Previous reps are available, but no actual load was logged. Establish a comfortable load before increasing.';
    return result();
  }
  if(e.kind==='db'&&goals.some(g=>g.load!=null&&!weights.includes(g.load))){
    goals=goals.map(g=>make(g.load==null?null:available(g.load),Math.min(g.reps,e.lo)));
    action='Check available weight';note='The previous load is not in your configured dumbbells. Use the suggested available weight only if it is comfortable; otherwise adjust equipment.';
    return result();
  }
  if(!complete||e.n>ref.expected){
    action='Complete sets';note='First match the previous performance with the prescribed number of sets. Keep added sets comfortable before increasing resistance.';return result();
  }
  if(knownLow||(!bodySkill(e)&&minRep<e.lo)){
    action='Hold / recover';note='Last session was near failure or below the rep floor. Repeat the load if form is good; reduce it if needed to leave 2–3 reps in reserve.';return result();
  }
  const addOne=(cap)=>{
    // One additional total rep is a realistic progression, especially on pull-ups.
    const eligible=goals.map((g,i)=>({g,i})).filter(({g})=>g.reps<cap);
    if(!eligible.length)return false;
    const i=eligible.sort((a,b)=>a.g.reps-b.g.reps||a.i-b.i)[0].i;
    goals[i].reps++;return true;
  };
  if(!strength){
    const cap=bodySkill(e)?(e.name==='Pull-Up'?30:80):e.hi;
    if(addOne(cap)){action='Add 1 total rep';note='Try one more clean rep across the corresponding sets for today; keep 2 reps in reserve. If not possible, repeat your last performance.';}
    else{action='Hold / harder variation';note='Repeat clean reps; when comfortable, consider a harder variation with a new baseline.';}
    return result();
  }
  const loads=prior.map(x=>Number(x.load)), low=Math.min(...loads), high=Math.max(...loads);
  const next=e.kind==='db'?weights.find(x=>x>low):null;
  const jump=next!=null?(next-low)/low:0;
  const ceiling=e.kind==='db'&&next!=null&&jump>=.2?Math.max(e.hi,jump>=.35?18:15):e.hi;
  const top=prior.every(x=>Number(x.reps)>=ceiling);
  // Mixed loads are a normal result of a first-set trial: consolidate the trial
  // before converting the rest of the sets to the heavier dumbbell.
  if(low!==high){
    const strongTrial=prior.filter(x=>Number(x.load)===high).every(x=>Number(x.reps)>=e.lo&&hasRir(x)&&Number(x.rir)>=2);
    const backoffsReady=prior.filter(x=>Number(x.load)===low).every(x=>Number(x.reps)>=ceiling&&(!hasRir(x)||Number(x.rir)>=2));
    if(strongTrial&&backoffsReady&&(e.kind!=='db'||next===high)&&goals.some(g=>g.load===low)){
      const i=goals.findIndex(g=>g.load===low);goals[i]=make(high,e.lo);
      action='Increase one more set';note='The heavier set was successful. Try one additional set at that weight, then keep the remaining back-off sets if needed.';return result();
    }
    if(addOne(Math.max(ceiling,e.hi))){action='Build reps at each load';note='Keep each set at its logged resistance. Consolidate the heavier set before moving more sets up.';}
    else{action='Hold mixed loads';note='Confirm clean reps and at least 2 RIR on the heavier sets before advancing.';}
    return result();
  }
  if(top&&low===high){
    if(e.kind==='db'&&next!=null){
      goals[0]=make(next,e.lo);
      action=confirmed?'Increase weight · trial set':'Check RIR · then trial';
      note=(confirmed?'Try':'Only if the prior sets had at least 2 reps in reserve, try')+' the heavier dumbbell on set 1; keep the other sets at the previous weight. If you cannot reach the lower rep target with good form, return to the previous weight.';
      return result();
    }
    if(e.kind!=='db'){
      action=confirmed?'Increase resistance':'Check RIR · then increase';
      goals[0]=make(null,e.lo);
      note='For set 1, '+(confirmed?'try':'only if you had at least 2 reps in reserve, try')+' the smallest available increment above '+low+' lb on the same equipment. Keep the previous load for back-off sets. Record the actual resistance.';
      return result();
    }
  }
  const cap=e.kind==='db'&&next==null?Math.max(20,e.hi):ceiling;
  if(addOne(cap)){
    action='Add 1 total rep';note='Keep the same load and aim for one extra clean rep across today’s corresponding sets.'+(e.kind==='db'&&jump>=.2?' Build toward '+ceiling+' reps per set before testing '+next+' lb.':'')+(!confirmed?' RIR was not fully logged; only add the rep if you have 2–3 reps in reserve.':'');
  }else{action=e.kind==='db'&&next==null?'At equipment limit':'Hold / repeat';note=e.kind==='db'&&next==null?'You are at the heaviest configured dumbbell. Maintain clean reps and consider more resistance or a harder variation when ready.':'Repeat the prior load and clean reps before increasing.';}
  return result();
}
function target(e,w,d,date){
 const t=exactTarget(e,w,d,date),related=relatedHistory(e,w,d,date);
 const progressing=/^(Add 1|Increase|Check RIR|Build reps)/.test(t.action);
 if(!t.last&&related.latest.length&&!recovery(w)){
  t.action='Establish exercise baseline';
  t.note+=' Related exercises are logged, but their resistance does not transfer directly. Use a comfortable starting load and validate your form.'+(related.hardSets>=2?' Related muscles recently logged near-failure sets; start easier if your warm-up feels fatigued.':'');
 }
 if(related.hardSets>=2&&progressing&&!recovery(w)){
  // Do not turn a fatigue cue into a mandatory load reduction. Offer the
  // exact-exercise progression only if warm-up and readiness support it.
  const ref=t.ref?.rows||[];
  const prior=Array.from({length:e.n},(_,i)=>ref[i]||ref.at(-1));
  const original=t.goals.map(g=>({...g}));
  t.goals=prior.map((r,i)=>r?{load:e.kind==='body'?null:loaded(r)?Number(r.load):original[i].load,reps:Number(r.reps)}:original[i]);
  t.alternative=original;
  t.action='Check readiness · repeat first';
  t.note='Related muscles logged '+related.hardSets+' near-failure sets today or in the last 2 days. Default to the prior performance if fatigued. If your warm-up feels normal and you can keep 2–3 reps in reserve, '+t.note.charAt(0).toLowerCase()+t.note.slice(1);
 }
 return {...t,related};
}
let coachRefreshers=[];
function refreshCoaches(){for(const fn of coachRefreshers)fn();}
function drawCoach(coach,t,e){
 coach.replaceChildren();
 el('strong',t.action,coach).className='p155-coach-action';
 if(t.last){const x=t.last;el('p',`Last: ${x.date||'Week '+x.week+' · '+x.day} · ${x.rows.map(r=>(e.kind==='body'?r.reps+' reps':(loaded(r)?r.load+' lb':'load not logged')+' × '+r.reps)+(hasRir(r)?' ('+r.rir+' RIR)':'')).join(' / ')}`,coach).className='muted';
 if(t.ref!==t.last)el('p',`Progression based on last regular session: ${t.ref.date||'Week '+t.ref.week+' · '+t.ref.day}`,coach).className='muted';}
 el('p',t.note,coach);
 if(t.alternative)el('p','If ready: '+t.alternative.map(g=>loadText(g.load,e)+' × '+g.reps).join(' / '),coach).className='muted';
 const r=t.related;if(!r.latest.length)return;
 const detail=el('details',null,coach);detail.className='p155-related';
 el('summary',`Related movements · ${r.recentSets} logged sets in last 7 days`,detail);
 el('p',`${r.sessions} prior related exercise sessions · latest result for each movement below. Shared-muscle context only; weights are not interchangeable.`,detail).className='muted';
 for(const x of r.latest){const p=el('div',null,detail);p.className='p155-related-row';
  el('strong',x.name,p);el('p',`${x.date||'Week '+x.week} · ${x.day} · ${x.muscles.join(', ')}`,p).className='muted';
  el('p',x.rows.map(y=>(loaded(y)?y.load+' lb × ':'')+y.reps+' reps'+(hasRir(y)?' ('+y.rir+' RIR)':'')).join(' / '),p);if(x.comparison)el('p',x.comparison,p).className='muted';
 }
}
function el(tag,txt,host){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(host)host.append(n);return n}
function input(host,label,value,change,max=9999){const l=el('label',label,host),i=el('input',null,l);i.type='number';i.min=0;i.max=max;i.step='any';i.value=value??'';i.onchange=()=>{if(i.value!==''&&(!Number.isFinite(i.valueAsNumber)||i.valueAsNumber<0||i.valueAsNumber>max)){i.value=value??'';return}change(i.value===''?'':i.valueAsNumber);save()};return i}
function render(){$('p155start').value=s.schedule.start||'';$('p155active').textContent=`Active training week ${activeWeek()} · ${s.schedule.start?'Started '+s.schedule.start:'Not started — first logged set sets your start date'}`;const w=s.week,d=s.day,p=phase(w);$('p155week').value=w;$('p155day').value=d;$('p155phase').textContent=`Week ${w} of 52 · ${p[0]}${recovery(w)?' · recovery week':''}`;$('p155targets').textContent=`Starting estimate: ${p[1]} kcal/day · 160 g protein · 30–35 g fiber · ${p[2]} min moderate cardio/week. Illustrative calories only: use 7-day weight averages, waist and performance; avoid automatic surplus while cutting.`;$('p155weights').value=s.weights.join(', ');const host=$('p155workout');host.replaceChildren();coachRefreshers=[];const list=planFor(w,d);const savedDates=[...new Set(list.map(e=>s.dates[logKey(w,d,e)]).filter(Boolean))];const notice=$('p155dateNotice');notice.hidden=!savedDates.some(x=>x!==$('p155sessiondate').value);notice.textContent=notice.hidden?'':'Existing sets for this training slot are dated '+savedDates.join(', ')+'. Editing them preserves their recorded dates; the Workout date applies to newly logged exercises.';if(!list.length){el('p','Recovery: easy bike, row or walk; no strength session required.',host);return}list.forEach(e=>{const card=el('div',null,host);card.className='card';el('h3',e.name,card);const n=e.n;const t=target(e,w,d,$('p155sessiondate').value);const legacy=window.p155LegacyBest?.(e.name);if(!t.last&&legacy&&e.kind==='db')el('p',`16W historical best: ${legacy} lb entered load. Rebuild conservatively.`,card).className='muted';el('p',`${n} sets · ${recovery(w)?'4':'2–3'} reps in reserve`,card);const coach=el('div',null,card);coach.className='p155-coach';drawCoach(coach,t,e);const targets=[];coachRefreshers.push(()=>{const next=target(e,w,d,$('p155sessiondate').value);const opened=coach.querySelector?.('details')?.open;drawCoach(coach,next,e);if(opened&&coach.querySelector?.('details'))coach.querySelector('details').open=true;targets.forEach(({j,cue,li,ri})=>{const g=next.goals[j];if(!g)return;cue.textContent=`Set ${j+1} target: ${g.load==null&&e.kind!=='body'?'choose resistance':loadText(g.load,e)} × ${g.reps} reps`;li.placeholder=g.load==null?'':String(g.load);ri.placeholder=String(g.reps);});});el('p',bodySkill(e)?'Strict reps; stop before failure. Rest 2–3 min.':e.hi>=15?'Rest 60–120 sec.':'Rest 2–3 min.',card).className='muted';const k=logKey(w,d,e),rows=s.logs[k]||[];for(let j=0;j<Math.max(n,rows.length);j++){const row=el('div',null,card);row.className='p155row';const a=rows[j]||{};const g=t.goals[j];let cue;if(g){cue=el('div',`Set ${j+1} target: ${g.load==null&&e.kind!=='body'?'choose resistance':loadText(g.load,e)} × ${g.reps} reps`,row);cue.className='p155-set-target';}const update=(field,v)=>{s.logs[k]??=[];s.logs[k][j]??={load:'',reps:'',rir:''};s.logs[k][j][field]=v;if(field==='reps'&&Number(v)>0){const date=$('p155sessiondate').value;if(!s.dates[k])s.dates[k]=date;if(!s.schedule.start){s.schedule.start=date;$('p155start').value=date;$('p155active').textContent=`Active training week ${activeWeek()} · Started ${date}`}}};const li=input(row,`Set ${j+1} lb`,a.load??'',v=>update('load',v));const ri=input(row,'Reps',a.reps,v=>update('reps',v),100);if(g){if(g.load!=null)li.placeholder=String(g.load);ri.placeholder=String(g.reps);targets.push({j,cue,li,ri});}input(row,'RIR',a.rir,v=>update('rir',v),10)}})}
function daily(){const date=$('p155date').value,host=$('p155daily');host.replaceChildren();const a=s.daily[date]||{};for(const [k,label,max] of [['weight','Morning weight (lb)',500],['waist','Waist (in)',100],['calories','Calories',10000],['protein','Protein (g)',500],['carbs','Carbs (g)',1000],['fat','Fat (g)',500],['fiber','Fiber (g)',150],['bike','Bike minutes',600],['row','Row minutes',600],['walk','Walk minutes',600],['sleep','Sleep hours',24],['drinks','Alcohol drinks',30],['stiffness','Back stiffness (0–10)',10],['pushups','Push-up best',200],['pullups','Pull-up best',100],['soreness','Muscle soreness (0–10)',10]])input(host,label,a[k],v=>{s.daily[date]??={};s.daily[date][k]=v},max)}
function init(){s.schedule??={};if(!s.schedule.start){const first=records().map(r=>r.date).filter(Boolean).sort()[0];if(first){s.schedule.start=first;s.versions["schedule|start"]=Date.now();localStorage.setItem(key,JSON.stringify(s));}}$('p155start').onchange=e=>{const d=e.target.value;if(!d||d>today()||records().some(r=>r.date&&r.date<d)){alert('Choose a start date no later than today or your first recorded workout.');render();return;}s.schedule.start=d;save();openCurrent();};$('p155current').onclick=openCurrent;$('p155sessiondate').onchange=render;$('p155sessiondate').value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);for(let w=1;w<=52;w++){const o=el('option',`Week ${w}`, $('p155week'));o.value=w}for(const d of ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Sunday home']){const o=el('option',d,$('p155day'));o.value=d}$('p155week').onchange=e=>{followCurrent=false;s.week=Number(e.target.value);save();render()};$('p155day').onchange=e=>{followCurrent=false;s.day=e.target.value;save();render()};$('p155weights').onchange=e=>{const a=e.target.value.split(',').map(x=>Number(x.trim()));if(!a.length||a.some(x=>!Number.isFinite(x)||x<=0)){alert('Enter positive weights separated by commas.');render();return}s.weights=[...new Set(a)].sort((a,b)=>a-b);save();render()};$('p155date').value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);$('p155date').onchange=daily;$('p155export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='project155-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};openCurrent()}

const groups={Chest:['Flat DB Bench Press','Incline DB Bench Press','High-to-Low Cable Fly'],Shoulders:['Seated DB Shoulder Press','Cable Lateral Raise'],Back:['Chest-Supported DB Row','Cable Lat Pulldown','Seated Cable Row','Cable Face Pull'],Biceps:['EZ Bar Curl','DB Hammer Curl','Incline DB Curl'],Triceps:['Cable Triceps Pushdown','Cable Triceps Extension'],Legs:['Goblet Squat','DB Romanian Deadlift','Reverse Lunge','DB Calf Raise','Leg Press','Seated Leg Curl','Leg Extension','Hip Thrust','Calf Raise'],Core:['Dead Bug','Bird Dog','Pallof Press'],'Push-ups':['Push-Up'],'Pull-ups':['Pull-Up']};
const catalog=[...new Map(Object.values(days).flat().map(e=>[e.name,e])).values()];
const valid=(x)=>x&&Number.isFinite(Number(x.reps))&&Number(x.reps)>0;
const loaded=x=>x.load!==''&&x.load!=null&&Number.isFinite(Number(x.load))&&Number(x.load)>0;
function records(){return Object.entries(s.logs).flatMap(([k,a])=>{const [w,d,name]=k.split('|'),e=catalog.find(x=>x.name===name);return e&&Array.isArray(a)&&Number(w)>=1&&Number(w)<=52?a.flatMap((x,i)=>valid(x)?[{week:Number(w),day:d,date:s.dates[k]||'',name,kind:e.kind,reps:Number(x.reps),load:loaded(x)?Number(x.load):null,setIndex:i,rir:hasRir(x)?Number(x.rir):null}]:[]):[]})}
function series(rows,names,metric){const m=new Map();for(const r of rows){if(!names.includes(r.name))continue;let v=metric==='reps'?r.reps:metric==='load'?r.load:r.load===null?null:r.load*r.reps;if(v===null)continue;const old=m.get(r.week);m.set(r.week,metric==='load'?Math.max(old??0,v):(old??0)+v)}return [...m].sort((a,b)=>a[0]-b[0])}
function graph(host,title,pts,unit,axis='W'){const c=el('div',null,host);c.className='card p155chart';el('h3',title,c);if(!pts.length){el('p','No recorded results yet.',c).className='muted';return}const first=pts[0][1],last=pts.at(-1)[1];el('strong',`${Number(last.toFixed(1)).toLocaleString()} ${unit}`,c);el('p',`${pts.length} recorded ${axis==='W'?'weeks':'days'} · change from first: ${last-first>=0?'+':''}${Number((last-first).toFixed(1))} ${unit}`,c).className='muted';const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 320 130');svg.setAttribute('role','img');svg.setAttribute('aria-label',pts.map(([x,y])=>`${axis}${x}: ${y} ${unit}`).join('; '));svg.classList.add('muscle-chart-visual');c.append(svg);const min=Math.min(...pts.map(p=>p[1])),max=Math.max(...pts.map(p=>p[1])),span=max-min||1;const xval=x=>axis==='W'?Number(x):Date.parse(x);const start=xval(pts[0][0]),end=xval(pts.at(-1)[0]);const xy=([x,y])=>[36+(xval(x)-start)/(end-start||1)*272,100-(max===min?.5:(y-min)/span)*82];function node(tag,attrs,text){const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;svg.append(n);return n}node('path',{d:'M36 12 V100 H308',class:'axis'});node('text',{x:2,y:18},String(Number(max.toFixed(1))));node('text',{x:2,y:100},String(Number(min.toFixed(1))));node('polyline',{points:pts.map(p=>xy(p).join(',')).join(' '),class:'trend-line'});for(const p of pts){const [cx,cy]=xy(p);const dot=node('circle',{cx,cy,r:3,class:'trend-dot'});const tt=document.createElementNS(ns,'title');tt.textContent=`${axis}${p[0]}: ${p[1]} ${unit}`;dot.append(tt)}node('text',{x:36,y:120},axis+pts[0][0]);if(pts.length>1)node('text',{x:308,y:120,'text-anchor':'end'},axis+pts.at(-1)[0]);}
function progress(){const host=$('p155charts');host.replaceChildren();const all=records(),latest=Math.max(1,...all.map(r=>r.week)),range=Number($('p155range').value)||52,rows=all.filter(r=>r.week>=latest-range+1&&r.week<=latest);const sessions=new Set(rows.map(r=>`${r.week}|${r.day==='Sunday home'?'Sunday':r.day}`));$('p155summary').textContent=`${sessions.size} sessions with logged sets · ${rows.length} sets · ${new Set(rows.map(r=>r.week)).size} training weeks (selected range)`;const selected=$('p155exercise').value; if(selected){const e=catalog.find(e=>e.name===selected);if(e.kind!=='body')graph(host,'Heaviest logged set',series(rows,[selected],'load'),'lb');graph(host,'Weekly repetitions',series(rows,[selected],'reps'),'reps');if(e.kind!=='body')graph(host,'Weekly recorded load × reps',series(rows,[selected],'volume'),'lb·reps');}else{for(const [name,names] of Object.entries(groups)){const weighted=names.filter(n=>catalog.find(e=>e.name===n)?.kind!=='body');const body=names.filter(n=>!weighted.includes(n));if(weighted.length)graph(host,name+' · load × reps',series(rows,weighted,'volume'),'lb·reps');if(body.length)graph(host,name+' · repetitions',series(rows,body,'reps'),'reps')}}const daily=Object.entries(s.daily).sort((a,b)=>a[0].localeCompare(b[0]));for(const [k,title,unit] of [['weight','Body weight','lb'],['waist','Waist','in'],['pushups','Push-up best','reps'],['pullups','Pull-up best','reps'],['protein','Protein','g'],['sleep','Sleep','hours']])graph(host,title,daily.filter(([d,a])=>a[k]!==''&&a[k]!=null&&Number.isFinite(Number(a[k]))).map(([d,a])=>[d,Number(a[k])]),unit,'');graph(host,'Daily cardio',daily.filter(([d,a])=>['bike','row','walk'].some(k=>a[k]!==''&&a[k]!=null)).map(([d,a])=>[d,['bike','row','walk'].reduce((v,k)=>v+(Number(a[k])||0),0)]),'min','');const h=$('p155history');h.replaceChildren();const filtered=rows.filter(r=>!selected||r.name===selected).sort((a,b)=>b.week-a.week);for(const r of filtered){el('p',`W${r.week} · ${r.day} · ${r.name} · ${r.load===null?'—':r.load+' lb'} × ${r.reps}`,h)}if(!filtered.length)el('p','No logged sets in this range.',h)}
function initProgress(){const sel=$('p155exercise');for(const e of catalog){const o=el('option',e.name,sel);o.value=e.name}$('p155range').onchange=progress;sel.onchange=progress;$('p155toggle').onclick=()=>{const p=$('p155progress');p.hidden=!p.hidden;$('p155toggle').textContent=p.hidden?'Show Project 155 progress':'Hide Project 155 progress';if(!p.hidden)progress()};}

window.project155Records=records;
window.p155Plan=()=>({days,phase,count,planFor});
window.p155Recommendation=(w,d,name,date=today())=>{const e=planFor(w,d).find(x=>x.name===name);return e?JSON.parse(JSON.stringify(target(e,w,d,date))):null;};
window.p155Open=(w,d)=>{followCurrent=false;s.week=w;s.day=d;save();render();};
window.p155Data=()=>JSON.parse(JSON.stringify(s));
window.p155Apply=(remote)=>{s={...fresh(),...remote};baseline=JSON.parse(JSON.stringify(s));localStorage.setItem(key,JSON.stringify(s));if(!document.activeElement?.closest('#project155Screen input, #project155Screen select, #project155Screen textarea')){if(followCurrent){s.week=activeWeek();}render();daily();if(!$('p155progress').hidden)progress()}else refreshCoaches()};
window.p155Merge=(local,remote)=>{const out={...local,versions:{...remote.versions,...local.versions}};for(const group of ['logs','daily','dates','schedule']){out[group]={...remote[group],...local[group]};for(const k of Object.keys(remote[group]||{})){const v=group+'|'+k;if(!(k in (local[group]||{}))||Number(remote.versions?.[v]||0)>Number(local.versions?.[v]||0)){out[group][k]=remote[group][k];out.versions[v]=remote.versions?.[v]||0}}}return out};

init();initProgress();
})();
