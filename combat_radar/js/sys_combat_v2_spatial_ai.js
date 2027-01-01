(function(root,factory){
if(typeof module==="object"&&module.exports){
module.exports=factory(root);
}else{
var api=factory(root);
root.AK_COMBAT_V2_SPATIAL_AI=api;
root.AK_COMBAT_V2_BRIDGE=api.BRIDGE;
}
})(typeof window!=="undefined"?window:globalThis,function(root){
"use strict";
var WORLD_HALF_X=340;
var WORLD_HALF_Y=230;
var BASE_BODY_RADIUS=24;
var HIGH_GROUND_RANGE_BONUS=35;
var DEFAULT_MOVE_DIST=145;
var ARENA_PRESETS={
open_steppe:{
id:"open_steppe",
nameEn:"Kazimierz Open Steppe",
nameTh:"ทุ่งราบเปิดคาซิเมียร์ซ",
regions:["kazimierz","victoria","plains","steppe","road"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"hg_nw",x:-165,y:-125,w:110,h:70,elevation:1},
{id:"hg_se",x:165,y:125,w:110,h:70,elevation:1}
],
obstacles:[
{id:"rock_c1",x:-40,y:-55,r:26,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Boulders"},
{id:"rock_c2",x:55,y:60,r:26,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Boulders"}
],
hazards:[],
allySpawns:[
{x:-220,y:-45,wz:0},{x:-240,y:35,wz:0},
{x:-275,y:-95,wz:0},{x:-275,y:95,wz:0}
],
enemySpawns:[
{x:215,y:-45,wz:0},{x:235,y:40,wz:0},
{x:275,y:-100,wz:0},{x:275,y:95,wz:0}
]
},
narrow_bridge:{
id:"narrow_bridge",
nameEn:"Lungmen Elevated Overpass",
nameTh:"สะพานยกระดับหลงเหมิน",
regions:["lungmen","yan","bridge","overpass","slums"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"tower_w",x:-185,y:-145,w:95,h:65,elevation:1},
{id:"tower_e",x:185,y:145,w:95,h:65,elevation:1}
],
obstacles:[
{id:"choke_n1",x:-35,y:-155,r:44,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Bridge Gap"},
{id:"choke_n2",x:35,y:-155,r:44,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Bridge Gap"},
{id:"choke_s1",x:-35,y:155,r:44,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Bridge Gap"},
{id:"choke_s2",x:35,y:155,r:44,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Bridge Gap"},
{id:"car_wreck",x:0,y:0,r:24,height:1,blocksMovement:true,blocksLoF:true,destructible:true,hp:180,label:"Wrecked Van"}
],
hazards:[],
allySpawns:[
{x:-195,y:-30,wz:0},{x:-195,y:35,wz:0},
{x:-255,y:-70,wz:0},{x:-255,y:70,wz:0}
],
enemySpawns:[
{x:195,y:-30,wz:0},{x:195,y:35,wz:0},
{x:255,y:-70,wz:0},{x:255,y:70,wz:0}
]
},
ally_high_ground:{
id:"ally_high_ground",
nameEn:"Rhodes Deck Ramparts",
nameTh:"ดาดฟ้าป้อมเรือโรดส์ไอส์แลนด์",
regions:["rhodes","landship","deck","defense","outpost"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"ally_deck_n",x:-210,y:-95,w:125,h:85,elevation:1},
{id:"ally_deck_s",x:-210,y:95,w:125,h:85,elevation:1}
],
obstacles:[
{id:"barricade_1",x:-85,y:-45,r:22,height:1,blocksMovement:true,blocksLoF:true,destructible:true,hp:220,label:"Alloy Barricade"},
{id:"barricade_2",x:-85,y:45,r:22,height:1,blocksMovement:true,blocksLoF:true,destructible:true,hp:220,label:"Alloy Barricade"},
{id:"crate_e",x:95,y:0,r:28,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Cargo Container"}
],
hazards:[],
allySpawns:[
{x:-135,y:0,wz:0},{x:-210,y:-95,wz:1},
{x:-210,y:95,wz:1},{x:-265,y:0,wz:0}
],
enemySpawns:[
{x:185,y:-60,wz:0},{x:185,y:60,wz:0},
{x:255,y:-115,wz:0},{x:255,y:115,wz:0}
]
},
enemy_high_ground:{
id:"enemy_high_ground",
nameEn:"Kazdel Fortified Bastion",
nameTh:"ป้อมปราการคาซเดล",
regions:["kazdel","fortress","citadel","assault","siege"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"enemy_nest_n",x:210,y:-95,w:120,h:80,elevation:1},
{id:"enemy_nest_s",x:210,y:95,w:120,h:80,elevation:1},
{id:"mid_crag",x:-45,y:135,w:95,h:65,elevation:1}
],
obstacles:[
{id:"cover_w1",x:-95,y:-55,r:26,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Ruined Wall"},
{id:"cover_w2",x:-95,y:55,r:26,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Ruined Wall"},
{id:"cover_m",x:45,y:0,r:28,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Broken Monolith"}
],
hazards:[],
allySpawns:[
{x:-205,y:-50,wz:0},{x:-205,y:50,wz:0},
{x:-270,y:-100,wz:0},{x:-270,y:100,wz:0}
],
enemySpawns:[
{x:135,y:0,wz:0},{x:210,y:-95,wz:1},
{x:210,y:95,wz:1},{x:265,y:0,wz:0}
]
},
urban_ruins:{
id:"urban_ruins",
nameEn:"Chernobog Shattered District",
nameTh:"ซากเมืองเชอร์โนบ็อก",
regions:["chernobog","ursus","londinium","city","ruins","siracusa"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"rooftop_c",x:0,y:-145,w:120,h:65,elevation:1}
],
obstacles:[
{id:"pillar_1",x:-110,y:-75,r:26,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Concrete Pillar"},
{id:"pillar_2",x:-110,y:75,r:26,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Concrete Pillar"},
{id:"pillar_3",x:0,y:15,r:28,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Collapsed Arch"},
{id:"pillar_4",x:115,y:-75,r:26,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Concrete Pillar"},
{id:"pillar_5",x:115,y:75,r:26,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Concrete Pillar"}
],
hazards:[],
allySpawns:[
{x:-215,y:-40,wz:0},{x:-215,y:45,wz:0},
{x:-275,y:-105,wz:0},{x:-275,y:105,wz:0}
],
enemySpawns:[
{x:215,y:-40,wz:0},{x:215,y:45,wz:0},
{x:275,y:-105,wz:0},{x:275,y:105,wz:0}
]
},
volcanic_caldera:{
id:"volcanic_caldera",
nameEn:"Siesta Basalt Caldera",
nameTh:"แอ่งหินบะซอลต์ภูเขาไฟเซียสต้า",
regions:["siesta","rim_billiton","sargon","volcano","lava","mine"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"spire_c",x:0,y:0,w:100,h:80,elevation:1}
],
obstacles:[
{id:"basalt_nw",x:-130,y:-95,r:24,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Basalt Column"},
{id:"basalt_se",x:130,y:95,r:24,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Basalt Column"}
],
hazards:[
{id:"magma_n",type:"burn_zone",x:0,y:-135,radius:58,dmgPerTurn:18,turns:99,label:"Magma Vent"},
{id:"magma_s",type:"burn_zone",x:0,y:135,radius:58,dmgPerTurn:18,turns:99,label:"Magma Vent"}
],
allySpawns:[
{x:-215,y:-35,wz:0},{x:-215,y:45,wz:0},
{x:-275,y:-85,wz:0},{x:-275,y:95,wz:0}
],
enemySpawns:[
{x:215,y:-45,wz:0},{x:215,y:35,wz:0},
{x:275,y:-95,wz:0},{x:275,y:85,wz:0}
]
},
kjerag_ridge:{
id:"kjerag_ridge",
nameEn:"Kjerag Twin-Ridge Pass",
nameTh:"ช่องเขาสองสันคเยราก",
regions:["kjerag","karlan","mountain","snow","pass"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"ridge_n",x:0,y:-150,w:220,h:65,elevation:1},
{id:"ridge_s",x:0,y:150,w:220,h:65,elevation:1}
],
obstacles:[
{id:"glacier_w",x:-90,y:0,r:26,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Glacial Crag"},
{id:"glacier_e",x:90,y:0,r:26,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Glacial Crag"}
],
hazards:[
{id:"frost_patch",type:"frost_zone",x:0,y:0,radius:52,slowPct:0.25,turns:99,label:"Black Ice"}
],
allySpawns:[
{x:-225,y:-45,wz:0},{x:-225,y:45,wz:0},
{x:-165,y:-150,wz:1},{x:-280,y:0,wz:0}
],
enemySpawns:[
{x:225,y:-45,wz:0},{x:225,y:45,wz:0},
{x:165,y:150,wz:1},{x:280,y:0,wz:0}
]
},
leithanian_spire:{
id:"leithanian_spire",
nameEn:"Leithanian Spire Amphitheater",
nameTh:"หอคอยกังวานไลธาเนียน",
regions:["leithanien","spire","laterano","cathedral","opera"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"dais_w",x:-175,y:0,w:90,h:120,elevation:1},
{id:"dais_e",x:175,y:0,w:90,h:120,elevation:1}
],
obstacles:[
{id:"col_nw",x:-65,y:-95,r:22,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Resonance Column"},
{id:"col_sw",x:-65,y:95,r:22,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Resonance Column"},
{id:"col_ne",x:65,y:-95,r:22,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Resonance Column"},
{id:"col_se",x:65,y:95,r:22,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Resonance Column"}
],
hazards:[],
allySpawns:[
{x:-175,y:-30,wz:1},{x:-175,y:30,wz:1},
{x:-265,y:-75,wz:0},{x:-265,y:75,wz:0}
],
enemySpawns:[
{x:175,y:-30,wz:1},{x:175,y:30,wz:1},
{x:265,y:-75,wz:0},{x:265,y:75,wz:0}
]
},
aegirian_pier:{
id:"aegirian_pier",
nameEn:"Iberian Submerged Pier",
nameTh:"ท่าเรือจมน้ำไอบีเรีย-เอเกียร์",
regions:["iberia","aegir","coast","dock","pier","sea","abyss"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"crane_nw",x:-140,y:-145,w:100,h:60,elevation:1},
{id:"crane_ne",x:140,y:-145,w:100,h:60,elevation:1}
],
obstacles:[
{id:"sea_rift_c",x:0,y:15,r:42,height:0,blocksMovement:true,blocksLoF:false,destructible:false,label:"Deep Water Trench"},
{id:"bollard_w",x:-95,y:80,r:20,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Dock Bollard"},
{id:"bollard_e",x:95,y:80,r:20,height:1,blocksMovement:true,blocksLoF:true,destructible:false,label:"Dock Bollard"}
],
hazards:[
{id:"nethersea_s",type:"corrosion_zone",x:0,y:155,radius:60,dmgPerTurn:14,turns:99,label:"Nethersea Brand"}
],
allySpawns:[
{x:-215,y:-45,wz:0},{x:-215,y:55,wz:0},
{x:-275,y:-95,wz:0},{x:-275,y:95,wz:0}
],
enemySpawns:[
{x:215,y:-45,wz:0},{x:215,y:55,wz:0},
{x:275,y:-95,wz:0},{x:275,y:95,wz:0}
]
},
sami_frostwood:{
id:"sami_frostwood",
nameEn:"Sami Icefield Clearing",
nameTh:"ลานน้ำแข็งป่าซามี",
regions:["sami","tundra","icefield","columbia","forest","wild"],
worldHalfX:WORLD_HALF_X,
worldHalfY:WORLD_HALF_Y,
platforms:[
{id:"ice_shelf_s",x:-30,y:145,w:140,h:65,elevation:1}
],
obstacles:[
{id:"pine_nw",x:-120,y:-90,r:24,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Frost Pine"},
{id:"pine_c",x:10,y:-40,r:24,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Originium Monolith"},
{id:"pine_se",x:130,y:85,r:24,height:2,blocksMovement:true,blocksLoF:true,destructible:false,label:"Frost Pine"}
],
hazards:[
{id:"blizzard_e",type:"frost_zone",x:115,y:-115,radius:55,slowPct:0.25,turns:99,label:"Rime Drift"}
],
allySpawns:[
{x:-225,y:-40,wz:0},{x:-225,y:45,wz:0},
{x:-280,y:-95,wz:0},{x:-280,y:95,wz:0}
],
enemySpawns:[
{x:225,y:-40,wz:0},{x:225,y:45,wz:0},
{x:280,y:-95,wz:0},{x:280,y:95,wz:0}
]
}
};
function resolveArenaPreset(ctx){
if(!ctx)return ARENA_PRESETS.open_steppe;
if(typeof ctx==="string"){
if(ARENA_PRESETS[ctx])return ARENA_PRESETS[ctx];
ctx={region:ctx};
}
if(ctx.presetId&&ARENA_PRESETS[ctx.presetId])return ARENA_PRESETS[ctx.presetId];
var hay=[ctx.region,ctx.location,ctx.terrain,ctx.biome,ctx.title]
.filter(Boolean).join(" ").toLowerCase();
var keys=Object.keys(ARENA_PRESETS);
for(var i=0;i<keys.length;i++){
var preset=ARENA_PRESETS[keys[i]];
for(var j=0;j<preset.regions.length;j++){
if(hay.indexOf(preset.regions[j])!==-1)return preset;
}
}
return ARENA_PRESETS.open_steppe;
}
function dist2D(a,b){
var dx=(a.x||0)-(b.x||0);
var dy=(a.y||0)-(b.y||0);
return Math.sqrt(dx*dx+dy*dy);
}
function clampToArena(pos,arena){
var hx=(arena&&arena.worldHalfX?arena.worldHalfX:WORLD_HALF_X)-24;
var hy=(arena&&arena.worldHalfY?arena.worldHalfY:WORLD_HALF_Y)-24;
return{
x:Math.max(-hx,Math.min(hx,Math.round(pos.x||0))),
y:Math.max(-hy,Math.min(hy,Math.round(pos.y||0))),
wz:pos.wz||0
};
}
function getElevationAt(pos,arena){
if(!arena||!Array.isArray(arena.platforms))return pos.wz||0;
for(var i=0;i<arena.platforms.length;i++){
var p=arena.platforms[i];
if(Math.abs(pos.x-p.x)<=p.w/2&&Math.abs(pos.y-p.y)<=p.h/2){
return p.elevation||1;
}
}
return 0;
}
function isPositionWalkable(pos,unit,arena,allUnits){
var c=clampToArena(pos,arena);
var isAir=unit&&unit.altitude==="air";
if(!isAir&&arena&&Array.isArray(arena.obstacles)){
for(var i=0;i<arena.obstacles.length;i++){
var obs=arena.obstacles[i];
if(!obs.blocksMovement)continue;
if(dist2D(c,obs)<(obs.r||24)+18)return false;
}
}
if(Array.isArray(allUnits)){
for(var j=0;j<allUnits.length;j++){
var u=allUnits[j];
if(!u||u.hp<=0||u.id===(unit&&unit.id))continue;
if((u.altitude==="air")!==isAir)continue;
if(dist2D(c,u)<32)return false;
}
}
return true;
}
function segmentHitsCircle(ax,ay,bx,by,cx,cy,r){
var vx=bx-ax;
var vy=by-ay;
var lenSq=vx*vx+vy*vy;
if(lenSq<1e-6)return false;
var t=((cx-ax)*vx+(cy-ay)*vy)/lenSq;
if(t<=0.04||t>=0.96)return false;
var px=ax+t*vx;
var py=ay+t*vy;
var dx=cx-px;
var dy=cy-py;
return(dx*dx+dy*dy)<=(r*r);
}
function getUnitBlockRadius(unit){
var skMod=root.AK_COMBAT_SKILLS||null;
var mult=1.0;
if(skMod&&typeof skMod.getUnitGuardBlockWidthMult==="function"){
mult=skMod.getUnitGuardBlockWidthMult(unit);
}else{
if(unit&&(unit.guarding||unit.isGuarding||unit.wallActive))mult*=1.4;
if(unit&&unit.sizeOverride&&!isNaN(Number(unit.sizeOverride))){
mult*=Math.max(0.82,Math.min(1.35,Number(unit.sizeOverride)));
}
}
return Math.round(BASE_BODY_RADIUS*mult);
}
function evaluateShotLegality(attacker,fromPos,target,actionSpec,arena,allUnits){
var spec=actionSpec||{};
var projType=spec.projType||(spec.ranged?"direct":"melee");
var attackerWz=(fromPos&&fromPos.wz!=null)?fromPos.wz:getElevationAt(fromPos||attacker,arena);
var targetWz=(target&&target.wz!=null)?target.wz:getElevationAt(target,arena);
var isRanged=projType!=="melee";
var skMod=root.AK_COMBAT_SKILLS||null;
if(target&&target.altitude==="air"){
if(skMod&&spec.skillId&&typeof skMod.canSkillHitTargetAltitude==="function"){
if(!skMod.canSkillHitTargetAltitude(spec.skillId,attacker,target)){
return{legal:false,reason:"air_unreachable",blocker:null,distance:dist2D(fromPos,target)};
}
}else if(!isRanged&&!spec.antiAir&&!spec.leap&&attacker.altitude!=="air"){
return{legal:false,reason:"air_unreachable",blocker:null,distance:dist2D(fromPos,target)};
}
}
var baseRange=spec.range||(isRanged?240:88);
var effRange=baseRange+(isRanged&&attackerWz>targetWz?HIGH_GROUND_RANGE_BONUS:0);
var d=dist2D(fromPos,target);
if(d>effRange+4){
return{legal:false,reason:"out_of_range",blocker:null,distance:d,maxRange:effRange};
}
var ignoresLoF=projType==="lobbed"||projType==="instant"||spec.shape==="self_aura";
if(ignoresLoF){
return{legal:true,reason:"clear_lobbed",blocker:null,distance:d,maxRange:effRange,highGround:attackerWz>targetWz};
}
if(arena&&Array.isArray(arena.obstacles)){
for(var i=0;i<arena.obstacles.length;i++){
var obs=arena.obstacles[i];
if(!obs.blocksLoF)continue;
var obsH=obs.height!=null?obs.height:1;
if(attackerWz>obsH&&targetWz>=0)continue;
if(spec.leap&&obsH<=1)continue;
if(segmentHitsCircle(fromPos.x,fromPos.y,target.x,target.y,obs.x,obs.y,obs.r||24)){
return{
legal:false,
reason:"blocked_by_cover",
blocker:{type:"cover",id:obs.id,label:obs.label||"Cover",x:obs.x,y:obs.y,r:obs.r||24},
distance:d,
maxRange:effRange
};
}
}
}
var ignoreBody=!!spec.ignoreBodyBlock||!!spec.leap||(isRanged&&attackerWz>targetWz)||target.altitude==="air"||projType==="beam";
if(!ignoreBody&&Array.isArray(allUnits)){
for(var j=0;j<allUnits.length;j++){
var u=allUnits[j];
if(!u||u.hp<=0||u.id===attacker.id||u.id===target.id)continue;
if(u.side===attacker.side)continue;
if(u.altitude==="air")continue;
var bRad=getUnitBlockRadius(u);
if(segmentHitsCircle(fromPos.x,fromPos.y,target.x,target.y,u.x,u.y,bRad)){
var isGuardingWall=!!(u.guarding||u.isGuarding||u.wallActive);
return{
legal:false,
reason:isGuardingWall?"blocked_by_guard_wall":"blocked_by_unit",
blocker:{type:"unit",id:u.id,name:u.name||u.id,x:u.x,y:u.y,r:bRad,guarding:isGuardingWall},
distance:d,
maxRange:effRange
};
}
}
}
return{
legal:true,
reason:attackerWz>targetWz?"clear_high_ground":"clear",
blocker:null,
distance:d,
maxRange:effRange,
highGround:attackerWz>targetWz
};
}
function getEnemyStats(enemy){
var tac=Number(enemy.tac!=null?enemy.tac:(enemy.tacticalAcumen!=null?enemy.tacticalAcumen:(enemy.isBoss?72:(enemy.tier==="elite"?52:25))));
var cmb=Number(enemy.cmb!=null?enemy.cmb:(enemy.combat!=null?enemy.combat:(enemy.isBoss?75:(enemy.tier==="elite"?55:28))));
return{
tac:Math.max(0,Math.min(100,tac)),
cmb:Math.max(0,Math.min(100,cmb))
};
}
function estimateEffectiveHp(target,dmgChannel){
var hp=Math.max(1,Number(target.hp)||1);
var barrier=Math.max(0,Number(target.barrier)||0);
var shieldPenalty=(Number(target.shieldCharges)||0)*65;
return hp+barrier+shieldPenalty;
}
function estimateExpectedDamage(attacker,target,actionSpec,highGround){
var baseAtk=Number(attacker.atk||attacker.arts||45);
var mult=Number(actionSpec.mult||1.0);
var hits=Math.max(1,Number(actionSpec.hits||1));
var channel=actionSpec.channel||(attacker.isCaster?"ARTS_RES":"PHYSICAL");
var raw=baseAtk*mult;
var mitigated=raw;
if(channel==="TRUE"){
mitigated=raw;
}else if(channel==="ARTS_RES"){
var res=Math.max(0,Math.min(85,Number(target.res||15)));
mitigated=raw*(1-res/100);
}else{
var def=Math.max(0,Number(target.def||20))*(1-(Number(actionSpec.armorPierce)||0));
mitigated=Math.max(raw*0.12,raw-def*0.65);
}
if(highGround)mitigated*=1.12;
if(target.guarding||target.isGuarding||target.wallActive){
var cut=Number(target.guardCut||0.35);
mitigated*=(1-Math.max(0.15,Math.min(0.65,cut)));
}
if(target.markedTurns>0)mitigated*=1.15;
var shields=Math.max(0,Number(target.shieldCharges)||0);
var effectiveHits=Math.max(0,hits-shields);
if(effectiveHits===0)return Math.round(mitigated*0.08);
return Math.round(mitigated*effectiveHits);
}
function scoreTargetThreat(target,tacNorm){
var threat=20;
var role=String(target.role||target.cls||target.classId||"").toLowerCase();
if(target.channelStance||target.channeling)threat+=48;
if(role.indexOf("medic")!==-1||role.indexOf("heal")!==-1)threat+=30;
else if(role.indexOf("support")!==-1||role.indexOf("caster")!==-1||role.indexOf("sniper")!==-1)threat+=22;
var tp=Number(target.tp||0);
if(tp>=3)threat+=Math.min(26,tp*6);
if((target.wz||0)>0)threat+=16;
var offense=Math.max(Number(target.atk||0),Number(target.arts||0));
threat+=Math.min(25,Math.round(offense/4));
if((role.indexOf("defender")!==-1||target.guarding||target.isGuarding||target.wallActive)&&!target.taunting){
threat-=Math.round(6*tacNorm);
}
return Math.max(5,Math.round(threat*(0.35+0.85*tacNorm)));
}
function generateCandidatePositions(enemy,targets,arena,allUnits,tacNorm){
var cur={x:enemy.x||0,y:enemy.y||0,wz:enemy.wz!=null?enemy.wz:getElevationAt(enemy,arena),tag:"hold"};
var moveDist=(enemy.rootedTurns>0||enemy.bindTurns>0||enemy.staggeredTurns>0)
?0
:Math.max(0,Number(enemy.moveDist!=null?enemy.moveDist:DEFAULT_MOVE_DIST));
var cands=[cur];
if(moveDist<=5)return cands;
var eRole=String(enemy.role||enemy.cls||"").toLowerCase();
var isRanged=!!(enemy.ranged||enemy.isCaster||enemy.isSniper||eRole==="sniper"||eRole==="caster"||eRole==="medic"||(enemy.range&&enemy.range>=150));
for(var i=0;i<targets.length;i++){
var t=targets[i];
var dx=t.x-cur.x;
var dy=t.y-cur.y;
var d=Math.sqrt(dx*dx+dy*dy)||1;
var desiredGap=isRanged?Math.min(210,(enemy.range||240)*0.82):68;
if(d>desiredGap){
var step=Math.min(moveDist,d-desiredGap);
var p=clampToArena({x:cur.x+(dx/d)*step,y:cur.y+(dy/d)*step},arena);
p.wz=getElevationAt(p,arena);
p.tag="advance";
if(isPositionWalkable(p,enemy,arena,allUnits))cands.push(p);
}else if(isRanged&&d<120&&tacNorm>=0.3){
var back=Math.min(moveDist,125-d+40);
var kb=clampToArena({x:cur.x-(dx/d)*back,y:cur.y-(dy/d)*back},arena);
kb.wz=getElevationAt(kb,arena);
kb.tag="kite";
if(isPositionWalkable(kb,enemy,arena,allUnits))cands.push(kb);
}
}
if(tacNorm>=0.3){
var angles=tacNorm>=0.6
?[-Math.PI*0.5,-Math.PI*0.3,Math.PI*0.3,Math.PI*0.5,-Math.PI*0.75,Math.PI*0.75]
:[-Math.PI*0.45,Math.PI*0.45];
var primary=targets[0];
var baseAng=primary?Math.atan2(primary.y-cur.y,primary.x-cur.x):Math.PI;
var flankRadius=Math.min(moveDist,125);
for(var a=0;a<angles.length;a++){
var ang=baseAng+angles[a];
var fp=clampToArena({x:cur.x+Math.cos(ang)*flankRadius,y:cur.y+Math.sin(ang)*flankRadius},arena);
fp.wz=getElevationAt(fp,arena);
fp.tag="flank";
if(isPositionWalkable(fp,enemy,arena,allUnits))cands.push(fp);
}
}
if(tacNorm>=0.45&&arena&&Array.isArray(arena.platforms)){
for(var k=0;k<arena.platforms.length;k++){
var plat=arena.platforms[k];
var px=Math.max(plat.x-plat.w/2+16,Math.min(plat.x+plat.w/2-16,cur.x));
var py=Math.max(plat.y-plat.h/2+16,Math.min(plat.y+plat.h/2-16,cur.y));
var hp={x:Math.round(px),y:Math.round(py),wz:plat.elevation||1,tag:"high_ground"};
if(dist2D(cur,hp)<=moveDist&&isPositionWalkable(hp,enemy,arena,allUnits)){
cands.push(hp);
}
}
}
return cands;
}
function calcHazardAndOverwatchPenalty(pos,arena,allies,tacNorm){
var pen=0;
if(arena&&Array.isArray(arena.hazards)){
for(var i=0;i<arena.hazards.length;i++){
var hz=arena.hazards[i];
if(dist2D(pos,hz)<=(hz.radius||55)){
pen+=Math.round(35*tacNorm);
}
}
}
if(tacNorm>=0.5&&Array.isArray(allies)){
for(var j=0;j<allies.length;j++){
var al=allies[j];
if(al&&al.hp>0&&al.overwatchActive&&dist2D(pos,al)<=(al.overwatchRange||220)){
pen+=Math.round(28*tacNorm);
}
}
}
return pen;
}
function decideEnemyTurn(combatState,enemy,arenaInput){
var arena=arenaInput||resolveArenaPreset(combatState&&combatState.arenaPreset?combatState.arenaPreset:combatState);
var allAllies=(combatState&&Array.isArray(combatState.allies))?combatState.allies.filter(function(u){return u&&u.hp>0;}):[];
var allEnemies=(combatState&&Array.isArray(combatState.enemies))?combatState.enemies.filter(function(u){return u&&u.hp>0;}):[];
var allUnits=allAllies.concat(allEnemies);
if(!enemy||enemy.hp<=0||!allAllies.length){
return{action:"wait",moved:false,moveTo:{x:enemy?enemy.x:0,y:enemy?enemy.y:0,wz:enemy?(enemy.wz||0):0},targetId:null,intentTag:"IDLE",intentNoteEn:"No valid targets.",intentNoteTh:"ไม่มีเป้าหมายที่โจมตีได้"};
}
var stats=getEnemyStats(enemy);
var tacNorm=stats.tac/100;
var cmbNorm=stats.cmb/100;
var validTargets=allAllies.slice();
if(enemy.duelTurns>0&&enemy.duelTargetId){
var duelT=validTargets.filter(function(a){return a.id===enemy.duelTargetId;});
if(duelT.length)validTargets=duelT;
}else{
var taunters=validTargets.filter(function(a){return a.taunting||(a.tauntTurns||0)>0;});
if(taunters.length)validTargets=taunters;
}
var enemyRole=String(enemy.role||enemy.cls||"").toLowerCase();
var enemyIsCaster=!!(enemy.isCaster||enemyRole==="caster");
var enemyIsRanged=!!(enemy.ranged||enemyIsCaster||enemy.isSniper||enemyRole==="sniper"||enemyRole==="medic"||(enemy.range&&enemy.range>=150));
var actions=[
{
id:"basic_attack",
type:"basic_attack",
label:enemyIsRanged?"Ranged Shot":"Melee Strike",
ranged:enemyIsRanged,
projType:enemy.projType||(enemyIsRanged?"direct":"melee"),
range:enemy.range||(enemyIsRanged?240:85),
mult:1.0,
hits:1,
channel:enemyIsCaster?"ARTS_RES":"PHYSICAL",
tpCost:0
}
];
if(Array.isArray(enemy.skills)){
for(var s=0;s<enemy.skills.length;s++){
var sk=enemy.skills[s];
if(!sk||typeof sk!=="object")continue;
if((sk.cdLeft||0)>0)continue;
if((sk.tpCost||0)>(enemy.tp||0))continue;
actions.push({
id:sk.id||("enemy_sk_"+s),
skillId:sk.id||null,
type:"skill",
label:sk.nameEn||sk.name||sk.id,
ranged:sk.projType?sk.projType!=="melee":!!(sk.ranged||enemyIsRanged),
projType:sk.projType||(sk.lobbed?"lobbed":(enemyIsRanged?"direct":"melee")),
shape:sk.shape||"single",
radius:sk.radius||0,
range:sk.range||(enemyIsRanged?255:98),
mult:sk.mult||1.45,
hits:sk.hits||1,
armorPierce:sk.armorPierce||0,
channel:sk.channel||(enemyIsCaster?"ARTS_RES":"PHYSICAL"),
antiAir:!!sk.antiAir,
leap:!!sk.leap,
ignoreBodyBlock:!!sk.ignoreBodyBlock,
tpCost:sk.tpCost||0
});
}
}
validTargets.sort(function(a,b){return dist2D(enemy,a)-dist2D(enemy,b);});
var positions=generateCandidatePositions(enemy,validTargets,arena,allUnits,tacNorm);
var holdPos=positions[0];
var holdLegalBasic={};
for(var ht=0;ht<validTargets.length;ht++){
var hLeg=evaluateShotLegality(enemy,holdPos,validTargets[ht],actions[0],arena,allUnits);
holdLegalBasic[validTargets[ht].id]=hLeg.legal;
}
var best=null;
for(var pi=0;pi<positions.length;pi++){
var pos=positions[pi];
var posHazardPen=calcHazardAndOverwatchPenalty(pos,arena,allAllies,tacNorm);
var moveCostPen=(pos.tag==="hold")?0:Math.round(dist2D(enemy,pos)*0.04);
for(var ai=0;ai<actions.length;ai++){
var act=actions[ai];
for(var ti=0;ti<validTargets.length;ti++){
var tgt=validTargets[ti];
var leg=evaluateShotLegality(enemy,pos,tgt,act,arena,allUnits);
if(!leg.legal)continue;
var expDmg=estimateExpectedDamage(enemy,tgt,act,leg.highGround);
var effHp=estimateEffectiveHp(tgt,act.channel);
var isLethal=expDmg>=effHp;
var chunkRatio=Math.min(1,expDmg/Math.max(1,effHp));
var threatScore=scoreTargetThreat(tgt,tacNorm);
var missingHpRatio=Math.max(0,1-((tgt.hp||0)/Math.max(1,tgt.maxHp||100)));
var focusBonus=Math.round(missingHpRatio*(22+34*Math.max(tacNorm,cmbNorm)));
var burstScore=Math.round(chunkRatio*(35+45*cmbNorm));
if(isLethal){
burstScore+=Math.round(55+95*cmbNorm);
}
var proximityBonus=Math.round((1-tacNorm*0.65)*Math.max(0,38-leg.distance*0.1));
var aoeBonus=0;
if(act.radius>0){
var extras=0;
for(var k=0;k<allAllies.length;k++){
if(allAllies[k].id!==tgt.id&&dist2D(tgt,allAllies[k])<=act.radius)extras++;
}
aoeBonus=extras*Math.round(28+20*tacNorm);
}
var leapBonus=0;
var tgtRole=String(tgt.role||tgt.cls||"").toLowerCase();
var isBacklinePriority=tgt.row==="back"||tgtRole.indexOf("medic")!==-1||tgtRole.indexOf("sniper")!==-1||tgtRole.indexOf("caster")!==-1||!!(tgt.channelStance||tgt.channeling);
if(act.leap&&tacNorm>=0.45&&(isBacklinePriority||!holdLegalBasic[tgt.id])){
leapBonus=Math.round(32*tacNorm);
}
var posBonus=0;
if(pos.tag==="high_ground"&&leg.highGround)posBonus+=Math.round(24*tacNorm);
if(pos.tag==="flank"&&!holdLegalBasic[tgt.id])posBonus+=Math.round(10*tacNorm);
if(pos.tag==="kite")posBonus+=Math.round(12*tacNorm);
var totalScore=threatScore+focusBonus+burstScore+proximityBonus+aoeBonus+leapBonus+posBonus-posHazardPen-moveCostPen;
if(!best||totalScore>best.score){
var intentTag="ENGAGE";
var noteEn="Engaging target.";
var noteTh="เข้าโจมตีเป้าหมาย";
if(isLethal&&cmbNorm>=0.45){
intentTag="LETHAL_BURST";
noteEn="Spotted lethal opening — committing burst to finish "+(tgt.name||tgt.id)+".";
noteTh="เห็นช่องปิดฉาก — ทุ่มเบิร์สเพื่อเก็บ "+(tgt.name||tgt.id)+" ทันที";
}else if(act.leap&&leapBonus>0){
intentTag="LEAP_BREACH";
noteEn="Leaping past frontline defenses to ambush "+(tgt.name||tgt.id)+".";
noteTh="กระโดดข้ามแนวหน้าเข้าล้วง "+(tgt.name||tgt.id);
}else if(pos.tag==="high_ground"&&leg.highGround){
intentTag="HIGH_GROUND";
noteEn="Climbing High Ground to bypass frontline cover and strike "+(tgt.name||tgt.id)+".";
noteTh="ขึ้นจุดสูงข้ามแนวหน้าเพื่อยิงใส่ "+(tgt.name||tgt.id);
}else if(pos.tag==="flank"&&!holdLegalBasic[tgt.id]){
intentTag="FLANK_SHOT";
noteEn="Flanking around Guard Wall / Cover for a clean line of fire on "+(tgt.name||tgt.id)+".";
noteTh="อ้อมมุมโล่/ที่กำบังเพื่อเปิดวิถียิงใส่ "+(tgt.name||tgt.id);
}else if(tgt.channelStance||tgt.channeling){
intentTag="SUPPRESS_THREAT";
noteEn="Prioritizing active channeling threat: "+(tgt.name||tgt.id)+".";
noteTh="เล็งตัดจังหวะเป้าหมายที่กำลังร่ายสกิล: "+(tgt.name||tgt.id);
}
best={
action:act.type,
skillId:act.skillId||null,
actionLabel:act.label,
targetId:tgt.id,
targetName:tgt.name||tgt.id,
moveTo:{x:pos.x,y:pos.y,wz:pos.wz},
moved:pos.tag!=="hold"&&dist2D(enemy,pos)>4,
aimPos:{x:tgt.x,y:tgt.y,wz:tgt.wz||0},
legality:leg,
expectedDmg:expDmg,
isLethalCommit:isLethal,
score:totalScore,
aiProfile:{tac:stats.tac,cmb:stats.cmb},
intentTag:intentTag,
intentNoteEn:noteEn,
intentNoteTh:noteTh
};
}
}
}
}
if(!best){
var nearest=validTargets[0];
var movePos=positions.length>1?positions[1]:positions[0];
var lowHpGuard=(enemy.hp/Math.max(1,enemy.maxHp||100))<0.35&&cmbNorm>=0.5;
return{
action:lowHpGuard?"guard":"reposition",
skillId:null,
actionLabel:lowHpGuard?"Guard Stance":"Tactical Reposition",
targetId:nearest?nearest.id:null,
targetName:nearest?(nearest.name||nearest.id):null,
moveTo:{x:movePos.x,y:movePos.y,wz:movePos.wz},
moved:dist2D(enemy,movePos)>4,
aimPos:nearest?{x:nearest.x,y:nearest.y,wz:nearest.wz||0}:null,
legality:{legal:false,reason:"no_legal_shot_available"},
expectedDmg:0,
isLethalCommit:false,
score:0,
aiProfile:{tac:stats.tac,cmb:stats.cmb},
intentTag:lowHpGuard?"DEFENSIVE_GUARD":"REPOSITION",
intentNoteEn:lowHpGuard?"No clean shot — bracing Guard Stance.":"Line of fire blocked or out of range — repositioning.",
intentNoteTh:lowHpGuard?"ไม่มีมุมยิงที่ปลอดภัย — ตั้งการ์ดรับแรงกระแทก":"ติดที่กำบังหรืออยู่นอกระยะ — ขยับหาตำแหน่งใหม่"
};
}
return best;
}
function hydrateUnitCoords(units,spawns,arena){
return(units||[]).map(function(u,idx){
var sp=spawns[idx%spawns.length]||{x:0,y:0,wz:0};
var x=u.x!=null?u.x:sp.x;
var y=u.y!=null?u.y:sp.y;
var wz=u.wz!=null?u.wz:(sp.wz!=null?sp.wz:getElevationAt({x:x,y:y},arena));
return Object.assign({},u,{
x:x,
y:y,
wz:wz,
altitude:u.altitude||"ground",
weight:u.weight!=null?u.weight:2,
blockRadius:getUnitBlockRadius(u)
});
});
}
var BRIDGE={
VERSION:"1.0.0",
ARENA_PRESETS:ARENA_PRESETS,
resolveArenaPreset:resolveArenaPreset,
evaluateShotLegality:evaluateShotLegality,
decideEnemyTurn:decideEnemyTurn,
buildStageSnapshot:function(combatState,presetCtx,lang){
var lg=normalizeLang(lang);
var arena=resolveArenaPreset(presetCtx||(combatState&&combatState.arenaPreset));
var skMod=root.AK_COMBAT_SKILLS||null;
var allies=hydrateUnitCoords((combatState&&combatState.allies)||[],arena.allySpawns,arena);
var enemies=hydrateUnitCoords((combatState&&combatState.enemies)||[],arena.enemySpawns,arena);
return{
version:"combat_v2_bridge_1.0",
lang:lg,
turn:(combatState&&combatState.turn)||1,
arena:arena,
arenaName:getLocalizedArenaName(arena.id,lg),
hudLabels:getLocalizedHudLabels(lg),
allies:allies,
enemies:enemies,
hazards:(arena.hazards||[]).concat((combatState&&combatState.hazards&&combatState.hazards.enemy)||[]),
skillIconBase:"assets/skill_icons/",
getSkillIconPath:function(skillId){
return(skMod&&typeof skMod.getSkillIconPath==="function")
?skMod.getSkillIconPath(skillId)
:("assets/skill_icons/"+skillId+".png");
},
getLocalizedIntent:function(decision,overrideLang){
return getLocalizedIntent(decision,overrideLang||lg);
}
};
}
};
var COMBAT_V2_I18N={
arenas:{
open_steppe:{th:"ทุ่งราบเปิดคาซิเมียร์ซ",en:"Kazimierz Open Steppe",jp:"カジミエーシュ開放草原",zh_hans:"卡西米尔开阔草原",zh_hant:"卡西米爾開闊草原",kr:"카시미어 개활 초원"},
narrow_bridge:{th:"สะพานยกระดับหลงเหมิน",en:"Lungmen Elevated Overpass",jp:"龍門高架橋",zh_hans:"龙门高架桥",zh_hant:"龍門高架橋",kr:"용문 고가도로"},
ally_high_ground:{th:"ดาดฟ้าป้อมเรือโรดส์ไอส์แลนด์",en:"Rhodes Deck Ramparts",jp:"ロドス甲板防壁",zh_hans:"罗德岛甲板防线",zh_hant:"羅德島甲板防線",kr:"로도스 아일랜드 갑판 방벽"},
enemy_high_ground:{th:"ป้อมปราการคาซเดล",en:"Kazdel Fortified Bastion",jp:"カズデル要塞陣地",zh_hans:"卡兹戴尔要塞阵地",zh_hant:"卡茲戴爾要塞陣地",kr:"카즈델 요새 진지"},
urban_ruins:{th:"ซากเมืองเชอร์โนบ็อก",en:"Chernobog Shattered District",jp:"チェルノボーグ廃墟区",zh_hans:"切尔诺伯格废墟区",zh_hant:"切爾諾伯格廢墟區",kr:"체르노보그 폐허 구역"},
volcanic_caldera:{th:"แอ่งหินบะซอลต์ภูเขาไฟเซียสต้า",en:"Siesta Basalt Caldera",jp:"シエスタ玄武岩火口",zh_hans:"汐斯塔玄武岩火山口",zh_hant:"汐斯塔玄武岩火山口",kr:"시에스타 현무암 분화구"},
kjerag_ridge:{th:"ช่องเขาสองสันคเยราก",en:"Kjerag Twin-Ridge Pass",jp:"イェラグ双嶺峠",zh_hans:"谢拉格双脊隘口",zh_hant:"謝拉格雙脊隘口",kr:"쉐라그 쌍능선 고개"},
leithanian_spire:{th:"หอคอยกังวานไลธาเนียน",en:"Leithanian Spire Amphitheater",jp:"リターニア尖塔円形劇場",zh_hans:"莱塔尼亚高塔圆形剧场",zh_hant:"萊塔尼亞高塔圓形劇場",kr:"라이타니엔 첨탑 원형극장"},
aegirian_pier:{th:"ท่าเรือจมน้ำไอบีเรีย-เอเกียร์",en:"Iberian Submerged Pier",jp:"イベリア水没埠頭",zh_hans:"伊比利亚淹没码头",zh_hant:"伊比利亞淹沒碼頭",kr:"이베리아 침수 부두"},
sami_frostwood:{th:"ลานน้ำแข็งป่าซามี",en:"Sami Icefield Clearing",jp:"サーミ氷原の空き地",zh_hans:"萨米冰原空地",zh_hant:"薩米冰原空地",kr:"사미 빙원 공터"}
},
intents:{
LETHAL_BURST:{
badge:{th:"ปิดฉากเบิร์ส",en:"LETHAL BURST",jp:"必殺バースト",zh_hans:"致命爆发",zh_hant:"致命爆發",kr:"치명적 폭딜"},
note:{
th:"เห็นช่องปิดฉาก — ทุ่มเบิร์สเพื่อเก็บ {target} ทันที",
en:"Spotted lethal opening — committing burst to finish {target}.",
jp:"撃破圏内を察知 — {target} へ一気に火力を集中。",
zh_hans:"察觉斩杀机会 — 倾泻火力终结 {target}。",
zh_hant:"察覺斬殺機會 — 傾瀉火力終結 {target}。",
kr:"처치 각 포착 — {target} 마무리를 위해 화력 집중."
}
},
LEAP_BREACH:{
badge:{th:"กระโดดล้วงหลัง",en:"LEAP BREACH",jp:"跳躍強襲",zh_hans:"跃击突袭",zh_hant:"躍擊突襲",kr:"도약 기습"},
note:{
th:"กระโดดข้ามแนวหน้าเข้าล้วง {target}",
en:"Leaping past frontline defenses to ambush {target}.",
jp:"前衛を飛び越え、{target} へ奇襲を仕掛ける。",
zh_hans:"跃过前排防线，直扑 {target}。",
zh_hant:"躍過前排防線，直撲 {target}。",
kr:"전열 방어를 뛰어넘어 {target} 기습."
}
},
HIGH_GROUND:{
badge:{th:"ยึดจุดสูง",en:"HIGH GROUND",jp:"高台確保",zh_hans:"抢占高台",zh_hant:"搶佔高台",kr:"고지대 점령"},
note:{
th:"ขึ้นจุดสูงข้ามแนวหน้าเพื่อยิงใส่ {target}",
en:"Climbing High Ground to bypass frontline cover and strike {target}.",
jp:"高台へ移動し、前衛の遮蔽を越えて {target} を狙撃。",
zh_hans:"登上高台越过前排掩护，瞄准 {target}。",
zh_hant:"登上高台越過前排掩護，瞄準 {target}。",
kr:"고지대로 이동해 전열 엄폐를 넘어 {target} 사격."
}
},
FLANK_SHOT:{
badge:{th:"อ้อมมุมยิง",en:"FLANK SHOT",jp:"側面回り込み",zh_hans:"侧翼绕射",zh_hant:"側翼繞射",kr:"측면 우회 사격"},
note:{
th:"อ้อมมุมโล่/ที่กำบังเพื่อเปิดวิถียิงใส่ {target}",
en:"Flanking around Guard Wall / Cover for a clean line of fire on {target}.",
jp:"盾と遮蔽を回り込み、{target} への射線を確保。",
zh_hans:"绕开盾墙与掩体，打开对 {target} 的射界。",
zh_hant:"繞開盾牆與掩體，打開對 {target} 的射界。",
kr:"방벽과 엄폐물을 우회해 {target} 사선 확보."
}
},
SUPPRESS_THREAT:{
badge:{th:"ตัดจังหวะร่าย",en:"SUPPRESS THREAT",jp:"脅威制圧",zh_hans:"压制高危",zh_hant:"壓制高危",kr:"위협 제압"},
note:{
th:"เล็งตัดจังหวะเป้าหมายที่กำลังร่ายสกิล: {target}",
en:"Prioritizing active channeling threat: {target}.",
jp:"詠唱中の高脅威目標 {target} を優先制圧。",
zh_hans:"优先压制正在吟唱的高危目标：{target}。",
zh_hant:"優先壓制正在吟唱的高危目標：{target}。",
kr:"집중 시전 중인 고위협 대상 {target} 우선 제압."
}
},
ENGAGE:{
badge:{th:"เข้าปะทะ",en:"ENGAGE",jp:"交戦",zh_hans:"接敌攻击",zh_hant:"接敵攻擊",kr:"교전 개시"},
note:{
th:"เข้าโจมตีเป้าหมาย {target}",
en:"Engaging {target}.",
jp:"{target} と交戦。",
zh_hans:"向 {target} 发起攻击。",
zh_hant:"向 {target} 發起攻擊。",
kr:"{target} 공격 개시."
}
},
DEFENSIVE_GUARD:{
badge:{th:"ตั้งการ์ด",en:"GUARD STANCE",jp:"防御態勢",zh_hans:"防御架势",zh_hant:"防禦架勢",kr:"방어 태세"},
note:{
th:"ไม่มีมุมยิงที่ปลอดภัย — ตั้งการ์ดรับแรงกระแทก",
en:"No clean shot — bracing Guard Stance.",
jp:"有効な射線なし — 防御態勢で備える。",
zh_hans:"缺乏安全射界 — 转为防御架势。",
zh_hant:"缺乏安全射界 — 轉為防禦架勢。",
kr:"안전한 사선 없음 — 방어 태세로 전환."
}
},
REPOSITION:{
badge:{th:"ขยับตำแหน่ง",en:"REPOSITION",jp:"陣形再配置",zh_hans:"战术移位",zh_hant:"戰術移位",kr:"전술 재배치"},
note:{
th:"ติดที่กำบังหรืออยู่นอกระยะ — ขยับหาตำแหน่งใหม่",
en:"Line of fire blocked or out of range — repositioning.",
jp:"遮蔽または射程外 — 有利位置へ移動。",
zh_hans:"受掩体阻挡或超出射程 — 重新寻找位置。",
zh_hant:"受掩體阻擋或超出射程 — 重新尋找位置。",
kr:"엄폐 차단 또는 사거리 밖 — 위치 재배치."
}
},
IDLE:{
badge:{th:"รอจังหวะ",en:"HOLD",jp:"待機",zh_hans:"待命",zh_hant:"待命",kr:"대기"},
note:{
th:"ไม่มีเป้าหมายที่โจมตีได้",
en:"No valid targets.",
jp:"攻撃可能な目標がありません。",
zh_hans:"没有可攻击的目标。",
zh_hant:"沒有可攻擊的目標。",
kr:"공격 가능한 대상이 없습니다."
}
}
},
hud:{
high_ground:{th:"จุดสูง (+35m · ข้ามแนวบัง)",en:"High Ground (+35m · Bypass Block)",jp:"高台 (+35m · 遮蔽無視)",zh_hans:"高台 (+35m · 无视阻挡)",zh_hant:"高台 (+35m · 無視阻擋)",kr:"고지대 (+35m · 엄폐 무시)"},
hard_cover:{th:"ที่กำบังแข็ง",en:"Hard Cover",jp:"完全遮蔽",zh_hans:"硬掩体",zh_hant:"硬掩體",kr:"완전 엄폐물"},
guard_wall:{th:"แนวโล่คุ้มกัน",en:"Guard Wall",jp:"防衛ライン",zh_hans:"盾墙防线",zh_hant:"盾牆防線",kr:"방어벽"},
blocked_shot:{th:"วิถียิงถูกบัง",en:"Line of Fire Blocked",jp:"射線が遮られています",zh_hans:"射界受阻",zh_hant:"射界受阻",kr:"사선 차단됨"},
airborne:{th:"เป้าหมายทางอากาศ",en:"Airborne",jp:"飛行ユニット",zh_hans:"空中单位",zh_hant:"空中單位",kr:"공중 유닛"},
tap_preview:{th:"แตะเพื่อดูระยะสกิล",en:"Tap to Preview Range",jp:"タップで範囲プレビュー",zh_hans:"点击预览范围",zh_hant:"點擊預覽範圍",kr:"탭하여 범위 미리보기"},
confirm_cast:{th:"ยืนยันปล่อยสกิล",en:"Confirm Cast",jp:"スキル発動を確定",zh_hans:"确认施放",zh_hant:"確認施放",kr:"스킬 발동 확인"},
lore_resonance:{th:"พ้องลอร์ทำงาน",en:"LORE RESONANCE",jp:"伝承共鳴発動",zh_hans:"剧情共鸣触发",zh_hant:"劇情共鳴觸發",kr:"로어 공명 발동"},
cmd_core:{th:"คำสั่งหลัก",en:"Core Commands",jp:"基本コマンド",zh_hans:"核心指令",zh_hant:"核心指令",kr:"핵심 명령"},
cmd_universal:{th:"คำสั่งฟรีสากล",en:"Universal Free",jp:"汎用フリー",zh_hans:"通用免费",zh_hant:"通用免費",kr:"공용 무료"},
cmd_lifesim:{th:"คำสั่งสายอาชีพ",en:"Life-Sim Unlocks",jp:"経歴解放",zh_hans:"经历解锁",zh_hant:"經歷解鎖",kr:"경력 해금"},
cmd_class:{th:"คำสั่งประจำคลาส",en:"Class Commands",jp:"職分コマンド",zh_hans:"职业指令",zh_hant:"職業指令",kr:"직군 명령"},
cmd_branch:{th:"เรียกคู่หู / อัญเชิญ",en:"Partner / Summon",jp:"相棒・召喚",zh_hans:"伙伴 / 召唤",zh_hant:"夥伴 / 召喚",kr:"파트너 / 소환"},
cmd_order:{th:"คำสั่งวางแท่น/แทคติก",en:"Tactical Orders",jp:"戦術オーダー",zh_hans:"战术部署",zh_hant:"戰術部署",kr:"전술 오더"}
}
};
function normalizeLang(lang){
var lg=lang;
if(!lg){
if(root.AK_I18N&&typeof root.AK_I18N.getLang==="function")lg=root.AK_I18N.getLang();
else if(root.AK_PREFS&&root.AK_PREFS.lang)lg=root.AK_PREFS.lang;
else lg="en";
}
lg=String(lg).toLowerCase();
if(lg==="ja")return"jp";
if(lg==="zh"||lg==="zh-cn"||lg==="zh_cn")return"zh_hans";
if(lg==="zh-tw"||lg==="zh_tw"||lg==="zh-hk")return"zh_hant";
if(lg==="ko"||lg==="ko-kr")return"kr";
if(lg==="th"||lg==="en"||lg==="jp"||lg==="zh_hans"||lg==="zh_hant"||lg==="kr")return lg;
return"en";
}
function getLocalizedArenaName(presetId,lang){
var lg=normalizeLang(lang);
var rec=COMBAT_V2_I18N.arenas[presetId];
if(rec&&rec[lg])return rec[lg];
var p=ARENA_PRESETS[presetId];
return p?(lg==="th"?p.nameTh:p.nameEn):String(presetId||"");
}
function getLocalizedIntent(decision,lang){
var lg=normalizeLang(lang);
var tag=(decision&&decision.intentTag)||"ENGAGE";
var rec=COMBAT_V2_I18N.intents[tag]||COMBAT_V2_I18N.intents.ENGAGE;
var tgt=(decision&&(decision.targetName||decision.targetId))||"";
var badge=(rec.badge&&rec.badge[lg])||rec.badge.en;
var noteTpl=(rec.note&&rec.note[lg])||rec.note.en;
return{
tag:tag,
lang:lg,
badge:badge,
note:noteTpl.replace(/\{target\}/g,tgt)
};
}
function getLocalizedHudLabels(lang){
var lg=normalizeLang(lang);
var out={};
var keys=Object.keys(COMBAT_V2_I18N.hud);
for(var i=0;i<keys.length;i++){
var k=keys[i];
out[k]=COMBAT_V2_I18N.hud[k][lg]||COMBAT_V2_I18N.hud[k].en;
}
return out;
}
function localizeCombatV2Text(key,lang,vars){
var lg=normalizeLang(lang);
var rec=COMBAT_V2_I18N.hud[key]||COMBAT_V2_I18N.arenas[key];
var str=(rec&&(rec[lg]||rec.en))||String(key||"");
if(vars&&typeof vars==="object"){
var vk=Object.keys(vars);
for(var i=0;i<vk.length;i++){
str=str.replace(new RegExp("\\{"+vk[i]+"\\}","g"),String(vars[vk[i]]));
}
}
return str;
}
BRIDGE.COMBAT_V2_I18N=COMBAT_V2_I18N;
BRIDGE.normalizeLang=normalizeLang;
BRIDGE.getLocalizedArenaName=getLocalizedArenaName;
BRIDGE.getLocalizedIntent=getLocalizedIntent;
BRIDGE.getLocalizedHudLabels=getLocalizedHudLabels;
BRIDGE.localizeCombatV2Text=localizeCombatV2Text;
return{
VERSION:"1.1.0",
WORLD_HALF_X:WORLD_HALF_X,
WORLD_HALF_Y:WORLD_HALF_Y,
ARENA_PRESETS:ARENA_PRESETS,
COMBAT_V2_I18N:COMBAT_V2_I18N,
normalizeLang:normalizeLang,
resolveArenaPreset:resolveArenaPreset,
getElevationAt:getElevationAt,
isPositionWalkable:isPositionWalkable,
getUnitBlockRadius:getUnitBlockRadius,
evaluateShotLegality:evaluateShotLegality,
decideEnemyTurn:decideEnemyTurn,
getLocalizedArenaName:getLocalizedArenaName,
getLocalizedIntent:getLocalizedIntent,
getLocalizedHudLabels:getLocalizedHudLabels,
localizeCombatV2Text:localizeCombatV2Text,
BRIDGE:BRIDGE
};
});
