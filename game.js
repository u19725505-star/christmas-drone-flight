(() => {
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d"),$=id=>document.getElementById(id);
const W=960,H=540,TAU=Math.PI*2,lanes=[260,480,700];
let state="ready",last=0,t=0,landTimer=0,score=0,giftsCollected=0,best=Number(localStorage.getItem("moonlit-best")||0),playerLane=1,speed=1,spawn=0,objects=[],gates=[],particles=[],flash=0,toastTimer=0,toastText="",name="Pilot",audio=null,soundOn=true;
let player={x:480,y:414,tilt:0,inv:0};
const stored=()=>{try{return JSON.parse(localStorage.getItem("moonlit-leaderboard")||"[]")}catch(e){return[]}};
let leaderboard=stored();
$("best").textContent=String(best).padStart(6,"0");
function rand(a,b){return a+Math.random()*(b-a)}
function beep(f=700,d=.08){if(!soundOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.04,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch(e){}}
function toast(s,color="#fff0a8"){toastText=s;$("toast").textContent=s;$("toast").style.color=color;$("toast").classList.add("show");toastTimer=.95}
function burst(x,y,color,n=28){for(let i=0;i<n;i++){let a=rand(0,TAU),v=rand(80,340);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.35,.8),max:.8,r:rand(2,6),color})}}
function reset(){score=0;giftsCollected=0;speed=1;spawn=.45;objects=[];gates=[];particles=[];flash=0;playerLane=1;player={x:480,y:414,tilt:0,inv:0};$("score").textContent="000000";$("gifts").textContent="0"}
function start(){name=($("playerName").value.trim()||"Pilot").slice(0,16);$("playerName").value=name;reset();state="playing";$("overlay").classList.add("hidden");$("endPanel").classList.add("hidden");last=performance.now();beep(620,.08)}
function finish(){if(state!=="playing")return;state="landing";landTimer=0;$("finalScore").textContent=Math.floor(score).toLocaleString();toast("HOME STRETCH · LANDING SEQUENCE","#ffe3a4");beep(520,.18)}
$("start").addEventListener("click",start);$("again").addEventListener("click",start);
$("sound").addEventListener("click",()=>{soundOn=!soundOn;$("sound").textContent=soundOn?"♫ SOUND ON":"♫ SOUND OFF"});
function saveScore(){let rows=stored();rows.push({name,score:Math.floor(score),date:new Date().toISOString()});rows.sort((a,b)=>b.score-a.score);rows=rows.slice(0,10);localStorage.setItem("moonlit-leaderboard",JSON.stringify(rows));leaderboard=rows;renderBoard();$("rankMessage").textContent=rows.findIndex(x=>x.name===name&&x.score===Math.floor(score))===0?"YOU'RE THE NEW LOCAL CHAMPION!":"SCORE SAVED ON THIS DEVICE";submitOnline();}
// Optional Supabase REST integration: configure these two values to enable a shared online leaderboard.
const SUPABASE_URL="",SUPABASE_ANON_KEY="";
async function submitOnline(){if(!SUPABASE_URL||!SUPABASE_ANON_KEY)return;try{await fetch(SUPABASE_URL+"/rest/v1/scores",{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({player_name:name,score:Math.floor(score)})});await loadOnline()}catch(e){$("rankMessage").textContent="LOCAL SCORE SAVED · ONLINE BOARD UNAVAILABLE"}}
async function loadOnline(){if(!SUPABASE_URL||!SUPABASE_ANON_KEY)return;try{let r=await fetch(SUPABASE_URL+"/rest/v1/scores?select=player_name,score,created_at&order=score.desc&limit=10",{headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY}});if(!r.ok)throw Error();let data=await r.json();leaderboard=data.map(x=>({name:x.player_name,score:x.score}));renderBoard()}catch(e){}}
function renderBoard(){let list=$("leaderboard");list.innerHTML="";(leaderboard.length?leaderboard:[{name:"No scores yet",score:"—"}]).slice(0,10).forEach((r,i)=>{let li=document.createElement("li"),n=document.createElement("span"),s=document.createElement("b");n.textContent=(i+1)+". "+r.name;s.textContent=typeof r.score==="number"?r.score.toLocaleString():r.score;li.append(n,s);list.append(li)})}
$("showBoard").addEventListener("click",()=>{$("boardPanel").classList.toggle("hidden");loadOnline()});renderBoard();
function shiftLane(){if(state!=="playing")return;playerLane=(playerLane+1)%3;beep(430,.035)}
canvas.addEventListener("pointerdown",e=>{e.preventDefault();if(state==="playing")shiftLane()},{passive:false});
$("dodge").addEventListener("pointerdown",e=>{e.preventDefault();shiftLane()});
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"," ","a","d"].includes(e.key))e.preventDefault();if(state==="playing"&&(e.key==="ArrowLeft"||e.key==="a"))playerLane=(playerLane+2)%3;else if(state==="playing"&&(e.key==="ArrowRight"||e.key==="d"||e.key===" "))shiftLane();else if(state!=="playing"&&e.key==="Enter")start()});
function spawnThing(){let lane=Math.floor(rand(0,3)),kind=Math.random()<.22?"bad":Math.random()<.55?"green":"gold";objects.push({lane,y:-45,kind,rot:rand(0,TAU),hit:false})}
function update(dt){t+=dt;for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*dt;p.life-=dt}particles=particles.filter(p=>p.life>0);if(flash>0)flash-=dt;if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show")}
if(state==="landing"){landTimer+=dt;if(landTimer>=5.8){state="over";$("endPanel").classList.remove("hidden");saveScore();beep(140,.22)}return}if(state!=="playing")return;speed=Math.min(2.9,1+t*.018);score+=dt*14*speed;player.x+=(lanes[playerLane]-player.x)*Math.min(1,dt*13);player.tilt+=(Math.sign(lanes[playerLane]-player.x)*.22-player.tilt)*Math.min(1,dt*8);player.inv=Math.max(0,player.inv-dt);
spawn-=dt*speed;if(spawn<=0){spawnThing();if(Math.random()<.68){let lane=Math.floor(rand(0,3));gates.push({lane,y:-130,opening:Math.floor(rand(0,3)),hit:false})}spawn=rand(.58,.9)}
for(let o of objects){o.y+=330*speed*dt;o.rot+=dt*2;if(!o.hit&&o.y>player.y-24&&o.y<player.y+24&&o.lane===playerLane){o.hit=true;if(o.kind==="green"){giftsCollected++;score+=500;burst(lanes[o.lane],player.y,"#51ff9a",34);toast("+500  PERFECT GIFT","#65ffab");beep(980,.12)}else if(o.kind==="gold"){giftsCollected++;score+=200;burst(lanes[o.lane],player.y,"#ffd45e",24);toast("+200  GOLDEN GIFT","#ffe08a");beep(780,.1)}else{score=Math.max(0,score-200);flash=.22;burst(lanes[o.lane],player.y,"#ff465f",32);toast("−200  CURSED PRESENT","#ff6877");beep(160,.18)}}}
for(let g of gates){g.y+=310*speed*dt;if(!g.hit&&g.y>player.y-18&&g.y<player.y+18){g.hit=true;if(playerLane!==g.opening){score=Math.max(0,score-200);flash=.28;burst(player.x,player.y,"#ff4058",30);toast("−200  FENCE HIT","#ff6978");beep(130,.2)}else{score+=100;burst(player.x,player.y,"#7df6ff",12);toast("CLEAN GATE +100","#a8faff")}}}
objects=objects.filter(o=>!o.hit&&o.y<H+60);gates=gates.filter(g=>g.y<H+160);
$("score").textContent=String(Math.floor(score)).padStart(6,"0");$("gifts").textContent=String(giftsCollected);
if(score>best){best=Math.floor(score);localStorage.setItem("moonlit-best",best);$("best").textContent=String(best).padStart(6,"0")}
if(t>95)finish();
}
function tree(x,y,s,side){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#071b1c";ctx.fillRect(-5,0,10,42);for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(0,-100+k*24);ctx.lineTo(-42+k*7,-25+k*24);ctx.lineTo(42-k*7,-25+k*24);ctx.closePath();ctx.fillStyle=["#0c4034","#10533e","#0a342e","#0b4738"][k];ctx.fill()}for(let k=0;k<5;k++){ctx.fillStyle=k%2?"#ffdb74":"#ff536e";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=9;ctx.beginPath();ctx.arc(Math.sin(t*2+k*5)*20,-70+k*18,3,0,TAU);ctx.fill()}ctx.restore()}

function drawTunnel(){
  const pulse=.72+.28*Math.sin(t*5),vanX=480,vanY=118;
  for(let i=0;i<7;i++){
    const z=((i/7+t*speed*.22)%1),scale=.12+z*1.28,w=105*scale,h=76*scale,y=vanY+z*390;
    ctx.save();ctx.translate(vanX,y);ctx.shadowBlur=18+10*pulse;
    ctx.shadowColor=i%2?"#42eaff":"#ff4fa3";
    ctx.strokeStyle=i%2?"rgba(80,235,255,"+(.35+.5*pulse)+")":"rgba(255,86,174,"+(.3+.5*pulse)+")";
    ctx.lineWidth=3+scale*2;ctx.beginPath();ctx.moveTo(-w,-h*.2);
    ctx.quadraticCurveTo(-w,-h,w*.0,-h);ctx.quadraticCurveTo(w,-h,w,h*.2);
    ctx.lineTo(w,h*.68);ctx.quadraticCurveTo(0,h*1.05,-w,h*.68);ctx.closePath();ctx.stroke();
    for(let k=0;k<18;k++){const a=k/18*TAU-Math.PI/2;
      ctx.fillStyle=k%3===0?"#fff2ad":i%2?"#57f3ff":"#ff79c6";
      ctx.shadowBlur=15;ctx.beginPath();ctx.arc(Math.cos(a)*w,Math.sin(a)*h*.78,Math.max(1.5,2.3*scale),0,TAU);ctx.fill()}
    ctx.restore();
  }
  for(const side of [-1,1]){ctx.save();ctx.strokeStyle=side<0?"#48efff":"#ff70c7";ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=20;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(480+side*18,124);ctx.lineTo(480+side*420,540);ctx.stroke();ctx.restore()}
}

function drawLanding(){
  const p=Math.min(1,landTimer/5.8),ease=p*p*(3-2*p);
  ctx.fillStyle="#071326";ctx.fillRect(0,0,W,H);
  // warm indoor hangar / living-room landing bay
  const wall=ctx.createLinearGradient(0,0,0,H);wall.addColorStop(0,"#182d48");wall.addColorStop(1,"#4a3440");ctx.fillStyle=wall;ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#6e4b3d";ctx.fillRect(0,420,W,120);
  ctx.fillStyle="#b88a61";ctx.fillRect(0,416,W,8);
  // tall windows and snowy night beyond
  for(let x of [55,735]){ctx.fillStyle="#081b36";ctx.fillRect(x,65,170,260);ctx.strokeStyle="#d8b77b";ctx.lineWidth=8;ctx.strokeRect(x,65,170,260);ctx.strokeStyle="#d8b77b";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+85,65);ctx.lineTo(x+85,325);ctx.moveTo(x,195);ctx.lineTo(x+170,195);ctx.stroke();for(let j=0;j<24;j++){ctx.fillStyle="#e7f7ff";ctx.globalAlpha=.4+((j%4)/8);ctx.beginPath();ctx.arc(x+(j*47%160)+5,75+(j*71%235),1.7,0,TAU);ctx.fill()}ctx.globalAlpha=1}
  // Christmas tree with ornaments, glowing lights, and star topper
  ctx.save();ctx.translate(480,390);
  ctx.fillStyle="#5c3525";ctx.fillRect(-15,0,30,48);
  for(let k=0;k<5;k++){ctx.beginPath();ctx.moveTo(0,-235+k*43);ctx.lineTo(-100+k*13,-95+k*43);ctx.lineTo(100-k*13,-95+k*43);ctx.closePath();ctx.fillStyle=k%2?"#087044":"#075b3e";ctx.shadowColor="#23d98a";ctx.shadowBlur=12;ctx.fill()}
  ctx.shadowBlur=0;
  for(let k=0;k<34;k++){let yy=-205+(k*37%180),xx=Math.sin(k*2.4)*((yy+250)*.42);ctx.fillStyle=["#ff526c","#ffe17a","#53eaff","#fff0c8"][k%4];ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=15;ctx.beginPath();ctx.arc(xx,yy,4,0,TAU);ctx.fill()}
  ctx.shadowColor="#ffe88a";ctx.shadowBlur=34;ctx.fillStyle="#fff3a8";ctx.beginPath();for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,r=i%2?13:30;ctx.lineTo(Math.cos(a)*r, -250+Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore();
  // landing pad
  ctx.fillStyle="#263e52";ctx.fillRect(320,452,320,18);ctx.strokeStyle="#5ff2ff";ctx.shadowColor="#5ff2ff";ctx.shadowBlur=16;ctx.lineWidth=3;ctx.strokeRect(320,452,320,18);ctx.shadowBlur=0;
  // drone descends and settles on the pad
  const dy=310+ease*138,dx=480+Math.sin(landTimer*1.7)*8;
  ctx.save();ctx.translate(dx,dy);ctx.rotate(Math.sin(landTimer*2)*.025*(1-p));ctx.shadowColor="#8cf7ff";ctx.shadowBlur=25;ctx.fillStyle="#c8f8ff";ctx.beginPath();ctx.ellipse(0,0,35,12,0,0,TAU);ctx.fill();ctx.fillStyle="#284b62";ctx.fillRect(-19,-7,38,14);ctx.strokeStyle="#f0ffff";ctx.lineWidth=4;for(let x of [-38,38]){ctx.beginPath();ctx.moveTo(x*.5,0);ctx.lineTo(x,-12);ctx.stroke();ctx.beginPath();ctx.ellipse(x,-13,17,3,0,0,TAU);ctx.stroke()}ctx.restore();
  ctx.textAlign="center";ctx.fillStyle="#ffe5a6";ctx.font="bold 23px monospace";ctx.shadowColor="#ffcf70";ctx.shadowBlur=18;ctx.fillText(p<1?"RETURNING TO THE NORTH POLE":"SAFE LANDING",480,42);ctx.shadowBlur=0;
  if(p>=1){ctx.fillStyle="#eafff7";ctx.font="bold 14px monospace";ctx.fillText("MERRY CHRISTMAS",480,75)}
}
\nfunction draw(){let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#061126");sky.addColorStop(1,"#173b4d");ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
let glow=ctx.createRadialGradient(480,100,10,480,100,380);glow.addColorStop(0,"#fff0bf35");glow.addColorStop(1,"#fff0bf00");ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
// speed lines
ctx.strokeStyle="#d8f6ff";ctx.globalAlpha=.17;for(let i=0;i<34;i++){let x=(i*91+t*speed*95)%W,y=(i*137+t*speed*260)%H;ctx.lineWidth=i%4===0?2:1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+35+speed*14);ctx.stroke()}ctx.globalAlpha=1;
// vanishing point and lane rails
let horizon=125;ctx.fillStyle="#061c24";ctx.beginPath();ctx.moveTo(330,horizon);ctx.lineTo(630,horizon);ctx.lineTo(960,H);ctx.lineTo(0,H);ctx.fill();
ctx.strokeStyle="#6bd9cc";ctx.globalAlpha=.28;ctx.lineWidth=3;for(let x of [0,320,640,960]){ctx.beginPath();ctx.moveTo(480+(x-480)*.02,horizon);ctx.lineTo(x,H);ctx.stroke()}ctx.globalAlpha=1;
drawTunnel();\nfor(let i=0;i<18;i++){let z=((i*83+t*speed*155)%620)/620,y=horizon+z*z*430,s=.13+z*1.25;let spread=90+z*540;tree(480-spread,y,s,-1);tree(480+spread,y,s,1)}
// gates
for(let g of gates){let z=Math.max(.08,Math.min(1.1,(g.y+130)/670)),y=horizon+z*420,s=.25+z*.8,w=90+z*210;for(let lane=0;lane<3;lane++){if(lane===g.opening)continue;let x=lanes[lane],barY=y;ctx.save();ctx.translate(x,barY);ctx.scale(s,s);ctx.fillStyle="#9b3d48";ctx.shadowColor="#ff5e63";ctx.shadowBlur=12;ctx.fillRect(-48,-8,96,16);ctx.fillStyle="#f2d7ad";for(let k=-3;k<=3;k++)ctx.fillRect(k*14-3,-8,6,16);ctx.restore()}} 
for(let o of objects){let z=Math.max(.1,Math.min(1.2,(o.y+70)/650)),y=horizon+z*410,s=.3+z*.75,x=lanes[o.lane];ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(Math.sin(o.rot)*.08);let c=o.kind==="green"?"#24d878":o.kind==="gold"?"#f4bd43":"#e8465c";ctx.shadowColor=c;ctx.shadowBlur=24;ctx.fillStyle=c;ctx.fillRect(-24,-20,48,40);ctx.shadowBlur=0;ctx.fillStyle="#fff1d1";ctx.fillRect(-5,-20,10,40);ctx.fillRect(-24,-5,48,10);ctx.fillStyle="#fff4d5";ctx.beginPath();ctx.ellipse(-9,-23,10,6,-.4,0,TAU);ctx.ellipse(9,-23,10,6,.4,0,TAU);ctx.fill();ctx.restore()}
ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.tilt);if(player.inv>0&&Math.floor(t*18)%2===0)ctx.globalAlpha=.4;ctx.shadowColor="#7cf4ff";ctx.shadowBlur=24;ctx.fillStyle="#c9f7ff";ctx.beginPath();ctx.ellipse(0,0,34,13,0,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#25465b";ctx.fillRect(-19,-8,38,16);ctx.fillStyle="#ffe18a";ctx.beginPath();ctx.arc(0,0,6,0,TAU);ctx.fill();ctx.strokeStyle="#e4ffff";ctx.lineWidth=4;for(let x of [-38,38]){ctx.beginPath();ctx.moveTo(x*.5,0);ctx.lineTo(x,-12);ctx.stroke();ctx.beginPath();ctx.ellipse(x,-13,18,3,Math.sin(t*22)*.18,0,TAU);ctx.stroke()}ctx.restore();
for(let p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill()}ctx.globalAlpha=1;
if(state==="landing"||state==="over")drawLanding();\nif(flash>0&&state==="playing"){ctx.fillStyle="rgba(255,30,55,"+Math.min(.24,flash)+")";ctx.fillRect(0,0,W,H)}
}
function frame(now){let dt=Math.min(.04,(now-last)/1000||0);last=now;update(dt);draw();requestAnimationFrame(frame)}
makeInitial();function makeInitial(){draw();requestAnimationFrame(frame)}last=performance.now();
})();