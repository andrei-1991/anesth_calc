'use strict';
const $=id=>document.getElementById(id), C=window.Calc;
const read=e=>{if(typeof e==='string')e=$(e);return e.value.trim()===''?NaN:Number(e.value)};
const fmt=(x,n=6)=>Number.isFinite(x)?Number(x.toPrecision(n)).toString():'—';
const fixed=(x,n=1)=>Number.isFinite(x)?x.toFixed(n):'—';
const pages=['home','anthro','infusion','quick','refs'];
function show(page){pages.forEach(p=>$(p).hidden=p!==page);document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});refresh();window.scrollTo(0,0)}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>show(b.dataset.page));
function weights(){const age=read('age'),invalidAge=Number.isFinite(age)&&(age<18||age>120);return invalidAge?Object.fromEntries(['TBW','BMI','IBW','PBW','LBW','CBW','BSA'].map(k=>[k,NaN])):C.anthropometry($('sex').value,read('height'),read('weight'),read('factor'));}
const definitions={TBW:['Total body weight','Entered actual weight','kg'],BMI:['Body mass index','TBW / height(m)²','kg/m²'],IBW:['Ideal body weight · Devine','Male: 50 + 2.3 × (height(cm)/2.54 − 60); female: 45.5 + 2.3 × (height(cm)/2.54 − 60)','kg'],PBW:['Predicted body weight · ARDSNet','Male: 50 + 0.91 × (height(cm) − 152.4); female: 45.5 + 0.91 × (height(cm) − 152.4)','kg'],LBW:['Lean body weight · Janmahasatian','Male: 9270 × TBW / (6680 + 216 × BMI); female: 9270 × TBW / (8780 + 244 × BMI)','kg'],CBW:['Corrected body weight','IBW + k × (TBW − IBW); displayed only if TBW ≥ IBW and 0 ≤ k ≤ 1','kg'],BSA:['Body surface area · Mosteller','√(height(cm) × TBW / 3600)','m²']};
$('weights').innerHTML=Object.entries(definitions).map(([key,[name,formula,unit]])=>`<div class="result"><b>${key}</b><strong id="out-${key}">—</strong><small>${unit} · ${name}</small><details><summary>Formula</summary><p>${formula}</p></details></div>`).join('');
function refresh(){const w=weights(),h=read('height'),age=read('age'),k=read('factor');Object.keys(w).forEach(key=>$('out-'+key).textContent=fixed(w[key],key==='BSA'?2:1));let msg=[];if(Number.isFinite(age)&&(age<18||age>120))msg.push('Adult age range only (18–120 years; technical input limit).');if(h<152.4)msg.push('IBW is extrapolated below 152.4 cm.');if((h<100||h>250||read('weight')<20||read('weight')>500)&&Number.isFinite(h)&&Number.isFinite(read('weight')))msg.push('Extreme input: check measurement and applicability.');if(w.TBW<w.IBW)msg.push('CBW not displayed when TBW < IBW.');if(!Number.isFinite(k)||k<0||k>1)msg.push('CBW factor must be between 0 and 1.');$('anthro-warning').hidden=!msg.length;$('anthro-warning').textContent=msg.join(' ');$('patient-summary').textContent=[$('sex').value==='M'?'Male':$('sex').value==='F'?'Female':'',Number.isFinite(h)?h+' cm':'',Number.isFinite(w.TBW)?w.TBW+' kg':''].filter(Boolean).join(' · ')||'No patient data entered.';document.querySelectorAll('.inf-widget').forEach(el=>el.recalc?.());document.querySelectorAll('.simple-widget').forEach(el=>el.recalc?.())}
['sex','age','height','weight','factor'].forEach(id=>$(id).addEventListener('input',refresh));
const units=['g','mg','mcg','ng','IU'];
const times=['min','h'];
const opts=(items,selected,suffix='')=>items.map(x=>`<option value="${x}"${x===selected?' selected':''}>${x}${suffix}</option>`).join('');
const num=(key,label,placeholder='')=>`<input data-key="${key}" aria-label="${label}" placeholder="${placeholder}" type="number" inputmode="decimal" step="any" min="0" autocomplete="off">`;
const sel=(key,label,items,selected,suffix='')=>`<select data-key="${key}" aria-label="${label}">${opts(items,selected,suffix)}</select>`;
const field=(label,body)=>`<div class="calc-field"><div class="field-title">${label}</div>${body}</div>`;
const pair=(a,b)=>`<div class="input-pair">${a}${b}</div>`;
const result=(label,key='result',unit='')=>`<div class="result-big" aria-live="polite"><div class="field-title">${label}</div><div class="result-line"><strong data-${key}>—</strong>${unit?`<span>${unit}</span>`:''}</div></div>`;
const warning='<div class="warning" data-warning role="status" hidden></div>';
function bind(el,calc){el.recalc=calc;el.addEventListener('input',calc);el.addEventListener('change',calc);calc();}
const q=(el,k)=>el.querySelector(`[data-key="${k}"]`);
const n=(el,k)=>read(q(el,k));
const v=(el,k)=>q(el,k).value;
function put(el,key,value){el.querySelector(`[data-${key}]`).textContent=value;}
function warn(el,message){const box=el.querySelector('[data-warning]');box.hidden=!message;box.textContent=message;}
const validRatio=(a,b)=>C.positive(C.conversionFactor(a,b));
function concentrationBlock(label='Concentration'){
 return `<div class="concentration-block"><div class="field-title">${label}</div><div class="segmented" role="group" aria-label="Concentration input"><button type="button" data-source="direct" aria-pressed="true">Enter</button><button type="button" data-source="calc" aria-pressed="false">Calculate</button></div><div data-direct>${pair(num('conc',label,'Concentration'),sel('cu','Concentration unit',units,'mg','/mL'))}</div><div data-calc hidden>${field('Amount of substance',pair(num('amount','Amount of substance','Amount'),sel('au','Amount unit',units,'mg')))}${field('Final volume',pair(num('volume','Final volume','Volume'),'<span class="unit-label">mL</span>'))}<div class="inline-result" data-concentration-result aria-live="polite">—</div></div></div>`;
}
function setupConcentration(el,onChange){
 const block=el.querySelector('.concentration-block');let mode='direct';
 block.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>{mode=b.dataset.source;block.querySelectorAll('[data-source]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));block.querySelector('[data-direct]').hidden=mode!=='direct';block.querySelector('[data-calc]').hidden=mode!=='calc';onChange();});
 return ()=>{const unit=v(block,mode==='direct'?'cu':'au'),value=mode==='direct'?n(block,'conc'):C.concentration(n(block,'amount'),n(block,'volume'));put(block,'concentration-result',C.nonnegative(value)?`${fmt(value)} ${unit}/mL`:'—');return {unit,value};};
}
function weightBlock(){return `<div data-weight>${field('Dosing weight',`<div class="weight-options" role="group" aria-label="Dosing weight source">${['TBW','IBW','LBW','CBW','Custom'].map(t=>`<button type="button" data-weight-type="${t}" aria-pressed="${t==='Custom'}">${t}</button>`).join('')}</div><div data-custom>${pair(num('custom','Custom weight (kg)','Weight'),'<span class="unit-label">kg</span>')}</div><div data-selected class="inline-result" hidden></div>`)}</div>`;}
function setupWeight(el,onChange){let type='Custom';el.querySelectorAll('[data-weight-type]').forEach(b=>b.onclick=()=>{type=b.dataset.weightType;onChange();});return ()=>{const ws=weights();el.querySelectorAll('[data-weight-type]').forEach(b=>{const t=b.dataset.weightType;b.disabled=t!=='Custom'&&!C.positive(ws[t]);b.textContent=t==='Custom'?'Custom':`${t}${C.positive(ws[t])?' '+fixed(ws[t],1)+' kg':''}`;b.setAttribute('aria-pressed',String(t===type));});el.querySelector('[data-custom]').hidden=type!=='Custom';const w=type==='Custom'?n(el,'custom'):ws[type];el.querySelector('[data-selected]').hidden=type==='Custom';put(el,'selected',C.positive(w)?`${type}: ${fmt(w,6)} kg`:'Select a valid weight');return w;};}
function doseRow(output=false,withBasis=false){return `<div class="dose-row">${output?'<output data-result class="dose-output" aria-live="polite">—</output>':num('dose','Infusion dose','Dose')}${sel('du','Dose unit',units,'mcg')}${withBasis?sel('basis','Weight basis',['/kg/','/'],'/kg/'): '<span class="unit-label">/kg/</span>'}${sel('time','Time unit',times,'min')}</div>`;}
function widget(root,mode='rate',quick=false){
 const rateField=field('Infusion rate',pair(num('rate','Infusion rate (mL/h)','Rate'),'<span class="unit-label">mL/h</span>'));
 root.innerHTML=`<div class="inf-widget">${quick?'':`<h2>${mode==='rate'?'Infusion Rate':'Infusion Dose'}</h2>`}${mode==='dose'?rateField:''}${concentrationBlock()}${mode==='rate'?field('Infusion dose',doseRow(false,true)):''}${weightBlock()}${mode==='rate'?result('Infusion rate','result','mL/h'):`<div class="result-big">${field('Infusion dose',doseRow(true))}</div>`}${warning}</div>`;
 const el=root.firstElementChild;const getConcentration=setupConcentration(el,calc),getWeight=setupWeight(el,calc);
 function calc(){const c=getConcentration(),w=getWeight(),perKg=mode==='dose'||v(el,'basis')==='/kg/',du=v(el,'du'),time=v(el,'time');el.querySelector('[data-weight]').hidden=!perKg;const compatible=validRatio(c.unit,du);const r=C.infusion({mode,dose:mode==='rate'?n(el,'dose'):NaN,rate:mode==='dose'?n(el,'rate'):NaN,concentration:c.value,concentrationUnit:c.unit,doseUnit:du,perKg,time,weight:w});put(el,'result',r?fmt(mode==='rate'?r.rate:r.dose,8):'—');warn(el,!compatible?'Incompatible units. IU cannot be converted to mass.':'');}
 bind(el,calc);
}
const tools=[['concentration','Concentration','Amount / volume'],['dilution','Dilution','Stock → target concentration'],['rate','Infusion Rate','Dose → mL/h'],['dose','Infusion Dose','mL/h → dose'],['conversion','Dose Conversion','Convert dose units'],['percentage','Percentage Concentration','% w/v ↔ mg/mL']];
$('tools').innerHTML=tools.map(([id,a,b])=>`<button data-tool="${id}"><strong>${a}</strong><small>${b}</small></button>`).join('');
function simple(root,id){
 let content='';
 if(id==='concentration')content=field('Amount of substance',pair(num('a','Amount','Amount'),sel('u','Amount unit',units,'mg')))+field('Final volume',pair(num('vol','Final volume','Volume'),'<span class="unit-label">mL</span>'))+result('Concentration');
 if(id==='dilution')content=concentrationBlock('Stock concentration')+field('Target concentration',pair(num('target','Target concentration','Concentration'),sel('tu','Target concentration unit',units,'mg','/mL')))+field('Final volume',pair(num('vol','Final volume','Volume'),'<span class="unit-label">mL</span>'))+`<div class="dilution-results">${result('Stock solution','stock','mL')}${result('Diluent','diluent','mL')}</div>`;
 if(id==='conversion')content=field('Original dose',`<div class="dose-row">${num('a','Original dose','Dose')}${sel('u','Original unit',units,'mcg')}<span class="unit-label">/kg/</span>${sel('t','Original time',times,'min')}</div>`)+field('Target dose',`<div class="dose-row"><output data-result class="dose-output" aria-live="polite">—</output>${sel('u2','Target unit',units,'mg')}<span class="unit-label">/kg/</span>${sel('t2','Target time',times,'h')}</div>`);
 if(id==='percentage')content=field('Convert',sel('dir','Conversion direction',['% w/v to mg/mL','mg/mL to % w/v'],'% w/v to mg/mL'))+field('Value',num('a','Value','Value'))+result('Concentration');
 root.innerHTML=`<div class="simple-widget"><h2>${tools.find(t=>t[0]===id)[1]}</h2>${content}${warning}</div>`;
 const el=root.firstElementChild;const getConcentration=id==='dilution'?setupConcentration(el,calc):null;
 function calc(){let out='—',msg='';if(id==='concentration'){const c=C.concentration(n(el,'a'),n(el,'vol'));if(C.nonnegative(c))out=`${fmt(c,8)} ${v(el,'u')}/mL`;}
 if(id==='dilution'){const c=getConcentration(),tu=v(el,'tu'),target=n(el,'target'),compatible=validRatio(c.unit,tu),r=C.dilution(c.value,target,n(el,'vol'),c.unit,tu);put(el,'stock',r?fmt(r[0],8):'—');put(el,'diluent',r?fmt(r[1],8):'—');if(!compatible)msg='Incompatible units. IU cannot be converted to mass.';else if(C.positive(c.value)&&target*C.conversionFactor(tu,c.unit)>c.value*(1+1e-12))msg='Target concentration exceeds stock concentration.';}
 if(id==='conversion'){const from=v(el,'u'),to=v(el,'u2'),r=C.convertDose(n(el,'a'),from,v(el,'t'),to,v(el,'t2'));if(C.nonnegative(r))out=fmt(r,8);if(!validRatio(from,to))msg='Incompatible units. IU cannot be converted to mass.';}
 if(id==='percentage'){const toMg=v(el,'dir').startsWith('%'),r=C.percentage(n(el,'a'),toMg?'toMg':'toPercent');if(C.nonnegative(r))out=fmt(r,8)+(toMg?' mg/mL':' % w/v');}
 if(id!=='dilution')put(el,'result',out);warn(el,msg);}
 bind(el,calc);
}
widget($('quick-panel'),'rate',true);
$('tools').querySelectorAll('button').forEach(b=>b.onclick=()=>{const id=b.dataset.tool,p=$('tool-panel');p.hidden=false;if(id==='rate'||id==='dose')widget(p,id);else simple(p,id);$('tools').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));p.scrollIntoView({behavior:'smooth',block:'start'});});
$('reset').onclick=()=>{if(!confirm('Clear all patient parameters and calculation inputs?'))return;['sex','age','height','weight'].forEach(id=>$(id).value='');$('factor').value='0.4';widget($('quick-panel'),'rate',true);$('tool-panel').innerHTML='';$('tool-panel').hidden=true;$('tools').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));refresh();};
try{document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch{}$('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('theme',t)}catch{}};
show('home');if('serviceWorker'in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>{$('offline-status').textContent=reg.active?'Offline cache ready.':'Offline cache not available.';}).catch(()=>$('offline-status').textContent='Offline cache not available.');}
