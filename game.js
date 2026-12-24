(() => {
  "use strict";
  const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
  const $=id=>document.getElementById(id);
  const W=960,H=540,TAU=Math.PI*2;
  let state="ready",last=0,time=0,score=0,gifts=0,best=Number(localStorage.getItem("moonlit-best")||0);
  let drone={x:W*.5,y:H*.73,vx:0,tilt:0,inv:0};
  let snow=[],ornaments=[],hazards=[],particles=[],clouds=[];
  let spawnGift=0,spawnHazard=0,toastTimer=0,soundOn=true,audio=null;
  $("best").textContent=String(best).padStart(5,"0");
  function rand(a,b){return a+Math.random()*(b-a)}
  function makeSnow(){snow=Array.from({length:150},()=>({x:rand(0,W),y:rand(0,H),r:rand(.7,2.5),v:rand(18,75),drift:rand(-17,17),a:rand(.25,.9)}))}
  function makeClouds(){clouds=Array.from({length:8},(_,i)=>({x:i*155+rand(-30,30),y:rand(35,245),w:rand(65,150),a:rand(.025,.08)}))}
  function reset(){score=0;gifts=0;time=0;spawnGift=.3;spawnHazard=3;drone={x:W*.5,y:H*.73,vx:0,tilt:0,inv:0};ornaments=[];hazards=[];particles=[];$("score").textContent="00000";$("gifts").textContent="0";makeSnow();makeClouds()}
  function start(){reset();state="playing";$("overlay").classList.add("hidden");last=performance.now();beep(620,.07)}
  $("start").addEventListener("click",start);
  $("sound").addEventListener("click",()=>{soundOn=!soundOn;$("sound").textContent=soundOn?"♫ SOUND ON":"♫ SOUND OFF";});
  function beep(freq=700,dur=.08){if(!soundOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.value=freq;g.gain.setValueAtTime(.045,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch(e){}}
  const keys={};window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys[e.key.toLowerCase()]=true;if(state!=="playing"&&(e.key==="Enter"||e.key===" "))start()});
  window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
  let pointer=null;
  function pointerX(e){const r=canvas.getBoundingClientRect();return (e.clientX-r.left)/r.width*W}
  canvas.addEventListener("pointerdown",e=>{pointer=pointerX(e);canvas.setPointerCapture(e.pointerId);if(state!=="playing")start()});
  canvas.addEventListener("pointermove",e=>{if(pointer!==null)pointer=pointerX(e)});
  canvas.addEventListener("pointerup",()=>pointer=null);canvas.addEventListener("pointercancel",()=>pointer=null);
  function burst(x,y,color,n=14){for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(45,210);particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.35,.8),max:.8,r:rand(2,5),color})}}
  function announce(text){const t=$("toast");t.textContent=text;t.classList.add("show");toastTimer=1.1}
  function update(dt){
    time+=dt;
    for(const f of snow){f.y+=f.v*dt;f.x+=Math.sin(time*.7+f.y*.012)*f.drift*dt;if(f.y>H+5){f.y=-5;f.x=rand(0,W)}if(f.x<0)f.x=W;if(f.x>W)f.x=0}
    for(const c of clouds){c.x-=7*dt;if(c.x+c.w<0)c.x=W+rand(0,80)}
    if(state!=="playing")return;
    const left=keys.arrowleft||keys.a,right=keys.arrowright||keys.d;
    let target=drone.x;
    if(pointer!==null)target=pointer;else target+=((right?1:0)-(left?1:0))*360*dt;
    if(pointer!==null)drone.x+=(target-drone.x)*Math.min(1,dt*8);else drone.vx=((right?1:0)-(left?1:0))*370;
    if(pointer===null)drone.x+=drone.vx*dt;
    drone.x=Math.max(55,Math.min(W-55,drone.x));
    drone.tilt+=(Math.max(-.32,Math.min(.32,drone.vx/1000))-drone.tilt)*Math.min(1,dt*6);
    drone.inv=Math.max(0,drone.inv-dt);
    score+=dt*9;
    spawnGift-=dt;spawnHazard-=dt;
    if(spawnGift<=0){ornaments.push({x:rand(75,W-75),y:-35,r:rand(15,20),kind:Math.random()<.5?"ruby":"gold",spin:rand(0,TAU),v:rand(145,205)});spawnGift=rand(.72,1.12)}
    if(spawnHazard<=0){hazards.push({x:rand(70,W-70),y:-35,r:rand(16,23),spin:rand(0,TAU),v:rand(180,245)});spawnHazard=rand(1.5,2.2)}
    for(const o of ornaments){o.y+=o.v*dt;o.spin+=dt*1.8;if(Math.hypot(o.x-drone.x,o.y-drone.y)<o.r+24){o.hit=true;gifts++;score+=100;burst(o.x,o.y,o.kind==="ruby"?"#ff6e82":"#ffdf88",20);announce("+100  ORNAMENT COLLECTED");beep(o.kind==="ruby"?880:1040,.09)}}
    for(const h of hazards){h.y+=h.v*dt;h.spin+=dt*2.4;if(drone.inv<=0&&Math.hypot(h.x-drone.x,h.y-drone.y)<h.r+20){h.hit=true;drone.inv=1.15;score=Math.max(0,score-75);burst(drone.x,drone.y,"#9edcff",18);announce("FROST BUMP  −75");beep(180,.16)}}
    ornaments=ornaments.filter(o=>!o.hit&&o.y<H+50);hazards=hazards.filter(h=>!h.hit&&h.y<H+50);
    for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=100*dt;p.life-=dt}
    particles=particles.filter(p=>p.life>0);
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show")}
    $("score").textContent=String(Math.floor(score)).padStart(5,"0");$("gifts").textContent=String(gifts);
    if(score>best){best=Math.floor(score);localStorage.setItem("moonlit-best",best);$("best").textContent=String(best).padStart(5,"0")}
  }
  function roundedRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
  function drawSky(){
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#07152d");g.addColorStop(.52,"#142d50");g.addColorStop(1,"#1a3554");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    let glow=ctx.createRadialGradient(745,105,8,745,105,210);glow.addColorStop(0,"rgba(255,226,174,.22)");glow.addColorStop(1,"rgba(255,226,174,0)");ctx.fillStyle=glow;ctx.fillRect(500,0,440,330);
    for(const c of clouds){ctx.fillStyle="rgba(176,205,236,"+c.a+")";ctx.beginPath();ctx.ellipse(c.x,c.y,c.w*.5,13,0,0,TAU);ctx.ellipse(c.x+c.w*.2,c.y-7,c.w*.28,17,0,0,TAU);ctx.fill()}
    ctx.save();ctx.shadowColor="#fff0c6";ctx.shadowBlur=38;ctx.fillStyle="#fff0d0";ctx.beginPath();ctx.arc(745,105,43,0,TAU);ctx.fill();ctx.restore();
    ctx.fillStyle="#d7e2e9";ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(730,92,8,0,TAU);ctx.arc(760,117,6,0,TAU);ctx.fill();ctx.globalAlpha=1;
    for(let i=0;i<55;i++){const x=(i*173.7+Math.sin(i*3+time*.15)*14)%W,y=(i*91.3)%310;ctx.globalAlpha=.3+.5*(.5+.5*Math.sin(time*1.4+i));ctx.fillStyle="#e7f2ff";ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
    // distant snowy hills
    ctx.fillStyle="#213d5d";ctx.beginPath();ctx.moveTo(0,365);for(let x=0;x<=W;x+=40)ctx.lineTo(x,340+Math.sin(x*.009+time*.08)*24+Math.sin(x*.023)*10);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
    ctx.fillStyle="#dceafa";ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(0,371);for(let x=0;x<=W;x+=40)ctx.lineTo(x,342+Math.sin(x*.009+time*.08)*24+Math.sin(x*.023)*10);ctx.lineTo(W,360);ctx.lineTo(0,385);ctx.fill();ctx.globalAlpha=1;
    // pine silhouettes
    for(let i=0;i<13;i++){const x=i*86-20+Math.sin(time*.13+i)*5,y=400+(i%3)*23;tree(x,y,.65+(i%3)*.13)}
  }
  function tree(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle="#081b2c";ctx.fillRect(-5,0,10,44);for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(0,-100+k*28);ctx.lineTo(-37+k*6,-28+k*26);ctx.lineTo(37-k*6,-28+k*26);ctx.closePath();ctx.fillStyle=k===0?"#0b2b31":"#103c3b";ctx.fill()}ctx.restore()}
  function drawSnow(){for(const f of snow){ctx.globalAlpha=f.a;ctx.fillStyle="#eff7ff";ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,TAU);ctx.fill()}ctx.globalAlpha=1}
  function drawOrnament(o){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.sin(o.spin)*.12);const color=o.kind==="ruby"?"#e94e65":"#f3bf56";ctx.shadowColor=color;ctx.shadowBlur=22;ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,o.r,0,TAU);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle="rgba(255,255,255,.42)";ctx.beginPath();ctx.ellipse(-o.r*.35,-o.r*.38,o.r*.22,o.r*.34,-.5,0,TAU);ctx.fill();ctx.strokeStyle="#f8e1a8";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-o.r);ctx.lineTo(0,-o.r-7);ctx.stroke();ctx.strokeStyle="#ffe7a6";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-o.r-8,4,Math.PI,TAU);ctx.stroke();ctx.restore()}
  function drawHazard(h){ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.spin);ctx.shadowColor="#8ddcff";ctx.shadowBlur=18;ctx.strokeStyle="#a9e7ff";ctx.lineWidth=4;ctx.lineCap="round";for(let i=0;i<6;i++){ctx.rotate(TAU/6);ctx.beginPath();ctx.moveTo(0,-h.r);ctx.lineTo(0,h.r);ctx.moveTo(0,-h.r*.65);ctx.lineTo(-6,-h.r*.42);ctx.moveTo(0,-h.r*.65);ctx.lineTo(6,-h.r*.42);ctx.stroke()}ctx.restore()}
  function drawDrone(){
    ctx.save();ctx.translate(drone.x,drone.y);ctx.rotate(drone.tilt);
    if(drone.inv>0&&Math.floor(time*14)%2===0)ctx.globalAlpha=.45;
    ctx.shadowColor="#7de8ff";ctx.shadowBlur=24;ctx.fillStyle="#bdeeff";ctx.beginPath();ctx.ellipse(0,0,29,12,0,0,TAU);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle="#203c59";roundedRect(-17,-9,34,17,6);
    ctx.fillStyle="#ffdb8b";ctx.beginPath();ctx.arc(0,0,5,0,TAU);ctx.fill();
    ctx.strokeStyle="#c8efff";ctx.lineWidth=4;
    for(const x of [-37,37]){ctx.beginPath();ctx.moveTo(x*.55,-3);ctx.lineTo(x, -12);ctx.stroke();ctx.beginPath();ctx.ellipse(x,-13,19,3,Math.sin(time*18)*.16,0,TAU);ctx.stroke()}
    ctx.strokeStyle="#e9f7ff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,10);ctx.lineTo(-18,19);ctx.moveTo(12,10);ctx.lineTo(18,19);ctx.stroke();
    ctx.fillStyle="#a8d7e9";ctx.beginPath();ctx.ellipse(0,-11,10,5,0,Math.PI,TAU);ctx.fill();
    ctx.restore();
  }
  function render(){
    ctx.clearRect(0,0,W,H);drawSky();
    for(const o of ornaments)drawOrnament(o);for(const h of hazards)drawHazard(h);
    for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill()}ctx.globalAlpha=1;
    drawDrone();drawSnow();
    // subtle vignette
    const v=ctx.createRadialGradient(W/2,H/2,160,W/2,H/2,620);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,5,17,.36)");ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  }
  function frame(now){const dt=Math.min(.04,(now-last)/1000||0);last=now;update(dt);render();requestAnimationFrame(frame)}
  makeSnow();makeClouds();render();requestAnimationFrame(frame);
})();