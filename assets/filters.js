const FORM=`    <details class="fbox" id="f-box">
      <summary>Filters <span class="fn" id="f-n"></span></summary>
    <form class="filters" aria-label="Filter hikes" onsubmit="return false">
      <div class="fg"><span class="rlab" id="l-country">Country</span><div class="chips" id="f-country" role="group" aria-labelledby="l-country"></div></div>
      <div class="fg"><span class="rlab" id="l-region">Region</span><div class="chips" id="f-region" role="group" aria-labelledby="l-region"></div></div>
      <div class="fg"><span class="rlab" id="l-sac">SAC level</span><div class="chips" id="f-sac" role="group" aria-labelledby="l-sac"></div></div>
      <div class="fg range" role="group" aria-labelledby="f-gain-lab">
        <span class="rlab" id="f-gain-lab">Height gain <b id="f-gain-out"></b></span>
        <div class="slider"><div class="fill" id="f-fill"></div>
          <input type="range" id="f-gmin" step="50" aria-label="Minimum height gain">
          <input type="range" id="f-gmax" step="50" aria-label="Maximum height gain">
        </div>
      </div>
      <div class="fbar"><button type="button" id="f-clear" hidden>Clear filters</button><span class="count" id="f-count" aria-live="polite"></span></div>
    </form>
    </details>`;
document.documentElement.classList.add('js');
window.initFilters=(cards,onChange)=>{
const $=id=>document.getElementById(id);
$('filters').innerHTML=FORM;
const pick={country:new Set(),region:new Set(),sac:new Set()};
const uniq=v=>[...new Set(v)].sort((a,b)=>a.localeCompare(b));
const chips=(k,vals)=>{const box=$('f-'+k);box.textContent='';for(const v of pick[k])if(!vals.includes(v))pick[k].delete(v);
 for(const v of vals){const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=v;b.setAttribute('aria-pressed',pick[k].has(v));
 b.onclick=()=>{pick[k].has(v)?pick[k].delete(v):pick[k].add(v);if(k=='country')regions();else b.setAttribute('aria-pressed',pick[k].has(v));apply()};box.append(b)}};
const regions=()=>{chips('country',uniq(cards.map(c=>c.dataset.country)));chips('region',uniq(cards.filter(c=>!pick.country.size||pick.country.has(c.dataset.country)).map(c=>c.dataset.region)))};
const gmin=$('f-gmin'),gmax=$('f-gmax'),TOP=Math.max(500,Math.ceil(Math.max(...cards.map(c=>+c.dataset.gain))/100)*100);
for(const r of[gmin,gmax]){r.min=0;r.max=TOP}gmin.value=0;gmax.value=TOP;
const gain=()=>{let a=+gmin.value,b=+gmax.value;if(a>b){if(document.activeElement==gmin)gmin.value=a=b;else gmax.value=b=a}
 $('f-gain-out').textContent=a+' – '+b+' m';$('f-fill').style.left=a/TOP*100+'%';$('f-fill').style.right=(100-b/TOP*100)+'%';return[a,b]};
const apply=()=>{let n=0;const[lo,hi]=gain();
 cards.forEach(c=>{const d=c.dataset,ok=['country','region','sac'].every(k=>!pick[k].size||pick[k].has(d[k]))&&+d.gain>=lo&&+d.gain<=hi;c.hidden=!ok;n+=ok});if(onChange)onChange(cards.filter(c=>!c.hidden));
 $('f-count').textContent=n+(n==1?' hike':' hikes');$('f-empty').hidden=n>0;
 const act=Object.values(pick).reduce((a,x)=>a+x.size,0)+(lo>0||hi<TOP);$('f-clear').hidden=!act;$('f-n').textContent=(act?act+' active · ':'')+n+(n==1?' hike':' hikes');
 const q=new URLSearchParams();for(const k in pick)if(pick[k].size)q.set(k,[...pick[k]].join('|'));if(lo>0)q.set('gmin',lo);if(hi<TOP)q.set('gmax',hi);
 try{history.replaceState(null,'',(q.size?'?'+q:location.pathname)+location.hash)}catch(e){}};
const q=new URLSearchParams(location.search);for(const k in pick)(q.get(k)||'').split('|').filter(Boolean).forEach(v=>pick[k].add(v));
if(q.get('gmin'))gmin.value=q.get('gmin');if(q.get('gmax'))gmax.value=q.get('gmax');
if(q.size)$('f-box').open=true;
chips('sac',uniq(cards.map(c=>c.dataset.sac)));regions();
gmin.oninput=gmax.oninput=apply;
$('f-clear').onclick=()=>{for(const k in pick)pick[k].clear();gmin.value=0;gmax.value=TOP;chips('sac',uniq(cards.map(c=>c.dataset.sac)));regions();apply()};
apply();
};
