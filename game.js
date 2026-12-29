const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const mapCanvas=document.getElementById('map'),mctx=mapCanvas.getContext('2d');
let W,H,dpr,started=false,keys={},health=100,score=0,mission=0,cam={x:0,y:0};
const player={x:0,y:0,angle:0,r:14,speed:2.35,pulse:0,dash:0};
const heroes=['Ms. Marvel','Iron Man','Captain America','Thor','Hulk','Black Widow','Hawkeye','Spider-Man','Captain Marvel','Monica Rambeau','Doctor Strange','Clea','Wong','Shang-Chi','Ant-Man','Kate Bishop','Cassie Lang','Falcon','Joaquin Torres','Yelena','Bucky','Red Guardian','Walker','Ghost','Sentry','Shuri','M’Baku','Namor','Ciclope','Xavier','Magneto','Deadpool','Wolverine','Gambit','Mystica','Nightcrawler','Bestia','Reed','Susan','Johnny','Ben','Visione','Billy','Tommy','Loki'];
const enemyNames=['Abominio','Ultron','Scarlet Witch','Taskmaster','Agatha','Red Hulk','Maestro','Sentinella','Sentinella','Sentinella'];
let enemies=[],particles=[],buildings=[];
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
function rand(a,b){return a+Math.random()*(b-a)}
for(let i=0;i<150;i++){let bx=rand(-1600,1600),by=rand(-1600,1600);if(Math.abs(bx)<180&&Math.abs(by)<180)continue;buildings.push({x:bx,y:by,w:rand(70,150),h:rand(70,150),c:Math.random()>.5?'#20343a':'#17292f'})}
for(let i=0;i<10;i++)enemies.push({x:rand(-1200,1200),y:rand(-1200,1200),r:15,hp:i===0?220:100,type:i===0?'ABOMINIO':enemyNames[i],cool:rand(0,100)});
const questSteps=[['ESCAPE THE ADVISORY PATROL','Reach the Resistance safehouse'],['LIBERATE THE TERRIGEN DISTRICT','Clear the blockade'],['INFILTRATE ANARCHY CORPORATION','Destroy the Sentinel core'],['BREAK THE FINAL LOCKDOWN','Defeat Camilo Pista']];
function setHero(name){document.getElementById('heroName').textContent=name.toUpperCase();document.getElementById('heroPortrait').textContent=name.split(' ').map(s=>s[0]).join('').slice(0,2).toUpperCase();}
const roster=document.getElementById('heroes');heroes.forEach((h,i)=>{let b=document.createElement('button');b.className='hero';b.innerHTML=h+(i<3?'<b>READY</b>':'');b.onclick=()=>{setHero(h);document.getElementById('roster').classList.remove('open')};roster.appendChild(b)});
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key==='Tab'){e.prevent;document.getElementById('roster').classList.toggle('open')}if(e.key.toLower?false:false){};if(e.key.toLowerCase()==='e')power();if(e.key==='Shift')dash();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
canvas.addEventListener('pointerdown',e=>{attack(e.clientX,e.clientY)});canvas.addEventListener('pointermove',e=>{if(started){let sx=e.clientX-W/2,sy=e.clientY-H/2;player.angle=Math.atan2(sy,sx)}});
document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();const a=b.dataset.action;if(a==='attack')attack(W/2,H/2);if(a==='power')power();if(a==='dash')dash()}));
function attack(sx,sy){if(!started)return;let a=player.angle+Math.atan2((sy||H/2)-H/2,(sx||W/2)-W/2)-0; // visual pulse
 player.pulse=10;for(let e of enemies){let dx=e.x-player.x,dy=e.y-player.y;if(Math.hypot(dx,dy)<90){e.hp-=22;particles.push({x:e.x,y:e.y,vx:rand(-3,3),vy:-rand(1,4),life:30,c:'#dfff70'})}}}
function power(){if(!started)return;player.pulse=22;for(let e of enemies){if(Math.hypot(e.x-player.x,e.y-player.y)<180)e.hp-=45}health=Math.min(100,health+8)}
function dash(){if(!started)return;player.dash=18}
function isoWorld(x,y){return{x:x-cam.x+W/2,y:y-cam.y+H/2}}
function draw(){ctx.clearRect(0,0,W,H);let t=performance.now()/1000;cam.x+=(player.x-cam.x)*.08;cam.y+=(player.y-cam.y)*.08;
 ctx.fillStyle='#091419';ctx.fillRect(0,0,W,H);
 // road grid
 ctx.save();ctx.translate(W/2-cam.x,H/2-cam.y);ctx.strokeStyle='rgba(106,145,146,.08)';ctx.lineWidth=1;for(let i=-1800;i<=1800;i+=100){ctx.beginPath();ctx.moveTo(i,-1800);ctx.lineTo(i,1800);ctx.stroke();ctx.beginPath();ctx.moveTo(-1800,i);ctx.lineTo(1800,i);ctx.stroke()}ctx.restore();
 // buildings
 for(let b of buildings){let p=isoWorld(b.x,b.y);if(p.x<-b.w||p.x>W+b.w||p.y<-b.h||p.y>H+b.h)continue;ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(p.x+12,p.y+16,b.w,b.h);ctx.fillStyle=b.c;ctx.fillRect(p.x,p.y,b.w,b.h);ctx.fillStyle='rgba(118,157,157,.12)';for(let wx=p.x+12;wx<p.x+b.w-8;wx+=24)for(let wy=p.y+12;wy<p.y+b.h-8;wy+=24){ctx.fillRect(wx,wy,7,4)}}
 // road lines / city atmosphere
 ctx.fillStyle='rgba(255,91,135,.12)';ctx.fillRect(W/2-cam.x-3,-2000+H/2-cam.y,6,4000);
 // enemies
 enemies.forEach(e=>{if(e.hp<=0)return;let p=isoWorld(e.x,e.y);if(p.x<-100||p.x>W+100||p.y<-100||p.y>H+100)return;let d=Math.hypot(e.x-player.x,e.y-player.y);if(d<900){ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='rgba(255,73,114,.16)';ctx.beginPath();ctx.arc(0,0,e.r+18+Math.sin(t*3)*3,0,7);ctx.fill();ctx.fillStyle=e.type.includes('Sentinelle')?'#b6c0c4':'#a94462';ctx.fillRect(-10,-18,20,36);ctx.fillStyle='#ff6a82';ctx.fillRect(-5,-24,10,7);ctx.fillStyle='#ff5b87';ctx.fillRect(-14,-38,28,3);ctx.fillStyle='#9d213f';ctx.fillRect(-14,-38,28*(e.hp/(e.type==='ABOMINIO'?220:100)),3);ctx.restore();if(d<330){let ang=Math.atan2(player.y-e.y,player.x-e.x);e.x+=Math.cos(ang)*.45;e.y+=Math.sin(ang)*.45;if(d<36){health-=.08}}}});
 // particles
 particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.life--;let s=isoWorld(p.x,p.y);ctx.fillStyle=p.c;ctx.fillRect(s.x,s.y,3,3)});particles=particles.filter(p=>p.life>0);
 // player
 let pp=isoWorld(player.x,player.y);ctx.save();ctx.translate(pp.x,pp.y);ctx.rotate(player.angle);if(player.pulse>0){ctx.strokeStyle=`rgba(113,217,230,${player.pulse/25})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,18+player.pulse*2,0,7);ctx.stroke();player.pulse-=.7}ctx.fillStyle='rgba(113,217,230,.22)';ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill();ctx.fillStyle='#77d9e6';ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-9,-10);ctx.lineTo(-5,0);ctx.lineTo(-9,10);ctx.closePath();ctx.fill();ctx.fillStyle='#f2f5a7';ctx.fillRect(-3,-6,6,12);ctx.restore();
 // objective marker
 let safe={x:520,y:-420};let sp=isoWorld(safe.x,safe.y);ctx.strokeStyle='#d9ff62';ctx.setLineDash([5,7]);ctx.beginPath();ctx.arc(sp.x,sp.y,20+Math.sin(t*4)*4,0,7);ctx.stroke();ctx.setLineDash([]);
 update();drawMap();}
function update(){if(!started)return;let dx=0,dy=0;if(keys.w||keys.arrowup)dy-=1;if(keys.s||keys.arrowdown)dy+=1;if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;if(dx||dy){let n=Math.hypot(dx,dy);dx/=n;dy/=n;player.angle=Math.atan2(dy,dx);let sp=player.speed+(player.dash>0?7:0);player.x+=dx*sp;player.y+=dy*sp;if(player.dash>0)player.dash--}
 player.x=Math.max(-1550,Math.min(1550,player.x));player.y=Math.max(-1550,Math.min(1550,player.y));
 document.getElementById('health').style.width=Math.max(0,health)+'%';if(health<=0){health=100;player.x=0;player.y=0;mission=0}
 if(mission===0&&Math.hypot(player.x-520,player.y+420)<90){mission=1;document.getElementById('objective').textContent=questSteps[mission][0];document.getElementById('questSub').textContent=questSteps[mission][1]}if(mission===1&&score>0){mission=2}if(mission===2&&score>5){mission=3}
 let alive=enemies.filter(e=>e.hp>0).length;if(alive<10){score=10-alive}document.getElementById('progress').style.width=(mission*25+score*2)+'%';
 document.getElementById('prompt').textContent=Math.abs(player.x-520)<100&&Math.abs(player.y+420)<100?'[ HOLD THE SAFEHOUSE ]':'';document.getElementById('prompt').style.opacity=document.getElementById('prompt').textContent?1:0;
 requestAnimationFrame(draw)}
function drawMap(){mctx.clearRect(0,0,190,190);mctx.fillStyle='#071014';mctx.fillRect(0,0,190,190);mctx.strokeStyle='rgba(113,217,230,.08)';for(let i=0;i<190;i+=19){mctx.beginPath();mctx.moveTo(i,0);mctx.lineTo(i,190);mctx.stroke();mctx.beginPath();mctx.moveTo(0,i);mctx.lineTo(190,i);mctx.stroke()}mctx.fillStyle='#d9ff62';mctx.beginPath();mctx.arc(95+(520-player.x)/18,95+(-420-player.y)/18,4,0,7);mctx.fill();mctx.fillStyle='#ff5b87';for(let e of enemies){if(e.hp>0){let x=95+(e.x-player.x)/18,y=95+(e.y-player.y)/18;if(x>0&&x<190&&y>0&&y<190)mctx.fillRect(x-2,y-2,4,4)}}mctx.fillStyle='#78dbe6';mctx.beginPath();mctx.arc(95,95,4,0,7);mctx.fill()}
function start(){started=true;document.getElementById('intro').style.opacity='0';setTimeout(()=>document.getElementById('intro').style.display='none',800);draw()}document.getElementById('start').addEventListener('click',start);
// touch joystick
let stick=document.getElementById('stick'),active=false,origin={x:0,y:0};if(stick){stick.addEventListener('pointerdown',e=>{active=true;origin={x:e.clientX,y:e.clientY};stick.setPointerCapture(e.pointerId)});stick.addEventListener('pointermove',e=>{if(!active)return;let dx=e.clientX-origin.x,dy=e.clientY-origin.y,n=Math.max(28,Math.hypot(dx,dy));dx=Math.max(-28,Math.min(28,dx));dy=Math.max(-28,Math.min(28,dy));stick.querySelector('i').style.transform=`translate(${dx}px,${dy}px)`;keys.w=dy<-8;keys.s=dy>8;keys.a=dx<-8;keys.d=dx>8});stick.addEventListener('pointerup',()=>{active=false;keys.w=keys.s=keys.a=keys.d=false;stick.querySelector('i').style.transform=''})}
// opening frame
requestAnimationFrame(draw);