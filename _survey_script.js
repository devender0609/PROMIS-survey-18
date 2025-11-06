

let CROSS=null;
async function loadCross(){ const r=await fetch('assets/crosswalk.json',{cache:'no-store'}); CROSS=await r.json(); }
function shuffle(a){return a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(p=>p[1]);}

const BANK=[
  {d:'PF', t:'Are you able to go up and down stairs at a normal pace?'},
  {d:'PF', t:'Are you able to carry a laundry basket up one flight of stairs?'},
  {d:'PI', t:'In the past 7 days, how much did pain interfere with your day-to-day activities?'},
  {d:'PI', t:'In the past 7 days, how much did pain interfere with your enjoyment of social activities?'},
  {d:'F',  t:'In the past 7 days, how fatigued did you feel?'},
  {d:'F',  t:'In the past 7 days, did you run out of energy?'},
  {d:'F',  t:'In the past 7 days, I felt tired.'},
  {d:'A',  t:'In the past 7 days, I felt fearful.'},
  {d:'A',  t:'In the past 7 days, I felt uneasy.'},
  {d:'A',  t:'In the past 7 days, I felt nervous.'},
  {d:'D',  t:'In the past 7 days, I felt hopeless.'},
  {d:'D',  t:'In the past 7 days, I felt depressed.'},
  {d:'D',  t:'In the past 7 days, I felt sad.'},
  {d:'SR', t:'I was able to participate in work or school responsibilities as needed.'}
];
const ROUTER=[
  {d:'SR', t:'I was able to keep up with my usual social responsibilities.'},
  {d:'SR', t:'I could participate fully in my usual roles at work or school.'}
];
const sets={
  PF:['Without any difficulty','With a little difficulty','With some difficulty','With much difficulty','Unable to do'],
  SR:['Not at all','A little bit','Somewhat','Quite a bit','Very much'],
  PI:['Not at all','A little bit','Somewhat','Quite a bit','Very much'],
  F :['Not at all','A little bit','Somewhat','Quite a bit','Very much'],
  A :['Never','Rarely','Sometimes','Often','Always'],
  D :['Never','Rarely','Sometimes','Often','Always']
};
function plan(){const need={A:3,D:3,F:3,PI:2,PF:2,SR:1};const by={A:[],D:[],F:[],PI:[],PF:[],SR:[]};shuffle(BANK).forEach(q=>by[q.d].push(q));let out=[];Object.entries(need).forEach(([k,c])=> out=out.concat(by[k].slice(0,c)));return shuffle(out).slice(0,14);}
function ours(res){
  const by={PF:[],PI:[],F:[],A:[],D:[],SR:[]};res.forEach(r=>by[r.d].push(r.v));
  const pos={PF:true,SR:true,PI:false,F:false,A:false,D:false};
  const T={};for(const k of Object.keys(by)){const arr=by[k];if(!arr.length){T[k]=50;continue;}const avg=arr.reduce((a,b)=>a+b,0)/arr.length;const val=pos[k]?avg:(6-avg);T[k]=20+((val-1)/4)*60;}return T;
}
function srMulti(o){const m=CROSS?.models?.['SR_linear_multi']; if(!m) return o['SR']||50; const c=m.coeffs||{};let y=m.intercept + (c.OurSR||0)*(o['SR']||50) + (c.OurPF||0)*(o['PF']||50) + (c.OurPI||0)*(o['PI']||50) + (c.OurF||0)*(o['F']||50) + (c.OurA||0)*(o['A']||50) + (c.OurD||0)*(o['D']||50); return Math.max(m.clip_min, Math.min(m.clip_max, y));}

async function main(){
  await loadCross();
  let P=plan(), i=0, res=[], routed=false;
  const qEl=document.getElementById('qtext'), aEl=document.getElementById('answers');
  function render(){
    const q=P[i]; if(!q){finish();return;}
    qEl.textContent=q.t; aEl.innerHTML='';
    sets[q.d].forEach((label,idx)=>{
      const v=(q.d==='PF')?(5-idx):(idx+1);
      const b=document.createElement('button'); b.className='opt'; b.textContent=label;
      b.onclick=()=>{
        res.push({d:q.d,v}); i++;
        if(!routed && i>=10){
          const o=ours(res); const sr=srMulti(o);
          const cntSR=res.filter(r=>r.d==='SR').length;
          const need=(cntSR<2)&&(Math.abs(sr-50)<=3);
          if(need){
            const remain=P.slice(i); const extra=ROUTER.filter(r=>!res.some(x=>x.t===r.t));
            P=P.slice(0,i).concat(extra.slice(0,2)).concat(remain).slice(0,16);
          } routed=true;
        }
        const pct=Math.min(100,Math.round((i/P.length)*100));
        document.getElementById('pct').textContent=pct+'%';
        document.getElementById('ring').style.setProperty('--p',pct);
        if(i>=P.length) finish(); else render();
      };
      aEl.appendChild(b);
    });
  }
  function finish(){
    const now=new Date();
    const o=ours(res); const final={...o, SR: srMulti(o)};
    const rec={source:'survey',t:now.toISOString(),id:'PROMIS-'+Math.floor(now.getTime()/1000),scores:final};
    const hist=JSON.parse(localStorage.getItem('promis_history')||'[]'); hist.push(rec);
    localStorage.setItem('promis_history', JSON.stringify(hist));
    localStorage.setItem('promis_trend_allow_prev_once', rec.id);
    const payload=btoa(unescape(encodeURIComponent(JSON.stringify(rec))));
    location.href='results.html?payload='+payload;
  }
  render();
}
document.addEventListener('DOMContentLoaded', main);

