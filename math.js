(function(root){
'use strict';
const positive=x=>Number.isFinite(x)&&x>0, nonnegative=x=>Number.isFinite(x)&&x>=0;
function anthropometry(sex,h,w,k=.4){
 const height=positive(h),weight=positive(w),base=sex==='M'?50:sex==='F'?45.5:NaN;
 const bmi=height&&weight?w/(h/100)**2:NaN;
 const ibw=height?base+2.3*(h/2.54-60):NaN, pbw=height?base+.91*(h-152.4):NaN;
 const lbw=weight&&height?9270*w/((sex==='M'?6680:sex==='F'?8780:NaN)+(sex==='M'?216:244)*bmi):NaN;
 return {TBW:weight?w:NaN,BMI:bmi,IBW:positive(ibw)?ibw:NaN,PBW:positive(pbw)?pbw:NaN,LBW:positive(lbw)?lbw:NaN,CBW:weight&&positive(ibw)&&w>=ibw&&nonnegative(k)&&k<=1?ibw+k*(w-ibw):NaN,BSA:height&&weight?Math.sqrt(h*w/3600):NaN};
}
const mass={g:1000,mg:1,mcg:.001,ng:.000001,IU:1};
const family=u=>['g','mg','mcg','ng'].includes(u)?'mass':u;
const times={min:60,h:1};
function infusion({mode,dose,rate,concentration,concentrationUnit,doseUnit,perKg,time,weight}){
 if(!positive(concentration)||!positive(conversionFactor(concentrationUnit,doseUnit))||!Object.hasOwn(times,time)||(perKg&&!positive(weight)))return null;
 const c=concentration*mass[concentrationUnit], f=mass[doseUnit]*times[time]*(perKg?weight:1);
 const r=mode==='rate'&&nonnegative(dose)?dose*f/c:mode==='dose'&&nonnegative(rate)?rate:NaN;
 const d=r*c/f;
 return nonnegative(r)&&nonnegative(d)?{rate:r,dose:d,amountPerHour:r*concentration}:null;
}
function conversionFactor(from,to){return Object.hasOwn(mass,from)&&Object.hasOwn(mass,to)&&family(from)===family(to)?mass[from]/mass[to]:NaN;}
function concentration(amount,volume){const c=amount/volume;return nonnegative(amount)&&positive(volume)&&nonnegative(c)?c:NaN;}
function convertDose(dose,from,fromTime,to,toTime){const r=dose*conversionFactor(from,to)*times[fromTime]/times[toTime];return nonnegative(dose)&&Object.hasOwn(times,fromTime)&&Object.hasOwn(times,toTime)&&nonnegative(r)?r:NaN;}
function dilution(c1,c2,v2,u1='mg',u2='mg'){const target=c2*conversionFactor(u2,u1);if(!positive(c1)||!positive(target)||!positive(v2)||target>c1*(1+1e-12))return null;const v1=Math.min(1,target/c1)*v2;return positive(v1)?[v1,Math.max(0,v2-v1)]:null;}
function percentage(value,direction){const r=direction==='toMg'?value*10:direction==='toPercent'?value/10:NaN;return nonnegative(value)&&nonnegative(r)?r:NaN;}
const api={anthropometry,infusion,dilution,concentration,convertDose,conversionFactor,percentage,mass,family,times,positive,nonnegative}; if(typeof module!=='undefined')module.exports=api;else root.Calc=api;
})(globalThis);
