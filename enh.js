// 高雄發大財 v2 增強層 ULTRA：後製色調/膠片顆粒/閃電濕地/碰撞碎片爆炸煙塵/
// 三連送貨+追逐+巡航+易碎品任務/加速拉鉤感/慢動作/合成音效（不動遊戲核心）
(function(){
'use strict';
const $=id=>document.getElementById(id);
const cv=document.createElement('canvas');cv.id='enhFx';
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
document.body.appendChild(cv);const x=cv.getContext('2d');
let W,H;function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
// ---- 後製：色調濾鏡套在 3D 畫布（bloom 已由遊戲本體提供）----
const gl=$('gl');let grade=1;const grades=['none','contrast(1.12) saturate(1.25) hue-rotate(-4deg)','contrast(1.2) saturate(1.45) brightness(1.05)','contrast(1.05) saturate(.85) sepia(.25)'];
function applyGrade(){if(gl)gl.style.filter=grades[grade]}
// ---- UI ----
function mkBtn(t,top){const b=document.createElement('button');b.textContent=t;
 b.style.cssText=`position:fixed;right:calc(12px + env(safe-area-inset-right,0px));top:calc(${top}px + env(safe-area-inset-top,0px));z-index:5;padding:8px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(8,19,27,.66);color:#fff4e6;font:700 14px sans-serif`;
 document.body.appendChild(b);return b}
let rain=false,storm=false;
const bRain=mkBtn('🌧 雨天',64),bBoom=mkBtn('💥 爆炸(B)',108),bSlow=mkBtn('🐌 慢動作(T)',152),bGrade=mkBtn('🎬 色調(G)',196),bBoost=mkBtn('🚀 加速(Shift)',240);
bRain.onclick=()=>{rain=!rain;storm=rain&&Math.random()<.7;bRain.textContent=rain?(storm?'⛈ 暴雨':'☀️ 晴天'):'🌧 雨天';if(rain)sfx.rainStart();else sfx.rainStop()};
bGrade.onclick=()=>{grade=(grade+1)%grades.length;applyGrade();toast(['🎬 原始色調','🎬 霓虹黃昏','🎬 超飽和大作','🎬 復古膠片'][grade])};
const hud=document.createElement('div');
hud.style.cssText='position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:4;padding:7px 16px;border-radius:14px;background:rgba(8,19,27,.78);border:1px solid rgba(255,210,100,.35);color:#ffe2b3;font:700 13px sans-serif;pointer-events:none;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis';
document.body.appendChild(hud);
const big=document.createElement('div');
big.style.cssText='position:fixed;left:50%;top:30%;transform:translate(-50%,-50%) scale(.9);z-index:6;font:900 clamp(30px,7vmin,58px) sans-serif;color:#fff;text-shadow:0 0 22px #ff4f7b,0 4px 0 #000a;opacity:0;transition:all .3s;pointer-events:none;text-align:center';
document.body.appendChild(big);
let bigT=0;function toast(t){big.textContent=t;big.style.opacity=1;big.style.transform='translate(-50%,-50%) scale(1)';bigT=performance.now()}
// ---- 合成音效 ----
const sfx={ctx:null,rainNode:null,
 init(){if(!this.ctx){try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
 tone(f,d,type,g,slide){if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),v=c.createGain();o.type=type||'sine';o.frequency.value=f;
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,c.currentTime+d);
  v.gain.setValueAtTime(g||.12,c.currentTime);v.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);
  o.connect(v).connect(c.destination);o.start();o.stop(c.currentTime+d)},
 noise(d,g,fc){if(!this.ctx)return;const c=this.ctx,len=c.sampleRate*d,buf=c.createBuffer(1,len,c.sampleRate),ch=buf.getChannelData(0);
  for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len);
  const s=c.createBufferSource();s.buffer=buf;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=fc||800;
  const v=c.createGain();v.gain.value=g||.4;s.connect(f).connect(v).connect(c.destination);s.start()},
 boom(){this.noise(1.1,.7,420);this.tone(70,1,'sine',.5,32)},
 crash(){this.noise(.45,.5,2400);this.tone(160,.3,'square',.14,60)},
 jingle(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>this.tone(f,.32,'triangle',.16),i*110))},
 whoosh(){this.noise(.7,.22,3200)},
 thunder(){this.noise(1.6,.5,300)},
 rainStart(){this.init();if(!this.ctx||this.rainNode)return;const c=this.ctx,len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),ch=buf.getChannelData(0);
  for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=buf;s.loop=true;
  const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;const v=c.createGain();v.gain.value=.045;
  s.connect(f).connect(v).connect(c.destination);s.start();this.rainNode={s,v}},
 rainStop(){if(this.rainNode){try{this.rainNode.s.stop()}catch(e){}this.rainNode=null}}};
addEventListener('pointerdown',()=>sfx.init(),{once:true});addEventListener('keydown',()=>sfx.init(),{once:true});
// ---- 粒子系統：雨/水花/粉塵/碎片/火花/煙/爆炸 ----
const drops=[],splash=[],dust=[],parts=[];
for(let i=0;i<260;i++)drops.push({x:Math.random(),y:Math.random(),s:.5+Math.random()});
for(let i=0;i<80;i++)dust.push({x:Math.random(),y:Math.random(),s:Math.random()});
function burst(cx,cy,n,cols,spd,life,size,grav){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.3+Math.random())*spd;
 parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-spd*.35,life:life*(0.5+Math.random()),max:life,
  c:cols[(Math.random()*cols.length)|0],s:size*(0.5+Math.random()),g:grav||0})}}
let shake=0,flash=0,slowUntil=0,boostUntil=0;
function explode(big_){const cx=W*(0.35+Math.random()*.3),cy=H*(0.42+Math.random()*.2);
 burst(cx,cy,big_?220:110,['#ffd23f','#ff7a3c','#ff4f5e','#fff3d6'],big_?620:420,1.1,5,520);       // 火焰碎片
 burst(cx,cy,60,['rgba(60,60,70,.55)','rgba(90,90,100,.45)'],150,2.6,26,-60);                        // 煙塵上升
 burst(cx,cy,50,['#ffe9a8','#ffb347'],900,.5,2.4,700);                                              // 火花
 shake=Math.max(shake,big_?26:15);flash=Math.max(flash,.55);sfx.boom()}
bBoom.onclick=()=>explode(true);
function slowmo(){slowUntil=performance.now()+2600;sfx.whoosh();toast('🐌 慢動作重播感')}
bSlow.onclick=slowmo;
function boost(){boostUntil=performance.now()+3200;sfx.whoosh();sfx.tone(220,1.1,'sawtooth',.07,880);toast('🚀 加速！');
 // 拉鉤/加速感：向遊戲送出油門鍵（W）短暫按壓，失敗也不影響
 try{['keydown','keyup'].forEach((t,i)=>setTimeout(()=>dispatchEvent(new KeyboardEvent(t,{key:'w',code:'KeyW',bubbles:true})),i*2600))}catch(e){}}
bBoost.onclick=boost;
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(k==='r')bRain.onclick();else if(k==='b')explode(true);else if(k==='t')slowmo();
 else if(k==='g')bGrade.onclick();else if(e.key==='Shift')boost()});
// ---- 任務系統（依車速/路名偵測，不動核心）----
function spd(){const e=$('spd');const n=e?parseFloat(e.textContent):0;return isNaN(n)?0:n}
function street(){const e=$('stZh');return e?e.textContent:''}
let score=+(localStorage.getItem('kh_enh_score')||0);
const legs=[['駁二取貨',['駁二','大義','蓬萊','七賢']],['三多商圈交貨',['三多']],['高雄車站交貨',['建國','中山','博愛','站前','九如']]];
let mode=0,dist=0,timer=120,stable=0,chase=0,leg=0,legDist=0,lastSpd=0,crashCd=0;
const modeNames=['📦 三連送貨','🏁 限時巡航','🥚 平穩載運','🚔 甩開追逐'];
function nextMode(){mode=(mode+1)%4;dist=0;stable=0;chase=0;leg=0;legDist=0;timer=[240,90,60,75][mode];toast(modeNames[mode])}
function reward(n){score+=n;localStorage.setItem('kh_enh_score',score);sfx.jingle();toast('🎉 任務完成 +'+n);burst(W/2,H*.4,90,['#ffd23f','#2ef2ff','#ff4f7b','#b9ffd2'],480,1.4,4,420);nextMode()}
// ---- 主迴圈 ----
let last=performance.now(),boltT=0;
function tick(now){let dt=Math.min(.05,(now-last)/1000);last=now;
 const slow=now<slowUntil;if(slow)dt*=.28;                       // 慢動作：粒子與任務計時放慢
 const v=spd(),boosting=now<boostUntil;
 // 碰撞偵測：車速瞬間驟降 = 撞擊 → 碎片+煙+震屏+音效
 crashCd-=dt;
 if(lastSpd-v>26&&lastSpd>34&&crashCd<=0){crashCd=1.2;shake=Math.max(shake,14);sfx.crash();
  burst(W/2,H*.68,80,['#cfd8dc','#90a4ae','#ffd23f','#ff7a3c'],520,.9,4,640);
  burst(W/2,H*.62,26,['rgba(70,70,80,.5)'],120,2.2,22,-50);toast('💥 碰撞！')}
 lastSpd=v;
 x.save();
 if(shake>.4){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=Math.pow(.0015,dt);if(shake<.4)shake=0}
 x.clearRect(-30,-30,W+60,H+60);
 // 速度感暗角 + 加速放射線
 const vg=Math.max(v>40?(v-40)/220:0,boosting?.34:0);
 if(vg>0){const g=x.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,H*.88);g.addColorStop(0,'rgba(0,0,0,0)');
  g.addColorStop(1,`rgba(0,8,18,${Math.min(.5,vg)})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
 if(boosting||v>95){x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();
  for(let i=0;i<26;i++){const a=Math.random()*6.283,r1=H*.34+Math.random()*H*.2;
   x.moveTo(W/2+Math.cos(a)*r1,H/2+Math.sin(a)*r1);x.lineTo(W/2+Math.cos(a)*(r1+70),H/2+Math.sin(a)*(r1+70))}x.stroke()}
 // 粉塵
 x.fillStyle='rgba(255,220,170,.35)';
 for(const d of dust){d.x-=(.01+v/9000)*dt*8*d.s;if(d.x<0){d.x=1;d.y=Math.random()}x.fillRect(d.x*W,d.y*H,2,2)}
 if(rain){
  // 濕路面反射：下半部藍色光澤 + 霓虹倒影條紋
  const g=x.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,'rgba(80,160,255,0)');g.addColorStop(1,'rgba(80,160,255,.16)');
  x.fillStyle=g;x.fillRect(0,H*.5,W,H*.5);
  for(let i=0;i<14;i++){const rx=((i*173+((now/9)|0))%W);x.fillStyle=i%3?'rgba(255,79,123,.10)':'rgba(46,242,255,.12)';
   x.fillRect(rx,H*.72+((i*37)%(H*.24)),3,26+((i*53)%60))}
  x.strokeStyle='rgba(180,220,255,.55)';x.lineWidth=1;x.beginPath();
  for(const d of drops){d.y+=dt*d.s*1.5;d.x+=dt*.09;if(d.y>1){d.y=0;d.x=Math.random();
    if(splash.length<70)splash.push({x:d.x*W,y:H*(.7+Math.random()*.28),r:1,a:.7})}
   x.moveTo(d.x*W,d.y*H);x.lineTo(d.x*W-4,d.y*H+17*d.s)}
  x.stroke();
  for(let i=splash.length-1;i>=0;i--){const s=splash[i];s.r+=dt*38;s.a-=dt*1.6;
   if(s.a<=0){splash.splice(i,1);continue}
   x.strokeStyle=`rgba(190,225,255,${s.a})`;x.beginPath();x.ellipse(s.x,s.y,s.r,s.r*.32,0,0,7);x.stroke()}
  // 暴雨閃電
  if(storm&&now>boltT){boltT=now+2600+Math.random()*5200;flash=Math.max(flash,.8);setTimeout(()=>sfx.thunder(),240+Math.random()*500)}
 }
 // 粒子
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}
  p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.4,dt);
  x.globalAlpha=Math.max(0,Math.min(1,p.life/p.max*1.6));x.fillStyle=p.c;
  x.beginPath();x.arc(p.x,p.y,p.s,0,7);x.fill()}
 x.globalAlpha=1;
 // 膠片顆粒 + 暗角（後製感）
 x.fillStyle='rgba(255,255,255,.05)';
 for(let i=0;i<90;i++)x.fillRect(Math.random()*W,Math.random()*H,1.4,1.4);
 const vg2=x.createRadialGradient(W/2,H/2,H*.55,W/2,H/2,H*1.05);
 vg2.addColorStop(0,'rgba(0,0,0,0)');vg2.addColorStop(1,'rgba(0,0,0,.34)');x.fillStyle=vg2;x.fillRect(0,0,W,H);
 if(flash>.01){x.fillStyle=`rgba(255,246,220,${flash})`;x.fillRect(0,0,W,H);flash*=Math.pow(.002,dt)}
 if(slow){x.fillStyle='rgba(46,160,255,.08)';x.fillRect(0,0,W,H)}
 x.restore();
 if(bigT&&now-bigT>1900){big.style.opacity=0;bigT=0}
 // ---- 任務邏輯 ----
 timer-=dt;const st=street();
 if(mode===0){legDist+=v*dt/3.6;const L=legs[leg];
  hud.textContent=`📦 三連送貨 ${leg+1}/3・${L[0]}・已行 ${Math.floor(legDist)}m・剩 ${Math.max(0,Math.ceil(timer))}s・獎勵分 ${score}`;
  if(legDist>140&&L[1].some(k=>st.includes(k))){leg++;legDist=0;sfx.jingle();
   if(leg>=3)reward(600+Math.round(Math.max(0,timer)*9/10)*10);else toast('✅ '+L[0]+'完成，下一段：'+legs[leg][0])}
  else if(timer<=0){toast('⏰ 三連送貨逾時');nextMode()}}
 else if(mode===1){dist+=v*dt/3.6;hud.textContent=`🏁 限時巡航 ${Math.floor(dist)}/800m・剩 ${Math.max(0,Math.ceil(timer))}s・獎勵分 ${score}`;
  if(dist>=800)reward(500);else if(timer<=0)nextMode()}
 else if(mode===2){if(v>5&&v<45)stable+=dt;
  hud.textContent=`🥚 平穩載運易碎品 ${Math.floor(stable)}/45s（車速 5–45）・剩 ${Math.max(0,Math.ceil(timer))}s・獎勵分 ${score}`;
  if(stable>=45)reward(400);else if(timer<=0)nextMode()}
 else{if(v>72)chase+=dt;else chase=Math.max(0,chase-dt*.7);
  hud.textContent=`🚔 甩開追逐：高速維持 ${Math.floor(chase)}/30s（車速>72）・剩 ${Math.max(0,Math.ceil(timer))}s・獎勵分 ${score}`;
  if(chase>=30)reward(700);else if(timer<=0)nextMode()}
 requestAnimationFrame(tick)}
applyGrade();requestAnimationFrame(tick);
setTimeout(()=>toast('🌆 高雄發大財 ULTRA'),1400);
})();

// ===== 2027 夢想高雄主題層：地標打卡/霓虹招牌/台式日常幽默/機車瀑布/廟會 =====
(function(){
'use strict';
const $=id=>document.getElementById(id);
// 霓虹招牌（左右兩側，閃爍）
const style=document.createElement('style');
style.textContent=`@keyframes khFlick{0%,100%{opacity:1}92%{opacity:1}93%{opacity:.35}94%{opacity:1}97%{opacity:.55}98%{opacity:1}}
.khSign{position:fixed;z-index:3;pointer-events:none;writing-mode:vertical-rl;letter-spacing:.35em;
 font:900 17px "Noto Sans TC",sans-serif;padding:12px 5px;border-radius:8px;background:rgba(5,10,16,.55);
 animation:khFlick 4.5s infinite}
@media(max-width:760px){.khSign{display:none}}`;
document.head.appendChild(style);
[['六合夜市','#ff4f7b','left:10px;top:22%'],['珍珠奶茶','#2ef2ff','left:10px;top:52%'],
 ['鹽酥雞','#ffb347','right:10px;top:34%'],['旗津渡輪','#7CFC9A','right:10px;top:60%'],
 ['愛河之心','#ff8fd0','left:10px;top:76%']].forEach(([t,c,pos],i)=>{
 const d=document.createElement('div');d.className='khSign';d.textContent=t;
 d.style.cssText+=pos+`;color:${c};border:1.5px solid ${c};text-shadow:0 0 10px ${c},0 0 26px ${c};box-shadow:0 0 16px ${c}66,inset 0 0 12px ${c}33;animation-delay:${i*.7}s`;
 document.body.appendChild(d)});
// 2027 夢想高雄跑馬燈
const ticker=document.createElement('div');
ticker.style.cssText='position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:4;pointer-events:none;padding:5px 16px;border-radius:999px;background:rgba(8,19,27,.72);border:1px solid rgba(255,210,100,.45);color:#ffe2b3;font:800 12.5px sans-serif;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis';
document.body.appendChild(ticker);
const dreams=['🌆 2027 夢想高雄・靠北這我家欸','🚢 港都發大財・貨出得去人進得來','🎡 夢時代摩天輪下吃鹽酥雞','🛵 機車瀑布・高雄日常','🧋 珍奶半糖去冰・這是信仰','🏮 夜市人生・六合瑞豐我全都要','⛴ 旗津渡輪五分鐘・海鮮吃到飽','🌉 愛河夜景・全台最浪漫'];
let di=0;ticker.textContent=dreams[0];
setInterval(()=>{di=(di+1)%dreams.length;ticker.textContent=dreams[di]},6000);
// 地標卡
const card=document.createElement('div');
card.style.cssText='position:fixed;left:calc(12px + env(safe-area-inset-left,0px));bottom:calc(128px + env(safe-area-inset-bottom,0px));z-index:4;pointer-events:none;padding:9px 13px;border-radius:14px;background:rgba(8,19,27,.8);border:1px solid rgba(46,242,255,.4);color:#e8fbff;font:700 13px sans-serif;max-width:240px;line-height:1.45';
card.innerHTML='📍 <b>2027 夢想高雄</b><br><span style="opacity:.85">開車經過地標自動打卡，集滿 5 個有獎勵分</span>';
document.body.appendChild(card);
// 對話泡泡（台式日常幽默）
const bubble=document.createElement('div');
bubble.style.cssText='position:fixed;left:50%;bottom:calc(140px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:4;pointer-events:none;padding:8px 15px;border-radius:16px;background:rgba(255,244,230,.94);color:#263238;font:700 13.5px sans-serif;opacity:0;transition:opacity .35s;max-width:92vw;text-align:center;box-shadow:0 6px 22px rgba(0,0,0,.35)';
document.body.appendChild(bubble);
let bubT=0;function say(t){bubble.textContent=t;bubble.style.opacity=1;bubT=performance.now()}
const lines=['👵 阿嬤：少年仔，騎慢一點啦，厝邊都在看','🧋 飲料店：珍奶半糖去冰，內行的喔','🛵 機車騎士：這條我每天騎，紅綠燈我都背起來了','🍗 鹽酥雞攤：九層塔多一點？懂吃！','💋 檳榔攤姐姐揮揮手：帥哥，要不要休息一下～（你選擇專心開車）','🎤 夜市歌手：下一首獻給高雄的鄉親！','🚕 計程車大哥：這條小路我熟，跟我走','🏮 廟口阿伯：等下有陣頭，熱鬧喔','🐟 旗津阿姨：現撈的啦，進來看看','🌞 太陽公公：高雄的熱情，你感受到了嗎'];
setInterval(()=>{if(Math.random()<.75)say(lines[(Math.random()*lines.length)|0])},26000);
// 地標偵測（依路名）
const marks=[
 ['🎨 駁二藝術特區',['駁二','大義','蓬萊'],'倉庫群變身藝術特區，假日市集人擠人'],
 ['💖 愛河',['愛河','河東','河西'],'愛河夜景，情侶約會聖地'],
 ['🏙 85大樓・三多商圈',['三多','新光'],'高雄地標天際線，百貨公司戰場'],
 ['🚉 高雄車站',['建國','站前','博愛'],'新車站大穹頂，回家的人都從這裡出發'],
 ['🏮 六合夜市',['六合'],'觀光客與在地人的深夜食堂'],
 ['🍢 瑞豐夜市',['裕誠','明華','南屏'],'在地人私心最愛，週二四五六日營業'],
 ['🌈 美麗島站',['中山一路','中正三路'],'光之穹頂，世界最美捷運站之一'],
 ['⛴ 旗津渡輪',['旗津','鼓山輪渡','渡船'],'五分鐘渡輪，海鮮與夕陽'],
 ['🎡 夢時代摩天輪',['凱旋','中華五路'],'高雄之眼，跨年煙火第一排'],
 ['🎭 衛武營',['衛武營','南京路'],'世界最大單一屋頂劇院，公園野餐日常'],
 ['🐉 蓮池潭龍虎塔',['蓮池潭','左營大路'],'龍口進虎口出，消災解厄']];
let visited=new Set(JSON.parse(localStorage.getItem('kh_marks')||'[]'));
let curMark='',markCd=0;
function street(){const e=$('stZh');return e?e.textContent:''}
// 機車瀑布 + 廟會煙火（自有畫布）
const cv=document.createElement('canvas');
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
document.body.appendChild(cv);const x=cv.getContext('2d');
let W,H;function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
let scooters=[],fireworks=[],nextEvent=performance.now()+20000,eventKind=0;
function scooterFall(){for(let i=0;i<46;i++)scooters.push({x:Math.random()*W,y:-40-Math.random()*H*.5,
 v:2.2+Math.random()*2.6,s:20+Math.random()*16,e:['🛵','🏍️','🛵','🚲'][(Math.random()*4)|0]});
 say('🛵 機車瀑布來了！高雄日常，綠燈一亮全員衝刺')}
function templeFest(){for(let i=0;i<7;i++){const cx=W*(.15+Math.random()*.7),cy=H*(.18+Math.random()*.25);
 const cols=['#ffd23f','#ff4f7b','#2ef2ff','#7CFC9A','#ff8fd0'];
 for(let j=0;j<44;j++){const a=Math.random()*6.283,v=60+Math.random()*190;
  fireworks.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.4+Math.random(),c:cols[(Math.random()*cols.length)|0]})}}
 say('🏮 廟會陣頭經過！鑼鼓喧天，鞭炮煙火齊放')}
let last=performance.now();
function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 x.clearRect(0,0,W,H);
 for(let i=scooters.length-1;i>=0;i--){const s=scooters[i];s.y+=s.v*60*dt;s.x+=Math.sin(now/300+s.y/40)*1.1;
  if(s.y>H+50){scooters.splice(i,1);continue}
  x.font=s.s+'px serif';x.fillText(s.e,s.x,s.y)}
 for(let i=fireworks.length-1;i>=0;i--){const p=fireworks[i];p.life-=dt;
  if(p.life<=0){fireworks.splice(i,1);continue}
  p.vy+=150*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  x.globalAlpha=Math.min(1,p.life);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,2.6,0,7);x.fill()}
 x.globalAlpha=1;
 if(bubT&&now-bubT>4200){bubble.style.opacity=0;bubT=0}
 // 地標打卡
 if(now>markCd){markCd=now+900;const st=street();
  for(const [name,keys,desc] of marks){if(keys.some(k=>st.includes(k))){
   if(curMark!==name){curMark=name;const first=!visited.has(name);
    if(first){visited.add(name);localStorage.setItem('kh_marks',JSON.stringify([...visited]))}
    card.innerHTML=`📍 <b>${name}</b>${first?' ✨新打卡！':''}<br><span style="opacity:.88">${desc}</span><br><span style="color:#ffd23f">地標打卡 ${visited.size}/${marks.length}${visited.size>=5?'・🏆 高雄通！':''}</span>`;
    say(first?`📍 打卡成功：${name}，靠北這我家欸！`:`📍 又經過${name}，熟門熟路`)}
   break}}}
 if(now>nextEvent){nextEvent=now+42000+Math.random()*26000;
  if(eventKind++%2===0)scooterFall();else templeFest()}
 requestAnimationFrame(tick)}
requestAnimationFrame(tick);
setTimeout(()=>say('🌆 歡迎來到 2027 夢想高雄，港都發大財！'),2600);
})();
