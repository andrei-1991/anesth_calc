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
const mass={g:1000,mg:1,'µg':.001,ng:.000001,IU:1,mmol:1,mEq:1};
const family=u=>['g','mg','µg','ng'].includes(u)?'mass':u;
const times={min:60,h:1,sec:3600};
function infusion({mode,dose,rate,concentration,concentrationUnit,doseUnit,perKg,time,weight}){
 if(!positive(concentration)||family(concentrationUnit)!==family(doseUnit)||!mass[concentrationUnit]||!mass[doseUnit]||!times[time]||(perKg&&!positive(weight)))return null;
 const c=concentration*mass[concentrationUnit], f=mass[doseUnit]*times[time]*(perKg?weight:1);
 const r=mode==='rate'&&nonnegative(dose)?dose*f/c:mode==='dose'&&nonnegative(rate)?rate:NaN;
 const d=r*c/f;
 return nonnegative(r)&&nonnegative(d)?{rate:r,dose:d,amountPerHour:r*concentration}:null;
}
function dilution(c1,c2,v2){if(!positive(c1)||!positive(c2)||!positive(v2)||c2>c1)return null;let v1=c2*v2/c1;return [v1,v2-v1];}
const api={anthropometry,infusion,dilution,mass,family,times,positive,nonnegative}; if(typeof module!=='undefined')module.exports=api;else root.Calc=api;
})(globalThis);
