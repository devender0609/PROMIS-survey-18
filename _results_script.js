

const COLORS={PF:'#2663eb',PI:'#ef4444',F:'#8b5cf6',A:'#f59e0b',D:'#10b981',SR:'#db2777'};
const NAMES={PF:'Physical Function',PI:'Pain Interference',F:'Fatigue',A:'Anxiety',D:'Depression',SR:'Social Roles'};

function email(){ const body=encodeURIComponent('Attached: PROMIS Snapshot Results.'); location.href='mailto:?subject=PROMIS Snapshot Results&body='+body; }

function categorize(k,t){
  const symptom=['PI','F','A','D'].includes(k);
  let badge='',text='';
  if(symptom){ if(t<=43){badge='green';text='None–Mild';} else if(t<=60){badge='amber';text='Moderate';} else{badge='red';text='Severe';} }
  else { if(t<=43){badge='amber';text='Mild Limitation';} else {badge='green';text='None–Mild';} }
  const interp=symptom?'Higher scores indicate MORE of the symptom/problem.':'Higher scores indicate BETTER function/ability.';
  return {badge,text,interp};
}

function buildTable(scores){
  const body=document.querySelector('#summary tbody'); body.innerHTML='';
  Object.keys(NAMES).forEach(k=>{
    const t=(scores[k]??50);
    const {badge,text,interp}=categorize(k,t);
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${NAMES[k]}</td><td>${t.toFixed(1)}</td><td><span class="badge ${badge}">${text}</span></td><td>${interp}</td>`;
    body.appendChild(tr);
  });
}

function drawBars(scores){
  const el=document.getElementById('bar');
  const rect=el.getBoundingClientRect(); const w=Math.max(860,rect.width||900),h=260;
  const pad=56,bw=(w-2*pad)/6*0.56;
  const yMin=20,yMax=80; const yc=v=>18+(h-58)*(1-(v-yMin)/(yMax-yMin));
  let svg=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
  svg+=`<rect x="${pad}" y="18" width="${w-2*pad}" height="${h-58}" fill="#fff" stroke="#d7e3f9"/>`;
  // MCID band (±3 around 50)
  const bandTop=yc(53),bandBottom=yc(47);
  svg+=`<rect x="${pad}" y="${bandTop}" width="${w-2*pad}" height="${bandBottom-bandTop}" fill="transparent"/>`;
  // Mean/SD
  [50].forEach(v=>svg+=`<line x1="${pad}" x2="${w-pad}" y1="${yc(v)}" y2="${yc(v)}" stroke="#ef4444" stroke-width="2"/>`);
  [40,60].forEach(v=>svg+=`<line x1="${pad}" x2="${w-pad}" y1="${yc(v)}" y2="${yc(v)}" stroke="#ef4444" stroke-dasharray="6 6" stroke-width="1.5"/>`);
  const keys=['PF','PI','F','A','D','SR'];
  keys.forEach((k,i)=>{
    const v=scores[k]||50;
    const x=pad+(i+0.5)*((w-2*pad)/6)-bw/2;
    svg+=`<rect x="${x}" y="${yc(v)}" width="${bw}" height="${yc(20)-yc(v)}" fill="${COLORS[k]}"></rect>`;
    svg+=`<title>${NAMES[k]}: ${v.toFixed(1)}</title>`;
    svg+=`<text x="${x+bw/2}" y="${yc(v)-6}" text-anchor="middle" font-size="11" fill="#0f172a">${v.toFixed(1)}</text>`;
    svg+=`<text x="${x+bw/2}" y="${h-16}" text-anchor="middle" font-size="11" fill="#334155">${k}</text>`;
  });
  svg+=`</svg>`; el.innerHTML=svg;
}

function drawTrend(history){
  const el=document.getElementById('trend');
  const rect=el.getBoundingClientRect(); const w=Math.max(860,rect.width||900),h=260,pad=56;
  const keys=['PF','PI','F','A','D','SR']; const yMin=20,yMax=80;
  const yc=v=>18+(h-58)*(1-(v-yMin)/(yMax-yMin));
  const times=history.map(d=>new Date(d.t).getTime());
  const minT=Math.min.apply(null,times), maxT=Math.max.apply(null,times);
  const xc=t=>pad+((t-minT)/((maxT-minT)||1))*(w-2*pad);
  const multi = history.length>=2;
  let svg=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;
  svg+=`<rect x="${pad}" y="18" width="${w-2*pad}" height="${h-58}" fill="#fff" stroke="#d7e3f9"/>`;
  // MCID & mean/SD
  const bandTop=yc(53),bandBottom=yc(47);
  svg+=`<rect x="${pad}" y="${bandTop}" width="${w-2*pad}" height="${bandBottom-bandTop}" fill="transparent"/>`;
  [50].forEach(v=>svg+=`<line x1="${pad}" x2="${w-pad}" y1="${yc(v)}" y2="${yc(v)}" stroke="#ef4444" stroke-width="2"/>`);
  [40,60].forEach(v=>svg+=`<line x1="${pad}" x2="${w-pad}" y1="${yc(v)}" y2="${yc(v)}" stroke="#ef4444" stroke-dasharray="6 6" stroke-width="1.5"/>`);

  keys.forEach(k=>{
    let path='', pts=[];
    history.forEach((pt,j)=>{
      const val=(pt.scores||{})[k]??50;
      const x=xc(new Date(pt.t).getTime()), y=yc(val);
      if(multi) path+=(j?'L':'M')+x+','+y;
      pts.push({x,y,val,date:new Date(pt.t)});
    });
    if(multi && pts.length){ svg+=`<path d="${path}" fill="none" stroke="${COLORS[k]}" stroke-width="2"/>`; }
    pts.forEach(p=>{
      const tip=`${NAMES[k]} • ${p.val.toFixed(1)} • ${p.date.toLocaleString()}`;
      svg+=`<circle cx="${p.x}" cy="${p.y}" r="6" fill="${COLORS[k]}"><title>${tip}</title></circle>`;
    });
  });
  svg+=`</svg>`; el.innerHTML=svg;
}

function render(){
  const params=new URLSearchParams(location.search);
  const p=params.get('payload');
  const rootMeta=document.getElementById('meta');
  if(!p){ document.querySelector('.wrap').insertAdjacentHTML('afterbegin','<div class="card"><div style="text-align:center;color:#0b3b65">No results yet. Please complete the survey.</div></div>'); return; }
  let payload=null; try{ payload=JSON.parse(atob(p)); } catch(e){ try{ payload=JSON.parse(decodeURIComponent(escape(atob(p)))); } catch(e2){} }
  if(!payload){ document.querySelector('.wrap').insertAdjacentHTML('afterbegin','<div class="card"><div style="text-align:center;color:#0b3b65">No results yet. Please complete the survey.</div></div>'); return; }
  rootMeta.textContent=`Completed on ${new Date(payload.t).toLocaleString()} — Session ID: ${payload.id}`;
  buildTable(payload.scores);

  // Trend gating
  let history=[payload];
  try{
    const marker=localStorage.getItem('promis_trend_allow_prev_once');
    if(marker===payload.id){
      const hist=JSON.parse(localStorage.getItem('promis_history')||'[]');
      const prev = hist.filter(h=>h && h.t && new Date(h.t).getTime() < new Date(payload.t).getTime())
                       .sort((a,b)=>new Date(b.t)-new Date(a.t));
      if(prev.length) history=[prev[0], payload];
      localStorage.removeItem('promis_trend_allow_prev_once');
    }
  }catch(e){}
  const drawAll=()=>{ drawBars(payload.scores); drawTrend(history); };
  requestAnimationFrame(drawAll);
  new ResizeObserver(()=>requestAnimationFrame(drawAll)).observe(document.body);
}
document.addEventListener('DOMContentLoaded', render);

