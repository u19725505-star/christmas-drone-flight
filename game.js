(() => {
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d"),$=id=>document.getElementById(id);
const W=960,H=540,TAU=Math.PI*2,lanes=[260,480,700];
const storage={get(k){try{return window.localStorage.getItem(k)}catch(e){return null}},set(k,v){try{window.localStorage.setItem(k,v)}catch(e){}}};
let state="ready",last=0,t=0,landTimer=0,score=0,giftsCollected=0,best=Number(storage.get("moonlit-best")||0),playerLane=1,speed=1,spawn=0,objects=[],gates=[],particles=[],flash=0,toastTimer=0,toastText="",name="Pilot",audio=null,soundOn=true,scoreSaved=false;
let player={x:480,y:414,tilt:0,inv:0};
const stored=()=>{try{return JSON.parse(storage.get("moonlit-leaderboard")||"[]")}catch(e){return[]}};
let leaderboard=stored();
$("best").textContent=String(best).padStart(6,"0");
function rand(a,b){return a+Math.random()*(b-a)}
function unlockAudio(){if(!soundOn)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=audio||new AC();if(audio.state==="suspended")audio.resume()}catch(e){}}
function tone(freq,dur=.1,wave="sine",vol=.045,delay=0){if(!soundOn)return;try{unlockAudio();if(!audio)return;const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay;o.type=wave;o.frequency.setValueAtTime(freq,now);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(vol,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+dur);o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+dur+.02)}catch(e){}}
function noise(dur=.18,vol=.035,filter=1100){if(!soundOn)return;try{unlockAudio();if(!audio)return;const n=Math.floor(audio.sampleRate*dur),buf=audio.createBuffer(1,n,audio.sampleRate),data=buf.getChannelData(0);for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*(1-i/n);const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=buf;f.type="lowpass";f.frequency.value=filter;g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+dur);src.connect(f);f.connect(g);g.connect(audio.destination);src.start();src.stop(audio.currentTime+dur)}catch(e){}}
function beep(f=700,d=.08){tone(f,d,"sine",.04)}
function playFX(kind){if(!soundOn)return;
 if(kind==="start"){tone(440,.12,"triangle");tone(660,.16,"triangle",.045,.12);tone(880,.2,"sine",.04,.25);noise(.22,.018,1800)}
 else if(kind==="lane"){tone(520,.055,"sawtooth",.018);tone(760,.075,"sine",.025,.035);noise(.09,.018,2400)}
 else if(kind==="green"){tone(784,.13,"sine",.045);tone(988,.16,"sine",.045,.09);tone(1318,.22,"triangle",.05,.18);tone(1568,.24,"sine",.025,.3);noise(.2,.025,3200)}
 else if(kind==="gold"){tone(659,.13,"sine",.04);tone(880,.18,"triangle",.045,.1);tone(1175,.2,"sine",.03,.2)}
 else if(kind==="bad"){tone(190,.22,"sawtooth",.05);tone(125,.28,"square",.035,.08);noise(.22,.045,650)}
 else if(kind==="gate"){tone(620,.08,"triangle",.035);tone(920,.13,"sine",.03,.08)}
 else if(kind==="impact"){noise(.32,.07,520);tone(95,.24,"sawtooth",.045);tone(65,.28,"square",.025,.06)}
 else if(kind==="landing"){tone(523,.2,"sine",.04);tone(659,.2,"sine",.04,.18);tone(784,.3,"triangle",.045,.36);tone(1047,.45,"sine",.035,.58);noise(.35,.018,1500)}
 else if(kind==="splash"){noise(.24,.045,1250);tone(440,.09,"sine",.025);tone(660,.13,"sine",.025,.07)}
}
function toast(s,color="#fff0a8"){toastText=s;$("toast").textContent=s;$("toast").style.color=color;$("toast").classList.add("show");toastTimer=.95}
function burst(x,y,color,n=28){for(let i=0;i<n;i++){let a=rand(0,TAU),v=rand(80,340);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.35,.8),max:.8,r:rand(2,6),color})}}
function reset(){t=0;landTimer=0;score=0;giftsCollected=0;speed=1;spawn=.45;objects=[];gates=[];particles=[];flash=0;playerLane=1;player={x:480,y:414,tilt:0,inv:0};$("score").textContent="000000";$("gifts").textContent="0"}
function start(){unlockAudio();playFX("start");name=($("playerName").value.trim()||"Pilot").slice(0,16);$("playerName").value=name;reset();scoreSaved=false;state="playing";$("overlay").classList.add("hidden");$("endPanel").classList.add("hidden");$("stepName").classList.remove("hidden");$("stepFlight").classList.add("hidden");last=performance.now()}
function finish(){if(state!=="playing"||scoreSaved)return;state="landing";landTimer=0;$("finalScore").textContent=Math.floor(score).toLocaleString();toast("HOME STRETCH · LANDING SEQUENCE","#ffe3a4");playFX("landing")}
$("nextStep").addEventListener("click",()=>{name=($("playerName").value.trim()||"Pilot").slice(0,16);$("playerName").value=name;$("stepName").classList.add("hidden");$("stepFlight").classList.remove("hidden")});$("backStep").addEventListener("click",()=>{$("stepFlight").classList.add("hidden");$("stepName").classList.remove("hidden")});$("start").addEventListener("click",start);$("again").addEventListener("click",()=>{window.location.reload()});
$("sound").addEventListener("click",()=>{soundOn=!soundOn;$("sound").textContent=soundOn?"♫ SOUND ON":"♫ SOUND OFF";if(soundOn){unlockAudio();playFX("start")}});
function saveScore(){if(scoreSaved)return;scoreSaved=true;let rows=stored();rows.push({name,score:Math.floor(score),date:new Date().toISOString()});rows.sort((a,b)=>b.score-a.score);rows=rows.slice(0,10);storage.set("moonlit-leaderboard",JSON.stringify(rows));leaderboard=rows;renderBoard();$("rankMessage").textContent=rows.findIndex(x=>x.name===name&&x.score===Math.floor(score))===0?"YOU'RE THE NEW LOCAL CHAMPION!":"SCORE SAVED ON THIS DEVICE";submitOnline();}
// Optional Supabase REST integration: configure these two values to enable a shared online leaderboard.
const SUPABASE_URL="",SUPABASE_ANON_KEY="";
async function submitOnline(){if(!SUPABASE_URL||!SUPABASE_ANON_KEY)return;try{await fetch(SUPABASE_URL+"/rest/v1/scores",{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({player_name:name,score:Math.floor(score)})});await loadOnline()}catch(e){$("rankMessage").textContent="LOCAL SCORE SAVED · ONLINE BOARD UNAVAILABLE"}}
async function loadOnline(){if(!SUPABASE_URL||!SUPABASE_ANON_KEY)return;try{let r=await fetch(SUPABASE_URL+"/rest/v1/scores?select=player_name,score,created_at&order=score.desc&limit=10",{headers:{apikey:SUPABASE_ANON_KEY,Authorization:"Bearer "+SUPABASE_ANON_KEY}});if(!r.ok)throw Error();let data=await r.json();leaderboard=data.map(x=>({name:x.player_name,score:x.score}));renderBoard()}catch(e){}}
function renderBoard(){let list=$("leaderboard");list.innerHTML="";(leaderboard.length?leaderboard:[{name:"No scores yet",score:"—"}]).slice(0,10).forEach((r,i)=>{let li=document.createElement("li"),n=document.createElement("span"),s=document.createElement("b");n.textContent=(i+1)+". "+r.name;s.textContent=typeof r.score==="number"?r.score.toLocaleString():r.score;li.append(n,s);list.append(li)})}
$("showBoard").addEventListener("click",()=>{$("boardPanel").classList.toggle("hidden");loadOnline()});renderBoard();
function shiftLane(){if(state!=="playing")return;playerLane=(playerLane+1)%3;playFX("lane")}
canvas.addEventListener("pointerdown",e=>{e.preventDefault();if(state==="playing")shiftLane()},{passive:false});
$("dodge").addEventListener("pointerdown",e=>{e.preventDefault();shiftLane()});
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"," ","a","d"].includes(e.key))e.preventDefault();if(state==="playing"&&(e.key==="ArrowLeft"||e.key==="a"))playerLane=(playerLane+2)%3;else if(state==="playing"&&(e.key==="ArrowRight"||e.key==="d"||e.key===" "))shiftLane();else if(state!=="playing"&&e.key==="Enter")start()});
function spawnThing(){let lane=Math.floor(rand(0,3)),kind=Math.random()<.22?"bad":Math.random()<.55?"green":"gold";objects.push({lane,y:-45,kind,rot:rand(0,TAU),hit:false})}
function update(dt){t+=dt;for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*dt;p.life-=dt}particles=particles.filter(p=>p.life>0);if(flash>0)flash-=dt;if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show")}
if(state==="landing"){landTimer+=dt;if(landTimer>=5.8){state="over";$("endPanel").classList.remove("hidden");saveScore();playFX("landing")}return}if(state!=="playing")return;speed=Math.min(2.9,1+t*.018);score+=dt*14*speed;player.x+=(lanes[playerLane]-player.x)*Math.min(1,dt*13);player.tilt+=(Math.sign(lanes[playerLane]-player.x)*.22-player.tilt)*Math.min(1,dt*8);player.inv=Math.max(0,player.inv-dt);
spawn-=dt*speed;if(spawn<=0){spawnThing();if(Math.random()<.68){let lane=Math.floor(rand(0,3));gates.push({lane,y:-130,opening:Math.floor(rand(0,3)),hit:false})}spawn=rand(.58,.9)}
for(let o of objects){o.y+=330*speed*dt;o.rot+=dt*2;if(!o.hit&&o.y>player.y-24&&o.y<player.y+24&&o.lane===playerLane){o.hit=true;if(o.kind==="green"){giftsCollected++;score+=500;burst(lanes[o.lane],player.y,"#51ff9a",34);toast("+500  PERFECT GIFT","#65ffab");playFX("green");playFX("splash")}else if(o.kind==="gold"){giftsCollected++;score+=200;burst(lanes[o.lane],player.y,"#ffd45e",24);toast("+200  GOLDEN GIFT","#ffe08a");playFX("gold");playFX("splash")}else{score=Math.max(0,score-200);flash=.22;burst(lanes[o.lane],player.y,"#ff465f",32);toast("−200  CURSED PRESENT","#ff6877");playFX("bad")}}}
for(let g of gates){g.y+=310*speed*dt;if(!g.hit&&g.y>player.y-18&&g.y<player.y+18){g.hit=true;if(playerLane!==g.opening){score=Math.max(0,score-200);flash=.28;burst(player.x,player.y,"#ff4058",30);toast("−200  FENCE HIT","#ff6978");playFX("impact")}else{score+=100;burst(player.x,player.y,"#7df6ff",12);toast("CLEAN GATE +100","#a8faff");playFX("gate")}}}
objects=objects.filter(o=>!o.hit&&o.y<H+60);gates=gates.filter(g=>g.y<H+160);
$("score").textContent=String(Math.floor(score)).padStart(6,"0");$("gifts").textContent=String(giftsCollected);
if(score>best){best=Math.floor(score);storage.set("moonlit-best",best);$("best").textContent=String(best).padStart(6,"0")}
if(t>95)finish();
}
function tree(x,y,s,side){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#071b1c";ctx.fillRect(-5,0,10,42);for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(0,-100+k*24);ctx.lineTo(-42+k*7,-25+k*24);ctx.lineTo(42-k*7,-25+k*24);ctx.closePath();ctx.fillStyle=["#0c4034","#10533e","#0a342e","#0b4738"][k];ctx.fill()}for(let k=0;k<5;k++){ctx.fillStyle=k%2?"#ffdb74":"#ff536e";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=9;ctx.beginPath();ctx.arc(Math.sin(t*2+k*5)*20,-70+k*18,3,0,TAU);ctx.fill()}ctx.restore()}

function drawTunnel(){
  // Strong pseudo-3D roller-coaster tunnel: the camera follows a twisting,
  // banking spline. Near ribs expand rapidly toward the cockpit.
  const horizon=128,bank=Math.sin(t*.62)*.13+Math.sin(t*1.17)*.045;
  const curve=(z)=>Math.sin(t*.46+z*2.4)*72+Math.sin(t*.91+z*4.1)*24;
  const pulse=.72+.28*Math.sin(t*8);
  for(let i=13;i>=0;i--){
    const z=((i/14+t*speed*.34)%1);
    const scale=.16+z*1.48;
    const cx=480+curve(z)-curve(0)*.18;
    const rx=75+scale*265, ry=36+scale*172;
    ctx.save();ctx.translate(cx,horizon+z*380);ctx.rotate(bank*(.25+z));
    ctx.lineWidth=1.4+z*5.4;ctx.strokeStyle=i%2?"rgba(58,238,255,"+(.36+.5*pulse)+")":"rgba(255,65,165,"+(.34+.5*pulse)+")";
    ctx.shadowColor=i%2?"#31eaff":"#ff3caa";ctx.shadowBlur=13+z*23;
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.stroke();
    // Structural cross braces around the tunnel wall.
    ctx.globalAlpha=.28+.55*z;ctx.lineWidth=1+z*2;ctx.beginPath();
    ctx.moveTo(-rx*.78,-ry*.62);ctx.lineTo(rx*.78,ry*.62);
    ctx.moveTo(rx*.78,-ry*.62);ctx.lineTo(-rx*.78,ry*.62);ctx.stroke();
    for(let k=0;k<36;k++){const a=k/36*TAU,px=Math.cos(a)*rx,py=Math.sin(a)*ry;
      ctx.globalAlpha=.55+.4*Math.sin(t*9+k);ctx.fillStyle=k%3===0?"#fff1b2":(i%2?"#5df5ff":"#ff70c7");
      ctx.shadowBlur=8+z*17;ctx.beginPath();ctx.arc(px,py,1.1+z*2.5,0,TAU);ctx.fill()}
    ctx.restore();
  }
  // The track rails twist with the same camera path, selling banking and drops.
  for(let side of [-1,1]){ctx.save();ctx.beginPath();for(let j=0;j<=28;j++){const z=j/28,cx=480+curve(z)-curve(0)*.18,spread=10+z*405,y=horizon+z*410+(Math.sin(t*.8+z*5)*z*18);const x=cx+side*spread*Math.cos(bank*z);if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle=side<0?"#ff70c7":"#68f5ff";ctx.lineWidth=3;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.stroke();ctx.restore()}
  // Speed streaks race from the vanishing point to the cockpit.
  for(let i=0;i<24;i++){const z=((i/24+t*speed*.8)%1),cx=480+curve(z)-curve(0)*.18,y=horizon+z*390,w=8+z*190;ctx.save();ctx.globalAlpha=.12+z*.42;ctx.strokeStyle=i%2?"#ff70c7":"#72f5ff";ctx.lineWidth=1+z*2;ctx.beginPath();ctx.moveTo(cx-w,y-5-z*15);ctx.lineTo(cx+w,y+5+z*15);ctx.stroke();ctx.restore()}
}
function drawMoonSnow(){
  // Large moon behind the distant tunnel mouth.
  const moon=ctx.createRadialGradient(142,78,8,142,78,86);
  moon.addColorStop(0,"#fffde8");moon.addColorStop(.58,"#dcecff");moon.addColorStop(1,"#9bbde0");
  ctx.save();ctx.shadowColor="#b8dfff";ctx.shadowBlur=42;ctx.fillStyle=moon;ctx.beginPath();ctx.arc(142,78,43,0,TAU);ctx.fill();ctx.shadowBlur=0;
  ctx.fillStyle="rgba(110,145,180,.20)";for(const c of [[126,67,8],[154,91,11],[160,57,5],[132,101,4]]){ctx.beginPath();ctx.arc(c[0],c[1],c[2],0,TAU);ctx.fill()}ctx.restore();
  // Continuous layered snowfall, drifting toward the cockpit.
  for(let i=0;i<125;i++){const x=(i*173.7+Math.sin(t*.7+i)*17+W)%W,y=((i*91.3+t*(35+(i%7)*12))%H);const r=.7+(i%4)*.48;
    ctx.globalAlpha=.28+(i%5)*.12;ctx.fillStyle="#e9f7ff";ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  ctx.globalAlpha=1;
}
function drawRoadAndElves(){
  // A snow-dusted three-lane road converges at the horizon like a coaster track.
  const vanishX=480+Math.sin(t*.48)*64+Math.sin(t*1.13)*18,vanishY=145+Math.sin(t*.72)*9;
  ctx.save();
  const road=ctx.createLinearGradient(0,vanishY,0,H);road.addColorStop(0,"#172d43");road.addColorStop(.45,"#14283c");road.addColorStop(1,"#26384a");
  ctx.fillStyle=road;ctx.beginPath();ctx.moveTo(466,vanishY);ctx.lineTo(494,vanishY);ctx.lineTo(900,H);ctx.lineTo(60,H);ctx.closePath();ctx.fill();
  // Raised snowy shoulders and guard rails.
  for(const side of [-1,1]){ctx.strokeStyle="#c9efff";ctx.globalAlpha=.8;ctx.lineWidth=5;ctx.shadowColor="#7ceaff";ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(vanishX+side*13,vanishY+3);ctx.lineTo(vanishX+side*430,H);ctx.stroke();
    ctx.strokeStyle="#ff6fc2";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(vanishX+side*18,vanishY+3);ctx.lineTo(vanishX+side*450,H);ctx.stroke()}
  ctx.shadowBlur=0;ctx.globalAlpha=.7;
  for(let lane=1;lane<=2;lane++){const x=vanishX+(lane-1)*2;ctx.strokeStyle="#d8f7ff";ctx.lineWidth=2;ctx.setLineDash([18,22]);ctx.lineDashOffset=-(t*95);ctx.beginPath();ctx.moveTo(x,vanishY);ctx.lineTo(x+(lane===1?-110:110),H);ctx.stroke()}ctx.setLineDash([]);
  // Perspective waypoints: glowing rings and directional chevrons mark the coaster route.
  for(let i=0;i<5;i++){const z=((i/5+t*speed*.19)%1),y=vanishY+z*z*385,spread=18+z*245,rx=18+z*170,ry=7+z*35;ctx.save();ctx.translate(vanishX+Math.sin(t*.48+i*.8)*z*45,y);ctx.scale(1,ry/rx);ctx.strokeStyle=i%2?"#ff79d0":"#76f8ff";ctx.globalAlpha=.32+z*.55;ctx.lineWidth=2+z*4;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(0,0,rx,rx,0,0,TAU);ctx.stroke();ctx.restore();if(i===2&&z>.22&&z<.82){ctx.save();ctx.globalAlpha=.7;ctx.fillStyle="#fff0ad";ctx.font="bold 10px monospace";ctx.textAlign="center";ctx.fillText("WAYPOINT 0"+(i+1),vanishX,y-ry-12);ctx.restore()}}
  // Moving roadside lamps establish depth and roller-coaster speed.
  for(let i=0;i<11;i++){const z=((i/11+t*speed*.24)%1),y=vanishY+z*z*400,spread=18+z*430,sz=2+z*5;
    for(const side of [-1,1]){const x=vanishX+side*spread;ctx.fillStyle=i%2?"#8ef7ff":"#ffe4a0";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=10+z*15;ctx.beginPath();ctx.arc(x,y,sz,0,TAU);ctx.fill();ctx.fillStyle="#d8efff";ctx.fillRect(x-1,y+sz,2,18*z)}}
  ctx.restore();
  // Little North Pole elves walking along the snowy sidewalks.
  for(let i=0;i<7;i++){const z=((i/7+t*speed*.10)%1),y=190+z*z*335,scale=.18+z*.72;
    for(const side of [-1,1]){const x=480+side*(38+z*390);drawElf(x,y,scale,t*4+i*2.3,side)}}
}
function drawElf(x,y,s,phase,side){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);const step=Math.sin(phase)*7;
  // Boots and swinging legs.
  ctx.strokeStyle="#172437";ctx.lineWidth=7;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-5,2);ctx.lineTo(-7+step,-15);ctx.moveTo(5,2);ctx.lineTo(7-step,-15);ctx.stroke();
  ctx.fillStyle="#211d2c";ctx.fillRect(-14+step,-17,12,6);ctx.fillRect(4-step,-17,12,6);
  // Green coat, bright belt, and swinging arms.
  ctx.fillStyle="#0b9b60";ctx.beginPath();ctx.roundRect(-13,-43,26,31,6);ctx.fill();
  ctx.fillStyle="#f5d16d";ctx.fillRect(-13,-29,26,5);ctx.fillStyle="#d84c59";ctx.fillRect(-3,-30,7,7);
  ctx.strokeStyle="#f3c9a5";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-10,-39);ctx.lineTo(-17+step*.5,-26);ctx.moveTo(10,-39);ctx.lineTo(17-step*.5,-27);ctx.stroke();
  // Face, ears, and classic pointed red hat.
  ctx.fillStyle="#f2c69e";ctx.beginPath();ctx.arc(0,-51,11,0,TAU);ctx.fill();
  ctx.fillStyle="#fff0d8";ctx.beginPath();ctx.arc(0,-46,6,0,Math.PI);ctx.fill();
  ctx.fillStyle="#c92e48";ctx.beginPath();ctx.moveTo(-12,-58);ctx.lineTo(4,-83);ctx.lineTo(12,-57);ctx.closePath();ctx.fill();
  ctx.fillStyle="#fff2db";ctx.beginPath();ctx.arc(4,-82,4,0,TAU);ctx.fill();ctx.fillRect(-13,-60,26,5);
  ctx.fillStyle="#1a2635";ctx.beginPath();ctx.arc(-4,-52,1.4,0,TAU);ctx.arc(4,-52,1.4,0,TAU);ctx.fill();
  ctx.restore();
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

function draw(){
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"#020615");sky.addColorStop(.55,"#07152d");sky.addColorStop(1,"#090d20");ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // arcade starfield and tunnel entry glow
  for(let i=0;i<90;i++){const x=(i*137)%W,y=(i*83+t*speed*38)%H;ctx.fillStyle=i%3?"#9bdfff":"#ffe9a8";ctx.globalAlpha=.25+(i%5)*.12;ctx.fillRect(x,y,1.5,1.5)}ctx.globalAlpha=1;
  const core=ctx.createRadialGradient(480,155,8,480,155,420);core.addColorStop(0,"#123d61");core.addColorStop(.55,"#091b36");core.addColorStop(1,"#020615");ctx.fillStyle=core;ctx.fillRect(0,0,W,H);
  drawMoonSnow();
  drawTunnel();
  drawRoadAndElves();
  // Snowy forest glimpses beyond the tunnel sides.
  for(let i=0;i<9;i++){const z=((i*97+t*speed*100)%600)/600,y=155+z*z*360,sc=.15+z*.72;tree(45+z*85,y,sc,-1);tree(915-z*85,y,sc,1)}
  // barriers and pickups are drawn in strong perspective within the tunnel
  for(let g of gates){const z=Math.max(.08,Math.min(1.1,(g.y+130)/670)),y=125+z*410,sc=.25+z*.85;for(let lane=0;lane<3;lane++){if(lane===g.opening)continue;ctx.save();ctx.translate(lanes[lane],y);ctx.scale(sc,sc);ctx.shadowColor="#ff3d65";ctx.shadowBlur=24;ctx.fillStyle="#ff345b";ctx.fillRect(-55,-10,110,20);ctx.fillStyle="#fff0d0";for(let k=-3;k<=3;k++)ctx.fillRect(k*16-3,-10,6,20);ctx.restore()}}
  for(let o of objects){const z=Math.max(.1,Math.min(1.2,(o.y+70)/650)),y=130+z*400,sc=.32+z*.88,x=lanes[o.lane];ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.rotate(Math.sin(o.rot)*.1);const c=o.kind==="green"?"#24f58b":o.kind==="gold"?"#ffd34e":"#ff365f";ctx.shadowColor=c;ctx.shadowBlur=30;ctx.fillStyle=c;ctx.fillRect(-25,-22,50,44);ctx.shadowBlur=0;ctx.fillStyle="#fff5dc";ctx.fillRect(-6,-22,12,44);ctx.fillRect(-25,-6,50,12);ctx.fillStyle="#fff4cf";ctx.beginPath();ctx.ellipse(-10,-25,11,7,-.4,0,TAU);ctx.ellipse(10,-25,11,7,.4,0,TAU);ctx.fill();ctx.restore()}
  // player drone with thruster glow, rotor arms and navigation lamps
  ctx.save();ctx.translate(player.x,player.y);ctx.rotate(player.tilt);if(player.inv>0&&Math.floor(t*18)%2===0)ctx.globalAlpha=.4;
  const flame=ctx.createLinearGradient(0,5,0,65);flame.addColorStop(0,"#b8ffffaa");flame.addColorStop(1,"#36cfff00");ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(-13,8);ctx.lineTo(0,70+Math.sin(t*35)*8);ctx.lineTo(13,8);ctx.fill();
  ctx.shadowColor="#59edff";ctx.shadowBlur=32;ctx.fillStyle="#d9fbff";ctx.beginPath();ctx.ellipse(0,0,38,15,0,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="#18364e";ctx.fillRect(-20,-9,40,18);ctx.fillStyle="#ffe88b";ctx.beginPath();ctx.arc(0,0,7,0,TAU);ctx.fill();
  for(let x of [-39,39]){ctx.strokeStyle="#eaffff";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x*.5,0);ctx.lineTo(x,-13);ctx.stroke();ctx.strokeStyle="#6cf4ff";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,-14,19,4,Math.sin(t*25)*.15,0,TAU);ctx.stroke();ctx.fillStyle=x<0?"#ff4e82":"#4df7ff";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=16;ctx.beginPath();ctx.arc(x,-14,4,0,TAU);ctx.fill()}ctx.restore();
  for(let p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill()}ctx.globalAlpha=1;
  // Foreground flakes create a layered, close-to-camera snowfall.
  for(let i=0;i<34;i++){const x=(i*281+t*(75+i%5*14))%W,y=(i*127+t*(95+i%4*18))%H;ctx.globalAlpha=.4;ctx.fillStyle="#f4fbff";ctx.beginPath();ctx.arc(x,y,1.1+(i%3),0,TAU);ctx.fill()}ctx.globalAlpha=1;
  // arcade scanlines and edge vignette
  ctx.fillStyle="rgba(0,0,0,.12)";for(let y=0;y<H;y+=5)ctx.fillRect(0,y,W,1);
  const vg=ctx.createRadialGradient(480,270,140,480,270,590);vg.addColorStop(0,"#00000000");vg.addColorStop(1,"#00091499");ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  if(state==="landing"||state==="over")drawLanding();
  if(flash>0&&state==="playing"){ctx.fillStyle="rgba(255,30,55,"+Math.min(.24,flash)+")";ctx.fillRect(0,0,W,H)}
}
function frame(now){let dt=Math.min(.04,(now-last)/1000||0);last=now;update(dt);draw();requestAnimationFrame(frame)}
makeInitial();function makeInitial(){draw();requestAnimationFrame(frame)}last=performance.now();
})();