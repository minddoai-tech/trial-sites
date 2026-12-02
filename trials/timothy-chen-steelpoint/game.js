const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const playerScoreEl = document.getElementById('playerScore'), botScoreEl = document.getElementById('botScore');
const healthEl = document.getElementById('healthText'), healthBar = document.getElementById('healthBar');
const statusEl = document.getElementById('statusText'), ammoEl = document.getElementById('ammoText'), hintEl = document.getElementById('hintText');
const startOverlay = document.getElementById('startOverlay'), roundOverlay = document.getElementById('roundOverlay'), overlayTitle = document.getElementById('overlayTitle'), overlayCopy = document.getElementById('overlayCopy'), overlayKicker = document.getElementById('overlayKicker');

const keys = {}, world = { size: 900 };
const cover = [
  { x: 120, y: 170, w: 150, h: 70 }, { x: 780, y: 170, w: 150, h: 70 },
  { x: 125, y: 735, w: 170, h: 70 }, { x: 755, y: 735, w: 170, h: 70 },
  { x: 450, y: 125, w: 125, h: 60 }, { x: 450, y: 775, w: 125, h: 60 }
];
const walls = [
  { x: 430, y: 170, w: 40, h: 560 }
];
let player, bot, playerScore = 0, botScore = 0, round = 1, playing = false, last = 0, lastShot = 0, botShot = 0, mouseDown = false, roundTimer;
const FIRE_INTERVAL = 150; // 10 shots / 1.5 seconds

function spawn(resetScores = false) {
  if (resetScores) { playerScore = botScore = 0; round = 1; }
  player = { x: 180, y: 450, angle: 0, pitch: 0, hp: 15 };
  bot = { x: 720, y: 450, angle: Math.PI, hp: 15, wander: 0 };
  playerScoreEl.textContent = playerScore; botScoreEl.textContent = botScore;
  statusEl.textContent = 'LIVE';
  ammoEl.textContent = 'READY';
  updateHealth();
}
function lockCamera() { canvas.focus(); canvas.requestPointerLock?.(); document.querySelector('.game-card').classList.add('is-playing'); }
function unlockCamera() { if (document.pointerLockElement === canvas) document.exitPointerLock?.(); document.querySelector('.game-card').classList.remove('is-playing'); }
function startMatch() { startOverlay.classList.add('hidden'); roundOverlay.classList.add('hidden'); playing = true; spawn(true); lockCamera(); }
function restart() { clearTimeout(roundTimer); startOverlay.classList.add('hidden'); roundOverlay.classList.add('hidden'); playing = true; spawn(true); lockCamera(); }
document.getElementById('startButton').onclick = startMatch;
document.getElementById('fullscreenButton').onclick = async () => { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen(); } catch (error) { hintEl.textContent = 'Fullscreen is unavailable in this browser context.'; } };
document.getElementById('continueButton').onclick = () => { roundOverlay.classList.add('hidden'); if (playerScore >= 5 || botScore >= 5) { startOverlay.classList.remove('hidden'); playing = false; unlockCamera(); } else { round++; spawn(); playing = true; lockCamera(); } };
window.addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.code === 'Space') { e.preventDefault(); shoot(); } if (e.key.toLowerCase() === 'r') restart(); });
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
canvas.addEventListener('mousemove', e => {
  if (!playing) return;
  // Pointer lock gives unlimited FPS mouse-look. The fallback uses movementX/Y,
  // so moving the mouse itself turns the player without a click-drag gesture.
  player.angle += e.movementX * .003;
  player.pitch = clamp(player.pitch + e.movementY * .004, -1.2, 1.2);
});
canvas.addEventListener('pointerdown', e => { if (!playing || e.button !== 0) return; e.preventDefault(); mouseDown = true; canvas.setPointerCapture?.(e.pointerId); if (document.pointerLockElement !== canvas) canvas.requestPointerLock?.(); shoot(); });
canvas.addEventListener('mousedown', e => { if (!playing || e.button !== 0) return; e.preventDefault(); mouseDown = true; shoot(); });
window.addEventListener('mouseup', () => { mouseDown = false; });
function shoot() { if (!playing || performance.now() - lastShot < FIRE_INTERVAL) return; lastShot = performance.now(); ammoEl.textContent = 'FIRING'; flash = 1; const d = angleDiff(player.angle, Math.atan2(bot.y - player.y, bot.x - player.x)); const dist = distance(player, bot); const target = project(bot); const crosshairAligned = Math.abs(target.x - W/2) < 70 && Math.abs(target.y - H/2) < 75; if (crosshairAligned && Math.abs(d) < .1 && dist < 760 && !lineBlocked(player, bot)) { bot.hp--; if (bot.hp <= 0) endRound('player'); } }
function angleDiff(a, b) { return Math.atan2(Math.sin(b-a), Math.cos(b-a)); }
function distance(a,b) { return Math.hypot(a.x-b.x, a.y-b.y); }
function move(dt) { let x = 0, y = 0; if (keys.w) { x += Math.cos(player.angle); y += Math.sin(player.angle); } if (keys.s) { x -= Math.cos(player.angle); y -= Math.sin(player.angle); } if (keys.a) { x += Math.cos(player.angle-Math.PI/2); y += Math.sin(player.angle-Math.PI/2); } if (keys.d) { x += Math.cos(player.angle+Math.PI/2); y += Math.sin(player.angle+Math.PI/2); } if (keys.arrowleft || keys.q) player.angle -= 2.5 * dt; if (keys.arrowright || keys.e) player.angle += 2.5 * dt; if (keys.arrowup) player.pitch = clamp(player.pitch - 1.8 * dt, -1.2, 1.2); if (keys.arrowdown) player.pitch = clamp(player.pitch + 1.8 * dt, -1.2, 1.2); const len = Math.hypot(x,y)||1; tryMove(player, x/len*240*dt, y/len*240*dt); }
function tryMove(entity, dx, dy) { const nextX = clamp(entity.x + dx, 70, world.size-70), nextY = clamp(entity.y + dy, 70, world.size-70); if (!hitsWall(nextX, entity.y, 22)) entity.x = nextX; if (!hitsWall(entity.x, nextY, 22)) entity.y = nextY; }
function hitsWall(x, y, radius = 0) { return walls.some(w => x > w.x-radius && x < w.x+w.w+radius && y > w.y-radius && y < w.y+w.h+radius); }
function lineBlocked(a, b) { return walls.some(w => segmentIntersectsRect(a.x, a.y, b.x, b.y, w)); }
function segmentIntersectsRect(x1,y1,x2,y2,r) { let t0=0,t1=1,dx=x2-x1,dy=y2-y1; for (const [p,q] of [[-dx,x1-r.x],[dx,r.x+r.w-x1],[-dy,y1-r.y],[dy,r.y+r.h-y1]]) { if (p===0) { if (q<0) return false; } else { const t=q/p; if (p<0) { if (t>t1) return false; if (t>t0) t0=t; } else { if (t<t0) return false; if (t<t1) t1=t; } } } return true; }
function botThink(dt) { bot.wander += dt; const toPlayer = Math.atan2(player.y-bot.y, player.x-bot.x); bot.angle = toPlayer; if (distance(player,bot) > 320) { const dx=Math.cos(toPlayer)*100*dt, dy=Math.sin(toPlayer)*100*dt; if (!hitsWall(bot.x+dx,bot.y,22) && !hitsWall(bot.x,bot.y+dy,22)) { bot.x += dx; bot.y += dy; } else { tryMove(bot, Math.cos(toPlayer+Math.PI/2)*100*dt, Math.sin(toPlayer+Math.PI/2)*100*dt); } } else { tryMove(bot, Math.cos(toPlayer+Math.PI/2)*Math.sin(bot.wander*1.8)*35*dt, Math.sin(toPlayer+Math.PI/2)*Math.sin(bot.wander*1.8)*35*dt); } bot.x=clamp(bot.x,70,830); bot.y=clamp(bot.y,70,830); if (performance.now()-botShot > 430 && Math.abs(angleDiff(bot.angle, toPlayer)) < .08) { botShot=performance.now(); if (distance(player,bot)<700 && !lineBlocked(bot, player)) { player.hp--; updateHealth(); if (player.hp<=0) endRound('bot'); } } }
function clamp(n,a,b) { return Math.max(a,Math.min(b,n)); }
function updateHealth() { healthEl.textContent = `${Math.max(0,player.hp)} / 15`; healthBar.style.width = `${Math.max(0,player.hp)/15*100}%`; healthBar.style.background = player.hp < 6 ? '#ff7865' : '#63e5c0'; }
let flash=0;
function endRound(winner) { if (!playing) return; playing=false; unlockCamera(); if (winner==='player') playerScore++; else botScore++; playerScoreEl.textContent=playerScore; botScoreEl.textContent=botScore; const matchOver=playerScore>=5||botScore>=5; overlayKicker.textContent=matchOver?'MATCH COMPLETE':'ROUND COMPLETE'; overlayTitle.textContent=matchOver ? (playerScore>=5?'YOU WIN':'YOU LOSE') : (winner==='player'?'You win the round':'You lose the round'); overlayCopy.textContent=matchOver ? 'Press R or use the button below to play again.' : 'Both players will return to their spawn locations.'; document.getElementById('continueButton').textContent=matchOver?'Restart match':'Continue'; roundOverlay.classList.remove('hidden'); statusEl.textContent = winner==='player'?'ELIMINATED':'YOU WERE ELIMINATED'; }
function project(target) { const dx=target.x-player.x, dy=target.y-player.y, dist=Math.hypot(dx,dy); const rel=angleDiff(player.angle,Math.atan2(dy,dx)); const scale=Math.min(2.8, 450/(dist+1)); const h=target === bot ? 230*scale : 0; const base=H*.54-player.pitch*360+scale*25; return { dist, rel, x: W/2 + Math.tan(rel)*W*.66, y: base - h*.45, scale }; }
function render() { const horizon=H*.48-player.pitch*360; ctx.fillStyle='#39727a';ctx.fillRect(0,0,W,H); if (horizon < H) { const floorStart=Math.max(0,horizon); const floor=ctx.createLinearGradient(0,floorStart,0,H); floor.addColorStop(0,'#1c3d40'); floor.addColorStop(1,'#09161d');ctx.fillStyle=floor;ctx.fillRect(0,floorStart,W,H-floorStart); ctx.strokeStyle='#ffffff12';ctx.lineWidth=1; for(let i=1;i<11;i++){let y=floorStart+Math.pow(i/10,1.8)*(H-floorStart);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();} for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(W/2,floorStart);ctx.lineTo(W/2+i*130,H);ctx.stroke();} } // projected cover and walls
  cover.forEach(drawCover); walls.forEach(drawWall);
  const p=project(bot); if (Math.abs(p.rel)<1.15) drawBot(p); drawGun(); if(flash>0){ctx.fillStyle=`rgba(255,235,160,${flash*.35})`;ctx.fillRect(0,0,W,H);flash-=.08;} }
function drawCover(item) { const target = project(item); if (Math.abs(target.rel) > 1.18 || target.dist > 980) return; const scale = Math.min(2.4, 380/(target.dist+1)); const width = item.w * scale, height = item.h * scale; const base = H*.54-player.pitch*360 + scale*22; ctx.save(); ctx.globalAlpha=Math.min(1,Math.max(.2,1-target.dist/1100)); ctx.translate(target.x,base); ctx.fillStyle='#1a3637'; ctx.fillRect(-width/2,-height,width,height); ctx.fillStyle='#2b5a57'; ctx.fillRect(-width/2+width*.06,-height-height*.18,width*.88,height*.28); ctx.strokeStyle='#43716b'; ctx.strokeRect(-width/2,-height,width,height); ctx.restore(); }
function drawWall(wall) { const target = project({x:wall.x+wall.w/2,y:wall.y+wall.h/2}); if (Math.abs(target.rel)>1.2 || target.dist>1100) return; const scale=Math.min(2.5,420/(target.dist+1)); const width=Math.max(26,wall.w*scale); const height=Math.max(120,wall.h*scale); const base=H*.54-player.pitch*360+scale*20; ctx.save();ctx.globalAlpha=Math.min(1,Math.max(.3,1-target.dist/1200));ctx.translate(target.x,base);ctx.fillStyle='#10252d';ctx.fillRect(-width/2,-height,width,height);ctx.fillStyle='#315963';ctx.fillRect(-width/2,-height,width,Math.max(5,height*.06));ctx.strokeStyle='#5b8990';ctx.strokeRect(-width/2,-height,width,height);ctx.restore(); }
function drawBot(p) { const x=p.x, h=230*p.scale, w=115*p.scale, base=H*.54-player.pitch*360 + p.scale*25; ctx.save();ctx.translate(x,base);ctx.globalAlpha=Math.min(1,Math.max(.25,1-p.dist/1000));ctx.fillStyle='#101b22';ctx.fillRect(-w*.32,-h*.62,w*.64,h*.62);ctx.fillStyle='#f15f50';ctx.beginPath();ctx.arc(0,-h*.78,w*.25,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f8b19f';ctx.fillRect(-w*.23,-h*.9,w*.46,h*.18);ctx.fillStyle='#090f14';ctx.fillRect(-w*.12,-h*.85,w*.07,h*.035);ctx.fillRect(w*.05,-h*.85,w*.07,h*.035);ctx.fillStyle='#2e4b55';ctx.fillRect(-w*.45,-h*.46,w*.9,h*.1);ctx.fillStyle='#ff7564';ctx.fillRect(-w*.48,-h*.55, w*.96*(bot.hp/15), 5);ctx.fillStyle='#0a1318';ctx.fillRect(w*.28,-h*.3,w*.5,h*.08);ctx.restore(); }
function drawGun(){const x=W*.63,y=H*.92+player.pitch*80;ctx.save();ctx.translate(x,y);ctx.rotate(-.06);ctx.fillStyle='#172329';ctx.fillRect(-25,-105,130,28);ctx.fillStyle='#31464b';ctx.fillRect(45,-85,35,88);ctx.fillStyle='#0b1218';ctx.fillRect(-5,-78,50,20);ctx.fillStyle='#7c9a9a';ctx.fillRect(97,-99,15,8);ctx.restore();}
function frame(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;if(playing){move(dt);botThink(dt);if(mouseDown)shoot();ammoEl.textContent=(t-lastShot<800)?'READY':'READY';hintEl.textContent=document.pointerLockElement===canvas?'WASD move · Mouse look · Click or Space fire':'WASD move · Move mouse to look · Arrow keys turn/look · Click or Space fire';}render();requestAnimationFrame(frame);}
spawn(); requestAnimationFrame(frame);
