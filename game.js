(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const ASSET = name => "assets/" + name + ".png";
  const state = {
    coins: 0, health: 100, maxHealth: 100, level: 1, xp: 0,
    petStage: 0, petName: "Ember Fox", evolutions: 0,
    activeEnemy: null, enemyHealth: 0, enemyMax: 0, attackTimer: null,
    hazardFrame: null, hazardStart: 0, hazardDuration: 4200,
    battleResolved: false, lastCoinAt: Date.now(), defeated: [],
    gear: ["red_helmet","red_chestplate","red_leggings","red_boots","red_wand_ruby"]
  };
  const enemies = {
    fire_slime:{name:"Ember Slime",img:"fire_slime",level:2,hp:45,xp:18,damage:14},
    moss_slime:{name:"Moss Slime",img:"moss_slime",level:3,hp:58,xp:22,damage:16},
    ice_slime:{name:"Frost Slime",img:"ice_slime",level:4,hp:72,xp:26,damage:18},
    fire_fox:{name:"Cinder Fox",img:"fire_fox",level:5,hp:88,xp:30,damage:20},
    reef_crab:{name:"Reef Crab",img:"reef_crab",level:6,hp:105,xp:34,damage:22}
  };
  const petStages = [
    {name:"Ember Fox",img:"fire_fox",desc:"A curious flame companion."},
    {name:"Blazetail",img:"fire_bat",desc:"Its tail burns with bright blue fire."},
    {name:"Inferno Guardian",img:"fire_golem",desc:"A mighty guardian forged in flame."},
    {name:"Solar Phoenix",img:"snow_owl",desc:"A legendary elemental form."}
  ];
  function save(){ localStorage.setItem("mathbound-save",JSON.stringify({...state,activeEnemy:null,attackTimer:null,hazardFrame:null})); }
  function load(){
    try{const s=JSON.parse(localStorage.getItem("mathbound-save")||"null");if(s){Object.assign(state,s);state.activeEnemy=null;state.attackTimer=null;state.hazardFrame=null;}}catch(e){}
    const now=Date.now(), elapsed=Math.max(0,Math.floor((now-(state.lastCoinAt||now))/60000));
    if(elapsed){state.coins+=elapsed*2;state.lastCoinAt=(state.lastCoinAt||now)+elapsed*60000;}
    updateHud();save();
  }
  function updateHud(){
    $("coin-count").textContent=state.coins;
    $("health-text").textContent=state.health+" / "+state.maxHealth;
    $("health-fill").style.width=(state.health/state.maxHealth*100)+"%";
    $("level-text").textContent=state.level;
    $("xp-fill").style.width=(state.xp/100*100)+"%";
  }
  function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2500);}
  function showScreen(which){$("menu-screen").classList.toggle("hidden",which!=="menu");$("game-screen").classList.toggle("hidden",which!=="game");}
  function makeTiles(){
    const field=$("tile-field");field.innerHTML="";
    const materials=["grass","grass","grass","grass","stone","stone","water","ice","lava"];
    for(let i=0;i<63;i++){const t=document.createElement("div");const material=materials[(i*7+Math.floor(i/9)*3)%materials.length];t.className="ground-tile tile-"+material;field.appendChild(t);}
  }
  function showInfo(html){$("info-content").innerHTML=html;$("info-modal").classList.remove("hidden");}
  function stopHazard(){if(state.hazardFrame)cancelAnimationFrame(state.hazardFrame);state.hazardFrame=null;clearTimeout(state.attackTimer);}
  function closeBattle(){stopHazard();$("battle-modal").classList.add("hidden");state.activeEnemy=null;save();}
  function enemyData(){return enemies[state.activeEnemy];}
  function startBattle(key){
    if(state.health<=0){toast("Rest at the village before fighting again.");return;}
    state.activeEnemy=key;const e=enemyData();state.enemyMax=e.hp;state.enemyHealth=e.hp;state.battleResolved=false;
    $("battle-enemy-img").src=ASSET(e.img);$("battle-enemy-name").textContent=e.name;$("battle-enemy-level").textContent=e.level;
    $("enemy-health-fill").style.width="100%";$("battle-status-text").textContent=e.name+" is winding up an attack!";
    $("battle-modal").classList.remove("hidden");$("next-attack-btn").classList.add("hidden");$("run-btn").classList.remove("hidden");
    startMathRound();
  }
  function makeQuestion(){
    const ops=["+","−","×"];const op=ops[Math.floor(Math.random()*ops.length)];
    let a=2+Math.floor(Math.random()*12),b=2+Math.floor(Math.random()*10),answer;
    if(op==="+")answer=a+b;else if(op==="−"){if(b>a)[a,b]=[b,a];answer=a-b;}else{a=2+Math.floor(Math.random()*9);b=2+Math.floor(Math.random()*8);answer=a*b;}
    const vals=new Set([answer]);while(vals.size<3){vals.add(Math.max(0,answer+Math.floor(Math.random()*13)-6));}
    return {text:a+" "+op+" "+b+" = ?",answer,choices:[...vals].sort(()=>Math.random()-.5)};
  }
  function startMathRound(){
    stopHazard();state.battleResolved=false;$("minigame").innerHTML='<div class="attack-warning">⚠ INCOMING ATTACK</div><p class="question-label">SOLVE THE MATH TO DODGE!</p><div class="math-question" id="math-question"></div><div class="answer-grid" id="answer-grid"></div><div class="hazard-track"><div class="hazard" id="hazard">☄</div><div class="safe-zone">SAFE</div></div><p class="minigame-note" id="minigame-note">Choose the correct answer, then time your jump.</p>';
    const q=makeQuestion();$("math-question").textContent=q.text;
    q.choices.forEach(value=>{const b=document.createElement("button");b.textContent=value;b.onclick=()=>answerMath(value,q.answer,b);$("answer-grid").appendChild(b);});
    $("battle-status-text").textContent=enemyData().name+" attacks! Solve the problem and jump clear.";
    $("next-attack-btn").classList.add("hidden");
    state.hazardStart=performance.now();state.hazardDuration=5000;
    const hazard=$("hazard"),track=hazard.parentElement;
    const animate=now=>{if(state.battleResolved)return;const p=Math.min(1,(now-state.hazardStart)/state.hazardDuration);hazard.style.left=(p* Math.max(0,track.clientWidth-30))+"px";if(p>=1){takeHit("You were caught by the falling attack!");}else state.hazardFrame=requestAnimationFrame(animate);};
    state.hazardFrame=requestAnimationFrame(animate);
    state.attackTimer=setTimeout(()=>{if(!state.battleResolved)takeHit("Too slow! The attack hit you.");},5000);
  }
  function answerMath(value,correct,button){
    if(state.battleResolved)return;
    [...$("answer-grid").children].forEach(b=>b.disabled=true);
    if(value!==correct){button.classList.add("wrong");takeHit("Wrong answer — the attack hit you!");return;}
    button.classList.add("correct");$("minigame-note").textContent="Correct! Now jump when the falling star reaches the green zone.";
    $("battle-status-text").textContent="Great maths! Time your jump to avoid the impact.";
    const jump=document.createElement("button");jump.id="jump-btn";jump.className="primary-button";jump.textContent="JUMP!";jump.style.marginTop="12px";$("minigame").appendChild(jump);
    jump.onclick=()=>{if(state.battleResolved)return;const p=(performance.now()-state.hazardStart)/state.hazardDuration;if(p>=.45&&p<=.84){resolveDodge();}else{takeHit(p<.45?"You jumped too early and fell!":"You jumped too late and got hit!");}};
  }
  function resolveDodge(){
    if(state.battleResolved)return;state.battleResolved=true;stopHazard();
    $("minigame-note").textContent="Perfect dodge! You counterattacked.";
    $("battle-status-text").textContent="You dodged and struck "+enemyData().name+"!";
    const damage=24+Math.floor(Math.random()*12);state.enemyHealth=Math.max(0,state.enemyHealth-damage);
    $("enemy-health-fill").style.width=(state.enemyHealth/state.enemyMax*100)+"%";
    $("next-attack-btn").classList.remove("hidden");$("next-attack-btn").textContent=state.enemyHealth<=0?"Claim victory":"Next attack";
    if(state.enemyHealth<=0){winBattle();}save();
  }
  function takeHit(message){
    if(state.battleResolved)return;state.battleResolved=true;stopHazard();
    const dmg=enemyData().damage;state.health=Math.max(0,state.health-dmg);updateHud();
    $("battle-status-text").textContent=message+" You lost "+dmg+" health.";
    $("minigame-note").textContent="Ouch! Try another round when you're ready.";
    $("next-attack-btn").classList.remove("hidden");$("next-attack-btn").textContent=state.health<=0?"Return to world":"Try again";
    if(state.health<=0){$("battle-status-text").textContent+=" You need to rest before another battle.";}
    save();
  }
  function winBattle(){
    const e=enemyData();if(!state.defeated.includes(state.activeEnemy))state.defeated.push(state.activeEnemy);
    state.xp+=e.xp;let gained=0;
    while(state.xp>=100 && state.level%20!==0){state.xp-=100;state.level++;gained++;}
    if(state.level%20===0)state.xp=0;
    updateHud();$("battle-status-text").textContent="Victory! "+e.name+" was defeated. +"+e.xp+" XP.";
    $("minigame-note").textContent="Your adventurer grows stronger. Keep exploring!";
    $("next-attack-btn").classList.remove("hidden");$("next-attack-btn").textContent="Continue";
    $("run-btn").classList.add("hidden");
    if(state.level%20===0 && state.level>0){toast("Level "+state.level+" reached! Evolve your pet to continue.");}
    else toast("Victory! +"+e.xp+" XP");
    save();
  }
  function evolvePet(){
    if(state.level===1||state.level%20!==0){toast("Evolution unlocks at levels 20, 40, 60…");return;}
    if(state.petStage>=petStages.length-1){toast("Your pet has reached its final form!");return;}
    const cost=20;if(state.coins<cost){toast("You need "+cost+" coins to evolve.");return;}
    state.coins-=cost;state.petStage++;state.evolutions++;state.level++;state.xp=0;updateHud();save();
    toast("Your pet evolved into "+petStages[state.petStage].name+"!");
    renderPets();
  }
  function renderPets(){
    const pet=petStages[state.petStage];
    showInfo('<p class="eyebrow">YOUR COMPANION</p><h2>Pet evolution</h2><div class="pet-list"><div class="pet-card"><img src="'+ASSET(pet.img)+'"><b>'+pet.name+'</b><small>Current form • Level '+state.level+'</small></div><div class="pet-card"><img src="'+ASSET(petStages[Math.min(state.petStage+1,petStages.length-1)].img)+'"><b>'+ (petStages[state.petStage+1]?.name||"Max evolution")+'</b><small>Next form</small></div></div><p>'+pet.desc+'</p><p>Evolution is required at every level 20 milestone. Evolving costs <b>20 coins</b> and unlocks the next 20 levels.</p><button id="evolve-btn" class="primary-button" '+(state.level%20===0&&state.petStage<petStages.length-1&&state.coins>=20?'':'disabled')+'>Evolve pet · 20 coins</button><p><b>Coins:</b> '+state.coins+' · Earn 2 coins every minute.</p>');
    const btn=$("evolve-btn");if(btn)btn.onclick=()=>{evolvePet();renderPets();};
  }
  function renderGear(){showInfo('<p class="eyebrow">EQUIPMENT</p><h2>Adventurer gear</h2><div class="pet-list">'+state.gear.map((g)=>'<div class="pet-card"><img src="'+ASSET(g)+'"><b>'+g.replaceAll("_"," ")+'</b><small>Equipped</small></div>').join("")+'</div><p>Your starter kit is equipped. More gear can be added as the world expands.</p>');}
  function showGuide(){showInfo('<p class="eyebrow">FIELD GUIDE</p><h2>How to play</h2><ul><li>Click a creature in the grove to start a battle.</li><li>When it attacks, solve the maths question correctly.</li><li>Then press <b>JUMP!</b> when the falling star is in the middle of the track. Jumping too early or late, falling, or choosing a wrong answer costs health.</li><li>Win battles to gain XP and level up.</li><li>Earn <b>2 coins every minute</b>, including time away while this browser save exists.</li><li>At levels 20, 40, 60 and so on, progress pauses until you spend 20 coins to evolve your pet.</li></ul><p>Your progress is saved in this browser.</p>');}
  $("play-btn").onclick=()=>{showScreen("game");makeTiles();};
  $("how-btn").onclick=showGuide;
  $("home-btn").onclick=()=>{showScreen("menu");if(state.health<state.maxHealth){state.health=state.maxHealth;updateHud();save();toast("Rested at the village. Health restored!");}};
  $("pets-btn").onclick=renderPets;
  $("close-info").onclick=()=>$("info-modal").classList.add("hidden");
  $("close-battle").onclick=closeBattle;
  $("run-btn").onclick=closeBattle;
  $("next-attack-btn").onclick=()=>{
    if(state.health<=0){closeBattle();return;}
    if(state.enemyHealth<=0){closeBattle();return;}
    if(state.battleResolved){startMathRound();}
  };
  $("close-info").addEventListener("click",()=>{});
  document.querySelectorAll(".enemy").forEach(btn=>btn.addEventListener("click",()=>startBattle(btn.dataset.enemy)));
  document.querySelectorAll(".nav-item").forEach(btn=>btn.addEventListener("click",()=>{
    document.querySelectorAll(".nav-item").forEach(b=>b.classList.remove("active"));btn.classList.add("active");
    if(btn.dataset.panel==="pets")renderPets();
    if(btn.dataset.panel==="gear")renderGear();
    if(btn.dataset.panel==="guide")showGuide();
  }));
  $("info-modal").addEventListener("click",e=>{if(e.target===$("info-modal"))$("info-modal").classList.add("hidden");});
  $("battle-modal").addEventListener("click",e=>{if(e.target===$("battle-modal"))closeBattle();});
  setInterval(()=>{const now=Date.now();if(now-state.lastCoinAt>=60000){const mins=Math.floor((now-state.lastCoinAt)/60000);state.coins+=mins*2;state.lastCoinAt+=mins*60000;updateHud();save();toast("+"+(mins*2)+" coins · time reward!");}},1000);
  load();makeTiles();
})();