// 高雄發大財 v2 增強層：雨天/濕地反光感/粉塵水花/速度感 + 額外任務
(function(){
const cv=document.createElement('canvas');cv.id='enhFx';
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
document.body.appendChild(cv);const x=cv.getContext('2d');
let W,H;function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
let rain=false;const drops=[],splash=[],dust=[];
for(let i=0;i<220;i++)drops.push({x:Math.random(),y:Math.random(),s:.5+Math.random()});
for(let i=0;i<70;i++)dust.push({x:Math.random(),y:Math.random(),s:Math.random()});
const btn=document.createElement('button');btn.textContent='🌧 雨天';
btn.style.cssText='position:fixed;right:calc(12px + env(safe-area-inset-right,0px));top:calc(64px + env(safe-area-inset-top,0px));z-index:5;padding:8px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(8,19,27,.66);color:#fff4e6;font:700 14px sans-serif';
btn.onclick=()=>{rain=!rain;btn.textContent=rain?'☀️ 晴天':'🌧 雨天'};document.body.appendChild(btn);
addEventListener('keydown',e=>{if(e.key==='r'||e.key==='R')btn.onclick()});
// 額外任務：限時巡航（依車速累積距離）與平穩載運（高速不超限）
const mission=document.createElement('div');
mission.style.cssText='position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:4;padding:6px 14px;border-radius:999px;background:rgba(8,19,27,.72);border:1px solid rgba(255,255,255,.16);color:#ffe2b3;font:700 13px sans-serif;pointer-events:none;white-space:nowrap';
document.body.appendChild(mission);
let mode=0,dist=0,timer=90,stable=0,last=performance.now(),score=+(localStorage.getItem('kh_enh_score')||0);
function spd(){const e=document.getElementById('spd');const n=e?parseFloat(e.textContent):0;return isNaN(n)?0:n}
function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;const v=spd();
 x.clearRect(0,0,W,H);
 // 速度感暗角
 if(v>40){const g=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.85);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,10,20,${Math.min(.45,(v-40)/220)})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
 // 粉塵
 x.fillStyle='rgba(255,220,170,.35)';
 for(const d of dust){d.x-=(.01+v/9000)*dt*8*d.s;if(d.x<0){d.x=1;d.y=Math.random()}x.fillRect(d.x*W,d.y*H,2,2)}
 if(rain){
  // 濕地反光光澤（下半部）
  const g=x.createLinearGradient(0,H*.55,0,H);g.addColorStop(0,'rgba(80,160,255,0)');g.addColorStop(1,'rgba(80,160,255,.14)');x.fillStyle=g;x.fillRect(0,H*.55,W,H*.45);
  x.strokeStyle='rgba(180,220,255,.55)';x.lineWidth=1;x.beginPath();
  for(const d of drops){d.y+=dt*d.s*1.4;d.x+=dt*.08;if(d.y>1){d.y=0;d.x=Math.random();if(splash.length<60)splash.push({x:d.x*W,y:H*(.72+Math.random()*.26),r:1,a:.7})}
   x.moveTo(d.x*W,d.y*H);x.lineTo(d.x*W-4,d.y*H+16*d.s)}
  x.stroke();
  for(let i=splash.length-1;i>=0;i--){const s=splash[i];s.r+=dt*36;s.a-=dt*1.6;if(s.a<=0){splash.splice(i,1);continue}
   x.strokeStyle=`rgba(190,225,255,${s.a})`;x.beginPath();x.ellipse(s.x,s.y,s.r,s.r*.32,0,0,7);x.stroke()}
 }
 // 任務邏輯
 timer-=dt;
 if(mode===0){dist+=v*dt/3.6;mission.textContent=`🏁 限時巡航 ${Math.floor(dist)}/800m・剩 ${Math.max(0,Math.ceil(timer))}s・獎勵分 ${score}`;
  if(dist>=800){score+=500;localStorage.setItem('kh_enh_score',score);mode=1;timer=60;stable=0}
  else if(timer<=0){mode=1;timer=60;stable=0}}
 else{ if(v>5&&v<45)stable+=dt; mission.textContent=`🥚 平穩載運易碎品 ${Math.floor(stable)}/45s（車速保持 5–45）・剩 ${Math.max(0,Math.ceil(timer))}s・獎勵分 ${score}`;
  if(stable>=45){score+=400;localStorage.setItem('kh_enh_score',score);mode=0;timer=90;dist=0}
  else if(timer<=0){mode=0;timer=90;dist=0}}
 requestAnimationFrame(tick)}
requestAnimationFrame(tick);
})();
