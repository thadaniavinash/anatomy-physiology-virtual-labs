/* =====================================================================
   Tab 3, ECG simulator: a bedside monitor that sweeps the selected rhythm.
   Uses the waveform engine in js/ecg-engine.js (RHYTHMS, ORDER, complexAt…).
   ===================================================================== */
"use strict";
/* ============================================================
   GLOBAL SETTINGS
   ============================================================ */
let DPR=Math.min(window.devicePixelRatio||1,2);
let mmps=25, pxPerSec=0;
let running=true, theme='paper', dualMode=false;
let pxAccGlobal=0;

function getCSS(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim();}
function colors(){
  return theme==='mon'
    ? {bg:getCSS('--mon-bg'),minor:getCSS('--mon-minor'),major:getCSS('--mon-major'),trace:getCSS('--mon-trace')}
    : {bg:getCSS('--paper-bg'),minor:getCSS('--paper-minor'),major:getCSS('--paper-major'),trace:getCSS('--paper-trace')};
}
function traceColor(stIdx){
  if(stIdx===1&&dualMode&&theme==='mon') return getCSS('--cyan');
  return colors().trace;
}

/* ============================================================
   PER-STRIP STATE
   ============================================================ */
function makeStrip(idx){
  const st={
    idx, key:'nsr', def:RHYTHMS.nsr, s:null, nsr_hr:75,
    cv:document.getElementById('cv'+idx),
    screenEl:document.getElementById('screen'+idx),
    hrEl:document.getElementById('hr'+idx),
    rnameEl:document.getElementById('rname'+idx),
    rabbrEl:document.getElementById('rabbr'+idx),
    alarmEl:document.getElementById('alarm'+idx),
    heartEl:document.getElementById('heart'+idx),
    badgeEl:document.getElementById('badge'+idx),
    grid:document.createElement('canvas'),
    W:0,H:0,PXMM:0,baseY:0,
    cursorX:0,prevY:0,cursorT:0,prevT:0,wrapFlag:true,rPeaks:[],
  };
  st.ctx=st.cv.getContext('2d');
  st.gctx=st.grid.getContext('2d');
  return st;
}
const strips=[makeStrip(0),makeStrip(1)];

/* ---- grid ---- */
function buildGrid(st){
  const c=colors();
  const {W,H,PXMM,baseY,gctx}=st;
  gctx.fillStyle=c.bg;gctx.fillRect(0,0,W,H);
  gctx.lineWidth=1;gctx.strokeStyle=c.minor;gctx.beginPath();
  for(let x=0;x<=W;x+=PXMM){gctx.moveTo(x+.5,0);gctx.lineTo(x+.5,H);}
  for(let y=baseY%PXMM;y<=H;y+=PXMM){gctx.moveTo(0,y+.5);gctx.lineTo(W,y+.5);}
  gctx.stroke();
  const m=PXMM*5;
  gctx.lineWidth=1.4;gctx.strokeStyle=c.major;gctx.beginPath();
  for(let x=0;x<=W;x+=m){gctx.moveTo(x+.5,0);gctx.lineTo(x+.5,H);}
  for(let y=baseY%m;y<=H;y+=m){gctx.moveTo(0,y+.5);gctx.lineTo(W,y+.5);}
  gctx.stroke();
}

/* track last sizes to suppress redundant ResizeObserver fires */
const lastSizes=[[0,0],[0,0]];

function resizeStrip(st){
  DPR=Math.min(window.devicePixelRatio||1,2);
  const sc=st.screenEl;
  let w=sc.clientWidth,h=sc.clientHeight;
  if(!w||w<2)w=900;
  if(!h||h<2)h=dualMode?220:360;
  lastSizes[st.idx]=[w,h];
  st.W=Math.round(w*DPR); st.H=Math.round(h*DPR);
  st.cv.width=st.W; st.cv.height=st.H;
  st.cv.style.width=w+'px'; st.cv.style.height=h+'px';
  st.grid.width=st.W; st.grid.height=st.H;
  st.PXMM=5*DPR;
  st.baseY=Math.round(st.H*0.52);
  pxPerSec=mmps*st.PXMM;
  buildGrid(st);
  st.ctx.drawImage(st.grid,0,0);
  st.cursorX=0; st.wrapFlag=true;
}

/* ---- ECG voltage computation ---- */
function ecgAt(st,t){
  let v=st.def.baseline?st.def.baseline(t):0;
  for(let i=0;i<st.s.A.length;i++){const a=st.s.A[i];if(t>a.t-.20&&t<a.t+.20)v+=pWave(t,a);}
  for(let i=0;i<st.s.V.length;i++){const e=st.s.V[i];if(t>e.t-.10&&t<e.t+.45)v+=complexAt(t,e);}
  return v;
}

/* ---- rhythm selection ---- */
function selectRhythm(key,stIdx){
  const st=strips[stIdx];
  st.key=key; st.def=RHYTHMS[key];
  st.s={A:[],V:[],rng:mulberry32(0xC0FFEE+key.length*7+ORDER.indexOf(key)*131),nsr_hr:st.nsr_hr};
  if(st.def.init)st.def.init(st.s);
  st.cursorT=0; st.prevT=0; st.rPeaks=[];
  st.def.extend(st.s,2.0);
  // vitals bar
  st.rnameEl.firstChild.nodeValue=st.def.name;
  st.rabbrEl.textContent=st.def.ab;
  st.alarmEl.classList.toggle('show',!!st.def.alarm);
  st.hrEl.textContent='--';
  // single-mode nav buttons
  if(stIdx===0&&!dualMode){
    document.querySelectorAll('.rbtn').forEach(b=>b.classList.toggle('active',b.dataset.k===key));
    document.getElementById('nsrHrCtrl').style.display=key==='nsr'?'block':'none';
  }
  // clear canvas
  if(st.W>2){st.ctx.drawImage(st.grid,0,0);}
  st.cursorX=0; st.wrapFlag=true;
}

/* ---- sound ---- */
let audio=null,soundOn=false;
function beep(){
  if(!soundOn)return;
  if(!audio){try{audio=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}}
  if(audio.state==='suspended')audio.resume();
  const o=audio.createOscillator(),g=audio.createGain();
  o.type='sine';o.frequency.value=920;
  g.gain.setValueAtTime(.0001,audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.12,audio.currentTime+.01);
  g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.09);
  o.connect(g).connect(audio.destination);
  o.start();o.stop(audio.currentTime+.1);
}
function pulse(st){st.heartEl.classList.add('beat');setTimeout(()=>st.heartEl.classList.remove('beat'),90);}

function updateHR(st){
  if(st.def.noRate){st.hrEl.textContent='--';return;}
  if(st.rPeaks.length<2){st.hrEl.textContent='--';return;}
  const n=Math.min(st.rPeaks.length-1,6);
  let sum=0;for(let i=st.rPeaks.length-n;i<st.rPeaks.length;i++)sum+=st.rPeaks[i]-st.rPeaks[i-1];
  st.hrEl.textContent=String(Math.round(60/(sum/n)));
}

/* ---- draw one pixel column ---- */
const GAP=10;
function drawColumn(st){
  if(!st.W)return;
  const px=st.cursorX;
  st.cursorX++;
  let wrapped=false;
  if(st.cursorX>=st.W){st.cursorX=0;wrapped=true;}
  st.prevT=st.cursorT;
  st.cursorT+=1/pxPerSec;
  st.def.extend(st.s,st.cursorT+1.0);
  // trim old events
  st.s.A=st.s.A.filter(e=>e.t>st.cursorT-.6);
  st.s.V=st.s.V.filter(e=>e.t>st.cursorT-.6);
  // R-peak detection
  for(let i=0;i<st.s.V.length;i++){
    const e=st.s.V[i];
    if(e.t>st.prevT&&e.t<=st.cursorT){
      st.rPeaks.push(e.t);if(st.rPeaks.length>12)st.rPeaks.shift();
      updateHR(st);pulse(st);beep();
    }
  }
  const mv=ecgAt(st,st.cursorT);
  const y=st.baseY-mv*st.PXMM*10;
  // blank gap ahead
  const gx=st.cursorX;
  if(gx+GAP<=st.W){st.ctx.drawImage(st.grid,gx,0,GAP,st.H,gx,0,GAP,st.H);}
  else{
    st.ctx.drawImage(st.grid,gx,0,st.W-gx,st.H,gx,0,st.W-gx,st.H);
    st.ctx.drawImage(st.grid,0,0,GAP-(st.W-gx),st.H,0,0,GAP-(st.W-gx),st.H);
  }
  // draw trace
  if(!st.wrapFlag&&!wrapped){
    st.ctx.beginPath();st.ctx.moveTo(px,st.prevY);st.ctx.lineTo(st.cursorX,y);st.ctx.stroke();
  }
  st.prevY=y; st.wrapFlag=wrapped;
}

/* ---- animation loop ---- */
let lastFrame=0;
function frame(now){
  if(!lastFrame)lastFrame=now;
  let dt=(now-lastFrame)/1000;lastFrame=now;
  if(dt>.1)dt=.1;
  if(running&&pxPerSec>0){
    pxAccGlobal+=pxPerSec*dt;
    let steps=Math.floor(pxAccGlobal);
    pxAccGlobal-=steps;
    if(steps>(strips[0].W||900))steps=(strips[0].W||900);
    const active=dualMode?strips:[strips[0]];
    active.forEach(st=>{
      if(!st.W)return;
      st.ctx.strokeStyle=traceColor(st.idx);
      st.ctx.lineWidth=1.7*DPR;
      st.ctx.lineJoin='round';st.ctx.lineCap='round';
      for(let i=0;i<steps;i++)drawColumn(st);
    });
  }
  requestAnimationFrame(frame);
}

/* ---- clock ---- */
setInterval(()=>document.getElementById('clock').textContent=new Date().toTimeString().slice(0,8),1000);
document.getElementById('clock').textContent=new Date().toTimeString().slice(0,8);

/* ---- build single-mode rhythm buttons ---- */
const rlist=document.getElementById('rlist');
ORDER.forEach(k=>{
  const r=RHYTHMS[k];
  const b=document.createElement('button');
  b.className='rbtn';b.dataset.k=k;
  b.innerHTML=`<span class="ab">${r.ab}</span><span class="fn">${r.name.split(' · ')[0]}</span>`;
  b.onclick=()=>selectRhythm(k,0);
  rlist.appendChild(b);
});

/* ---- build dual-mode dropdowns ---- */
['selectA','selectB'].forEach((id,i)=>{
  const sel=document.getElementById(id);
  ORDER.forEach(k=>{
    const o=document.createElement('option');
    o.value=k;
    o.textContent=`${RHYTHMS[k].ab} — ${RHYTHMS[k].name.split(' · ')[0]}`;
    sel.appendChild(o);
  });
  sel.value=i===0?'nsr':'afib';
});

document.getElementById('selectA').onchange=function(){
  const k=this.value;
  selectRhythm(k,0);
  document.getElementById('nsrHrCtrlA').style.display=k==='nsr'?'block':'none';
};
document.getElementById('selectB').onchange=function(){
  const k=this.value;
  selectRhythm(k,1);
  document.getElementById('nsrHrCtrlB').style.display=k==='nsr'?'block':'none';
};

/* ---- NSR HR sliders ---- */
function wireSlider(sliderId,valId,stIdx){
  const sl=document.getElementById(sliderId);
  const vl=document.getElementById(valId);
  sl.oninput=function(){
    const hr=+this.value; vl.textContent=hr;
    const st=strips[stIdx]; st.nsr_hr=hr;
    if(st.s){
      st.s.nsr_hr=hr;
      // flush future events so new rate takes effect promptly
      st.s.A=st.s.A.filter(e=>e.t<=st.cursorT+.1);
      st.s.V=st.s.V.filter(e=>e.t<=st.cursorT+.1);
    }
  };
}
wireSlider('nsrHrSlider','nsrHrVal',0);
wireSlider('nsrHrSliderA','nsrHrValA',0);
wireSlider('nsrHrSliderB','nsrHrValB',1);

/* ---- view toggle ---- */
function setDualMode(dual){
  dualMode=dual;
  document.body.classList.toggle('dual',dual);
  document.getElementById('stripWrap1').style.display=dual?'flex':'none';
  document.getElementById('stripDivider').style.display=dual?'block':'none';
  document.getElementById('singleNav').style.display=dual?'none':'block';
  document.getElementById('dualNav').style.display=dual?'block':'none';
  pxAccGlobal=0;
  if(dual){
    // sync dropdown A to current strip 0 key
    document.getElementById('selectA').value=strips[0].key;
    document.getElementById('nsrHrCtrlA').style.display=strips[0].key==='nsr'?'block':'none';
    // init strip B
    resizeStrip(strips[1]);
    selectRhythm(document.getElementById('selectB').value,1);
  } else {
    // restore single-mode nav state
    document.querySelectorAll('.rbtn').forEach(b=>b.classList.toggle('active',b.dataset.k===strips[0].key));
    document.getElementById('nsrHrCtrl').style.display=strips[0].key==='nsr'?'block':'none';
  }
  // refit strip 0 (height changes between single/dual)
  resizeStrip(strips[0]);
  selectRhythm(strips[0].key,0);
}

/* ---- control bar segments ---- */
function seg(id,fn){
  document.getElementById(id).querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
    document.getElementById(id).querySelectorAll('button').forEach(x=>x.classList.remove('on'));
    btn.classList.add('on');fn(btn);
  });
}
seg('viewSeg',b=>setDualMode(b.dataset.view==='2'));
seg('themeSeg',b=>{
  theme=b.dataset.th;
  document.body.classList.toggle('mon',theme==='mon');
  const active=dualMode?strips:[strips[0]];
  active.forEach(st=>{buildGrid(st);st.ctx.drawImage(st.grid,0,0);st.cursorX=0;st.wrapFlag=true;});
});
seg('speedSeg',b=>{
  mmps=+b.dataset.sp;
  if(strips[0].PXMM)pxPerSec=mmps*strips[0].PXMM;
  const lbl=`${mmps} mm/s   10 mm/mV`;
  strips.forEach(st=>st.badgeEl.textContent=lbl);
});
seg('soundSeg',b=>{
  soundOn=b.dataset.snd==='on';
  if(soundOn&&!audio){try{audio=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
});
seg('runSeg',b=>{running=b.dataset.run==='play';lastFrame=0;});

/* ---- ResizeObserver ---- */
const ro=new ResizeObserver(entries=>{
  entries.forEach(entry=>{
    const idx=+entry.target.id.replace('screen','');
    if(idx===1&&!dualMode)return;
    const st=strips[idx];
    const w=entry.contentRect.width,h=entry.contentRect.height;
    if(Math.abs(w-lastSizes[idx][0])>1||Math.abs(h-lastSizes[idx][1])>1){
      resizeStrip(st);
      selectRhythm(st.key,idx);
    }
  });
});
ro.observe(document.getElementById('screen0'));
ro.observe(document.getElementById('screen1'));

/* ---- boot ---- */
resizeStrip(strips[0]);
selectRhythm('nsr',0);
requestAnimationFrame(frame);
