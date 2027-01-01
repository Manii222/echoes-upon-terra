(function(){
"use strict";
const IMPAIRMENT_TYPES={
burn:{id:"burn",icon:"🔥",th:"เผาไหม้ (Burn)",en:"Burn",burstTurns:2,resPenalty:0.25,dotPct:0.08,burstDmgPct:0.10},
freeze:{id:"freeze",icon:"❄️",th:"เยือกแข็ง (Freeze)",en:"Freeze",burstTurns:2,skipTurn:1,fragileMult:1.25},
necrosis:{id:"necrosis",icon:"🟣",th:"เสื่อมสลาย (Necrosis)",en:"Necrosis",burstTurns:2,atkPenalty:0.30,trueDotPct:0.07},
nervous:{id:"nervous",icon:"⚡",th:"ประสาทช็อก (Nervous)",en:"Nervous Impairment",burstTurns:2,stunTurns:1,interruptArts:true},
corrosion:{id:"corrosion",icon:"🧪",th:"กัดกร่อน (Corrosion)",en:"Corrosion",burstTurns:2,permDefPenalty:0.20,healPenalty:0.50}
};
const COUNTER_TRIANGLE={
heavy:{beats:"light",losesTo:"counter",postureBonus:28},
counter:{beats:"heavy",losesTo:"light",postureBonus:34},
light:{beats:"counter",losesTo:"heavy",postureBonus:22}
};
const BUFF_CATEGORIES=["ATK","DEF","RES","ARTS","HEAL","EVA","ACC","TAUNT"];
const MAX_DEF_SHRED=0.55;
const KO_BLEEDOUT_TURNS=3;
const COMBAT_V2_TUNING={
AP_BASE_BY_WEIGHT:{light:3,medium:3,heavy:2},
AP_NORMAL_CAP:4,
AP_HARD_CAP:6,
MAX_STA_BASE:70,
MAX_STA_RES_MULT:0.55,
MAX_STA_PHYS_MULT:0.25,
BASE_STA_REGEN_FLAT:10,
BASE_STA_REGEN_RES:0.13,
BASE_STA_REGEN_PHYS:0.08,
BASE_STA_REGEN_MOB:0.06,
MOVE_DIST_BASE:110,
MOVE_DIST_MOB_MULT:1.4,
MOVE_DIST_HEAVY_PENALTY:15,
MOVE_DIST_MIN:115,
MOVE_DIST_MAX:255,
TAC_BUFF_POTENCY_PER_PT:0.0032,
TAC_BUFF_POTENCY_CAP:0.28,
TAC_ELEMENTAL_OFF_PER_PT:0.0032,
TAC_ELEMENTAL_OFF_CAP:0.30,
TAC_ELEMENTAL_DEF_PER_PT:0.0028,
TAC_ELEMENTAL_DEF_CAP:0.28,
TEAM_BUFF_MAG_CAP:0.85,
SKILL_ATK_BUFF_CAP:2.20,
SKILL_DEF_BUFF_CAP:2.00,
REST_STA_RATIO:0.35,
REST_POSTURE_RATIO:0.35,
GUARD_REST_MULT:0.50,
FATIGUE_NORMAL_MIN:0.50,
FATIGUE_WINDED_MAX:0.20,
WINDED_EVA_MULT:0.50,
WINDED_GUARD_CUT_PENALTY:0.15,
WINDED_GUARD_POSTURE_MULT:1.35,
GUARD_CUT_BY_CLASS:{shield:0.65,shield_medium:0.56,shield_light:0.46,medium:0.45,light:0.28,catalyst:0.25},
GUARD_STABILITY_BY_CLASS:{shield:0.68,shield_medium:0.60,shield_light:0.48,medium:0.52,light:0.15,catalyst:0.10},
DIRECT_POSTURE_MULT_BY_CLASS:{shield:0.65,shield_medium:0.72,shield_light:0.80,medium:0.82,light:1.00,catalyst:1.00},
GUARD_POSTURE_TRANSFER:0.65,
GUARD_BREAK_DMG_MULT:1.25,
GUARD_BREAK_POSTURE_RESET:0.50,
MOB_EVA_BASE_STAT:30,
MOB_EVA_PER_PT:0.0068,
MOB_EVA_CAP:0.40,
LIGHT_BREAK_ARMOR_PIERCE:0.30,
LIGHT_BREAK_CRIT_BONUS:0.15,
MEDIUM_BREAK_STA_REFUND:10,
MEDIUM_BREAK_TP_REFUND:1,
HEAVY_BREAK_FRACTURE_TURNS:2,
HEAVY_BREAK_FRACTURE_DEF_PENALTY:0.20,
HEAVY_BREAK_FRACTURE_ATK_PENALTY:0.15,
PLAYER_BASE_ARTS_RES_CAP:60,
ENEMY_ARTS_RES_CAP:95,
CRIT_MULT:1.60,
WEAPON_GRADE_ORDER:["D","C","B","A","S"],
WEAPON_GRADE_MULT:{S:0.85,A:0.65,B:0.45,C:0.28,D:0.15},
WEAPON_WEIGHT_POWER_MULT:{light:0.68,medium:0.85,heavy:1.22},
WEAPON_TIER_BASE_MULT:[1.00,1.35,1.70,2.05,2.35]
};
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}
function effStat(raw){
const x=Math.max(0,Number(raw)||0);
if(x<=70)return x;
if(x<=90)return 70+(x-70)*0.72;
if(x<=100)return 70+20*0.72+(x-90)*0.45;
return 70+20*0.72+10*0.45+(x-100)*0.35;
}
function bumpWeaponGrade(grade,steps){
const order=COMBAT_V2_TUNING.WEAPON_GRADE_ORDER;
const idx=order.indexOf(String(grade||"C").toUpperCase());
if(idx===-1)return"C";
return order[clamp(idx+(steps||0),0,order.length-1)];
}
function calcWeaponScalingAtk(baseAtk,stats,scalingSpec,tier,masteryLv,weaponWeight){
const tIdx=clamp((tier||1)-1,0,COMBAT_V2_TUNING.WEAPON_TIER_BASE_MULT.length-1);
const scaledBase=Math.round((Number(baseAtk)||20)*COMBAT_V2_TUNING.WEAPON_TIER_BASE_MULT[tIdx]);
const gradeBump=(tier>=5?2:(tier>=3?1:0))+((masteryLv||0)>=3?1:0);
const spec=scalingSpec||{};
const st=stats||{};
let bonus=0;
let isPrimary=true;
Object.keys(spec).forEach(statKey=>{
const rawGrade=spec[statKey];
if(!rawGrade)return;
const effGrade=isPrimary?bumpWeaponGrade(rawGrade,gradeBump):rawGrade;
isPrimary=false;
const mult=COMBAT_V2_TUNING.WEAPON_GRADE_MULT[effGrade]||0;
bonus+=effStat(st[statKey]||0)*mult;
});
const weightMult=weaponWeight?(COMBAT_V2_TUNING.WEAPON_WEIGHT_POWER_MULT[weaponWeight]||1.0):1.0;
return Math.max(5,Math.round((scaledBase+bonus)*weightMult));
}
function calcMaxStamina(unit){
if(!unit)return COMBAT_V2_TUNING.MAX_STA_BASE;
const resVal=unit.resStat!=null?unit.resStat:(unit.phys||40);
const raw=COMBAT_V2_TUNING.MAX_STA_BASE
+Math.round(effStat(resVal)*COMBAT_V2_TUNING.MAX_STA_RES_MULT+effStat(unit.phys||40)*COMBAT_V2_TUNING.MAX_STA_PHYS_MULT)
+(unit.maxStaBonus||0);
return Math.max(40,Math.round(raw*(unit.maxStaMult||1.0)));
}
function calcMoveDist(unit){
if(!unit)return 160;
const mobVal=(unit.stats&&typeof unit.stats.mob==="number")?unit.stats.mob:(typeof unit.mob==="number"?unit.mob:40);
const wWeight=unit.weaponWeight||(unit.weapon&&unit.weapon.weight)||"medium";
const heavyPen=(wWeight==="heavy"||(unit.weapon&&unit.weapon.combatClass==="shield"))?COMBAT_V2_TUNING.MOVE_DIST_HEAVY_PENALTY:0;
const bonus=Number(unit.movBonus)||0;
const raw=COMBAT_V2_TUNING.MOVE_DIST_BASE+effStat(mobVal)*COMBAT_V2_TUNING.MOVE_DIST_MOB_MULT-heavyPen+bonus;
return clamp(Math.round(raw),COMBAT_V2_TUNING.MOVE_DIST_MIN,COMBAT_V2_TUNING.MOVE_DIST_MAX);
}
function getTacBuffPotencyMult(source){
if(!source)return 1.0;
const tacVal=(source.stats&&typeof source.stats.tac==="number")?source.stats.tac:(typeof source.tac==="number"?source.tac:0);
if(tacVal<=0)return 1.0;
const bonus=Math.min(COMBAT_V2_TUNING.TAC_BUFF_POTENCY_CAP,effStat(tacVal)*COMBAT_V2_TUNING.TAC_BUFF_POTENCY_PER_PT);
return+(1+bonus).toFixed(4);
}
function getTacElementalMods(unit){
if(!unit)return{offMult:1.0,defResist:0};
const tacVal=(unit.stats&&typeof unit.stats.tac==="number")?unit.stats.tac:(typeof unit.tac==="number"?unit.tac:0);
if(tacVal<=0)return{offMult:1.0,defResist:0};
const eTac=effStat(tacVal);
return{
offMult:+(1+Math.min(COMBAT_V2_TUNING.TAC_ELEMENTAL_OFF_CAP,eTac*COMBAT_V2_TUNING.TAC_ELEMENTAL_OFF_PER_PT)).toFixed(4),
defResist:+Math.min(COMBAT_V2_TUNING.TAC_ELEMENTAL_DEF_CAP,eTac*COMBAT_V2_TUNING.TAC_ELEMENTAL_DEF_PER_PT).toFixed(4)
};
}
function getFatigueZone(unit){
if(!unit||!unit.staminaMax)return"normal";
const ratio=(unit.stamina||0)/unit.staminaMax;
if(ratio<COMBAT_V2_TUNING.FATIGUE_WINDED_MAX)return"winded";
if(ratio<COMBAT_V2_TUNING.FATIGUE_NORMAL_MIN)return"fatigued";
return"normal";
}
const WEAPON_HANDING_TABLE={
wp_blade:{handing:"versatile",weight:"medium",guardClass:"medium",canOffhand:false,isMelee:true},
wp_katana:{handing:"versatile",weight:"medium",guardClass:"medium",canOffhand:false,isMelee:true,isKatana:true},
leg_wp_01:{handing:"versatile",weight:"medium",guardClass:"medium",canOffhand:false,isMelee:true,isKatana:true},
leg_wp_10:{handing:"versatile",weight:"medium",guardClass:"medium",canOffhand:false,isMelee:true,isKatana:true},
wp_stiletto:{handing:"1h_light",weight:"light",guardClass:"light",canOffhand:true,isMelee:true},
leg_wp_07:{handing:"1h_light",weight:"light",guardClass:"light",canOffhand:true,isMelee:true},
wp_whip:{handing:"1h_light",weight:"light",guardClass:"light",canOffhand:true,isMelee:true,special2AP:{id:"lash_sweep",name:"Lash Sweep",apCost:2,staCost:14,powerMult:1.08,aoeFront3:true}},
wp_tactical_gun:{handing:"1h_sidearm",weight:"light",guardClass:"light",canOffhand:true,isRanged:true,isFirearm:true},
wp_patron_gun:{handing:"1h_sidearm",weight:"medium",guardClass:"medium",canOffhand:true,isRanged:true,isFirearm:true,isPatron:true},
wp_xbow:{handing:"1h_sidearm",weight:"light",guardClass:"light",canOffhand:true,isRanged:true},
wp_explosive:{handing:"1h_sidearm",weight:"light",guardClass:"light",canOffhand:true,isRanged:true,isTech:true},
wp_alch_flask:{handing:"1h_sidearm",weight:"light",guardClass:"light",canOffhand:true,isRanged:true,isTech:true},
wp_staff:{handing:"1h_catalyst",weight:"light",guardClass:"catalyst",canOffhand:true,isRanged:true,isCatalyst:true},
wp_instrument:{handing:"1h_catalyst",weight:"light",guardClass:"catalyst",canOffhand:true,isRanged:true,isCatalyst:true},
wp_drone:{handing:"1h_catalyst",weight:"light",guardClass:"catalyst",canOffhand:true,isRanged:true,isCatalyst:true,isTech:true},
wp_shield:{handing:"shield_heavy",weight:"heavy",guardClass:"shield",canOffhand:true,isMelee:true,isShield:true,shieldTier:"heavy"},
wp_tactical_shield:{handing:"shield_medium",weight:"medium",guardClass:"shield_medium",canOffhand:true,isMelee:true,isShield:true,shieldTier:"medium"},
wp_buckler:{handing:"shield_light",weight:"light",guardClass:"shield_light",canOffhand:true,isMelee:true,isShield:true,shieldTier:"light"},
leg_wp_12:{handing:"shield_medium",weight:"medium",guardClass:"shield_medium",canOffhand:true,isMelee:true,isShield:true,shieldTier:"medium"},
wp_greataxe:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,special2AP:{id:"sundering_cleave",name:"Sundering Cleave",apCost:2,staCost:18,powerMult:1.75,armorPierce:0.12,postureMult:1.65}},
wp_lance:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,isPolearm:true,special2AP:{id:"impaling_thrust",name:"Impaling Thrust",apCost:2,staCost:16,powerMult:1.65,armorPierce:0.15,postureMult:1.45,ignoreFrontline:true}},
wp_scythe:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,isPolearm:true,special2AP:{id:"reaping_sweep",name:"Reaping Sweep",apCost:2,staCost:16,powerMult:1.22,postureMult:1.15,lifestealPct:0.08,aoeFront3:true}},
wp_chainsaw:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,special2AP:{id:"overdrive_saw",name:"Overdrive Saw",apCost:2,staCost:18,powerMult:1.72,armorPierce:0.22,postureMult:1.45}},
wp_piledriver:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,special2AP:{id:"seismic_drive",name:"Seismic Drive",apCost:2,staCost:18,powerMult:1.68,postureMult:1.85}},
wp_aegir_alloy:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,special2AP:{id:"abyssal_rend",name:"Abyssal Rend",apCost:2,staCost:16,powerMult:1.70,armorPierce:0.24,postureMult:1.45}},
wp_longbow:{handing:"2h_locked",weight:"medium",guardClass:"light",canOffhand:false,isRanged:true,isBow:true,special2AP:{id:"focused_shot",name:"Focused Shot",apCost:2,staCost:14,powerMult:1.68,critBonus:0.14,postureMult:1.40}},
wp_heavy_xbow:{handing:"2h_locked",weight:"heavy",guardClass:"light",canOffhand:false,isRanged:true,isBow:true,special2AP:{id:"piercing_bolt",name:"Piercing Bolt",apCost:2,staCost:16,powerMult:1.72,armorPierce:0.26,postureMult:1.40}},
wp_apostolic_gun:{handing:"2h_locked",weight:"heavy",guardClass:"light",canOffhand:false,isRanged:true,isFirearm:true,isPatron:true,special2AP:{id:"suppressive_burst",name:"Suppressive Burst",apCost:2,staCost:18,powerMult:1.68,postureMult:1.55}},
wp_tech_cannon:{handing:"2h_locked",weight:"heavy",guardClass:"light",canOffhand:false,isRanged:true,isTech:true,special2AP:{id:"artillery_shell",name:"Artillery Shell",apCost:2,staCost:18,powerMult:1.24,aoeFront3:true}},
leg_wp_02:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,isPolearm:true,special2AP:{id:"dominion_sweep",name:"Dominion Sweep",apCost:2,staCost:16,powerMult:1.22,aoeFront3:true}},
leg_wp_03:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,special2AP:{id:"sovereign_cleave",name:"Sovereign Cleave",apCost:2,staCost:18,powerMult:1.76,armorPierce:0.14,postureMult:1.65}},
leg_wp_04:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,isPolearm:true,special2AP:{id:"radiant_charge",name:"Radiant Charge",apCost:2,staCost:16,powerMult:1.68,armorPierce:0.15,postureMult:1.45,ignoreFrontline:true}},
leg_wp_05:{handing:"2h_locked",weight:"heavy",guardClass:"light",canOffhand:false,isRanged:true,isFirearm:true,isPatron:true,special2AP:{id:"sanctified_volley",name:"Sanctified Volley",apCost:2,staCost:16,powerMult:1.72,critBonus:0.12}},
leg_wp_08:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,isPolearm:true,special2AP:{id:"harpoon_impale",name:"Harpoon Impale",apCost:2,staCost:16,powerMult:1.72,armorPierce:0.24}},
leg_wp_09:{handing:"2h_locked",weight:"medium",guardClass:"catalyst",canOffhand:false,isRanged:true,isCatalyst:true,special2AP:{id:"glacier_cast",name:"Glacier Cast",apCost:2,staCost:15,powerMult:1.22,aoeFront3:true}},
leg_wp_11:{handing:"2h_locked",weight:"heavy",guardClass:"medium",canOffhand:false,isMelee:true,special2AP:{id:"crimson_rend",name:"Crimson Rend",apCost:2,staCost:18,powerMult:1.78,armorPierce:0.15,postureMult:1.55}},
wp_twin_blades:{handing:"paired_builtin",weight:"light",guardClass:"light",canOffhand:false,isMelee:true,builtinOffhandLabel:"Twin-Blade Follow-up"},
wp_gauntlet:{handing:"paired_builtin",weight:"light",guardClass:"medium",canOffhand:false,isMelee:true,builtinOffhandLabel:"Cross-Hook"},
wp_inquisitor:{handing:"paired_builtin",weight:"medium",guardClass:"medium",canOffhand:false,isMelee:true,isFirearm:true,builtinOffhandLabel:"Handcannon Shot"},
leg_wp_06:{handing:"paired_builtin",weight:"medium",guardClass:"medium",canOffhand:false,isMelee:true,isCatalyst:true,builtinOffhandLabel:"Lantern Flare"},
wp_shield_cannon:{handing:"paired_builtin",weight:"heavy",guardClass:"shield",canOffhand:false,isMelee:true,isRanged:true,isShield:true,shieldTier:"heavy",builtinOffhandLabel:"Cannon Salvo"}
};
function _extractWeaponId(w){
if(!w)return null;
if(typeof w==="string")return w;
return w.id||null;
}
function resolveLoadoutProfile(actorOrPlayer){
const a=actorOrPlayer||{};
const mainId=_extractWeaponId(a.weaponId!=null?a.weaponId:a._weapon)||"wp_blade";
const rawOffId=_extractWeaponId(a.offhandWeaponId!=null?a.offhandWeaponId:a._weaponOffhand);
const gripMode=a.gripMode||a._gripMode||"ready";
const phys=Math.max(5,Number(a.phys!=null?a.phys:(a.ab&&a.ab.phys)||40));
const race=a.race?String(a.race).toLowerCase():"";
const racial=a.racialLoadoutPerk||(typeof globalThis!=="undefined"&&typeof globalThis.getRacialLoadoutPerk==="function"?globalThis.getRacialLoadoutPerk(race):null);
const mainSpec=WEAPON_HANDING_TABLE[mainId]||{handing:"versatile",weight:"medium",guardClass:"medium",canOffhand:false,isMelee:true};
const hasRawOff=!!(rawOffId&&WEAPON_HANDING_TABLE[rawOffId]);
const offSpec=hasRawOff?WEAPON_HANDING_TABLE[rawOffId]:null;
const isTwoHandLocked=mainSpec.handing==="2h_locked";
const isPairedBuiltin=mainSpec.handing==="paired_builtin";
const offhandThrownTurns=Math.max(0,Math.round(a.offhandThrownTurns||0));
const mainThrownTurns=Math.max(0,Math.round(a.mainThrownTurns||0));
const offhandThrown=offhandThrownTurns>0;
const mainThrown=mainThrownTurns>0;
const forceHeavy2h=!!(a&&a._passiveMods&&a._passiveMods.heavy2hOnly);
const offhandActive=!forceHeavy2h&&!isTwoHandLocked&&!isPairedBuiltin&&hasRawOff&&gripMode!=="holstered"&&!offhandThrown;
const offhandHolstered=!forceHeavy2h&&!isTwoHandLocked&&!isPairedBuiltin&&hasRawOff&&gripMode==="holstered"&&!offhandThrown;
let mode="1h_free_hand";
if(mainThrown)mode=offhandActive?"1h_free_hand":"unarmed_thrown";
else if(isPairedBuiltin)mode="paired_builtin";
else if(isTwoHandLocked)mode="2h_locked";
else if(mainSpec.isShield&&!offhandActive)mode="shield_only";
else if(offhandActive){
if(offSpec.isShield||mainSpec.isShield){
const sh=offSpec.isShield?offSpec:mainSpec;
if(sh.shieldTier==="heavy")mode="weapon_and_heavy_shield";
else if(sh.shieldTier==="medium")mode="weapon_and_med_shield";
else mode="weapon_and_buckler";
}else if(offSpec.isMelee&&mainSpec.isMelee){
mode="dual_wield";
}else{
mode="hybrid_ready";
}
}else if(mainSpec.handing==="versatile"&&(gripMode==="2h"||(offhandThrown&&a._auto2hOnThrow))){
mode="versatile_2h";
}else{
mode="1h_free_hand";
}
let weaponWeight=mainThrown?(offhandActive&&offSpec?offSpec.weight:"light"):(mainSpec.weight||"medium");
let guardClass=mainThrown?(offhandActive&&offSpec?offSpec.guardClass:"light"):(mainSpec.guardClass||"medium");
if(!mainThrown&&offhandActive&&offSpec&&offSpec.isShield){
guardClass=offSpec.guardClass;
}else if(!mainThrown&&mainSpec.isShield){
guardClass=mainSpec.guardClass;
}
let guardCut=COMBAT_V2_TUNING.GUARD_CUT_BY_CLASS[guardClass]||COMBAT_V2_TUNING.GUARD_CUT_BY_CLASS.medium;
let guardStability=COMBAT_V2_TUNING.GUARD_STABILITY_BY_CLASS[guardClass]||COMBAT_V2_TUNING.GUARD_STABILITY_BY_CLASS.medium;
let directPostureMult=COMBAT_V2_TUNING.DIRECT_POSTURE_MULT_BY_CLASS[guardClass]||1.0;
let evaMod=0;
let critBonus=0;
let mainDmgMult=1.0;
let offhandDmgMult=1.0;
let offhandAccBonus=0;
let rangedAccBonus=0;
let staCostMult=1.0;
let heavyPairPenalized=false;
let heavyPairPenaltyRatio=0;
if(mode==="1h_free_hand"){
evaMod+=0.06;
critBonus+=0.06;
staCostMult*=0.90;
if(racial&&racial.freeHandEvaBonus)evaMod+=racial.freeHandEvaBonus;
}else if(mode==="2h_locked"){
mainDmgMult*=1.18;
directPostureMult*=0.90;
}else if(mode==="versatile_2h"){
mainDmgMult*=1.14;
guardStability=clamp(guardStability+0.06,0.10,0.85);
if(racial&&racial.versatileDmgBonus)mainDmgMult+=racial.versatileDmgBonus;
}else if(mode==="dual_wield"||mode==="paired_builtin"){
const dualEvaPen=0.05*(racial&&racial.dualEvaPenaltyMult!=null?racial.dualEvaPenaltyMult:1.0);
evaMod-=dualEvaPen;
if(racial&&racial.offhandDmgBonus)offhandDmgMult+=racial.offhandDmgBonus;
}else if(mode==="hybrid_ready"){
if(offSpec&&offSpec.isRanged)offhandDmgMult*=0.85;
if(racial&&racial.offhandDmgBonus)offhandDmgMult+=racial.offhandDmgBonus;
if(offSpec&&offSpec.isFirearm&&racial&&racial.offhandGunAccBonus){
offhandAccBonus+=racial.offhandGunAccBonus;
}
}else if(mode==="weapon_and_heavy_shield"){
const reqPhys=(racial&&racial.heavyPairPhysReq!=null)?racial.heavyPairPhysReq:75;
if(phys<reqPhys){
const penMult=(racial&&racial.heavyPairPenaltyMult!=null)?racial.heavyPairPenaltyMult:1.0;
heavyPairPenalized=true;
heavyPairPenaltyRatio=penMult;
mainDmgMult*=(1-0.16*penMult);
evaMod-=0.08*penMult;
staCostMult*=(1+0.18*penMult);
}
}else if(mode==="weapon_and_buckler"){
critBonus+=0.04;
}
if(racial){
if(racial.guardCutBonus&&(guardClass==="shield"||guardClass==="shield_medium"||guardClass==="shield_light")){
guardCut=clamp(guardCut+racial.guardCutBonus,0.15,0.85);
}
if(racial.heavyShieldCutBonus&&guardClass==="shield"){
guardCut=clamp(guardCut+racial.heavyShieldCutBonus,0.15,0.85);
}
if(racial.heavyShieldStabilityBonus&&guardClass==="shield"){
guardStability=clamp(guardStability+racial.heavyShieldStabilityBonus,0.10,0.90);
}
if(racial.medShieldStabilityBonus&&(guardClass==="shield_medium"||guardClass==="shield_light")){
guardStability=clamp(guardStability+racial.medShieldStabilityBonus,0.10,0.90);
}
if(racial.twoHandStabilityBonus&&(mode==="2h_locked"||mode==="versatile_2h")){
guardStability=clamp(guardStability+racial.twoHandStabilityBonus,0.10,0.90);
}
if(racial.directPostureDrainMult){
directPostureMult*=racial.directPostureDrainMult;
}
if(racial.heavyStaMult&&weaponWeight==="heavy"){
staCostMult*=racial.heavyStaMult;
}
if(racial.bowPolearmStaMult&&(mainSpec.isBow||mainSpec.isPolearm)){
staCostMult*=racial.bowPolearmStaMult;
}
if(racial.rangedAccBonus&&mainSpec.isRanged){
rangedAccBonus+=racial.rangedAccBonus;
}
if(racial.rangedCritBonus&&mainSpec.isRanged){
critBonus+=racial.rangedCritBonus;
}
if(racial.versatileDmgBonus&&mode==="1h_free_hand"&&mainSpec.handing==="versatile"){
mainDmgMult+=racial.versatileDmgBonus;
}
}
const weaponButtons=[
{slot:"basic",id:"basic_attack",label:"Basic Attack",apCost:1,baCost:0,staCost:6,isOffhand:false}
];
if(mode==="paired_builtin"){
weaponButtons.push({slot:"special",id:"builtin_offhand",label:mainSpec.builtinOffhandLabel||"Off-Hand Strike",apCost:0,baCost:1,staCost:8,isOffhand:true});
}else if(mode==="dual_wield"){
weaponButtons.push({slot:"special",id:"offhand_strike",label:"Off-Hand Strike",apCost:0,baCost:1,staCost:8,isOffhand:true,armorPierce:0.12});
}else if(mode==="hybrid_ready"){
const lbl=(offSpec&&offSpec.isFirearm)?"Sidearm Shot":((offSpec&&offSpec.isCatalyst)?"Off-Hand Cast":"Off-Hand Gadget");
const ohSta=(offSpec&&offSpec.isRanged)?10:8;
weaponButtons.push({slot:"special",id:"offhand_special",label:lbl,apCost:0,baCost:1,staCost:ohSta,isOffhand:true,ranged:!!(offSpec&&offSpec.isRanged)});
}else if(mode==="shield_only"){
weaponButtons.push({slot:"special",id:"shield_bash",label:"Shield Ram",apCost:0,baCost:1,staCost:9,isOffhand:false,powerMult:1.15,armorPierce:0.15,postureMult:1.55});
}else if(mode==="weapon_and_heavy_shield"||mode==="weapon_and_med_shield"||mode==="weapon_and_buckler"){
weaponButtons.push({slot:"special",id:"shield_bash",label:"Shield Bash",apCost:0,baCost:1,staCost:9,isOffhand:true,postureMult:1.45});
}else if(mode==="2h_locked"&&mainSpec.special2AP){
weaponButtons.push(Object.assign({slot:"special",label:mainSpec.special2AP.name,baCost:0,isOffhand:false},mainSpec.special2AP));
}else if(mode==="versatile_2h"){
weaponButtons.push({slot:"special",id:"heavy_cleave",label:"Two-Handed Cleave",apCost:2,baCost:0,staCost:16,powerMult:1.45,armorPierce:0.10,postureMult:1.40,isOffhand:false});
}else if(mode==="1h_free_hand"&&offhandHolstered&&hasRawOff){
if(offSpec&&offSpec.isFirearm){
weaponButtons.push({slot:"special",id:"quick_draw_shot",label:"Quick-Draw Shot",apCost:1,baCost:0,staCost:10,isOffhand:true,isQuickDraw:true,ranged:true,powerMult:0.90,postureMult:1.0,surprisePostureMult:1.45,surpriseStatusMult:1.30});
}else if(offSpec&&offSpec.isShield){
weaponButtons.push({slot:"special",id:"quick_draw_bash",label:"Quick-Draw Bash",apCost:1,baCost:0,staCost:10,isOffhand:true,isQuickDraw:true,powerMult:0.85,postureMult:1.35,surprisePostureMult:1.45,surpriseStatusMult:1.25});
}else{
weaponButtons.push({slot:"special",id:"quick_draw_strike",label:"Quick-Draw Strike",apCost:1,baCost:0,staCost:9,isOffhand:true,isQuickDraw:true,ranged:!!(offSpec&&offSpec.isRanged),powerMult:0.90,postureMult:1.0,surprisePostureMult:1.40,surpriseStatusMult:1.30});
}
}else if(mode==="1h_free_hand"&&mainSpec.isKatana){
weaponButtons.push({slot:"special",id:"iaijutsu_draw",label:"Iaijutsu Draw",apCost:1,baCost:0,staCost:11,isOffhand:false,isQuickDraw:true,powerMult:1.12,armorPierce:0.15,surprisePostureMult:1.40,surpriseStatusMult:1.25});
}else if(mode==="1h_free_hand"&&mainSpec.special2AP){
weaponButtons.push(Object.assign({slot:"special",label:mainSpec.special2AP.name,baCost:0,isOffhand:false},mainSpec.special2AP));
}
if(offhandThrown&&mode==="versatile_2h"&&mainSpec.isKatana&&!weaponButtons.some(b=>b.id==="iaijutsu_draw")){
weaponButtons.splice(1,0,{slot:"special",id:"iaijutsu_draw",label:"Iaijutsu Draw (2H)",apCost:1,baCost:0,staCost:11,isOffhand:false,isQuickDraw:true,powerMult:1.24,armorPierce:0.20,surprisePostureMult:1.45,surpriseStatusMult:1.30});
}
weaponButtons.push({slot:"skill",id:"weapon_skill",label:"Weapon Skill",apCost:1,baCost:0,staCost:12,isOffhand:false});
const canToggleGrip=mainSpec.handing==="versatile"&&!offhandActive;
const canHolster=!isTwoHandLocked&&!isPairedBuiltin&&hasRawOff&&!offhandThrown;
return{
mainId,
offhandId:offhandActive?rawOffId:null,
rawOffhandId:hasRawOff?rawOffId:null,
offhandHolstered,
offhandThrown,
offhandThrownTurns,
mainThrown,
mainThrownTurns,
gripMode,
mode,
weaponWeight,
guardClass,
guardCut:Number(guardCut.toFixed(4)),
guardStability:Number(guardStability.toFixed(4)),
directPostureMult:Number(directPostureMult.toFixed(4)),
evaMod:Number(evaMod.toFixed(4)),
critBonus:Number(critBonus.toFixed(4)),
mainDmgMult:Number(mainDmgMult.toFixed(4)),
offhandDmgMult:Number(offhandDmgMult.toFixed(4)),
offhandAccBonus:Number(offhandAccBonus.toFixed(4)),
rangedAccBonus:Number(rangedAccBonus.toFixed(4)),
staCostMult:Number(staCostMult.toFixed(4)),
heavyPairPenalized,
heavyPairPenaltyRatio,
artsOffhandNoDegrade:!!(racial&&racial.artsOffhandNoDegrade),
canToggleGrip,
canHolster,
weaponButtons,
racialPerkId:racial?racial.id:null
};
}
function toggleGripOrHolster(unit,opts){
const o=opts||{};
if(!unit||!unit.alive||unit.downed)return{ok:false,reason:"dead"};
const cur=unit.loadout||resolveLoadoutProfile(unit);
const mainSpec=WEAPON_HANDING_TABLE[cur.mainId]||{};
const racial=unit.racialLoadoutPerk||(typeof globalThis!=="undefined"&&typeof globalThis.getRacialLoadoutPerk==="function"?globalThis.getRacialLoadoutPerk(unit.race):null);
let targetMode=o.targetMode||null;
let actionType=null;
if(cur.canHolster&&(!targetMode||targetMode==="holstered"||targetMode==="ready")){
targetMode=targetMode||(cur.offhandHolstered?"ready":"holstered");
actionType=targetMode==="holstered"?"holster":"draw";
}else if(cur.canToggleGrip&&(!targetMode||targetMode==="2h"||targetMode==="1h"||targetMode==="ready")){
targetMode=targetMode||(cur.gripMode==="2h"?"ready":"2h");
actionType=targetMode==="2h"?"grip_2h":"grip_1h";
}else{
return{ok:false,reason:"cannot_toggle_loadout"};
}
const isIaijutsu=!!(mainSpec.isKatana&&actionType==="draw");
const isLungFree=!!(racial&&racial.freeFirstGripToggle&&!unit._usedFreeGripToggle);
const isFree=!!(o.free||isIaijutsu||isLungFree);
if(!isFree){
if(!spendAction(unit,"bonus","toggle_loadout")){
return{ok:false,reason:"no_bonus_action"};
}
}else if(isLungFree){
unit._usedFreeGripToggle=true;
}
unit.gripMode=targetMode;
if(unit._gripMode!==undefined)unit._gripMode=targetMode;
const next=resolveLoadoutProfile(unit);
unit.loadout=next;
unit.guardClass=next.guardClass;
unit.weaponWeight=next.weaponWeight;
if(isIaijutsu||(racial&&racial.drawFirstHitBonus&&(actionType==="draw"||actionType==="grip_2h"))){
unit._drawFirstHitBonus=(isIaijutsu?0.12:0)+(racial&&racial.drawFirstHitBonus?racial.drawFirstHitBonus:0);
}
return{
ok:true,
actionType,
gripMode:targetMode,
free:isFree,
iaijutsu:isIaijutsu,
loadout:next
};
}
function normalizeUnit(u,side){
const base=Object.assign({},u);
const maxHp=Math.max(10,Math.round(base.maxHp||base.hp||100));
base.id=base.id||`${side}_${Math.random().toString(36).slice(2,7)}`;
base.side=side;
base.row=base.row==="back"?"back":"front";
base.hp=base.hp!=null?clamp(Math.round(base.hp),0,maxHp):maxHp;
base.maxHp=maxHp;
base.atk=Math.max(5,Math.round(base.atk||25));
base.def=Math.max(0,Math.round(base.def||10));
base.artsResCap=side==="ally"
?clamp(COMBAT_V2_TUNING.PLAYER_BASE_ARTS_RES_CAP+(base.artsResCapBonus||0),0,95)
:COMBAT_V2_TUNING.ENEMY_ARTS_RES_CAP;
base.res=clamp(Math.round(base.res||10),0,base.artsResCap);
base.phys=Math.max(5,Math.round(base.phys||40));
base.resStat=Math.max(5,Math.round(base.resStat!=null?base.resStat:(base.phys||40)));
base.mob=Math.max(5,Math.round(base.mob||35));
base.skill=Math.max(5,Math.round(base.skill!=null?base.skill:35));
base.arts=Math.max(0,Math.round(base.arts!=null?base.arts:25));
base.tac=Math.max(5,Math.round(base.tac||35));
if(base.weaponId||base._weapon){
base.loadout=resolveLoadoutProfile(base);
if(!u.weaponWeight)base.weaponWeight=base.loadout.weaponWeight;
if(!u.guardClass)base.guardClass=base.loadout.guardClass;
}
base.weaponWeight=base.weaponWeight||"medium";
base.guardClass=base.guardClass||(base.weaponWeight==="heavy"?"shield":(base.weaponWeight==="light"?"light":"medium"));
const defaultAp=COMBAT_V2_TUNING.AP_BASE_BY_WEIGHT[base.weaponWeight]||3;
base.apMax=clamp(Math.round(base.apMax!=null?base.apMax:defaultAp),1,COMBAT_V2_TUNING.AP_HARD_CAP);
base.ap=base.ap!=null?clamp(Math.round(base.ap),0,COMBAT_V2_TUNING.AP_HARD_CAP):base.apMax;
base.staminaMax=Math.max(40,Math.round(base.staminaMax!=null?base.staminaMax:calcMaxStamina(base)));
base.stamina=base.stamina!=null?clamp(Math.round(base.stamina),0,base.staminaMax):base.staminaMax;
base.guarding=!!base.guarding;
base.guardCut=base.guardCut||0;
base.guardCutBonus=base.guardCutBonus||0;
base.guardBrokenThisTurn=!!base.guardBrokenThisTurn;
base._guardBreakPendingReset=!!base._guardBreakPendingReset;
base.basePostureMax=Math.max(40,Math.round(base.basePostureMax||base.postureMax||100));
base.postureMax=Math.max(40,Math.round(base.postureMax||base.basePostureMax));
base.posture=base.posture!=null?clamp(base.posture,0,base.postureMax):base.postureMax;
base.staggeredTurns=base.staggeredTurns||0;
base.fracturedTurns=base.fracturedTurns||0;
base.dodgeCd=base.dodgeCd||0;
base.tier=base.tier||(base.isBoss?"boss":"normal");
base.source_layer=Array.isArray(base.source_layer)&&base.source_layer.length?base.source_layer.slice():["physical"];
base.mitigation_channel=base.mitigation_channel||"PHYSICAL";
base.causes_oripathy_strain=!!base.causes_oripathy_strain;
base.entity_tags=Array.isArray(base.entity_tags)&&base.entity_tags.length?base.entity_tags.slice():["ORGANIC"];
base.altitude=base.altitude==="air"?"air":"ground";
base.weight=clamp(Number(base.weight||2),1,5);
base.aggro_weight=base.aggro_weight!=null?base.aggro_weight:(base.row==="front"?1:0.4);
base.impairment_gauge=base.impairment_gauge||{type:null,value:0,burstType:null,burstTurns:0,immuneTurns:0,permDefStacks:0};
base.discrete_statuses=base.discrete_statuses||{};
base.actions={main:1,bonus:1,bonusMax:base.bonusMax||1,reaction:1,usedBonusIds:[]};
base.intent=base.intent||null;
base.oripathyOverclockCount=base.oripathyOverclockCount||0;
base.totalDamageTaken=base.totalDamageTaken||0;
base.downed=!!base.downed;
base.koCountdown=base.koCountdown||0;
base.permanentlyDead=!!base.permanentlyDead;
base.buffs=base.buffs||{};
base.debuffs=base.debuffs||{};
base.ccToleranceTurns=base.ccToleranceTurns||0;
base.ccBreakCount=base.ccBreakCount||0;
base.markedTurns=base.markedTurns||0;
base.newlySpawned=!!base.newlySpawned;
base.barrier=Math.max(0,Math.round(base.barrier||0));
base.shieldCharges=Math.max(0,Math.round(base.shieldCharges||0));
base.duelTargetId=base.duelTargetId||null;
base.duelTurns=Math.max(0,Math.round(base.duelTurns||0));
base.duelCasterId=base.duelCasterId||null;
base.duelCasterMob=Math.max(0,Math.round(base.duelCasterMob||0));
base.isDummy=!!base.isDummy;
base.dummyOwnerId=base.dummyOwnerId||null;
base.onDestroyBoom=base.onDestroyBoom?Object.assign({},base.onDestroyBoom):null;
base.talents=Array.isArray(base.talents)?base.talents.map(t=>Object.assign({},t)):[];
base._talentState=base._talentState?Object.assign({},base._talentState):{};
base.skillCooldowns=base.skillCooldowns?Object.assign({},base.skillCooldowns):{};
base._artsDots=Array.isArray(base._artsDots)?base._artsDots.slice():[];
const tpProf=getUnitTpProfile(base);
base.tpMax=u.tpMax!=null?Math.max(1,Math.round(u.tpMax)):tpProf.tpMax;
base.tp=u.tp!=null?clamp(Math.round(u.tp),0,base.tpMax):tpProf.startTp;
base.tpRegenEvery=tpProf.regenEveryTurns;
base.tpRegenCounter=base.tpRegenCounter||0;
base.commandCds=base.commandCds?Object.assign({},base.commandCds):{};
base.equippedCommands=Array.isArray(base.equippedCommands)?base.equippedCommands.slice():[];
base.overwatchActive=!!base.overwatchActive;
base.flashCastDiscount=base.flashCastDiscount||0;
base.ignoreZocThisTurn=!!base.ignoreZocThisTurn;
base.aoeMitigationTurns=base.aoeMitigationTurns||0;
base.movBonus=base.movBonus||0;
base.guardWidthCommandBonus=base.guardWidthCommandBonus||0;
base.alive=base.hp>0&&!base.downed&&!base.permanentlyDead;
if(side==="ally")hydrateUnitPassives(base);
return base;
}
function _extractUnitPassiveIds(unit){
if(!unit)return[];
const ids=[];
const addList=function(arr){
if(!Array.isArray(arr))return;
for(let i=0;i<arr.length;i++){
if(typeof arr[i]==="string"&&ids.indexOf(arr[i])===-1)ids.push(arr[i]);
}
};
if(unit.passivesV3&&Array.isArray(unit.passivesV3.acquired))addList(unit.passivesV3.acquired);
if(unit._player&&unit._player.passivesV3&&Array.isArray(unit._player.passivesV3.acquired))addList(unit._player.passivesV3.acquired);
addList(unit.passiveIds);
addList(unit._passives);
return ids;
}
function hydrateUnitPassives(unit){
if(!unit)return null;
const _g=(typeof globalThis!=="undefined")?globalThis:((typeof window!=="undefined")?window:(typeof global!=="undefined"?global:null));
const pasApi=(_g&&_g.AK_PASSIVES)?_g.AK_PASSIVES:null;
const traitApi=(_g&&_g.AK_COMBAT_TRAITS)?_g.AK_COMBAT_TRAITS:null;
const ids=_extractUnitPassiveIds(unit);
const ctSrc=unit.combatTraits||(unit._player&&unit._player.combatTraits)||null;
const traitIds=[];
if(ctSrc&&typeof ctSrc==="object"){
if(ctSrc.baseClassId)traitIds.push(ctSrc.baseClassId);
if(ctSrc.subclassId)traitIds.push(ctSrc.subclassId);
if(ctSrc.veteranId)traitIds.push(ctSrc.veteranId);
}
const mods={};
const tags={};
const mergeDefMods=function(def){
if(!def||!def.mods)return;
const keys=Object.keys(def.mods);
for(let k=0;k<keys.length;k++){
const mk=keys[k];
const mv=def.mods[mk];
if(mk==="combatTag"&&typeof mv==="string"){
tags[mv]=true;
}else if(typeof mv==="number"){
const isMult=/Mult$/.test(mk);
if(isMult)mods[mk]=(mods[mk]!=null?mods[mk]:1)*mv;
else mods[mk]=(mods[mk]!=null?mods[mk]:0)+mv;
}else if(mv!==undefined){
mods[mk]=mv;
}
}
};
if(pasApi&&typeof pasApi.getPassiveById==="function"&&ids.length){
for(let i=0;i<ids.length;i++)mergeDefMods(pasApi.getPassiveById(ids[i]));
}
if(traitApi&&typeof traitApi.getTraitById==="function"&&traitIds.length){
for(let i=0;i<traitIds.length;i++)mergeDefMods(traitApi.getTraitById(traitIds[i]));
}
const caps=(pasApi&&pasApi.MOD_CAPS)||{};
const capKeys=Object.keys(caps);
for(let c=0;c<capKeys.length;c++){
const ck=capKeys[c];
if(typeof mods[ck]==="number"){
if(typeof caps[ck].max==="number"&&mods[ck]>caps[ck].max)mods[ck]=caps[ck].max;
if(typeof caps[ck].min==="number"&&mods[ck]<caps[ck].min)mods[ck]=caps[ck].min;
}
}
unit._passiveIds=ids;
unit._combatTraitIds=traitIds;
unit._passiveMods=mods;
unit._passiveTags=tags;
if(!unit._passivesHydrated&&(ids.length||traitIds.length)){
unit._passivesHydrated=true;
if(mods.artsResCapBonus>0){
unit.artsResCapBonus=(unit.artsResCapBonus||0)+mods.artsResCapBonus;
unit.artsResCap=clamp(COMBAT_V2_TUNING.PLAYER_BASE_ARTS_RES_CAP+unit.artsResCapBonus,0,95);
}
if(mods.artsResBonus>0){
unit.res=clamp((unit.res||0)+Math.round(mods.artsResBonus),0,unit.artsResCap||60);
}
if(mods.guardCutBonus>0)unit.guardCutBonus=(unit.guardCutBonus||0)+mods.guardCutBonus;
if(mods.combatCritBonus>0)unit.combatCritBonus=(unit.combatCritBonus||0)+mods.combatCritBonus;
if(mods.maxStaBonus>0){
unit.staminaMax=(unit.staminaMax||100)+Math.round(mods.maxStaBonus);
unit.stamina=Math.min(unit.staminaMax,(unit.stamina||0)+Math.round(mods.maxStaBonus));
}
if(mods.staRegenBonus>0)unit.staRegenBonus=(unit.staRegenBonus||0)+Math.round(mods.staRegenBonus);
if(mods.guardRestMult&&mods.guardRestMult>0)unit.guardRestMult=Math.max(unit.guardRestMult||0,mods.guardRestMult);
if(mods.restStaRatioBonus>0)unit.restStaRatioBonus=(unit.restStaRatioBonus||0)+mods.restStaRatioBonus;
if(mods.windedEvasionPenaltyMult!=null&&mods.windedEvasionPenaltyMult<1){
unit.windedEvasionPenaltyMult=Math.min(unit.windedEvasionPenaltyMult!=null?unit.windedEvasionPenaltyMult:1,mods.windedEvasionPenaltyMult);
}
if(mods.maxPostureMult&&mods.maxPostureMult>1){
unit.basePostureMax=Math.round((unit.basePostureMax||100)*mods.maxPostureMult);
unit.postureMax=Math.round((unit.postureMax||100)*mods.maxPostureMult);
unit.posture=Math.min(unit.postureMax,Math.round((unit.posture||100)*mods.maxPostureMult));
}
if(mods.maxHpMult&&mods.maxHpMult>1&&!unit._maxHpMultApplied){
unit._maxHpMultApplied=true;
const hpRatio=(unit.hp!=null&&unit.maxHp>0)?(unit.hp/unit.maxHp):1;
unit.maxHp=Math.round((unit.maxHp||100)*mods.maxHpMult);
unit.hp=Math.min(unit.maxHp,Math.max(1,Math.round(unit.maxHp*hpRatio)));
}
unit.talents=Array.isArray(unit.talents)?unit.talents:[];
const hasT=tid=>unit.talents.some(t=>t&&t.id===tid);
if(mods.startTpBonus>0&&!hasT("pas_bridge_start_tp")){
unit.talents.push({id:"pas_bridge_start_tp",trigger:"battleStart",nameEn:"Passive Starting TP",effect:{type:"startTp",amount:Math.round(mods.startTpBonus)}});
}
if(mods.defibOncePerBattle&&!hasT("pas_v13_emergency_defib")){
unit.talents.push({
id:"pas_v13_emergency_defib",
trigger:"lowHp",
nameEn:"Emergency Defibrillator",
effect:{type:"lowHpDefib",hpThreshold:mods.defibTriggerHp||0.25,healPct:mods.defibHealRatio||0.40,barrierPct:0.15}
});
}
if(mods.burstTpGain>0&&!hasT("pas_v13_impairment_surge")){
unit.talents.push({id:"pas_v13_impairment_surge",trigger:"onBurst",nameEn:"Resonance Detonator",effect:{type:"burstTpGain",amount:Math.round(mods.burstTpGain)}});
}
}
return{ids,mods,tags};
}
function applyHealPassives(state,healer,target,healAmount){
const triggered=[];
if(!healer||!target||!target.alive||target.downed||!(healAmount>0))return{triggered};
const hm=healer._passiveMods||{};
const ht=healer._passiveTags||{};
let effHeal=healAmount;
if(!healer._inChainHeal&&hm.healPowerMult&&hm.healPowerMult>1){
const bonusHeal=Math.max(1,Math.round(healAmount*(hm.healPowerMult-1)));
const prevHp=target.hp;
target.hp=clamp((target.hp||0)+bonusHeal,1,target.maxHp||100);
effHeal+=(target.hp-prevHp);
if(target.hp>prevHp)triggered.push({healerId:healer.id,targetId:target.id,passive:"HEAL_POWER_MULT",bonusHeal:target.hp-prevHp});
}
if(hm.healAllyStaRestore>0&&target.staminaMax>0){
const prevSta=target.stamina||0;
target.stamina=clamp(prevSta+Math.round(hm.healAllyStaRestore),0,target.staminaMax);
if(target.stamina>prevSta)triggered.push({healerId:healer.id,targetId:target.id,passive:"HEAL_STA_RESTORE",staRestored:target.stamina-prevSta});
}
if(ht.FOLLOWERS_AEGIS||hm.healGrantDefBonus>0||hm.healBarrierRatio>0){
if(hm.healGrantDefBonus>0)applyCategorizedBuff(target,"buff","DEF",hm.healGrantDefBonus,2,healer);
const bAmt=hm.healBarrierRatio>0?Math.max(1,Math.round(effHeal*hm.healBarrierRatio)):0;
if(bAmt>0)grantBarrier(target,bAmt,healer);
triggered.push({healerId:healer.id,targetId:target.id,passive:"FOLLOWERS_AEGIS",defBonus:hm.healGrantDefBonus||0,barrierAdded:bAmt});
}
if(ht.STATUS_RESIST_HEAL||(hm.statusDurMult&&hm.statusDurMult<1)){
const ds=target.discrete_statuses||{};
const sm=hm.statusDurMult||0.5;
["frozen","stun","sleep"].forEach(stKey=>{
if(ds[stKey]>1)ds[stKey]=Math.max(1,Math.floor(ds[stKey]*sm));
});
triggered.push({healerId:healer.id,targetId:target.id,passive:"STATUS_RESIST_HEAL"});
}
if(ht.IMPAIRMENT_CLEANSE||hm.cleanseRatio>0||(hm.impairmentCleanseMult&&hm.impairmentCleanseMult>1)){
const ig=target.impairment_gauge;
if(ig&&ig.value>0){
const cMult=(hm.impairmentCleanseMult&&hm.impairmentCleanseMult>1)?hm.impairmentCleanseMult:1.0;
const basePurge=(ht.IMPAIRMENT_CLEANSE||hm.cleanseRatio>0)?Math.round(ig.value*(hm.cleanseRatio||0.40)):12;
const purge=Math.max(1,Math.round(basePurge*cMult));
cleanseImpairment(target,purge);
triggered.push({healerId:healer.id,targetId:target.id,passive:"IMPAIRMENT_CLEANSE",purged:purge});
}
}
if(!healer._inChainHeal&&state&&(hm.multiHealTargets>1||hm.chainHealJumps>0)){
const team=(healer.side==="enemy"?state.enemies:state.allies)||[];
const others=team.filter(a=>a&&a.id!==target.id&&a.alive&&!a.downed&&a.hp<a.maxHp)
.sort((a,b)=>(a.hp/Math.max(1,a.maxHp))-(b.hp/Math.max(1,b.maxHp)));
const extraCount=hm.chainHealJumps>0?Math.round(hm.chainHealJumps):Math.max(0,Math.round(hm.multiHealTargets)-1);
if(others.length&&extraCount>0){
healer._inChainHeal=true;
try{
for(let i=0;i<Math.min(extraCount,others.length);i++){
const ally=others[i];
const ratio=hm.chainHealJumps>0?Math.max(0.35,0.70-i*0.15):0.60;
const jumpHeal=Math.max(1,Math.round(effHeal*ratio));
const before=ally.hp;
ally.hp=clamp(ally.hp+jumpHeal,1,ally.maxHp||100);
if(ally.hp>before){
triggered.push({healerId:healer.id,targetId:ally.id,passive:hm.chainHealJumps>0?"CHAIN_HEAL":"MULTI_HEAL",healed:ally.hp-before});
}
}
}finally{
healer._inChainHeal=false;
}
}
}
return{triggered};
}
function createBattleState(allies,enemies,opts){
const o=opts||{};
const maxActiveEnemies=clamp(o.maxActiveEnemies!=null?o.maxActiveEnemies:4,1,4);
const normalizedEnemies=(enemies||[]).map(u=>normalizeUnit(u,"enemy"));
const activeEnemies=normalizedEnemies.slice(0,maxActiveEnemies);
const overflowEnemies=normalizedEnemies.slice(maxActiveEnemies);
const explicitReserves=(o.reserveEnemies||[]).map(u=>normalizeUnit(u,"enemy"));
const state={
round:1,
phase:"player",
tp:clamp(o.startTp!=null?o.startTp:3,0,10),
tpMax:o.tpMax!=null?o.tpMax:10,
tpRegenBuffTurns:0,
tpRegenBuffAmt:0,
maxActiveEnemies,
noRetreat:o.noRetreat!==false,
stallRounds:0,
allies:(allies||[]).map(u=>normalizeUnit(u,"ally")),
enemies:activeEnemies,
reserveEnemies:overflowEnemies.concat(explicitReserves),
hazards:{ally:[],enemy:[]},
hooks:{
onElementalBurst:Array.isArray(o.onElementalBurst)?o.onElementalBurst.slice():[],
onLethalIntercept:Array.isArray(o.onLethalIntercept)?o.onLethalIntercept.slice():[]
},
log:[]
};
state.supplyBag=o.supplyBag||createSupplyBag(state.allies,{faction:o.dispatchFaction||null});
state.enemies.forEach(e=>generateEnemyIntent(state,e));
if(!o.skipBattleStartTalents){
triggerBattleStartTalents(state);
}
return state;
}
function hasLivingFrontline(units){
return(units||[]).some(u=>u.alive&&!u.downed&&u.row==="front"&&u.aggro_weight>0);
}
function canTargetRow(state,attacker,defender,skillOpts){
if(!attacker||!defender||!defender.alive||defender.downed)return false;
const sk=skillOpts||{};
const apm=attacker._passiveMods||{};
const hasExtendedReach=!!(apm.lordCrossRow||apm.rangedArtillery||(attacker.altitude==="air"&&apm.airborneHighGround));
if((attacker.duelTurns||0)>0&&attacker.duelTargetId===defender.id)return true;
if(defender.altitude==="air"&&!sk.antiAir&&!sk.ranged&&!hasExtendedReach)return false;
if(defender.row==="front")return true;
if(sk.ranged||sk.spatial_phase||sk.ignoreFrontline||hasExtendedReach)return true;
const defTeam=defender.side==="ally"?state.allies:state.enemies;
return!hasLivingFrontline(defTeam);
}
function isUnitExposed(state,defender,skillOpts){
if(!state||!defender||!defender.alive||defender.downed)return false;
if(!defender.rangedCapable||defender.isBoss)return false;
const sk=skillOpts||{};
if(sk.ranged)return false;
if(defender.row==="front")return true;
if(sk.ignoreFrontline||sk.spatial_phase)return true;
const defTeam=defender.side==="ally"?state.allies:state.enemies;
return!hasLivingFrontline(defTeam);
}
function isUnitIncapacitated(unit){
if(!unit)return true;
if(unit.downed||unit.permanentlyDead)return true;
if((unit.staggeredTurns||0)>0)return true;
const ds=unit.discrete_statuses||{};
if((ds.frozen||0)>0||(ds.stun||0)>0)return true;
return false;
}
function swapRow(state,unit,opts){
const o=opts||{};
if(!unit||unit.permanentlyDead)return{ok:false,reason:"dead"};
if(!o.ignoreBind&&unit.discrete_statuses&&unit.discrete_statuses.bind>0)return{ok:false,reason:"bound"};
const incapacitated=isUnitIncapacitated(unit);
if(!incapacitated&&!unit.alive)return{ok:false,reason:"dead"};
const team=state?(unit.side==="enemy"?state.enemies:state.allies):[];
if(incapacitated){
if(unit.row!=="front")return{ok:false,reason:"cannot_advance_incapacitated"};
const hasHelper=(team||[]).some(u=>u&&u.id!==unit.id&&u.alive&&!isUnitIncapacitated(u));
if(!hasHelper)return{ok:false,reason:"no_standing_teammate_to_pull"};
}
const hasFreeSwap=!o.free&&(unit._freeRowSwaps||0)>0;
const tpCost=(o.free||hasFreeSwap)?0:(o.tpCost!=null?o.tpCost:1);
if(hasFreeSwap)unit._freeRowSwaps=Math.max(0,(unit._freeRowSwaps||0)-1);
if(tpCost>0&&state&&typeof state.tp==="number"){
if(state.tp<tpCost)return{ok:false,reason:"insufficient_tp",needed:tpCost,current:state.tp};
state.tp=clamp(state.tp-tpCost,0,state.tpMax);
}
unit.row=unit.row==="front"?"back":"front";
unit.aggro_weight=unit.row==="front"?Math.max(1,unit.aggro_weight):Math.min(0.4,unit.aggro_weight);
const frontlineEmpty=!hasLivingFrontline(team);
return{
ok:true,
row:unit.row,
pulledIncapacitated:incapacitated,
frontlineEmpty,
tpSpent:tpCost,
tpLeft:state?state.tp:0
};
}
const SUPPLY_ITEMS={
sup_field_ration:{id:"sup_field_ration",icon:"🍱",th:"เสบียงอัดแท่งสนาม",en:"Compressed Field Ration",usage:"out_of_combat",weight:1,priceLmd:1200,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.22,strainRelief:10},
sup_med_bandage:{id:"sup_med_bandage",icon:"🩹",th:"ผ้าพันแผลแรงดันและยาพอกสมุนไพร",en:"Pressure Bandage & Poultice",usage:"out_of_combat",weight:1,priceLmd:1500,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.32,strainRelief:8},
sup_honey_biscuit:{id:"sup_honey_biscuit",icon:"🍪",th:"บิสกิตน้ำผึ้งสูตรซีโอเบ",en:"Ceobe's Honey Biscuit",usage:"out_of_combat",weight:1,priceLmd:1800,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.18,sanityGain:16},
sup_slug_jerky:{id:"sup_slug_jerky",icon:"🥩",th:"เนื้อทากออริจิเนียมตากแห้ง",en:"Originium Slug Jerky",usage:"out_of_combat",weight:1,priceLmd:1400,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.28,strainRelief:14},
sup_ursus_ration:{id:"sup_ursus_ration",icon:"🥖",th:"ขนมปังไรย์กับไส้กรอกรมควัน",en:"Ursus Rye & Smoked Sausage",usage:"out_of_combat",weight:2,priceLmd:2400,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.45,strainRelief:18},
sup_laterano_pie:{id:"sup_laterano_pie",icon:"🥧",th:"พายแอปเปิลลาเทราโน",en:"Laterano Apple Pie",usage:"out_of_combat",weight:1,priceLmd:2200,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.14,sanityGain:24},
sup_sanity_brew:{id:"sup_sanity_brew",icon:"🍵",th:"ชาสมุนไพรหยานสงบจิต",en:"Yan Herbal Tea",usage:"out_of_combat",weight:1,priceLmd:1600,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.10,sanityGain:18,strainRelief:6},
sup_columbian_coffee:{id:"sup_columbian_coffee",icon:"☕",th:"กาแฟกระป๋องโคลัมเบีย",en:"Columbian Canned Coffee",usage:"out_of_combat",weight:1,priceLmd:1300,tpCost:0,requiresProximity:false,targetType:"ally",sanityGain:14,strainRelief:10},
sup_oripathy_supp:{id:"sup_oripathy_supp",icon:"💊",th:"ยากดอาการออริพาทีภาคสนาม",en:"Oripathy Stabilizer",usage:"out_of_combat",weight:1,priceLmd:2600,tpCost:0,requiresProximity:false,targetType:"ally",oripathyRelief:1,strainRelief:8},
sup_hibiscus_meal:{id:"sup_hibiscus_meal",icon:"🥗",th:"อาหารเพื่อสุขภาพสูตร Hibiscus",en:"Hibiscus's Healthy Meal",usage:"out_of_combat",weight:1,priceLmd:900,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.50,strainRelief:22,sanityGain:-12},
sup_combat_stim:{id:"sup_combat_stim",icon:"💉",th:"สเปรย์ห้ามเลือดและเข็มฉุกเฉิน",en:"Coagulant Spray & Stim",usage:"in_combat",weight:2,priceLmd:3500,tpCost:2,requiresProximity:true,targetType:"ally",hpPct:0.28,cleanseAmt:50},
sup_sanity_ampoule:{id:"sup_sanity_ampoule",icon:"🧪",th:"หลอดยาฟื้นสติฉุกเฉิน",en:"Emergency Sanity Ampoule",usage:"in_combat",weight:1,priceLmd:3800,tpCost:1,requiresProximity:true,targetType:"ally",hpPct:0.10,cleanseAmt:85,tpGain:1},
sup_revive_kit:{id:"sup_revive_kit",icon:"⚡",th:"ชุดกู้ชีพไฟฟ้าภาคสนาม (AED)",en:"Field Defibrillator Kit",usage:"in_combat",weight:3,priceLmd:5500,tpCost:3,requiresProximity:true,targetType:"downed_ally",reviveHpPct:0.30},
sup_smoke_canister:{id:"sup_smoke_canister",icon:"🌫️",th:"เครื่องพ่นหมอกยุทธวิธี",en:"Fog Machine",usage:"in_combat",weight:2,priceLmd:3000,tpCost:1,requiresProximity:false,targetType:"squad",evaBuff:0.20,turns:2},
sup_landmine:{id:"sup_landmine",icon:"💣",th:"ชุดกับระเบิดสนาม",en:"Landmine Set",usage:"in_combat",weight:2,priceLmd:3200,tpCost:2,requiresProximity:false,targetType:"enemy",dmg:45,postureDmg:35,armorPierce:0.35},
sup_replenish_cell:{id:"sup_replenish_cell",icon:"🔋",th:"แท่นเติมพลังงานฉุกเฉิน",en:"Replenishment Cell",usage:"in_combat",weight:2,priceLmd:4000,tpCost:0,requiresProximity:false,targetType:"squad",tpGain:3},
prov_lateran_soup:{id:"prov_lateran_soup",icon:"🍲",th:"ซุปศักดิ์สิทธิ์ลาเทราโน",en:"Lateran Holy Soup",region:"laterano",usage:"out_of_combat",weight:1,priceLmd:3200,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.26,sanityGain:22,strainRelief:14},
prov_victorian_jelly:{id:"prov_victorian_jelly",icon:"🍯",th:"รอยัลเจลลี่วิกตอเรีย",en:"Victorian Royal Jelly",region:"victoria",usage:"out_of_combat",weight:1,priceLmd:4200,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.36,sanityGain:15,strainRelief:16},
prov_kazimierz_supp:{id:"prov_kazimierz_supp",icon:"⚡",th:"อาหารเสริมอัศวินคาซิเมียร์",en:"Kazimierzian Knight Supplement",region:"kazimierz",usage:"in_combat",weight:1,priceLmd:3600,tpCost:1,requiresProximity:true,targetType:"ally",hpPct:0.12,atkBuff:0.22,turns:3},
prov_yan_shanshui:{id:"prov_yan_shanshui",icon:"🍵",th:"โอสถซานสุ่ยต้าเหยียน",en:"Yanese Shanshui Essence",region:"yan",usage:"in_combat",weight:1,priceLmd:4000,tpCost:1,requiresProximity:true,targetType:"ally",hpPct:0.14,artsBuff:0.24,turns:3},
prov_higashi_bento:{id:"prov_higashi_bento",icon:"🍱",th:"ข้าวกล่องเบนโตะฮิกาชิ",en:"Higashinese Bento",region:"higashi",usage:"out_of_combat",weight:1,priceLmd:2800,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.34,sanityGain:16,strainRelief:16},
prov_eunectes_soup:{id:"prov_eunectes_soup",icon:"🥘",th:"ซุปหม้ออัดแรงดันสไตล์ยูเน็คเทส",en:"Eunectes-style Pressure Soup",region:"sargon",usage:"in_combat",weight:2,priceLmd:3800,tpCost:1,requiresProximity:true,targetType:"ally",hpPct:0.20,defBuff:0.28,turns:3},
prov_ursine_ham:{id:"prov_ursine_ham",icon:"🍖",th:"แฮมเสริมกำลังอูร์ซัส",en:"Ursine Ham Supplement",region:"ursus",usage:"out_of_combat",weight:2,priceLmd:3000,tpCost:0,requiresProximity:false,targetType:"ally",hpPct:0.46,strainRelief:24},
prov_siracusan_pasta:{id:"prov_siracusan_pasta",icon:"🍝",th:"เอสเปรสโซ่และพาสต้าคลาสสิกซิราคูซา",en:"Siracusan Espresso & Classic Pasta",region:"siracusa",usage:"in_combat",weight:1,priceLmd:3400,tpCost:1,requiresProximity:true,targetType:"ally",hpPct:0.14,cleanseAmt:75,tpGain:1,cleanseRage:true}
};
const FACTION_DISPATCH_KITS={
rhodes_island:[
{id:"sup_med_bandage",qty:2},
{id:"sup_oripathy_supp",qty:1},
{id:"sup_honey_biscuit",qty:1},
{id:"sup_combat_stim",qty:1},
{id:"sup_revive_kit",qty:1}
],
blacksteel:[
{id:"sup_field_ration",qty:2},
{id:"sup_columbian_coffee",qty:1},
{id:"sup_landmine",qty:2},
{id:"sup_smoke_canister",qty:1}
],
karlan_trade:[
{id:"sup_ursus_ration",qty:1},
{id:"sup_sanity_brew",qty:2},
{id:"sup_replenish_cell",qty:1}
],
yan_lungmen:[
{id:"sup_sanity_brew",qty:2},
{id:"sup_slug_jerky",qty:2},
{id:"sup_combat_stim",qty:1}
],
laterano:[
{id:"sup_laterano_pie",qty:2},
{id:"sup_honey_biscuit",qty:1},
{id:"sup_sanity_ampoule",qty:1}
],
default:[
{id:"sup_field_ration",qty:2},
{id:"sup_slug_jerky",qty:1},
{id:"sup_combat_stim",qty:1}
]
};
function getSupplyCatalog(filterUsage){
const list=Object.values(SUPPLY_ITEMS);
if(!filterUsage)return list.slice();
return list.filter(x=>x.usage===filterUsage);
}
function _getSupplyDef(itemId){
if(typeof itemId!=="string"||!Object.prototype.hasOwnProperty.call(SUPPLY_ITEMS,itemId))return null;
return SUPPLY_ITEMS[itemId];
}
function _parseSupplyQty(qty){
if(qty==null)return 1;
const n=Number(qty);
if(!Number.isFinite(n)||n<=0)return 0;
return Math.min(999,Math.max(1,Math.round(n)));
}
function buySupplyForBag(bag,itemId,qty,currentLmd){
const def=_getSupplyDef(itemId);
if(!bag||!Array.isArray(bag.items))return{ok:false,reason:"invalid_bag"};
if(!def)return{ok:false,reason:"invalid_item"};
const count=_parseSupplyQty(qty);
if(count<=0)return{ok:false,reason:"invalid_qty"};
const costLmd=(def.priceLmd||1000)*count;
const rawLmd=Number(currentLmd);
const avail=Number.isFinite(rawLmd)?Math.max(0,rawLmd):0;
if(avail<costLmd){
return{ok:false,reason:"insufficient_lmd",needed:costLmd,current:avail};
}
const added=addSupplyItem(bag,itemId,count);
if(!added.ok)return added;
return{
ok:true,
id:itemId,
qty:count,
costLmd,
remainingLmd:avail-costLmd,
usedWeight:added.usedWeight,
maxWeight:added.maxWeight
};
}
function calcSquadCarryCapacity(allies){
const totalPhys=(allies||[]).reduce((sum,u)=>sum+Math.max(5,Number((u&&u.phys)||40)),0);
return Math.max(6,6+Math.floor(totalPhys/15));
}
function _recalcBagWeight(bag){
if(!bag||!Array.isArray(bag.items))return 0;
bag.usedWeight=bag.items.reduce((sum,entry)=>{
const def=entry?_getSupplyDef(entry.id):null;
return sum+(def?def.weight*Math.max(0,entry.qty||0):0);
},0);
return bag.usedWeight;
}
function addSupplyItem(bag,itemId,qty){
const def=_getSupplyDef(itemId);
if(!bag||!Array.isArray(bag.items))return{ok:false,reason:"invalid_bag"};
if(!def)return{ok:false,reason:"invalid_item"};
const count=_parseSupplyQty(qty);
if(count<=0)return{ok:false,reason:"invalid_qty"};
_recalcBagWeight(bag);
const neededWeight=def.weight*count;
const maxW=Number.isFinite(Number(bag.maxWeight))?Number(bag.maxWeight):0;
if(bag.usedWeight+neededWeight>maxW){
return{ok:false,reason:"overweight",neededWeight,remainingWeight:Math.max(0,maxW-bag.usedWeight)};
}
const existing=bag.items.find(x=>x&&x.id===itemId);
if(existing)existing.qty+=count;
else bag.items.push({id:itemId,qty:count});
_recalcBagWeight(bag);
return{ok:true,id:itemId,qty:existing?existing.qty:count,usedWeight:bag.usedWeight,maxWeight:maxW};
}
function removeSupplyItem(bag,itemId,qty){
if(!bag||!Array.isArray(bag.items))return{ok:false,reason:"invalid_bag"};
const count=_parseSupplyQty(qty);
if(count<=0)return{ok:false,reason:"invalid_qty"};
const idx=bag.items.findIndex(x=>x.id===itemId);
if(idx<0||bag.items[idx].qty<count)return{ok:false,reason:"insufficient_qty"};
bag.items[idx].qty-=count;
if(bag.items[idx].qty<=0)bag.items.splice(idx,1);
_recalcBagWeight(bag);
return{ok:true,usedWeight:bag.usedWeight,maxWeight:bag.maxWeight};
}
function createSupplyBag(allies,opts){
const o=opts||{};
const maxWeight=o.maxWeight!=null?Math.max(4,Math.round(o.maxWeight)):calcSquadCarryCapacity(allies);
const factionKey=(o.faction&&FACTION_DISPATCH_KITS[o.faction])?o.faction:"default";
const bag={maxWeight,usedWeight:0,factionKit:factionKey,items:[]};
const kit=Array.isArray(o.initialItems)?o.initialItems:FACTION_DISPATCH_KITS[factionKey];
(kit||[]).forEach(entry=>{
for(let i=0;i<(entry.qty||1);i++){
addSupplyItem(bag,entry.id,1);
}
});
return bag;
}
function mergePantryIntoBag(bag,pantry){
if(!bag||!pantry||typeof pantry!=="object")return{ok:false,added:[]};
const added=[];
let extraCap=0;
Object.keys(pantry).forEach(itemId=>{
const qty=Math.max(0,Math.floor(Number(pantry[itemId])||0));
const def=SUPPLY_ITEMS[itemId];
if(!def||qty<=0)return;
for(let i=0;i<qty;i++){
_recalcBagWeight(bag);
if(bag.usedWeight+def.weight>bag.maxWeight&&extraCap<8){
const bump=Math.min(8-extraCap,(bag.usedWeight+def.weight)-bag.maxWeight);
bag.maxWeight+=bump;
extraCap+=bump;
}
const r=addSupplyItem(bag,itemId,1);
if(r&&r.ok)added.push(itemId);
}
});
return{ok:true,added,usedWeight:bag.usedWeight,maxWeight:bag.maxWeight};
}
function useSupplyInCombat(state,user,target,itemId,opts){
const o=opts||{};
const def=_getSupplyDef(itemId);
if(!state||!state.supplyBag||!Array.isArray(state.supplyBag.items)||!def)return{ok:false,reason:"invalid_item"};
if(def.usage==="out_of_combat")return{ok:false,reason:"out_of_combat_only"};
if(!user||!user.alive||isUnitIncapacitated(user))return{ok:false,reason:"user_incapacitated"};
const entry=state.supplyBag.items.find(x=>x.id===itemId&&x.qty>0);
if(!entry)return{ok:false,reason:"out_of_stock"};
const tpCost=o.free?0:(def.tpCost||0);
if(tpCost>0&&(state.tp||0)<tpCost){
return{ok:false,reason:"insufficient_tp",needed:tpCost,current:state.tp||0};
}
if(def.targetType==="ally"||def.targetType==="downed_ally"){
const tgt=target||user;
if(!tgt||tgt.side!==user.side)return{ok:false,reason:"invalid_target"};
if(def.requiresProximity&&user.row!==tgt.row){
return{ok:false,reason:"proximity_mismatch",userRow:user.row,targetRow:tgt.row};
}
if(def.targetType==="downed_ally"){
if(!tgt.downed||tgt.permanentlyDead)return{ok:false,reason:"target_not_downed"};
const rev=reviveUnit(state,tgt,{hpPct:def.reviveHpPct||0.30});
if(!rev.ok)return rev;
if(tpCost>0)state.tp=clamp(state.tp-tpCost,0,state.tpMax);
removeSupplyItem(state.supplyBag,itemId,1);
return{ok:true,itemId,kind:"revive",targetId:tgt.id,hpRestored:rev.hp,tpSpent:tpCost,tpLeft:state.tp};
}
if(!tgt.alive||tgt.downed)return{ok:false,reason:"target_unable"};
const healAmt=Math.max(10,Math.round(tgt.maxHp*(def.hpPct||0.25)));
const prevHp=tgt.hp;
tgt.hp=clamp(tgt.hp+healAmt,1,tgt.maxHp);
const cleanseRes=def.cleanseAmt?cleanseImpairment(tgt,def.cleanseAmt):{removed:0};
const buffsApplied=[];
if(def.atkBuff>0){applyCategorizedBuff(tgt,"buff","ATK",def.atkBuff,def.turns||3);buffsApplied.push("ATK");}
if(def.artsBuff>0){applyCategorizedBuff(tgt,"buff","ARTS",def.artsBuff,def.turns||3);buffsApplied.push("ARTS");}
if(def.defBuff>0){applyCategorizedBuff(tgt,"buff","DEF",def.defBuff,def.turns||3);buffsApplied.push("DEF");}
if(def.cleanseRage&&tgt.discrete_statuses&&tgt.discrete_statuses.rage){delete tgt.discrete_statuses.rage;}
if(tpCost>0)state.tp=clamp(state.tp-tpCost,0,state.tpMax);
let tpGained=0;
if(def.tpGain>0){
const beforeTp=state.tp;
state.tp=clamp(state.tp+def.tpGain,0,state.tpMax);
tpGained=state.tp-beforeTp;
}
removeSupplyItem(state.supplyBag,itemId,1);
return{
ok:true,
itemId,
kind:"heal",
targetId:tgt.id,
healed:tgt.hp-prevHp,
cleansed:cleanseRes.removed||0,
buffsApplied,
tpGained,
tpSpent:tpCost,
tpLeft:state.tp
};
}
if(def.targetType==="squad"){
if(tpCost>0)state.tp=clamp(state.tp-tpCost,0,state.tpMax);
removeSupplyItem(state.supplyBag,itemId,1);
if(def.tpGain>0){
const before=state.tp;
state.tp=clamp(state.tp+def.tpGain,0,state.tpMax);
return{ok:true,itemId,kind:"tp_gain",tpGained:state.tp-before,tpSpent:tpCost,tpLeft:state.tp};
}
if(def.evaBuff>0){
const team=user.side==="enemy"?state.enemies:state.allies;
(team||[]).forEach(u=>{
if(u&&u.alive&&!u.downed)applyCategorizedBuff(u,"buff","EVA",def.evaBuff,def.turns||2);
});
return{ok:true,itemId,kind:"squad_eva",evaBuff:def.evaBuff,turns:def.turns||2,tpSpent:tpCost,tpLeft:state.tp};
}
}
if(def.targetType==="enemy"){
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
if(tpCost>0)state.tp=clamp(state.tp-tpCost,0,state.tpMax);
removeSupplyItem(state.supplyBag,itemId,1);
const dmgRes=applyDamage(state,user,target,def.dmg||45,{channel:"PHYSICAL",armorPierce:def.armorPierce||0.3});
let staggeredNow=false;
if(target.alive&&!target.downed&&(def.postureDmg||0)>0&&(target.ccToleranceTurns||0)<=0){
target.posture=Math.max(0,target.posture-def.postureDmg);
if(target.posture===0&&target.staggeredTurns===0){
target.staggeredTurns=1;
target.ccBreakCount=(target.ccBreakCount||0)+1;
if(target.isBoss||target.tier==="elite"){
target.postureMax=Math.round((target.basePostureMax||target.postureMax)*(1+0.35*target.ccBreakCount));
}
target.posture=target.postureMax;
if(target.intent){target.intent.interrupted=true;target.intent.type="staggered_skip";}
staggeredNow=true;
}
}
return{ok:true,itemId,kind:"enemy_prop",targetId:target.id,dealt:dmgRes.dealt,killed:dmgRes.killed,staggeredNow,tpSpent:tpCost,tpLeft:state.tp};
}
return{ok:false,reason:"unsupported_item"};
}
function useSupplyOutOfCombat(bag,target,itemId){
const def=_getSupplyDef(itemId);
if(!bag||!def)return{ok:false,reason:"invalid_item"};
if(def.usage!=="out_of_combat"&&def.usage!=="both")return{ok:false,reason:"in_combat_only"};
const rem=removeSupplyItem(bag,itemId,1);
if(!rem.ok)return rem;
const out={ok:true,itemId,hpRestored:0,strainRelief:def.strainRelief||0,sanityGain:def.sanityGain||0,oripathyRelief:def.oripathyRelief||0};
if(target&&def.hpPct>0&&target.maxHp>0){
const prev=target.hp!=null?target.hp:target.maxHp;
const heal=Math.max(5,Math.round(target.maxHp*def.hpPct));
target.hp=clamp(prev+heal,1,target.maxHp);
out.hpRestored=target.hp-prev;
}
if(target&&def.strainRelief>0&&typeof target.totalDamageTaken==="number"){
target.totalDamageTaken=Math.max(0,target.totalDamageTaken-def.strainRelief);
}
return out;
}
function applyCategorizedBuff(unit,kind,category,value,turns,source){
if(!unit||!unit.alive||unit.downed)return{ok:false,reason:"dead"};
const cat=String(category||"").toUpperCase();
if(!BUFF_CATEGORIES.includes(cat))return{ok:false,reason:"invalid_category"};
const bucket=kind==="debuff"?(unit.debuffs||(unit.debuffs={})):(unit.buffs||(unit.buffs={}));
const rawVal=Number(value);
let val=Number.isFinite(rawVal)?Math.max(0,rawVal):0;
const sm=(source&&source._passiveMods)||null;
const tacPot=(source&&cat!=="HEAL")?getTacBuffPotencyMult(source):1.0;
const magCap=COMBAT_V2_TUNING.TEAM_BUFF_MAG_CAP||0.85;
if(val>0){
if(tacPot>1)val=Math.min(magCap,+(val*tacPot).toFixed(4));
if(sm){
if(kind==="debuff"&&sm.debuffPotencyMult>1)val=Math.min(magCap,+(val*sm.debuffPotencyMult).toFixed(4));
else if(kind!=="debuff"&&cat!=="HEAL"&&sm.teamBuffPotency>1)val=Math.min(magCap,+(val*sm.teamBuffPotency).toFixed(4));
}
}
const rawTurns=Number(turns);
const dur=Number.isFinite(rawTurns)?Math.max(1,Math.min(20,Math.round(rawTurns))):2;
if(val<=0)return{ok:false,reason:"invalid_value",category:cat};
const prev=bucket[cat];
if(prev&&prev.turns>0){
bucket[cat]={
value:Math.max(Number.isFinite(Number(prev.value))?Number(prev.value):0,val),
turns:Math.max(Number.isFinite(Number(prev.turns))?Number(prev.turns):1,dur)
};
return{ok:true,refreshed:true,category:cat,entry:bucket[cat]};
}
bucket[cat]={value:val,turns:dur};
return{ok:true,refreshed:false,category:cat,entry:bucket[cat]};
}
function getCategoryMod(unit,category){
if(!unit)return{buff:0,debuff:0,net:0};
const cat=String(category||"").toUpperCase();
const b=(unit.buffs&&unit.buffs[cat]&&unit.buffs[cat].turns>0)?unit.buffs[cat].value:0;
const d=(unit.debuffs&&unit.debuffs[cat]&&unit.debuffs[cat].turns>0)?unit.debuffs[cat].value:0;
return{buff:b,debuff:d,net:b-d};
}
function tickUnitBuffs(unit){
if(!unit)return;
[unit.buffs,unit.debuffs].forEach(bucket=>{
if(!bucket)return;
Object.keys(bucket).forEach(cat=>{
if(bucket[cat]&&bucket[cat].turns>0){
bucket[cat].turns-=1;
if(bucket[cat].turns<=0)delete bucket[cat];
}
});
});
if(unit.ccToleranceTurns>0)unit.ccToleranceTurns-=1;
if(unit.markedTurns>0)unit.markedTurns-=1;
if(unit.fracturedTurns>0)unit.fracturedTurns-=1;
if(unit.duelTurns>0){
unit.duelTurns-=1;
if(unit.duelTurns<=0){
unit.duelTargetId=null;
unit.duelCasterId=null;
unit.duelCasterMob=0;
}
}
}
function grantBarrier(unit,amount,source){
if(!unit||!unit.alive||unit.downed)return{ok:false,reason:"unable",barrier:0};
const rawAdd=Number(amount);
const bMult=Math.max(
(source&&source._passiveMods&&source._passiveMods.barrierPowerMult>1)?source._passiveMods.barrierPowerMult:1.0,
(unit._passiveMods&&unit._passiveMods.barrierPowerMult>1)?unit._passiveMods.barrierPowerMult:1.0
);
const add=Number.isFinite(rawAdd)?Math.max(0,Math.round(rawAdd*bMult)):0;
const prevBar=Number.isFinite(Number(unit.barrier))?Math.max(0,Math.round(Number(unit.barrier))):0;
if(add<=0)return{ok:false,reason:"invalid_amount",barrier:prevBar};
unit.barrier=prevBar+add;
return{ok:true,added:add,barrier:unit.barrier};
}
function grantShieldCharges(unit,count,maxCharges){
if(!unit||!unit.alive||unit.downed)return{ok:false,reason:"unable",shieldCharges:0};
const rawAdd=Number(count);
const add=Number.isFinite(rawAdd)?Math.max(0,Math.round(rawAdd)):0;
const prev=Number.isFinite(Number(unit.shieldCharges))?Math.max(0,Math.round(Number(unit.shieldCharges))):0;
if(add<=0)return{ok:false,reason:"invalid_count",shieldCharges:prev};
const rawCap=maxCharges!=null?Number(maxCharges):5;
const cap=Number.isFinite(rawCap)?Math.max(1,Math.round(rawCap)):5;
unit.shieldCharges=clamp(prev+add,0,cap);
return{ok:true,added:unit.shieldCharges-prev,shieldCharges:unit.shieldCharges,maxCharges:cap};
}
function _findUnitById(state,id){
if(!state||!id)return null;
const all=(state.allies||[]).concat(state.enemies||[]);
return all.find(u=>u&&u.id===id)||null;
}
function applyDuelLock(state,caster,target,turns){
if(!caster||!caster.alive||caster.downed)return{ok:false,reason:"caster_unable"};
if(!target||!target.alive||target.downed)return{ok:false,reason:"target_unable"};
const dur=Math.max(1,Math.round(Number(turns)||2));
const casterMob=Number(caster.mob||35);
let tieBreakerWon=false;
if((caster.duelTurns||0)>0&&caster.duelCasterId&&caster.duelCasterId!==caster.id){
const existingLocker=_findUnitById(state,caster.duelCasterId);
const existingMob=(existingLocker&&existingLocker.alive&&!existingLocker.downed)
?Number(existingLocker.mob||caster.duelCasterMob||35)
:Number(caster.duelCasterMob||0);
if(existingLocker&&existingLocker.alive&&!existingLocker.downed){
if(casterMob<=existingMob){
return{
ok:false,
reason:"lost_mob_tiebreaker",
controllerId:existingLocker.id,
controllerMob:existingMob,
casterMob
};
}
caster.duelTargetId=null;
caster.duelTurns=0;
caster.duelCasterId=null;
caster.duelCasterMob=0;
tieBreakerWon=true;
}
}
if((target.duelTurns||0)>0&&target.duelCasterId&&target.duelCasterId!==caster.id){
const existingLocker=_findUnitById(state,target.duelCasterId);
const existingMob=(existingLocker&&existingLocker.alive&&!existingLocker.downed)
?Number(existingLocker.mob||target.duelCasterMob||35)
:Number(target.duelCasterMob||0);
if(existingLocker&&existingLocker.alive&&!existingLocker.downed){
if(casterMob<=existingMob){
return{
ok:false,
reason:"lost_mob_tiebreaker",
controllerId:existingLocker.id,
controllerMob:existingMob,
casterMob
};
}
tieBreakerWon=true;
}
}
target.duelTargetId=caster.id;
target.duelTurns=dur;
target.duelCasterId=caster.id;
target.duelCasterMob=casterMob;
return{
ok:true,
casterId:caster.id,
targetId:target.id,
turns:dur,
casterMob,
tieBreakerWon
};
}
function summonDummy(state,owner,opts){
if(!state)return{ok:false,reason:"invalid_state"};
const o=opts||{};
const side=o.side||(owner&&owner.side)||"ally";
const team=side==="enemy"?state.enemies:state.allies;
const ownerMaxSummons=(owner&&owner._passiveMods&&owner._passiveMods.maxSummons>0)?Math.round(owner._passiveMods.maxSummons):2;
const maxDummies=Math.max(2,o.maxDummies!=null?o.maxDummies:ownerMaxSummons);
const activeDummies=(team||[]).filter(u=>u&&u.isDummy&&u.alive&&!u.downed).length;
if(activeDummies>=maxDummies){
return{ok:false,reason:"dummy_cap_reached",maxDummies,activeDummies};
}
const dummyHp=Math.max(15,Math.round(o.hp!=null?o.hp:((owner?owner.maxHp:100)*0.45)));
const dummy=normalizeUnit({
id:o.id||`dummy_${side}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,5)}`,
name:o.name||"Tactical Decoy",
row:o.row==="back"?"back":"front",
hp:dummyHp,
maxHp:dummyHp,
atk:o.atk!=null?o.atk:5,
def:o.def!=null?o.def:12,
res:o.res!=null?o.res:10,
mob:o.mob!=null?o.mob:20,
tac:o.tac!=null?o.tac:10,
postureMax:o.postureMax||60,
aggro_weight:o.aggro_weight!=null?o.aggro_weight:3.0,
entity_tags:["SUMMON","CONSTRUCT"],
isDummy:true,
dummyOwnerId:owner?owner.id:null,
onDestroyBoom:o.onDestroyBoom?Object.assign({},o.onDestroyBoom):null
},side);
if(o.taunt!==false){
applyCategorizedBuff(dummy,"buff","TAUNT",1,o.tauntTurns||3);
}
team.push(dummy);
return{ok:true,dummy,activeDummies:activeDummies+1,maxDummies};
}
function triggerBattleStartTalents(state){
const triggered=[];
if(!state||!Array.isArray(state.allies))return{triggered};
const livingAllies=state.allies.filter(a=>a&&a.alive&&!a.downed);
livingAllies.forEach(ally=>{
ally._talentState=ally._talentState||{};
if(Array.isArray(ally.talents)&&ally.talents.length){
ally.talents.forEach(t=>{
if(!t||t.trigger!=="battleStart"||!t.effect)return;
const flagKey=`${t.id||t.nameEn}_started`;
if(ally._talentState[flagKey])return;
ally._talentState[flagKey]=true;
const eff=t.effect;
if(eff.type==="startTp"&&eff.amount>0){
const before=state.tp;
state.tp=clamp(state.tp+eff.amount,0,state.tpMax);
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"startTp",gained:state.tp-before});
}else if(eff.type==="squadAtkDefAura"){
const turns=eff.turns||99;
livingAllies.forEach(u=>{
if(eff.atkPct>0)applyCategorizedBuff(u,"buff","ATK",eff.atkPct,turns);
if(eff.defPct>0)applyCategorizedBuff(u,"buff","DEF",eff.defPct,turns);
});
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"squadAtkDefAura",atkPct:eff.atkPct||0,defPct:eff.defPct||0});
}else if(eff.type==="startBarrier"){
const targets=eff.scope==="squad"?livingAllies:[ally];
targets.forEach(u=>{
const amt=eff.barrierFlat||Math.round(u.maxHp*(eff.barrierPct||0.15));
grantBarrier(u,amt,ally);
});
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"startBarrier",count:targets.length});
}else if(eff.type==="startShield"){
const targets=eff.scope==="squad"?livingAllies:[ally];
targets.forEach(u=>grantShieldCharges(u,eff.charges||1,eff.maxCharges||3));
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"startShield",count:targets.length});
}else if(eff.type==="startBuff"&&eff.category){
const targets=eff.scope==="squad"?livingAllies:[ally];
targets.forEach(u=>applyCategorizedBuff(u,"buff",eff.category,eff.value||0.15,eff.turns||3,ally));
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"startBuff",category:eff.category});
}
});
}
const pm=ally._passiveMods||{};
if(pm.maxTpBonus>0&&!ally._talentState._maxTpBonusApplied){
ally._talentState._maxTpBonusApplied=true;
const addTpMax=Math.round(pm.maxTpBonus);
state.tpMax=(state.tpMax||10)+addTpMax;
if(typeof ally.tpMax==="number")ally.tpMax+=addTpMax;
triggered.push({allyId:ally.id,passive:"MAX_TP_BONUS",added:addTpMax,tpMax:state.tpMax});
}
if(pm.startBarrierPct>0&&!ally._talentState._startBarrierApplied){
ally._talentState._startBarrierApplied=true;
const bAmt=Math.max(1,Math.round((ally.maxHp||100)*pm.startBarrierPct));
const bRes=grantBarrier(ally,bAmt,ally);
triggered.push({allyId:ally.id,passive:"START_BARRIER",added:bRes.added||0,barrier:ally.barrier});
}
if(pm.revealEnemyIntent&&!ally._talentState._revealIntentApplied&&Array.isArray(state.enemies)){
const firstEnemy=state.enemies.find(e=>e&&e.alive&&e.intent&&!e.intent.revealed);
if(firstEnemy){
ally._talentState._revealIntentApplied=true;
firstEnemy.intent.revealed=true;
firstEnemy.intent.display=firstEnemy.intent.type;
triggered.push({allyId:ally.id,passive:"REVEAL_ENEMY_INTENT",enemyId:firstEnemy.id});
}
}
if(pm.firstTurnPostureMult&&pm.firstTurnPostureMult>1&&!ally._talentState._t1PostureApplied){
ally._talentState._t1PostureApplied=true;
ally.posture=Math.min(Math.round((ally.postureMax||100)*pm.firstTurnPostureMult),Math.round((ally.posture||100)*pm.firstTurnPostureMult));
triggered.push({allyId:ally.id,passive:"FIRST_TURN_POSTURE",posture:ally.posture});
}
if(pm.dollkeeperCharges>0&&!ally._talentState._dollkeeperInit){
ally._talentState._dollkeeperInit=true;
ally._dollkeeperCharges=Math.round(pm.dollkeeperCharges);
ally._inSubstituteForm=false;
ally._substituteTurns=0;
}
if(pm.ammoSystem&&!ally._talentState._ammoInit){
ally._talentState._ammoInit=true;
ally.ammoMax=ally.ammoMax||6;
ally.ammo=ally.ammoMax;
}
if(pm.requiresCompanion&&!ally._talentState._companionDeployed){
ally._talentState._companionDeployed=true;
const hasComp=(state.allies||[]).some(u=>u&&u.alive&&!u.downed&&(u.isCompanion||(u.isDummy&&u.dummyOwnerId===ally.id)));
if(!hasComp){
const sRes=summonDummy(state,ally,{
name:"Tactical Companion",
row:"front",
hp:Math.max(30,Math.round((ally.maxHp||120)*0.50)),
atk:Math.max(15,Math.round((ally.atk||40)*0.55)),
def:Math.round((ally.def||15)*0.90),
taunt:true,
tauntTurns:2
});
if(sRes.ok){
sRes.dummy.isSummon=true;
triggered.push({allyId:ally.id,passive:"TACTICIAN_COMPANION",dummyId:sRes.dummy.id});
}
}
}
if(pm.summonSupport&&!ally._talentState._shaperSummonDeployed){
ally._talentState._shaperSummonDeployed=true;
const sRes=summonDummy(state,ally,{
name:"Crystal Construct",
row:"front",
hp:Math.max(25,Math.round((ally.maxHp||120)*0.35)),
atk:Math.max(14,Math.round((ally.atk||40)*0.45)),
taunt:false
});
if(sRes.ok){
sRes.dummy.isSummon=true;
triggered.push({allyId:ally.id,passive:"SHAPER_CONSTRUCT",dummyId:sRes.dummy.id});
}
}
});
return{triggered};
}
function tickTurnStartTalents(state){
const triggered=[];
if(!state||!Array.isArray(state.allies))return{round:state?state.round:0,triggered};
const livingAllies=state.allies.filter(a=>a&&a.alive&&!a.downed);
const round=state.round||1;
livingAllies.forEach(ally=>{
ally._talentState=ally._talentState||{};
if(Array.isArray(ally.talents)&&ally.talents.length){
ally.talents.forEach(t=>{
if(!t||t.trigger!=="turnStart"||!t.effect)return;
const eff=t.effect;
const every=Math.max(1,Math.round(eff.everyTurns||1));
if(round%every!==0)return;
if(eff.type==="cdTickAllies"){
const dec=Math.max(1,Math.round(eff.amount||1));
let tickedCount=0;
livingAllies.forEach(u=>{
if(u.skillCooldowns&&typeof u.skillCooldowns==="object"){
Object.keys(u.skillCooldowns).forEach(k=>{
if(u.skillCooldowns[k]>0){
u.skillCooldowns[k]=Math.max(0,u.skillCooldowns[k]-dec);
tickedCount+=1;
}
});
}
if(Array.isArray(u.signatureSkills)){
u.signatureSkills.forEach(sk=>{
if(sk&&typeof sk.currentCd==="number"&&sk.currentCd>0){
sk.currentCd=Math.max(0,sk.currentCd-dec);
tickedCount+=1;
}
if(sk&&typeof sk.cdLeft==="number"&&sk.cdLeft>0){
sk.cdLeft=Math.max(0,sk.cdLeft-dec);
tickedCount+=1;
}
});
}
});
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"cdTickAllies",amount:dec,tickedCount});
}else if(eff.type==="periodicShield"){
const targets=eff.scope==="squad"?livingAllies:[ally];
targets.forEach(u=>{
if((eff.charges||0)>0)grantShieldCharges(u,eff.charges,eff.maxCharges||2);
if((eff.barrierPct||0)>0)grantBarrier(u,Math.round(u.maxHp*eff.barrierPct));
else if((eff.barrierFlat||0)>0)grantBarrier(u,eff.barrierFlat);
});
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"periodicShield",count:targets.length});
}else if(eff.type==="turnCleanse"){
const targets=eff.scope==="squad"?livingAllies:[ally];
let totalRemoved=0;
let debuffsCleared=0;
targets.forEach(u=>{
const c=cleanseImpairment(u,eff.amount||35);
if(c&&c.removed>0)totalRemoved+=c.removed;
if(eff.clearDebuff&&u.debuffs){
const keys=Object.keys(u.debuffs);
if(keys.length>0){
delete u.debuffs[keys[0]];
debuffsCleared+=1;
}
}
});
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"turnCleanse",totalRemoved,debuffsCleared});
}else if(eff.type==="periodicAtkBuff"){
const others=livingAllies.filter(u=>u.id!==ally.id&&!u.isDummy);
const pick=others.length?others[round%others.length]:null;
const targets=pick?[ally,pick]:[ally];
targets.forEach(u=>applyCategorizedBuff(u,"buff","ATK",eff.atkPct||0.16,eff.turns||2));
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"periodicAtkBuff",targetIds:targets.map(u=>u.id)});
}else if(eff.type==="periodicHeal"){
const nonDummies=livingAllies.filter(u=>!u.isDummy);
let targets=[ally];
if(eff.scope==="squad")targets=nonDummies;
else if(eff.scope==="lowestAlly"&&nonDummies.length){
const lowest=nonDummies.slice().sort((a,b)=>(a.hp/a.maxHp)-(b.hp/b.maxHp))[0];
targets=[lowest];
}
let totalHealed=0;
targets.forEach(u=>{
const prev=u.hp;
u.hp=clamp(u.hp+Math.max(5,Math.round(u.maxHp*(eff.healPct||0.10))),1,u.maxHp);
totalHealed+=(u.hp-prev);
});
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"periodicHeal",totalHealed});
}else if(eff.type==="periodicTp"&&eff.amount>0){
const before=state.tp;
state.tp=clamp(state.tp+eff.amount,0,state.tpMax);
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"periodicTp",gained:state.tp-before});
}
});
}
if(ally._talentState._passiveTurnStartRound!==round){
ally._talentState._passiveTurnStartRound=round;
const pm=ally._passiveMods||{};
if(round>1&&pm.allyTpRefundPerTurn>0&&typeof state.tp==="number"){
const addTp=Math.round(pm.allyTpRefundPerTurn);
const before=state.tp;
state.tp=clamp(state.tp+addTp,0,state.tpMax);
if(typeof ally.tp==="number")ally.tp=clamp(ally.tp+addTp,0,ally.tpMax||state.tpMax||10);
if(state.tp>before)triggered.push({allyId:ally.id,passive:"ALLY_TP_REFUND",gained:state.tp-before});
}
if(pm.unrevealedTpGain>0&&typeof state.tp==="number"&&Array.isArray(state.enemies)&&state.enemies.some(e=>e&&e.alive&&!e.downed&&e.intent&&!e.intent.revealed)){
const addTp=Math.round(pm.unrevealedTpGain);
const before=state.tp;
state.tp=clamp(state.tp+addTp,0,state.tpMax);
if(typeof ally.tp==="number")ally.tp=clamp(ally.tp+addTp,0,ally.tpMax||state.tpMax||10);
if(state.tp>before)triggered.push({allyId:ally.id,passive:"UNREVEALED_TP_GAIN",gained:state.tp-before});
}
if(round>1&&pm.geekSelfDrainPct>0&&ally.hp>1){
const drain=Math.max(1,Math.round((ally.maxHp||100)*pm.geekSelfDrainPct));
const prevHp=ally.hp;
ally.hp=Math.max(1,ally.hp-drain);
triggered.push({allyId:ally.id,passive:"GEEK_SELF_DRAIN",drained:prevHp-ally.hp});
}
if((ally._summonCd||0)>0)ally._summonCd=Math.max(0,ally._summonCd-1);
if((ally._deviceCd||0)>0)ally._deviceCd=Math.max(0,ally._deviceCd-1);
if((ally._trapCd||0)>0)ally._trapCd=Math.max(0,ally._trapCd-1);
if((ally._flaskCd||0)>0)ally._flaskCd=Math.max(0,ally._flaskCd-1);
if(round>1&&pm.requiresCompanion&&(ally._summonCd||0)<=0){
const hasComp=(state.allies||[]).some(u=>u&&u.alive&&!u.downed&&(u.isCompanion||(u.isDummy&&u.dummyOwnerId===ally.id)));
if(!hasComp){
const sRes=summonDummy(state,ally,{
name:"Tactical Companion",
row:"front",
hp:Math.max(30,Math.round((ally.maxHp||120)*0.45)),
atk:Math.max(15,Math.round((ally.atk||40)*0.50)),
taunt:true,
tauntTurns:2
});
if(sRes.ok){
sRes.dummy.isSummon=true;
ally._summonCd=Math.round(pm.summonCommandCd||3);
triggered.push({allyId:ally.id,passive:"COMPANION_REDEPLOY",dummyId:sRes.dummy.id});
}
}
}
}
});
if(round>1&&state.hazards&&Array.isArray(state.hazards.ally)&&state.hazards.ally.length){
const liveAllies=(state.allies||[]).filter(a=>a&&a.alive&&!a.downed&&!a.isDummy);
const liveSummons=(state.allies||[]).filter(a=>a&&a.alive&&!a.downed&&(a.isDummy||a.isSummon));
const liveEnemies=(state.enemies||[]).filter(e=>e&&e.alive&&!e.downed);
state.hazards.ally.forEach(h=>{
if(!h||(typeof h.turns==="number"&&h.turns<=0))return;
if(h.type==="device"&&(liveAllies.length||liveSummons.length)){
const owner=liveAllies.find(a=>a.id===h.ownerId)||liveAllies[0]||null;
const sumMult=(owner&&owner._passiveMods&&owner._passiveMods.deviceSummonBuffMult>1)?owner._passiveMods.deviceSummonBuffMult:1.0;
const tgt=liveAllies.find(a=>a.id===h.targetId)||liveAllies[0]||null;
if(tgt){
grantBarrier(tgt,Math.max(4,Math.round((tgt.maxHp||100)*0.04)),owner||tgt);
applyCategorizedBuff(tgt,"buff","ATK",h.atkBonus||0.10,1,owner||tgt);
applyCategorizedBuff(tgt,"buff","DEF",h.defBonus||0.10,1,owner||tgt);
triggered.push({passive:"FIELD_DEVICE_PULSE",targetId:tgt.id});
}
liveSummons.forEach(s=>{
grantBarrier(s,Math.max(6,Math.round((s.maxHp||100)*0.05*sumMult)),owner||s);
applyCategorizedBuff(s,"buff","ATK",+((h.atkBonus||0.10)*sumMult).toFixed(4),1,owner||s);
applyCategorizedBuff(s,"buff","DEF",+((h.defBonus||0.10)*sumMult).toFixed(4),1,owner||s);
triggered.push({passive:"FIELD_DEVICE_SUMMON_PULSE",targetId:s.id,mult:sumMult});
});
}else if(h.type==="flask"){
if(h.mode==="offense"&&liveEnemies.length){
const owner=liveAllies.find(a=>a.id===h.ownerId)||null;
liveEnemies.forEach(e=>{
applyDamage(state,owner,e,Math.max(6,h.power||18),{channel:"ARTS_RES",isDot:true,isTalentFollowup:true});
if(e.alive&&!e.downed)applyCategorizedBuff(e,"debuff","DEF",0.10,1,owner);
});
triggered.push({passive:"FIELD_FLASK_AOE_DOT",targets:liveEnemies.length});
}else if(liveAllies.length){
let totalHealed=0;
liveAllies.forEach(a=>{
const prevHp=a.hp;
a.hp=clamp(a.hp+Math.max(6,h.power||18),1,a.maxHp||100);
cleanseImpairment(a,15);
if(a.hp>prevHp)totalHealed+=(a.hp-prevHp);
});
if(totalHealed>0)triggered.push({passive:"FIELD_FLASK_AOE_AURA_HOT",healed:totalHealed,targets:liveAllies.length});
}
}
});
}
return{round,triggered};
}
function applyOnHitTalents(state,attacker,defender,res){
const triggered=[];
const hasTalents=!!(attacker&&Array.isArray(attacker.talents)&&attacker.talents.length);
const hasPassives=!!(attacker&&attacker._passiveIds&&attacker._passiveIds.length);
const hasSquadKillPassive=!!(res&&res.killed&&state&&Array.isArray(state.allies)&&state.allies.some(a=>a&&a.alive&&!a.downed&&a._passiveTags&&a._passiveTags.SANGUINE_EXTRACTION));
if(!state||!attacker||attacker.side!=="ally"||(!hasTalents&&!hasPassives&&!hasSquadKillPassive)){
return{triggered};
}
const r=res||{};
(Array.isArray(attacker.talents)?attacker.talents:[]).forEach(t=>{
if(!t||(t.trigger!=="onHit"&&t.trigger!=="onKill")||!t.effect)return;
const eff=t.effect;
if(eff.type==="killTpRefund"&&r.killed&&defender&&defender.side==="enemy"){
const before=state.tp;
state.tp=clamp(state.tp+(eff.amount||1),0,state.tpMax);
const gained=state.tp-before;
triggered.push({allyId:attacker.id,talentId:t.id,nameEn:t.nameEn,effect:"killTpRefund",gained});
}else if(eff.type==="onHitImpairment"&&!r.shieldBlocked&&defender&&defender.alive&&!defender.downed){
const imp=applyImpairment(state,attacker,defender,eff.impairmentType,eff.amount||15);
triggered.push({allyId:attacker.id,talentId:t.id,nameEn:t.nameEn,effect:"onHitImpairment",imp});
}else if(eff.type==="onHitDefShred"&&!r.shieldBlocked&&defender&&defender.alive&&!defender.downed){
applyCategorizedBuff(defender,"debuff","DEF",eff.debuffPct||0.15,eff.turns||2);
triggered.push({allyId:attacker.id,talentId:t.id,nameEn:t.nameEn,effect:"onHitDefShred",debuffPct:eff.debuffPct||0.15});
}else if(eff.type==="onHitSelfHeal"&&attacker.alive&&!attacker.downed){
const healAmt=eff.healPct?Math.round(attacker.maxHp*eff.healPct):Math.round((r.dealt||0)*(eff.lifestealPct||0.15));
if(healAmt>0){
const prev=attacker.hp;
attacker.hp=clamp(attacker.hp+healAmt,1,attacker.maxHp);
triggered.push({allyId:attacker.id,talentId:t.id,nameEn:t.nameEn,effect:"onHitSelfHeal",healed:attacker.hp-prev});
}
}else if(eff.type==="onHitBonusTrueDmg"&&!r.isTalentFollowup&&!r.shieldBlocked&&defender&&defender.alive&&!defender.downed){
const bonus=Math.max(1,Math.round(eff.flat||((attacker.atk||25)*(eff.atkRatio||0.25))));
const bRes=applyDamage(state,attacker,defender,bonus,{channel:"TRUE",isTalentFollowup:true});
triggered.push({allyId:attacker.id,talentId:t.id,nameEn:t.nameEn,effect:"onHitBonusTrueDmg",dealt:bRes.dealt});
}
});
const pm=attacker._passiveMods||{};
const pt=attacker._passiveTags||{};
if(!r.shieldBlocked&&defender&&defender.side==="enemy"){
if((pt.EMPATHIC_RESONANCE||pm.hitRevealTargetIntent)&&defender.alive&&!defender.downed){
if(defender.intent){
defender.intent.revealed=true;
defender.intent.display=defender.intent.type;
defender.intent.revealedTurns=Math.max(defender.intent.revealedTurns||0,pm.revealTurns||1);
}
defender.intentRevealed=true;
defender.intentRevealedTurns=Math.max(defender.intentRevealedTurns||0,pm.revealTurns||1);
triggered.push({allyId:attacker.id,passive:"EMPATHIC_RESONANCE",targetId:defender.id,revealTurns:pm.revealTurns||1});
}
if((pt.RHINE_THERMAL_MELT||pm.artsResShred>0)&&(r.channel==="ARTS_RES"||r.channel==="ARTS"||r.channel==="HYBRID")&&defender.alive&&!defender.downed){
applyCategorizedBuff(defender,"debuff","RES",pm.artsResShred||0.20,pm.shredTurns||2);
triggered.push({allyId:attacker.id,passive:"RHINE_THERMAL_MELT",targetId:defender.id,shred:pm.artsResShred||0.20});
}
if((pt.ANURA_NEUROTOXIN||pm.neurotoxinArtsDot>0)&&r.ranged&&defender.alive&&!defender.downed){
defender._artsDots=Array.isArray(defender._artsDots)?defender._artsDots:[];
const dotDmg=Math.max(2,Math.round((attacker.atk||25)*(pm.neurotoxinArtsDot||0.18)));
defender._artsDots.push({id:"anura_neurotoxin",dmg:dotDmg,turns:pm.toxinTurns||2,sourceId:attacker.id});
triggered.push({allyId:attacker.id,passive:"ANURA_NEUROTOXIN",targetId:defender.id,dotDmg,turns:pm.toxinTurns||2});
}
if((pt.APPLY_SILENCE_1T||pm.silenceTurns>0)&&defender.alive&&!defender.downed){
defender.discrete_statuses=defender.discrete_statuses||{};
defender.discrete_statuses.silence=Math.max(defender.discrete_statuses.silence||0,pm.silenceTurns||1);
triggered.push({allyId:attacker.id,passive:"APPLY_SILENCE_1T",targetId:defender.id});
}
if((pt.FULL_HP_TP_GAIN||pm.tpGain>0)&&r.targetWasFullHp&&!defender._vanguardTempoTagged&&typeof state.tp==="number"){
defender._vanguardTempoTagged=true;
const before=state.tp;
state.tp=clamp(state.tp+(pm.tpGain||1),0,state.tpMax);
triggered.push({allyId:attacker.id,passive:"FULL_HP_TP_GAIN",gained:state.tp-before});
}
}
if(r.killed&&defender&&defender.side==="enemy"&&Array.isArray(state.allies)){
const livingAllies=state.allies.filter(a=>a&&a.alive&&!a.downed&&!a.isDummy);
livingAllies.forEach(ally=>{
const am=ally._passiveMods||{};
const at=ally._passiveTags||{};
if(!at.SANGUINE_EXTRACTION&&!(am.slainHpHealRatio>0))return;
const targetAlly=livingAllies.slice().sort((a,b)=>(a.hp/Math.max(1,a.maxHp))-(b.hp/Math.max(1,b.maxHp)))[0];
if(!targetAlly)return;
const rawHeal=Math.round((defender.maxHp||100)*(am.slainHpHealRatio||0.30));
const capHeal=Math.round((targetAlly.maxHp||100)*(am.healAllyCapRatio||0.45));
const healAmt=Math.max(1,Math.min(rawHeal,capHeal));
const prevHp=targetAlly.hp;
targetAlly.hp=clamp(targetAlly.hp+healAmt,1,targetAlly.maxHp);
applyCategorizedBuff(targetAlly,"buff","ATK",am.killAllyAtkBuff||0.15,2);
triggered.push({allyId:ally.id,targetId:targetAlly.id,passive:"SANGUINE_EXTRACTION",healed:targetAlly.hp-prevHp,atkBuff:am.killAllyAtkBuff||0.15});
});
}
return{triggered};
}
function applyOnBurstTalents(state,payload){
const triggered=[];
if(!state||!payload||!Array.isArray(state.allies))return{triggered};
const livingAllies=state.allies.filter(a=>a&&a.alive&&!a.downed);
livingAllies.forEach(ally=>{
if(Array.isArray(ally.talents)&&ally.talents.length){
ally.talents.forEach(t=>{
if(!t||t.trigger!=="onBurst"||!t.effect)return;
const eff=t.effect;
if(eff.type==="burstTrueDmg"&&payload.target&&payload.target.side==="enemy"&&payload.target.alive&&!payload.target.downed){
const trueDmg=Math.max(1,Math.round(eff.flat||((ally.artsAtk||ally.atk||40)*(eff.artsRatio||0.65))));
const dRes=applyDamage(state,ally,payload.target,trueDmg,{channel:"TRUE",isTalentFollowup:true});
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"burstTrueDmg",targetId:payload.target.id,dealt:dRes.dealt,killed:dRes.killed});
}else if(eff.type==="burstTpGain"&&eff.amount>0){
const before=state.tp;
state.tp=clamp(state.tp+eff.amount,0,state.tpMax);
triggered.push({allyId:ally.id,talentId:t.id,nameEn:t.nameEn,effect:"burstTpGain",gained:state.tp-before});
}
});
}
const pm=ally._passiveMods||{};
if(pm.nextArtsMult&&pm.nextArtsMult>1){
ally._talentState=ally._talentState||{};
ally._talentState.nextArtsBoost=Math.max(ally._talentState.nextArtsBoost||1,pm.nextArtsMult);
triggered.push({allyId:ally.id,passive:"ON_ELEMENTAL_BURST",nextArtsMult:pm.nextArtsMult});
}
});
return{triggered};
}
function selectEnemyTarget(state,enemy,opts){
if(!state||!enemy||!enemy.alive)return null;
const o=opts||{};
if((enemy.duelTurns||0)>0&&enemy.duelTargetId){
const locked=(state.allies||[]).find(a=>a.id===enemy.duelTargetId&&a.alive&&!a.downed);
if(locked)return locked;
}
const isRangedOrArts=!!(o.ranged||o.channel==="ARTS_RES"||o.channel==="ARTS"||o.channel==="HYBRID");
if(isRangedOrArts){
const spectralCage=(state.allies||[]).find(a=>a&&a.alive&&!a.downed&&a.forceRangedArtsTarget===true);
if(spectralCage)return spectralCage;
}
const livingAllies=(state.allies||[]).filter(a=>a.alive&&!a.downed&&canTargetRow(state,enemy,a,o));
if(!livingAllies.length)return null;
const taunter=livingAllies.find(a=>getCategoryMod(a,"TAUNT").buff>0);
if(taunter)return taunter;
const hasNonLowAggro=livingAllies.some(a=>!(a._passiveMods&&a._passiveMods.lowAggro));
const effWeight=a=>{
const base=Math.max(0.1,a.aggro_weight||1);
return(hasNonLowAggro&&a._passiveMods&&a._passiveMods.lowAggro)?base*0.25:base;
};
const totalW=livingAllies.reduce((s,a)=>s+effWeight(a),0);
let r=(o.fixedRoll!=null?o.fixedRoll:Math.random())*totalW;
for(const a of livingAllies){
r-=effWeight(a);
if(r<=0)return a;
}
return livingAllies[0];
}
function reviveUnit(state,target,opts){
const o=opts||{};
if(!target)return{ok:false,reason:"invalid_target"};
if(target.permanentlyDead)return{ok:false,reason:"permanently_dead"};
if(!target.downed&&target.alive)return{ok:false,reason:"already_alive"};
const hpPct=clamp(o.hpPct!=null?o.hpPct:0.28,0.1,1.0);
target.downed=false;
target.koCountdown=0;
target.alive=true;
target.hp=Math.max(1,Math.round(target.maxHp*hpPct));
target.posture=Math.max(Math.round(target.postureMax*0.5),target.posture||0);
return{ok:true,id:target.id,hp:target.hp};
}
function tickDownedCountdowns(state){
const expiredIds=[];
let playerDied=false;
if(!state||!Array.isArray(state.allies))return{expiredIds,playerDied};
state.allies.forEach((a,idx)=>{
if(a.downed&&!a.permanentlyDead){
a.koCountdown=Math.max(0,(a.koCountdown||0)-1);
if(a.koCountdown<=0){
a.permanentlyDead=true;
a.alive=false;
expiredIds.push(a.id);
if(idx===0||a.isPlayer)playerDied=true;
}
}
});
return{expiredIds,playerDied};
}
function getReservePreview(state,count){
if(!state||!Array.isArray(state.reserveEnemies))return[];
return state.reserveEnemies.slice(0,count||3).map(e=>({
id:e.id,
name:e.name||e.id,
tier:e.tier||"normal",
row:e.row||"front"
}));
}
function spawnReinforcements(state,opts){
const o=opts||{};
if(!state||!Array.isArray(state.reserveEnemies)||state.reserveEnemies.length===0){
return{spawned:[],antiStallTriggered:false};
}
const maxSlots=state.maxActiveEnemies||4;
const livingEnemies=state.enemies.filter(e=>e.alive);
let openSlots=Math.max(0,maxSlots-livingEnemies.length);
let antiStallTriggered=false;
if(livingEnemies.length<2&&state.reserveEnemies.length>0){
state.stallRounds=(state.stallRounds||0)+1;
if(state.stallRounds>=2&&openSlots>0){
antiStallTriggered=true;
}
}else{
state.stallRounds=0;
}
const spawned=[];
const spawnCap=o.maxSpawn!=null?Math.min(openSlots,o.maxSpawn):openSlots;
if(spawnCap>0){
state.enemies=livingEnemies.slice();
}
for(let i=0;i<spawnCap&&state.reserveEnemies.length>0;i++){
const next=state.reserveEnemies.shift();
next.newlySpawned=true;
next.alive=true;
generateEnemyIntent(state,next);
state.enemies.push(next);
spawned.push(next);
}
if(spawned.length>0)state.stallRounds=0;
return{spawned,antiStallTriggered};
}
function checkBattleOutcome(state){
if(!state)return{over:false,outcome:null};
const player=state.allies&&state.allies[0];
if(player&&player.permanentlyDead){
return{over:true,outcome:"defeat",reason:"player_bleedout"};
}
const anyAllyStanding=(state.allies||[]).some(a=>a.alive&&!a.downed&&!a.permanentlyDead);
if(!anyAllyStanding){
return{over:true,outcome:"defeat",reason:"squad_wiped"};
}
const anyEnemyStanding=(state.enemies||[]).some(e=>e.alive);
const anyReserve=Array.isArray(state.reserveEnemies)&&state.reserveEnemies.length>0;
if(!anyEnemyStanding&&!anyReserve){
return{over:true,outcome:"victory",reason:"all_hostiles_cleared"};
}
return{over:false,outcome:null};
}
function startUnitTurn(state,unit){
if(!unit||!unit.alive||unit.downed)return{ok:false,skipped:true};
const pm=unit._passiveMods||{};
const pt=unit._passiveTags||{};
const turn1Bonus=(state&&state.round===1&&((pm.turn1BonusAction||0)+(pm.firstTurnBonusAction||0))>0)
?Math.round((pm.turn1BonusAction||0)+(pm.firstTurnBonusAction||0)):0;
const bonusCap=((unit.tac>=75||unit.bonusMax>=2)?2:1)+turn1Bonus;
unit.actions={main:1,bonus:bonusCap,bonusMax:bonusCap,reaction:1,usedBonusIds:[]};
unit._wasAttackedThisTurn=false;
unit._tacticalArcTpThisTurn=0;
unit._firstStrikeUsedThisTurn=false;
unit._trapFreeTpUsedThisTurn=false;
unit._attacksThisTurn=0;
unit.guarding=false;
unit.guardCut=0;
unit.guardBrokenThisTurn=false;
if(unit._guardBreakPendingReset){
unit._guardBreakPendingReset=false;
unit.posture=Math.max(unit.posture||0,Math.round((unit.postureMax||100)*COMBAT_V2_TUNING.GUARD_BREAK_POSTURE_RESET));
}
const zone=getFatigueZone(unit);
const apCap=zone==="normal"?COMBAT_V2_TUNING.AP_HARD_CAP:COMBAT_V2_TUNING.AP_NORMAL_CAP;
let passiveBonusAp=(state&&state.round===1&&pm.firstTurnBonusAction>0)?Math.round(pm.firstTurnBonusAction):0;
if(pt.CRESCENT_TENACITY||pm.lowHpApTier1>0){
const hpRatio=(unit.hp||0)/Math.max(1,unit.maxHp||100);
const maxB=pm.maxBonusAp||2;
if(hpRatio<(pm.lowHpApTier2||0.30))passiveBonusAp+=Math.min(2,maxB);
else if(hpRatio<(pm.lowHpApTier1||0.60))passiveBonusAp+=Math.min(1,maxB);
}
unit.ap=clamp((unit.apMax||3)+passiveBonusAp,1,apCap);
if(Array.isArray(unit._artsDots)&&unit._artsDots.length){
const nextDots=[];
for(let di=0;di<unit._artsDots.length;di++){
const d=unit._artsDots[di];
if(!d||d.turns<=0)continue;
if(unit.alive&&!unit.downed)applyDamage(state,null,unit,d.dmg,{channel:"ARTS_RES",isDot:true});
if(d.turns-1>0)nextDots.push(Object.assign({},d,{turns:d.turns-1}));
}
unit._artsDots=nextDots;
if(!unit.alive||unit.downed)return{ok:false,skipped:true,diedFromDot:true};
}
if(unit.dodgeCd>0)unit.dodgeCd-=1;
if((unit._specialAttackCd||0)>0)unit._specialAttackCd=Math.max(0,unit._specialAttackCd-1);
if((unit._allyTpRefundWindow||0)>0)unit._allyTpRefundWindow=Math.max(0,unit._allyTpRefundWindow-1);
if((unit._airborneTurns||0)>0){
unit._airborneTurns-=1;
if(unit._airborneTurns<=0){
unit._airborneTurns=0;
unit.altitude="ground";
}
}
if(unit._merchantOverdriveActive||(unit._merchantOverdriveTurns||0)>0){
const ramp=Array.isArray(unit._merchantTpDrainRamp)&&unit._merchantTpDrainRamp.length
?unit._merchantTpDrainRamp
:[Math.max(1,Math.round(unit._merchantTpDrain||1))];
const step=Math.max(0,unit._merchantOverdriveStep||0);
const drain=Math.max(0,Math.round(ramp[Math.min(step,ramp.length-1)]));
const curTp=(state&&typeof state.tp==="number")?state.tp:(unit.tp||0);
if(drain>0&&curTp<drain){
unit._merchantOverdriveActive=false;
unit._merchantOverdriveTurns=0;
unit._merchantOverdriveStep=0;
unit._specialAttackCd=Math.max(unit._specialAttackCd||0,4);
}else{
if(drain>0)spendUnitTp(state,unit,drain);
unit._merchantOverdriveStep=step+1;
unit._merchantOverdriveTurns=unit._merchantOverdriveActive?1:Math.max(0,(unit._merchantOverdriveTurns||1)-1);
applyCategorizedBuff(unit,"buff","ATK",0.25,1,unit);
applyCategorizedBuff(unit,"buff","DEF",0.20,1,unit);
unit.ap=clamp((unit.ap||1)+1,1,apCap);
}
}
const freeMob=Math.round((pm.freeMovePerTurn||0)+(pm.freeSkirmishStep||0));
unit._freeRowSwaps=freeMob>0?freeMob:0;
if(freeMob>0&&typeof unit.movLeft==="number")unit.movLeft+=60*freeMob;
if(unit._inSubstituteForm){
unit._substituteTurns=Math.max(0,(unit._substituteTurns||1)-1);
if(unit._substituteTurns<=0){
unit._inSubstituteForm=false;
const retHeal=Math.max(10,Math.round((unit.maxHp||100)*0.25));
unit.hp=clamp((unit.hp||1)+retHeal,1,unit.maxHp||100);
if(pm.dollkeeperCharges>0)unit._dollkeeperCharges=Math.min(Math.round(pm.dollkeeperCharges),(unit._dollkeeperCharges||0)+1);
}
}
unit._offhandReturnedThisTurn=false;
if((unit.offhandThrownTurns||0)>0){
unit.offhandThrownTurns-=1;
if(unit.offhandThrownTurns<=0){
unit.offhandThrownTurns=0;
unit._auto2hOnThrow=false;
unit.offhandThrownLabel=null;
if(unit.gripMode==="2h")unit.gripMode="ready";
unit._offhandReturnedThisTurn=true;
unit.loadout=resolveLoadoutProfile(unit);
}
}
if((unit.mainThrownTurns||0)>0){
unit.mainThrownTurns-=1;
if(unit.mainThrownTurns<=0){
unit.mainThrownTurns=0;
unit.mainThrownLabel=null;
unit._offhandReturnedThisTurn=true;
unit.loadout=resolveLoadoutProfile(unit);
}
}
if(unit.side==="enemy"&&unit.newlySpawned){
unit.newlySpawned=false;
unit.actions.main=0;
unit.actions.bonus=0;
unit.ap=0;
return{ok:true,skipped:true,reason:"newly_spawned_intent_only"};
}
const ig=unit.impairment_gauge;
if(ig.burstTurns>0){
if(ig.burstType==="burn"){
const dot=Math.max(4,Math.round(unit.maxHp*IMPAIRMENT_TYPES.burn.dotPct));
applyDamage(state,null,unit,dot,{channel:"ARTS_RES",isDot:true});
}else if(ig.burstType==="necrosis"){
const dot=Math.max(4,Math.round(unit.maxHp*IMPAIRMENT_TYPES.necrosis.trueDotPct));
applyDamage(state,null,unit,dot,{channel:"TRUE",isDot:true});
}
ig.burstTurns-=1;
if(ig.burstTurns<=0){
ig.burstType=null;
ig.immuneTurns=1;
}
}else if(ig.immuneTurns>0){
ig.immuneTurns-=1;
}
if(!unit.alive||unit.downed)return{ok:false,skipped:true,diedFromDot:true};
if(unit.staggeredTurns>0){
unit.staggeredTurns-=1;
if(unit.staggeredTurns===0)unit.ccToleranceTurns=Math.max(unit.ccToleranceTurns||0,1);
unit.actions.main=0;unit.actions.bonus=0;unit.ap=0;
return{ok:true,skipped:true,reason:"staggered"};
}
if(unit.discrete_statuses.frozen>0){
unit.discrete_statuses.frozen-=1;
if(unit.discrete_statuses.frozen===0)unit.ccToleranceTurns=Math.max(unit.ccToleranceTurns||0,1);
unit.actions.main=0;unit.actions.bonus=0;unit.ap=0;
return{ok:true,skipped:true,reason:"frozen"};
}
if(unit.discrete_statuses.stun>0){
unit.discrete_statuses.stun-=1;
if(unit.discrete_statuses.stun===0)unit.ccToleranceTurns=Math.max(unit.ccToleranceTurns||0,1);
unit.actions.main=0;unit.actions.bonus=0;unit.ap=0;
return{ok:true,skipped:true,reason:"nervous_stun"};
}
if(unit.discrete_statuses.bind>0){
unit.discrete_statuses.bind-=1;
}
return{ok:true,skipped:false,ap:unit.ap,fatigueZone:zone};
}
function spendAp(unit,apCost,staCost){
if(!unit||!unit.alive||unit.downed)return{ok:false,reason:"dead"};
const needAp=Math.max(0,Math.round(apCost||0));
const pm=unit._passiveMods||{};
const momentumMult=((unit._attacksThisTurn||0)>0&&pm.momentumStaDiscount>0)?(1-clamp(pm.momentumStaDiscount,0,0.50)):1.0;
const merchantStaMult=(unit._merchantOverdriveActive||(unit._merchantOverdriveTurns||0)>0)?0.80:1.0;
const staMult=((unit.loadout&&typeof unit.loadout.staCostMult==="number")?unit.loadout.staCostMult:1.0)*momentumMult*merchantStaMult;
const needSta=staCost>0?Math.max(1,Math.round(staCost*staMult)):0;
if((unit.ap||0)<needAp)return{ok:false,reason:"no_ap"};
if(needSta>0&&(unit.stamina||0)<needSta)return{ok:false,reason:"no_stamina"};
unit.ap=Math.max(0,(unit.ap||0)-needAp);
unit.stamina=Math.max(0,(unit.stamina||0)-needSta);
return{ok:true,apLeft:unit.ap,staminaLeft:unit.stamina,staSpent:needSta,fatigueZone:getFatigueZone(unit)};
}
function enterGuard(unit,opts){
const o=opts||{};
if(!unit||!unit.alive||unit.downed)return{ok:false,reason:"dead"};
const apCost=o.apCost!=null?o.apCost:1;
if(!o.freeAction&&(unit.ap||0)<apCost)return{ok:false,reason:"no_ap"};
if(!o.freeAction)unit.ap=Math.max(0,(unit.ap||0)-apCost);
const baseCut=(unit.loadout&&typeof unit.loadout.guardCut==="number")
?unit.loadout.guardCut
:(COMBAT_V2_TUNING.GUARD_CUT_BY_CLASS[unit.guardClass]||COMBAT_V2_TUNING.GUARD_CUT_BY_CLASS.medium);
unit.guarding=true;
unit.guardCut=clamp(baseCut+(unit.guardCutBonus||0)+(o.bonusCut||0),0.15,0.85);
return{ok:true,guardCut:unit.guardCut,apLeft:unit.ap,fatigueZone:getFatigueZone(unit)};
}
function previewEndTurnRecovery(unit){
if(!unit)return{staGain:0,postureGain:0,unusedRatio:0};
const resVal=unit.resStat!=null?unit.resStat:((unit.stats&&unit.stats.res!=null)?unit.stats.res:(unit.phys||40));
const physVal=(unit.stats&&unit.stats.phys!=null)?unit.stats.phys:(unit.phys||40);
const mobVal=(unit.stats&&unit.stats.mob!=null)?unit.stats.mob:(unit.mob||40);
const baseSta=COMBAT_V2_TUNING.BASE_STA_REGEN_FLAT
+Math.round(effStat(resVal)*COMBAT_V2_TUNING.BASE_STA_REGEN_RES+effStat(physVal)*COMBAT_V2_TUNING.BASE_STA_REGEN_PHYS+effStat(mobVal)*(COMBAT_V2_TUNING.BASE_STA_REGEN_MOB||0))
+(unit.staRegenBonus||0);
const maxAp=Math.max(1,unit.apMax||3);
const unusedRatio=clamp((unit.ap||0)/maxAp,0,1);
const guardMult=unit.guarding?(unit.guardRestMult||COMBAT_V2_TUNING.GUARD_REST_MULT):1.0;
const restRatio=(COMBAT_V2_TUNING.REST_STA_RATIO+(unit.restStaRatioBonus||0))*unusedRatio*guardMult;
const restSta=Math.round((unit.staminaMax||100)*restRatio);
const restPosture=Math.round((unit.postureMax||100)*COMBAT_V2_TUNING.REST_POSTURE_RATIO*unusedRatio*guardMult);
return{staGain:baseSta+restSta,baseSta,restSta,postureGain:restPosture,unusedRatio,guarding:!!unit.guarding};
}
function endUnitTurn(state,unit){
if(!unit||!unit.alive||unit.downed)return{ok:false,staGain:0,postureGain:0};
const rec=previewEndTurnRecovery(unit);
const pm=unit._passiveMods||{};
const pt=unit._passiveTags||{};
let extraSta=0;
if(pm.lowHpStaRegenBonus>0&&((unit.hp||0)/Math.max(1,unit.maxHp||100))<0.50){
extraSta=Math.round(pm.lowHpStaRegenBonus);
}
unit.stamina=clamp((unit.stamina||0)+rec.staGain+extraSta,0,unit.staminaMax||100);
if(!unit.guardBrokenThisTurn){
unit.posture=clamp((unit.posture||0)+rec.postureGain,0,unit.postureMax||100);
}
let untouchedTp=0;
let untouchedHeal=0;
if(unit.side==="ally"&&!unit._wasAttackedThisTurn&&(pt.VETERAN_COMPOSURE||pm.untouchedTpGain>0)){
if(state&&typeof state.tp==="number"){
const prevTp=state.tp;
state.tp=clamp(state.tp+(pm.untouchedTpGain||1),0,state.tpMax);
untouchedTp=state.tp-prevTp;
}
if(pm.untouchedHpRegenPct>0&&unit.hp<unit.maxHp){
const prevHp=unit.hp;
unit.hp=clamp(unit.hp+Math.max(1,Math.round(unit.maxHp*pm.untouchedHpRegenPct)),1,unit.maxHp);
untouchedHeal=unit.hp-prevHp;
}
}
if(unit.side==="ally"&&(pt.ACTION_BANK_CHARGE||pm.maxBank>0)&&unit.actions&&unit.actions.bonus>0){
unit._talentState=unit._talentState||{};
unit._talentState.bankedCharges=Math.min(pm.maxBank||2,(unit._talentState.bankedCharges||0)+1);
}
if(pm.liberatorChargeAp&&(unit._attacksThisTurn||0)===0){
unit._liberatorCharges=Math.min(4,(unit._liberatorCharges||0)+1);
applyCategorizedBuff(unit,"buff","DEF",0.12,2,unit);
}
if(pm.ammoSystem&&(unit.ammo||0)<(unit.ammoMax||6)){
unit.ammo=Math.min(unit.ammoMax||6,(unit.ammo||0)+1);
}
if(pm.engagedCdReduce>0&&unit.row==="front"){
const oppTeam=state?(unit.side==="enemy"?state.allies:state.enemies):[];
if((oppTeam||[]).some(e=>e&&e.alive&&!e.downed)){
const red=Math.max(1,Math.round(pm.engagedCdReduce));
if((unit._specialAttackCd||0)>0)unit._specialAttackCd=Math.max(0,unit._specialAttackCd-red);
if(unit.skillCooldowns&&typeof unit.skillCooldowns==="object"){
Object.keys(unit.skillCooldowns).forEach(k=>{
if(unit.skillCooldowns[k]>0)unit.skillCooldowns[k]=Math.max(0,unit.skillCooldowns[k]-red);
});
}
if(unit.commandCds&&typeof unit.commandCds==="object"){
Object.keys(unit.commandCds).forEach(k=>{
if(unit.commandCds[k]>0)unit.commandCds[k]=Math.max(0,unit.commandCds[k]-red);
});
}
}
}
return Object.assign({ok:true,stamina:unit.stamina,posture:unit.posture,fatigueZone:getFatigueZone(unit),untouchedTp,untouchedHeal},rec);
}
function spendAction(unit,kind,actionId){
if(!unit||!unit.actions)return false;
if(kind==="main"){
if(unit.actions.main<=0)return false;
unit.actions.main-=1;
return true;
}
if(kind==="bonus"){
if(unit.actions.bonus<=0)return false;
if(actionId&&unit.actions.usedBonusIds.includes(actionId))return false;
unit.actions.bonus-=1;
if(actionId)unit.actions.usedBonusIds.push(actionId);
return true;
}
if(kind==="reaction"){
if(unit.actions.reaction<=0)return false;
unit.actions.reaction-=1;
return true;
}
return false;
}
function triggerOripathyOverclock(state,unit){
if(!unit||!unit.alive||unit.downed)return{ok:false,reason:"dead"};
const isOriginium=Array.isArray(unit.source_layer)&&unit.source_layer.includes("originium_arts");
if(!isOriginium){
return{ok:false,reason:"non_originium_blocked"};
}
unit.actions.bonus+=1;
unit.oripathyOverclockCount+=1;
unit.discrete_statuses.overclocked=1;
return{ok:true,bonusActions:unit.actions.bonus,overclockCount:unit.oripathyOverclockCount};
}
function calcTacTpRegen(state){
const livingAllies=(state&&state.allies?state.allies:[]).filter(a=>a.alive&&!a.downed);
const maxTac=livingAllies.reduce((m,a)=>Math.max(m,a.tac||35),35);
const tacTier=maxTac>=90?4:(maxTac>=65?3:(maxTac>=35?2:1));
const buffBonus=(state&&state.tpRegenBuffTurns>0)?(state.tpRegenBuffAmt||0):0;
return tacTier+buffBonus;
}
function generateEnemyIntent(state,enemy){
if(!enemy||!enemy.alive)return null;
const pool=["heavy","light","counter","arts_charge","debuff"];
const pickIdx=(state.round+enemy.atk+enemy.def)%pool.length;
const type=enemy.nextIntentOverride||pool[pickIdx];
enemy.nextIntentOverride=null;
enemy.intent={
type,
revealed:false,
interrupted:false,
display:"?"
};
return enemy.intent;
}
function analyzeEnemyIntent(state,analyst,enemy,opts){
const o=opts||{};
if(!enemy||!enemy.alive||!enemy.intent)return{ok:false,reason:"no_intent"};
const am=(analyst&&analyst._passiveMods)||{};
const at=(analyst&&analyst._passiveTags)||{};
let strippedStealth=0;
if(at.ANALYZE_STRIP_STEALTH&&state&&Array.isArray(state.enemies)){
state.enemies.forEach(e=>{
if(!e||!e.alive)return;
if(e.discrete_statuses&&(e.discrete_statuses.stealth||e.discrete_statuses.camouflage)){
e.discrete_statuses.stealth=0;
e.discrete_statuses.camouflage=0;
strippedStealth++;
}
e.stealthSuppressedTurns=Math.max(e.stealthSuppressedTurns||0,am.revealTurns||2);
});
}
if(enemy.intent.revealed)return{ok:true,alreadyRevealed:true,intent:enemy.intent,strippedStealth};
const delta=(o.analyzeCostDelta||0)+(am.analyzeCostDelta||0);
const cost=o.freeSpotter?0:Math.max(0,(o.baseCost!=null?o.baseCost:1)-delta);
if(state.tp<cost)return{ok:false,reason:"insufficient_tp",needed:cost,current:state.tp};
if(!o.freeAction&&!spendAction(analyst,"bonus","analyze"))return{ok:false,reason:"no_bonus_action"};
state.tp=clamp(state.tp-cost,0,state.tpMax);
enemy.intent.revealed=true;
enemy.intent.display=enemy.intent.type;
return{ok:true,tpSpent:cost,tpLeft:state.tp,intent:enemy.intent,strippedStealth};
}
function markTarget(state,actor,target,opts){
const o=opts||{};
if(!state||!actor||!actor.alive||actor.downed)return{ok:false,reason:"actor_unable"};
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
const cost=o.tpCost!=null?o.tpCost:1;
if(cost>0&&state.tp<cost)return{ok:false,reason:"insufficient_tp",needed:cost,current:state.tp};
if(!o.freeAction&&!spendAction(actor,"bonus","mark_target"))return{ok:false,reason:"no_bonus_action"};
if(cost>0)state.tp=clamp(state.tp-cost,0,state.tpMax);
target.markedTurns=Math.max(target.markedTurns||0,o.turns||1);
return{ok:true,targetId:target.id,targetName:target.name,markedTurns:target.markedTurns,tpSpent:cost,tpLeft:state.tp};
}
function canExecuteAllOutAttack(state,leader,opts){
const o=opts||{};
if(!state||!leader||!leader.alive||leader.downed)return{ok:false,reason:"actor_unable",shortAllies:[]};
const livingEnemies=(state.enemies||[]).filter(e=>e.alive&&!e.downed);
if(!livingEnemies.length)return{ok:false,reason:"no_targets",shortAllies:[]};
const standingAllies=(state.allies||[]).filter(a=>a.alive&&!a.downed&&!a.isDummy);
if(!standingAllies.length)return{ok:false,reason:"no_allies",shortAllies:[]};
const leaderCost=o.leaderTpCost!=null?o.leaderTpCost:(o.perUnitTpCost!=null?o.perUnitTpCost:6);
const allyCost=o.allyTpCost!=null?o.allyTpCost:(o.perUnitTpCost!=null?o.perUnitTpCost:4);
let totalTpCost=0;
standingAllies.forEach(a=>{
totalTpCost+=(a.id===leader.id?leaderCost:allyCost);
});
if(!o.bypassReq&&COMMAND_DEFS&&COMMAND_DEFS.cmd_all_out&&!meetsUniversalCommandReq(COMMAND_DEFS.cmd_all_out,leader,o.playerRef||(state&&state.playerRef))){
const reqTac=(COMMAND_DEFS.cmd_all_out.req&&COMMAND_DEFS.cmd_all_out.req.tac)||55;
const curTac=(o.playerRef&&o.playerRef.tac!=null)?o.playerRef.tac:((leader&&leader.tac)||0);
return{ok:false,reason:"tac_too_low",neededTac:reqTac,currentTac:curTac,neededLeaderTp:leaderCost,neededAllyTp:allyCost,neededPerAlly:allyCost,totalTpCost,squadCount:standingAllies.length,shortAllies:[]};
}
const shortAllies=[];
standingAllies.forEach(a=>{
const isLeader=a.id===leader.id;
const needed=isLeader?leaderCost:allyCost;
const curTp=typeof a.tp==="number"?a.tp:0;
if(curTp<needed){
shortAllies.push({id:a.id,name:a.name||a.id,tp:curTp,needed,isLeader});
}
});
if(shortAllies.length>0){
return{ok:false,reason:"insufficient_squad_tp",neededLeaderTp:leaderCost,neededAllyTp:allyCost,neededPerAlly:allyCost,totalTpCost,squadCount:standingAllies.length,shortAllies};
}
return{ok:true,neededLeaderTp:leaderCost,neededAllyTp:allyCost,neededPerAlly:allyCost,totalTpCost,squadCount:standingAllies.length,shortAllies:[]};
}
function executeAllOutAssault(state,leader,opts){
const o=opts||{};
if(!state||!leader||!leader.alive||leader.downed)return{ok:false,reason:"actor_unable"};
const livingEnemies=(state.enemies||[]).filter(e=>e.alive&&!e.downed);
if(!livingEnemies.length)return{ok:false,reason:"no_targets"};
const hasStaggered=livingEnemies.some(e=>e.staggeredTurns>0);
const standingAllies=(state.allies||[]).filter(a=>a.alive&&!a.downed&&!a.isDummy);
const squadCount=Math.max(1,standingAllies.length);
let totalTpSpent=0;
if(o.legacySharedTp){
const cost=o.tpCost!=null?o.tpCost:(hasStaggered?3:4);
if(state.tp<cost)return{ok:false,reason:"insufficient_tp",needed:cost,current:state.tp};
if(!o.freeAction&&!spendAction(leader,"main","all_out_assault"))return{ok:false,reason:"no_main_action"};
state.tp=clamp(state.tp-cost,0,state.tpMax);
totalTpSpent=cost;
}else{
const check=canExecuteAllOutAttack(state,leader,o);
if(!check.ok)return check;
if(!o.freeAction&&!spendAction(leader,"main","all_out_assault"))return{ok:false,reason:"no_main_action"};
standingAllies.forEach(a=>{
const unitCost=a.id===leader.id?check.neededLeaderTp:check.neededAllyTp;
a.tp=clamp((a.tp||0)-unitCost,0,a.tpMax||10);
totalTpSpent+=unitCost;
});
syncLeadAllyTpToState(state);
}
const squadSynergyTable={1:1.0,2:1.25,3:1.45};
const squadSynergy=squadSynergyTable[squadCount]||1.65;
let combinedAtk=0;
standingAllies.forEach((a,idx)=>{
const atkCat=getCategoryMod(a,"ATK");
const atkMult=clamp(1+atkCat.net,0.5,2.0);
combinedAtk+=(a.atk||25)*atkMult*(idx===0?1.0:0.78);
});
const rawBase=Math.max((leader.atk||25)*1.55,combinedAtk*squadSynergy);
const hits=[];
livingEnemies.forEach(en=>{
const staggerBonus=en.staggeredTurns>0?1.15:1.0;
const dmgRes=applyDamage(state,leader,en,rawBase*staggerBonus,{
channel:"PHYSICAL",
armorPierce:0.25
});
let staggeredNow=false;
const postureHit=Math.round((en.markedTurns>0?30:24));
if(en.alive&&!en.downed&&(en.ccToleranceTurns||0)<=0){
en.posture=Math.max(0,en.posture-postureHit);
if(en.posture===0&&en.staggeredTurns===0){
en.staggeredTurns=1;
en.ccBreakCount=(en.ccBreakCount||0)+1;
if(en.isBoss||en.tier==="elite"){
en.postureMax=Math.round((en.basePostureMax||en.postureMax)*(1+0.35*en.ccBreakCount));
}
en.posture=en.postureMax;
if(en.intent){
en.intent.interrupted=true;
en.intent.type="staggered_skip";
}
staggeredNow=true;
}
}
hits.push({
targetId:en.id,
targetName:en.name,
dealt:dmgRes.dealt,
killed:dmgRes.killed,
staggeredNow
});
});
return{
ok:true,
tpSpent:totalTpSpent,
tpLeft:state.tp,
squadSynergy,
discounted:hasStaggered,
squadCount,
hits
};
}
function applyImpairment(state,source,target,type,rawAmount){
if(!target||!target.alive||target.downed||!IMPAIRMENT_TYPES[type])return{ok:false,reason:"invalid"};
const ig=target.impairment_gauge;
if(ig.immuneTurns>0)return{ok:false,reason:"immune",immuneTurns:ig.immuneTurns};
if(ig.burstTurns>0)return{ok:false,reason:"already_bursting",burstType:ig.burstType};
const isHardCc=(type==="freeze"||type==="nervous");
if(isHardCc&&target.ccToleranceTurns>0){
return{ok:false,reason:"cc_tolerance",ccToleranceTurns:target.ccToleranceTurns};
}
const srcTac=getTacElementalMods(source);
const tgtTac=getTacElementalMods(target);
const srcMult=((source&&source._passiveMods&&source._passiveMods.elementalBuildMult)?source._passiveMods.elementalBuildMult:1.0)*srcTac.offMult;
const baseResist=(target&&target._passiveMods&&target._passiveMods.impairmentResist)?target._passiveMods.impairmentResist:0;
const tgtResist=clamp(baseResist+tgtTac.defResist,0,0.65);
const mult=(target.staggeredTurns>0?1.5:1.0)*srcMult*(1-tgtResist);
const ccScale=(isHardCc&&(target.isBoss||target.tier==="elite"))
?(1+0.35*(target.ccBreakCount||0))
:1.0;
const threshold=Math.round(100*ccScale);
const amt=Math.max(1,Math.round((rawAmount||0)*mult));
ig.type=type;
ig.value=clamp(ig.value+amt,0,threshold);
if(ig.value>=threshold){
const def=IMPAIRMENT_TYPES[type];
ig.value=0;
ig.type=null;
ig.burstType=type;
ig.burstTurns=def.burstTurns;
let burstDamage=0;
let interrupted=false;
if(type==="burn"){
burstDamage=Math.max(8,Math.round(target.maxHp*def.burstDmgPct));
applyDamage(state,source,target,burstDamage,{channel:"ELEMENTAL"});
}else if(type==="freeze"){
target.discrete_statuses.frozen=Math.max(target.discrete_statuses.frozen||0,def.skipTurn);
target.ccBreakCount=(target.ccBreakCount||0)+1;
}else if(type==="nervous"){
target.discrete_statuses.stun=Math.max(target.discrete_statuses.stun||0,def.stunTurns);
target.ccBreakCount=(target.ccBreakCount||0)+1;
if(target.intent&&target.intent.type==="arts_charge"){
target.intent.interrupted=true;
target.intent.type="staggered_skip";
interrupted=true;
}
}else if(type==="corrosion"){
ig.permDefStacks=Math.min(3,(ig.permDefStacks||0)+1);
}
const payload={source,target,type,burstDamage,interrupted};
if(state&&state.hooks&&Array.isArray(state.hooks.onElementalBurst)){
state.hooks.onElementalBurst.forEach(fn=>{try{fn(state,payload);}catch(_){}});
}
const burstTalents=applyOnBurstTalents(state,payload);
return{ok:true,bursted:true,type,burstDamage,interrupted,burstTurns:ig.burstTurns,threshold,burstTalents:burstTalents.triggered};
}
return{ok:true,bursted:false,type,value:ig.value,threshold};
}
function cleanseImpairment(target,amount){
if(!target||!target.impairment_gauge)return{ok:false};
const ig=target.impairment_gauge;
const prev=ig.value;
ig.value=Math.max(0,ig.value-(amount||45));
if(ig.value===0)ig.type=null;
return{ok:true,removed:prev-ig.value,remaining:ig.value};
}
function _detonateDummyBoom(state,dummy,killer){
if(!state||!dummy||!dummy.onDestroyBoom)return[];
const boom=dummy.onDestroyBoom;
const opposing=dummy.side==="ally"?(state.enemies||[]):(state.allies||[]);
const livingOpposing=opposing.filter(u=>u&&u.alive&&!u.downed);
if(!livingOpposing.length)return[];
const targets=boom.aoe
?livingOpposing
:((killer&&killer.side!==dummy.side&&killer.alive&&!killer.downed)?[killer]:[livingOpposing[0]]);
const results=[];
targets.forEach(tgt=>{
let dealt=0;
let killed=false;
if((boom.dmg||0)>0){
const dRes=applyDamage(state,dummy,tgt,boom.dmg,{channel:boom.channel||"PHYSICAL",isBoom:true});
dealt=dRes.dealt||0;
killed=!!dRes.killed;
}
let staggeredNow=false;
if(tgt.alive&&!tgt.downed&&(boom.stagger||0)>0&&(tgt.ccToleranceTurns||0)<=0){
tgt.posture=Math.max(0,tgt.posture-boom.stagger);
if(tgt.posture===0&&tgt.staggeredTurns===0){
tgt.staggeredTurns=1;
tgt.ccBreakCount=(tgt.ccBreakCount||0)+1;
if(tgt.isBoss||tgt.tier==="elite"){
tgt.postureMax=Math.round((tgt.basePostureMax||tgt.postureMax)*(1+0.35*tgt.ccBreakCount));
}
tgt.posture=tgt.postureMax;
if(tgt.intent){
tgt.intent.interrupted=true;
tgt.intent.type="staggered_skip";
}
staggeredNow=true;
}
}
results.push({targetId:tgt.id,dealt,killed,staggerDmg:boom.stagger||0,staggeredNow});
});
return results;
}
function _getSquadStaggerDmgBonus(state){
if(!state||!Array.isArray(state.allies))return 0;
let maxBonus=0;
state.allies.forEach(a=>{
if(!a||!a.alive||a.downed||!Array.isArray(a.talents))return;
a.talents.forEach(t=>{
if(t&&t.effect&&t.effect.type==="staggerDmgBonus"){
maxBonus=Math.max(maxBonus,Number(t.effect.bonusPct)||0);
}
});
});
return maxBonus;
}
function _checkLowHpDefibTalent(defender,projectedHp){
if(!defender||defender.side!=="ally"||defender.isDummy||!Array.isArray(defender.talents))return null;
defender._talentState=defender._talentState||{};
for(const t of defender.talents){
if(!t||!t.effect||t.effect.type!=="lowHpDefib")continue;
const usedKey=`${t.id||t.nameEn}_used`;
if(defender._talentState[usedKey])continue;
const thresh=Number(t.effect.hpThreshold||0.25);
if(projectedHp<=0||(projectedHp/Math.max(1,defender.maxHp))<thresh){
defender._talentState[usedKey]=true;
const healAmt=Math.max(1,Math.round(defender.maxHp*(t.effect.healPct||0.35)));
const baseHp=Math.max(0,projectedHp);
defender.hp=clamp(baseHp+healAmt,1,defender.maxHp);
const barrierAmt=t.effect.barrierFlat||Math.round(defender.maxHp*(t.effect.barrierPct||0.25));
if(barrierAmt>0)grantBarrier(defender,barrierAmt);
return{triggered:true,talentId:t.id,nameEn:t.nameEn,healed:healAmt,barrierAdded:barrierAmt,newHp:defender.hp};
}
}
return null;
}
function applyDamage(state,attacker,defender,rawDamage,opts){
const o=opts||{};
if(!defender||!defender.alive||defender.downed)return{dealt:0,killed:false,downed:false,intercepted:false};
if((defender.shieldCharges||0)>0&&!o.isDot&&!o.ignoreShield){
defender.shieldCharges-=1;
return{
dealt:0,
shieldBlocked:true,
shieldChargesLeft:defender.shieldCharges,
barrierAbsorbed:0,
killed:false,
downed:false,
intercepted:false
};
}
if(defender.side==="ally"&&!o.isDot&&!o.isReflect&&Array.isArray(defender.talents)){
const rrTalent=defender.talents.find(t=>t&&t.effect&&t.effect.type==="resistReflect");
if(rrTalent){
const eff=rrTalent.effect;
const roll=o.resistRoll!=null?o.resistRoll:Math.random();
if(roll<(eff.chance||0.25)){
let reflectedDmg=0;
if(attacker&&attacker.alive&&!attacker.downed&&!o.ranged){
const refRaw=Math.max(1,Math.round((defender.atk||25)*(eff.reflectRatio||0.60)));
const refRes=applyDamage(state,defender,attacker,refRaw,{channel:"PHYSICAL",isReflect:true});
reflectedDmg=refRes.dealt||0;
}
return{
dealt:0,
resisted:true,
reflectedDmg,
talentId:rrTalent.id,
killed:false,
downed:false,
intercepted:false
};
}
}
}
const ig=defender.impairment_gauge||{};
const channel=o.channel||"PHYSICAL";
const defCat=getCategoryMod(defender,"DEF");
const resCat=getCategoryMod(defender,"RES");
const rawNum=Number(rawDamage);
let dmg=Math.max(1,Number.isFinite(rawNum)?rawNum:0);
if(channel==="HYBRID"){
const physRatio=clamp((o.damageSplit&&typeof o.damageSplit.physical==="number")?o.damageSplit.physical:0.55,0.1,0.9);
const artsRatio=clamp((o.damageSplit&&typeof o.damageSplit.arts==="number")?o.damageSplit.arts:(1-physRatio),0.1,0.9);
const fractureShred=(defender.fracturedTurns||0)>0?COMBAT_V2_TUNING.HEAVY_BREAK_FRACTURE_DEF_PENALTY:0;
const rawShred=(ig.permDefStacks||0)*0.20+defCat.debuff+fractureShred;
const cappedShred=Math.min(MAX_DEF_SHRED,rawShred);
const defMult=Math.max(1-MAX_DEF_SHRED,1+defCat.buff-cappedShred);
const effDef=Math.round(defender.def*defMult*(o.armorPierce?(1-o.armorPierce):1));
const physPart=Math.max(Math.round(dmg*physRatio*0.12),dmg*physRatio-effDef*physRatio);
const resPenalty=((ig.burstType==="burn"&&ig.burstTurns>0)?25:0)+Math.round(defCat.debuff*50)+Math.round(resCat.debuff*100);
const resBonus=Math.round(defCat.buff*30)+Math.round(resCat.buff*100);
const resCap=defender.artsResCap!=null?defender.artsResCap:95;
const effRes=clamp(defender.res+resBonus-Math.min(55,resPenalty),0,resCap);
const artsPart=Math.max(1,dmg*artsRatio*(1-effRes/100));
dmg=Math.max(1,Math.round(physPart+artsPart));
}else if(channel==="PHYSICAL"){
const fractureShred=(defender.fracturedTurns||0)>0?COMBAT_V2_TUNING.HEAVY_BREAK_FRACTURE_DEF_PENALTY:0;
const rawShred=(ig.permDefStacks||0)*0.20+defCat.debuff+fractureShred;
const cappedShred=Math.min(MAX_DEF_SHRED,rawShred);
const defMult=Math.max(1-MAX_DEF_SHRED,1+defCat.buff-cappedShred);
const effDef=Math.round(defender.def*defMult*(o.armorPierce?(1-o.armorPierce):1));
dmg=Math.max(Math.round(dmg*0.12),dmg-effDef);
}else if(channel==="ARTS_RES"){
const resPenalty=((ig.burstType==="burn"&&ig.burstTurns>0)?25:0)+Math.round(defCat.debuff*50)+Math.round(resCat.debuff*100);
const resBonus=Math.round(defCat.buff*30)+Math.round(resCat.buff*100);
const resCap=defender.artsResCap!=null?defender.artsResCap:95;
const effRes=clamp(defender.res+resBonus-Math.min(55,resPenalty),0,resCap);
dmg=Math.max(1,Math.round(dmg*(1-effRes/100)));
}
if(ig.burstType==="freeze"&&ig.burstTurns>0)dmg=Math.round(dmg*1.25);
if(defender.staggeredTurns>0)dmg=Math.round(dmg*1.35);
let guardBlocked=false;
let guardCutAmount=0;
let guardBroken=false;
if(defender.guardBrokenThisTurn&&!o.isDot){
const breakMult=defender.guardBreakDmgMult!=null?defender.guardBreakDmgMult:COMBAT_V2_TUNING.GUARD_BREAK_DMG_MULT;
dmg=Math.round(dmg*breakMult);
}else if(defender.guarding&&!o.isDot&&!o.ignoreGuard&&channel!=="TRUE"){
const defZone=getFatigueZone(defender);
const windedPen=defZone==="winded"?(COMBAT_V2_TUNING.WINDED_GUARD_CUT_PENALTY*(defender.windedGuardPenaltyMult!=null?defender.windedGuardPenaltyMult:1.0)):0;
const effCut=clamp((defender.guardCut||0.30)-windedPen,0.10,0.85);
const skillDeflect=1-clamp(((defender.skill||35)-20)*0.002,0,0.18);
const windedPosMult=defZone==="winded"?COMBAT_V2_TUNING.WINDED_GUARD_POSTURE_MULT:1.0;
const stability=(defender.loadout&&typeof defender.loadout.guardStability==="number")
?defender.loadout.guardStability
:(COMBAT_V2_TUNING.GUARD_STABILITY_BY_CLASS[defender.guardClass]!=null
?COMBAT_V2_TUNING.GUARD_STABILITY_BY_CLASS[defender.guardClass]
:COMBAT_V2_TUNING.GUARD_STABILITY_BY_CLASS.medium);
const postureTransfer=clamp((1-stability)*(defender.guardPostureMult!=null?defender.guardPostureMult:1.0),0.15,1.0);
guardCutAmount=Math.round(dmg*effCut);
const postureDrain=Math.max(4,Math.round(guardCutAmount*postureTransfer*windedPosMult*skillDeflect));
const prevPosture=defender.posture||0;
defender.posture=Math.max(0,prevPosture-postureDrain);
guardBlocked=true;
if(defender.posture<=0){
guardBroken=true;
defender.guarding=false;
defender.guardBrokenThisTurn=true;
defender._guardBreakPendingReset=true;
const bleedThrough=Math.max(0,postureDrain-prevPosture);
dmg=Math.max(1,dmg-guardCutAmount+bleedThrough);
}else{
dmg=Math.max(1,dmg-guardCutAmount);
}
}
const isCcStaggered=(defender.staggeredTurns>0)||(defender.discrete_statuses&&((defender.discrete_statuses.stun||0)>0||(defender.discrete_statuses.frozen||0)>0));
if(defender.side==="enemy"&&isCcStaggered){
const stagBonus=_getSquadStaggerDmgBonus(state);
if(stagBonus>0)dmg=Math.round(dmg*(1+stagBonus));
}
if(defender.side==="enemy"&&!o.isDot&&state&&Array.isArray(state.allies)){
const karlanHolder=state.allies.find(a=>a&&a.alive&&!a.downed&&a._passiveTags&&a._passiveTags.KARLAN_CHIME);
if(karlanHolder){
const km=karlanHolder._passiveMods||{};
if((defender.hp/Math.max(1,defender.maxHp))<(km.fragileHpThreshold||0.40)){
dmg=Math.round(dmg*(1+(km.lowHpFragileRatio||0.20)));
}
}
}
const dpm=defender._passiveMods||{};
const dpt=defender._passiveTags||{};
if(defender.side==="ally"&&!o.isDot){
defender._wasAttackedThisTurn=true;
if(dpm.firstTurnDmgMult&&dpm.firstTurnDmgMult<1&&state&&state.round===1&&!defender._firstTurnHitAbsorbed){
defender._firstTurnHitAbsorbed=true;
dmg=Math.round(dmg*dpm.firstTurnDmgMult);
}
if(dpm.hpDamageMult&&dpm.hpDamageMult<1)dmg=Math.round(dmg*dpm.hpDamageMult);
if(dpm.guardBreakDmgMult&&dpm.guardBreakDmgMult<1&&defender.guardBrokenThisTurn)dmg=Math.round(dmg*dpm.guardBreakDmgMult);
}
if(defender.markedTurns>0&&!o.isDot&&(!attacker||attacker.side!==defender.side))dmg=Math.round(dmg*1.30);
const targetWasFullHp=defender.hp>=defender.maxHp;
const computedDmg=Math.max(1,Math.round(dmg));
let barrierAbsorbed=0;
let dealt=computedDmg;
if((defender.barrier||0)>0&&!o.ignoreBarrier){
barrierAbsorbed=Math.min(defender.barrier,dealt);
defender.barrier-=barrierAbsorbed;
dealt-=barrierAbsorbed;
}
defender.totalDamageTaken=(defender.totalDamageTaken||0)+dealt;
if(defender.side==="ally"&&!o.isDot&&!o.isReflect&&state&&typeof state.tp==="number"){
if(Array.isArray(defender.talents)){
const tpTalent=defender.talents.find(t=>t&&t.effect&&t.effect.type==="onDamagedTp");
if(tpTalent){
defender._talentState=defender._talentState||{};
if(defender._talentState.lastDamagedTpRound!==state.round){
defender._talentState.lastDamagedTpRound=state.round;
state.tp=clamp(state.tp+(tpTalent.effect.amount||1),0,state.tpMax);
}
}
}
if((dpt.TACTICAL_ARC_DEFENSE||dpm.tacticalArcTp>0)&&(defender.guarding||defender.row==="front")){
const maxPerTurn=dpm.maxTpPerTurn||2;
const used=defender._tacticalArcTpThisTurn||0;
if(used<maxPerTurn){
const gain=Math.min(dpm.tacticalArcTp||1,maxPerTurn-used);
defender._tacticalArcTpThisTurn=used+gain;
state.tp=clamp(state.tp+gain,0,state.tpMax);
}
}
}
let reflectedDmg=0;
if(defender.side==="ally"&&!o.isDot&&!o.isReflect&&(!o.ranged||dpm.rangedGuardCapable)&&attacker&&attacker.alive&&!attacker.downed){
if(!o.ranged&&Array.isArray(defender.talents)){
const rrTalent=defender.talents.find(t=>t&&t.effect&&t.effect.type==="resistReflect"&&t.effect.reflectRatio>0);
if(rrTalent){
const refRaw=Math.max(1,Math.round((defender.atk||25)*rrTalent.effect.reflectRatio));
const refRes=applyDamage(state,defender,attacker,refRaw,{channel:"PHYSICAL",isReflect:true});
reflectedDmg+=refRes.dealt||0;
}
}
if(defender.guarding&&!dpm.disableGuardReflect&&(dpt.REFLECTIVE_BULWARK||dpm.guardReflectRatio>0||dpm.guardReflectPct>0)){
const refRatio=Math.max(dpm.guardReflectRatio||0,dpm.guardReflectPct||0,dpt.REFLECTIVE_BULWARK?0.25:0);
const refRaw=Math.max(1,Math.round(computedDmg*refRatio));
const refCh=dpm.guardReflectArts?"ARTS_RES":"PHYSICAL";
const refRes=applyDamage(state,defender,attacker,refRaw,{channel:refCh,isReflect:true});
reflectedDmg+=refRes.dealt||0;
if(attacker.alive&&!attacker.downed&&dpm.guardReflectPosture>0&&typeof attacker.posture==="number"){
attacker.posture=Math.max(0,attacker.posture-Math.round(dpm.guardReflectPosture));
}
}
}
if(dealt<=0){
const res={dealt:0,rawDealt:computedDmg,barrierAbsorbed,barrierLeft:defender.barrier||0,reflectedDmg,killed:false,downed:false,intercepted:false};
if(!o.isTalentFollowup&&!o.isReflect&&!o.isBoom)applyOnHitTalents(state,attacker,defender,res);
return res;
}
if(defender.hp-dealt<=0){
if(state&&state.hooks&&Array.isArray(state.hooks.onLethalIntercept)){
for(const fn of state.hooks.onLethalIntercept){
const intercept=fn(state,{attacker,defender,incomingDamage:dealt});
if(intercept&&intercept.prevented){
defender.hp=Math.max(1,intercept.newHp||1);
return{dealt,barrierAbsorbed,reflectedDmg,killed:false,downed:false,intercepted:true,mode:intercept.mode||"CHEAT_DEATH"};
}
}
}
if(Array.isArray(defender._activeSkillBuffs)&&defender._activeSkillBuffs.some(b=>b&&b.undying&&(typeof b.turns!=="number"||b.turns>0))){
defender.hp=1;
return{dealt,barrierAbsorbed,reflectedDmg,killed:false,downed:false,intercepted:true,mode:"ABYSSAL_UNDYING"};
}
const defibLethal=_checkLowHpDefibTalent(defender,defender.hp-dealt);
if(defibLethal){
return{dealt,barrierAbsorbed,reflectedDmg,killed:false,downed:false,intercepted:true,mode:"TALENT_DEFIB",defib:defibLethal};
}
if((defender._dollkeeperCharges||0)>0&&!defender._inSubstituteForm&&!o.instantPermadeath){
defender._dollkeeperCharges-=1;
defender._inSubstituteForm=true;
defender._substituteTurns=Math.max(1,Math.round(dpm.dollkeeperSubstituteTurns||2));
defender.hp=Math.max(1,Math.round((defender.maxHp||100)*0.50));
cleanseImpairment(defender,50);
grantBarrier(defender,Math.round((defender.maxHp||100)*0.10),defender);
return{dealt,barrierAbsorbed,reflectedDmg,killed:false,downed:false,intercepted:true,mode:"DOLLKEEPER_SUBSTITUTE"};
}
if(dpm.gutsHpPct>0&&!defender._gutsTriggered&&!o.instantPermadeath){
defender._gutsTriggered=true;
defender.hp=Math.max(1,Math.round((defender.maxHp||100)*clamp(dpm.gutsHpPct*0.4,0.10,0.25)));
return{dealt,barrierAbsorbed,reflectedDmg,killed:false,downed:false,intercepted:true,mode:"GUTS"};
}
defender.hp=0;
defender.alive=false;
if(defender.isDummy){
const boomResults=_detonateDummyBoom(state,defender,attacker);
return{dealt,barrierAbsorbed,killed:true,downed:false,isDummyDestroyed:true,boomResults,intercepted:false};
}
if(defender.side==="ally"&&!o.instantPermadeath){
defender.downed=true;
defender.koCountdown=KO_BLEEDOUT_TURNS;
return{dealt,barrierAbsorbed,reflectedDmg,killed:true,downed:true,koCountdown:KO_BLEEDOUT_TURNS,intercepted:false};
}
let tpRefunded=0;
if(defender.side==="enemy"&&o.tpOnKill>0&&state&&typeof state.tp==="number"){
const beforeTp=state.tp;
state.tp=clamp(state.tp+o.tpOnKill,0,state.tpMax);
tpRefunded=state.tp-beforeTp;
}
if(defender.side==="enemy"&&attacker&&attacker.alive&&!attacker.downed&&attacker._passiveMods&&attacker._passiveMods.killStaRefund>0){
attacker.stamina=clamp((attacker.stamina||0)+Math.round(attacker._passiveMods.killStaRefund),0,attacker.staminaMax||100);
}
const killRes={dealt,barrierAbsorbed,reflectedDmg,killed:true,downed:false,intercepted:false,tpRefunded,isTalentFollowup:!!o.isTalentFollowup,channel,ranged:!!o.ranged,targetWasFullHp};
if(!o.isTalentFollowup&&!o.isReflect&&!o.isBoom){
const hitT=applyOnHitTalents(state,attacker,defender,killRes);
if(hitT.triggered.length)killRes.talentTriggers=hitT.triggered;
}
return killRes;
}
defender.hp-=dealt;
const defibPost=_checkLowHpDefibTalent(defender,defender.hp);
const res={
dealt,
barrierAbsorbed,
barrierLeft:defender.barrier||0,
guardBlocked,
guardCutAmount,
guardBroken,
reflectedDmg,
killed:false,
downed:false,
intercepted:false,
defib:defibPost||null,
isTalentFollowup:!!o.isTalentFollowup,
channel,
ranged:!!o.ranged,
targetWasFullHp
};
if(!o.isTalentFollowup&&!o.isReflect&&!o.isBoom){
const hitT=applyOnHitTalents(state,attacker,defender,res);
if(hitT.triggered.length)res.talentTriggers=hitT.triggered;
}
return res;
}
function resolveAttack(state,attacker,defender,skillOpts){
const sk=skillOpts||{};
if(!canTargetRow(state,attacker,defender,sk)){
return{ok:false,reason:"target_out_of_row_or_air"};
}
if(sk.useMultiAp){
const apRes=spendAp(attacker,sk.apCost!=null?sk.apCost:1,sk.staCost||0);
if(!apRes.ok)return apRes;
}else{
const actionKind=sk.isOffhand?"bonus":(sk.actionKind||"main");
if(!sk.freeAction&&!spendAction(attacker,actionKind,sk.actionId||(sk.isOffhand?"offhand_attack":"main_attack"))){
return{ok:false,reason:`no_${actionKind}_action`};
}
}
let quickDrawTriggered=false;
let quickDrawSurprise=false;
if(sk.isQuickDraw){
quickDrawTriggered=true;
if(attacker.loadout&&attacker.loadout.offhandHolstered){
toggleGripOrHolster(attacker,{free:true});
}else if(attacker.loadout&&attacker.loadout.canToggleGrip&&attacker.loadout.mode!=="versatile_2h"){
toggleGripOrHolster(attacker,{free:true});
}
if(defender&&!defender._surprisedByQuickDraw){
defender._surprisedByQuickDraw=true;
quickDrawSurprise=true;
}
}
const dpm=defender._passiveMods||{};
const apm=attacker._passiveMods||{};
const apt=attacker._passiveTags||{};
if(apm.noAttackAllowed&&!sk.isTalentFollowup){
const allyTeam=(attacker.side==="enemy"?(state&&state.enemies):(state&&state.allies))||[attacker];
const liveA=allyTeam.filter(a=>a&&a.alive&&!a.downed&&!a.isDummy);
const basePow=Math.max(attacker.artsAtk||0,attacker.atk||35);
const ariaHeal=Math.max(10,Math.round(basePow*0.42*(apm.healPowerMult||1.0)));
const selfMult=apm.selfHealBonusMult||1.0;
const staAura=Math.max(0,Math.round(apm.teamStaRegenAura||8));
const atkVal=apm.bardAuraAtkBuff||0.22;
const defVal=apm.bardAuraDefBuff||0.20;
let totalHealed=0;
liveA.forEach(a=>{
const amt=a.id===attacker.id?Math.round(ariaHeal*selfMult):ariaHeal;
const prevHp=a.hp;
a.hp=clamp(a.hp+amt,1,a.maxHp||100);
if(a.hp>prevHp){
totalHealed+=(a.hp-prevHp);
applyHealPassives(state,attacker,a,a.hp-prevHp);
}
if(staAura>0&&a.staminaMax>0){
a.stamina=clamp((a.stamina||0)+staAura,0,a.staminaMax);
}
applyCategorizedBuff(a,"buff","ATK",atkVal,2,attacker);
applyCategorizedBuff(a,"buff","DEF",defVal,2,attacker);
});
return{ok:true,dealt:0,bardSupport:true,isAuraHeal:true,healed:totalHealed,staRestored:staAura};
}
if(apm.noBasicAttack&&!sk.isSpecialAttack&&!sk.isTalentFollowup){
applyCategorizedBuff(attacker,"buff","DEF",0.25,1,attacker);
applyCategorizedBuff(attacker,"buff","RES",0.25,1,attacker);
grantBarrier(attacker,Math.round((attacker.maxHp||100)*0.12),attacker);
const staGain=Math.max(0,Math.round(apm.channelStaRestore||0));
if(staGain>0&&attacker.staminaMax>0){
attacker.stamina=clamp((attacker.stamina||0)+staGain,0,attacker.staminaMax);
}
attacker._phalanxCharge=Math.min(2,(attacker._phalanxCharge||0)+1);
return{ok:true,dealt:0,phalanxChannel:true,staRestored:staGain,phalanxCharge:attacker._phalanxCharge};
}
if(attacker.side==="enemy"&&defender.side==="ally"&&state&&state.hazards&&Array.isArray(state.hazards.ally)){
const trapIdx=state.hazards.ally.findIndex(h=>h&&h.type==="trap"&&(h.turns==null||h.turns>0));
if(trapIdx>=0){
const trap=state.hazards.ally.splice(trapIdx,1)[0];
const trapOwner=(state.allies||[]).find(a=>a&&a.id===trap.ownerId)||defender;
applyDamage(state,trapOwner,attacker,Math.max(10,trap.dmg||30),{channel:"PHYSICAL",ranged:true,postureDmg:18,isTalentFollowup:true});
if(attacker.alive&&!attacker.downed){
attacker.discrete_statuses=attacker.discrete_statuses||{};
attacker.discrete_statuses.bind=Math.max(attacker.discrete_statuses.bind||0,trap.bindTurns||1);
const tShred=(trapOwner&&trapOwner._passiveMods&&trapOwner._passiveMods.trapDefShred)?trapOwner._passiveMods.trapDefShred:0;
if(tShred>0)applyCategorizedBuff(attacker,"debuff","DEF",tShred,2,trapOwner);
}
if(!attacker.alive||attacker.downed){
return{ok:true,dealt:0,trapSprung:true,attackerKilledByTrap:true};
}
}
}
const effRanged=!!sk.ranged||!!(attacker.altitude==="air"&&apm.airborneHighGround);
const evaCat=getCategoryMod(defender,"EVA");
const windedEvaMult=getFatigueZone(defender)==="winded"
?(COMBAT_V2_TUNING.WINDED_EVA_MULT+(1-COMBAT_V2_TUNING.WINDED_EVA_MULT)*(1-(defender.windedEvasionPenaltyMult!=null?defender.windedEvasionPenaltyMult:1.0)))
:1.0;
const loadoutEva=(defender.loadout&&typeof defender.loadout.evaMod==="number")?defender.loadout.evaMod:0;
const airHgEva=(defender.altitude==="air"&&dpm.airborneHighGround)?0.10:0;
const pasEva=(dpm.evasionBonus||0)+((state&&state.round===1&&dpm.firstTurnEvasion)?dpm.firstTurnEvasion:0)+airHgEva;
const mobEva=(defender.staggeredTurns>0||sk.sureHit)?0:clamp((((defender.mob||35)-COMBAT_V2_TUNING.MOB_EVA_BASE_STAT)*COMBAT_V2_TUNING.MOB_EVA_PER_PT+evaCat.net+loadoutEva+pasEva)*windedEvaMult,0,COMBAT_V2_TUNING.MOB_EVA_CAP);
const loadoutAccBonus=attacker.loadout
?(sk.isOffhand?(attacker.loadout.offhandAccBonus||0):(effRanged?(attacker.loadout.rangedAccBonus||0):0))
:0;
const airHgAcc=(attacker.altitude==="air"&&apm.airborneHighGround)?0.10:0;
const pasAccBonus=((attacker.row==="back"&&apm.backRowAccBonus)?apm.backRowAccBonus:0)+airHgAcc;
const surpriseAccBonus=quickDrawSurprise?0.15:0;
const accCat=getCategoryMod(attacker,"ACC");
const baseHit=defender.staggeredTurns>0?1.0:((sk.isOffhand?0.72:(sk.accuracy||0.95))+loadoutAccBonus+surpriseAccBonus+pasAccBonus+(accCat?accCat.net:0));
const hitChance=clamp(baseHit-mobEva,0.35,1.0);
const roll=sk.fixedRoll!=null?sk.fixedRoll:Math.random();
if(roll>hitChance){
if(dpm.riposteCritBonus>0)defender._riposteReady=true;
return{ok:true,missed:true,evaded:mobEva>0,dealt:0,quickDrawTriggered,quickDrawSurprise};
}
let clash="neutral";
let postureDmg=Math.round((sk.postureDmg||18)*(sk.postureMult||1.0));
if(quickDrawSurprise){
postureDmg=Math.round(postureDmg*(sk.surprisePostureMult||1.45));
if(defender.alive&&!defender.downed){
defender.markedTurns=Math.max(defender.markedTurns||0,1);
if(defender.channelStance)defender.channelStance=null;
}
}
const atkStyle=sk.clashStyle||"light";
const defStyle=(defender.intent&&defender.intent.type)||null;
if(COUNTER_TRIANGLE[atkStyle]&&defStyle&&COUNTER_TRIANGLE[defStyle]){
if(COUNTER_TRIANGLE[atkStyle].beats===defStyle){
clash="win";
postureDmg+=COUNTER_TRIANGLE[atkStyle].postureBonus;
}else if(COUNTER_TRIANGLE[atkStyle].losesTo===defStyle){
clash="lose";
postureDmg=Math.round(postureDmg*0.5);
}
}
const exposedHit=isUnitExposed(state,defender,sk);
if(exposedHit&&postureDmg>0){
postureDmg=Math.round(postureDmg*1.25);
}
if(defender.markedTurns>0&&postureDmg>0&&attacker.side!==defender.side){
postureDmg=Math.round(postureDmg*1.25);
}
if(defender.guarding&&postureDmg>0){
const dirPosMult=(defender.loadout&&typeof defender.loadout.directPostureMult==="number")
?defender.loadout.directPostureMult
:(COMBAT_V2_TUNING.DIRECT_POSTURE_MULT_BY_CLASS[defender.guardClass]!=null
?COMBAT_V2_TUNING.DIRECT_POSTURE_MULT_BY_CLASS[defender.guardClass]
:1.0);
if(dirPosMult<1.0)postureDmg=Math.max(2,Math.round(postureDmg*dirPosMult));
}
const effChannel=sk.channel||attacker.mitigation_channel||"PHYSICAL";
const isArtsCh=effChannel==="ARTS_RES"||effChannel==="ARTS";
const atkCat=getCategoryMod(attacker,isArtsCh?"ARTS":"ATK");
const atkBuffMult=clamp(1+atkCat.net,0.45,2.0);
const atkEnfeeble=((attacker.impairment_gauge.burstType==="necrosis"&&attacker.impairment_gauge.burstTurns>0)?0.70:1.0)
*((attacker.fracturedTurns||0)>0?(1-COMBAT_V2_TUNING.HEAVY_BREAK_FRACTURE_ATK_PENALTY):1.0);
const defenderBrokenBefore=(defender.staggeredTurns>0)||!!defender.guardBrokenThisTurn;
const lightBreakExploit=defenderBrokenBefore&&attacker.weaponWeight==="light";
const loadoutCrit=(attacker.loadout&&typeof attacker.loadout.critBonus==="number")?attacker.loadout.critBonus:0;
let pasCrit=0;
let pasPierce=0;
let pasDmgMult=1.0;
let thermiteProcced=false;
if(attacker._riposteReady&&apm.riposteCritBonus>0){
pasCrit+=apm.riposteCritBonus;
attacker._riposteReady=false;
}
const isFirstAttackThisTurn=!attacker._firstStrikeUsedThisTurn;
if(isFirstAttackThisTurn&&apm.firstStrikeCritBonus>0){
pasCrit+=apm.firstStrikeCritBonus;
if(apm.firstStrikePostureMult>1)postureDmg=Math.round(postureDmg*apm.firstStrikePostureMult);
}
if(isFirstAttackThisTurn&&sk.ranged){
if(apm.steadyAimCrit>0)pasCrit+=apm.steadyAimCrit;
if(apm.steadyAimDmgMult>1)pasDmgMult*=apm.steadyAimDmgMult;
}
attacker._firstStrikeUsedThisTurn=true;
attacker._attacksThisTurn=(attacker._attacksThisTurn||0)+1;
if(apm.postureDmgMult>1)postureDmg=Math.round(postureDmg*apm.postureDmgMult);
if(apm.heavyDefIgnore>0&&((defender.weight||2)>=4||defender.isBoss))pasPierce+=apm.heavyDefIgnore;
if(apm.ammoPierceRatio>0&&effRanged)pasPierce+=apm.ammoPierceRatio;
if(apm.armorPierceBonus>0)pasPierce+=apm.armorPierceBonus;
if(apm.chargeDefIgnore>0&&state&&state.round===1){
pasPierce+=apm.chargeDefIgnore;
if(apm.chargePostureMult>1)postureDmg=Math.round(postureDmg*apm.chargePostureMult);
}
if((apt.THERMITE_GAMBLE||apm.thermiteProcChance>0)&&!isArtsCh){
const tRoll=sk.fixedThermiteRoll!=null?sk.fixedThermiteRoll:Math.random();
if(tRoll<(apm.thermiteProcChance||0.25)){
thermiteProcced=true;
pasPierce=Math.max(pasPierce,apm.thermiteDefIgnore||0.65);
applyCategorizedBuff(attacker,"debuff","DEF",apm.selfDefPenalty||0.20,1);
}
}
if(apm.executeDmgMult>1&&((defender.hp||0)/Math.max(1,defender.maxHp||100))<(apm.executeThreshold||0.40)){
pasDmgMult*=apm.executeDmgMult;
}
if(apm.executeBonus>0&&((defender.hp||0)/Math.max(1,defender.maxHp||100))<0.40){
pasDmgMult*=(1+apm.executeBonus);
}
if(apm.maxAtkBonus>0&&((attacker.hp||0)/Math.max(1,attacker.maxHp||100))<0.50){
const missingRatio=clamp((0.50-((attacker.hp||0)/Math.max(1,attacker.maxHp||100)))/0.50,0,1);
pasDmgMult*=(1+apm.maxAtkBonus*(0.4+0.6*missingRatio));
}
if(apm.lowHpDmgScale>0){
const missingHpRatio=clamp(1-((attacker.hp||0)/Math.max(1,attacker.maxHp||100)),0,0.85);
pasDmgMult*=(1+apm.lowHpDmgScale*missingHpRatio);
}
if(apm.barrierActiveAtkBonus>0&&(attacker.barrier||0)>0){
pasDmgMult*=(1+apm.barrierActiveAtkBonus);
}
if(apm.antiAirDmgMult>1&&defender.altitude==="air"){
pasDmgMult*=apm.antiAirDmgMult;
}
if(apm.analyzedDmgBonus>0&&((defender.markedTurns||0)>0||(defender.intent&&defender.intent.revealed))){
pasDmgMult*=(1+apm.analyzedDmgBonus);
}
if(apm.engagedBonusDmg>0&&attacker.row==="front"&&defender.row==="front"){
pasDmgMult*=(1+apm.engagedBonusDmg);
}
if(apm.droneRampPct>0&&!sk.isTalentFollowup&&!sk.isSplash){
if(attacker._droneTargetId===defender.id){
attacker._droneStacks=Math.min(3,(attacker._droneStacks||0)+1);
}else{
attacker._droneTargetId=defender.id;
attacker._droneStacks=0;
}
if(attacker._droneStacks>0)pasDmgMult*=(1+apm.droneRampPct*attacker._droneStacks);
}
if(isArtsCh&&apm.artsDmgMult>1)pasDmgMult*=apm.artsDmgMult;
if(!isArtsCh&&apm.physDmgMult>1)pasDmgMult*=apm.physDmgMult;
if(attacker.altitude==="air"&&apm.airborneDmgBonus>0)pasDmgMult*=(1+apm.airborneDmgBonus);
if(isArtsCh&&sk.isSpecialAttack&&(attacker._phalanxCharge||0)>0){
pasDmgMult*=(1+(apm.channelChargeBonus||0.15)*attacker._phalanxCharge);
attacker._phalanxCharge=0;
}
if(isArtsCh&&attacker._talentState&&attacker._talentState.nextArtsBoost>1){
pasDmgMult*=attacker._talentState.nextArtsBoost;
attacker._talentState.nextArtsBoost=1;
}
if(isArtsCh&&attacker._talentState&&attacker._talentState.bankedCharges>0){
pasDmgMult*=(1+0.25*attacker._talentState.bankedCharges);
attacker._talentState.bankedCharges=0;
}
if(apm.ammoSystem&&!sk.isTalentFollowup){
if((attacker.ammo||0)>0){
attacker.ammo=Math.max(0,(attacker.ammo||0)-1);
pasDmgMult*=(apm.loadedDmgMult||1.2);
}else{
pasDmgMult*=0.85;
}
}
if(apm.liberatorChargeAp&&(attacker._liberatorCharges||0)>0&&!sk.isTalentFollowup){
pasDmgMult*=(1+0.25*attacker._liberatorCharges);
attacker._liberatorCharges=sk.isSpecialAttack?0:Math.max(0,attacker._liberatorCharges-1);
}
const merchantCrit=(apm.merchantOverdriveMode&&(attacker._merchantOverdriveActive||(attacker._merchantOverdriveTurns||0)>0))?0.10:0;
const effCritBonus=(sk.critBonus||0)+(attacker.combatCritBonus||0)+loadoutCrit+pasCrit+merchantCrit+(lightBreakExploit?COMBAT_V2_TUNING.LIGHT_BREAK_CRIT_BONUS:0);
const effArmorPierce=clamp((sk.armorPierce||0)+pasPierce+(lightBreakExploit?COMBAT_V2_TUNING.LIGHT_BREAK_ARMOR_PIERCE:0),0,0.85);
const critRate=sk.allowCrit?clamp(0.05+effStat(attacker.skill||35)*0.004+effCritBonus,0,0.85):0;
const isCrit=critRate>0&&((sk.fixedCritRoll!=null?sk.fixedCritRoll:Math.random())<critRate);
if(isCrit&&apm.critStaGain>0){
attacker.stamina=clamp((attacker.stamina||0)+Math.round(apm.critStaGain),0,attacker.staminaMax||100);
}
const critMult=isCrit?COMBAT_V2_TUNING.CRIT_MULT:1.0;
const drawBonusMult=attacker._drawFirstHitBonus?(1+attacker._drawFirstHitBonus):1.0;
if(attacker._drawFirstHitBonus)attacker._drawFirstHitBonus=0;
const loadoutDmgMult=attacker.loadout
?(sk.isOffhand?(attacker.loadout.offhandDmgMult||1.0):(attacker.loadout.mainDmgMult||1.0))
:1.0;
const baseDmg=attacker.atk*critMult*atkBuffMult*atkEnfeeble*loadoutDmgMult*drawBonusMult*pasDmgMult*(sk.powerMult||1.0)*(sk.isOffhand?0.65:1.0)*(clash==="win"?1.2:1.0)*(exposedHit?1.15:1.0);
const dmgRes=applyDamage(state,attacker,defender,baseDmg,{
channel:effChannel,
armorPierce:effArmorPierce,
tpOnKill:sk.tpOnKill||0,
ranged:!!sk.ranged,
isTalentFollowup:!!sk.isTalentFollowup
});
if(!sk.isTalentFollowup&&!sk.isSplash&&dmgRes&&dmgRes.dealt>0){
if(apm.resShredOnHit>0&&defender.alive&&!defender.downed){
applyCategorizedBuff(defender,"debuff","RES",clamp(apm.resShredOnHit/100,0.05,0.35),2,attacker);
}
if(apm.revealOnHit&&defender.intent&&!defender.intent.revealed){
defender.intent.revealed=true;
defender.intent.display=defender.intent.type;
}
let selfFixedHeal=0;
if(apm.fixedHealOnHit>0)selfFixedHeal+=Math.round(apm.fixedHealOnHit);
if(apm.fixedHealPerTarget>0)selfFixedHeal+=Math.round(apm.fixedHealPerTarget);
if(apm.basicAttackFixedHeal>0&&!sk.isSpecialAttack)selfFixedHeal+=Math.round(apm.basicAttackFixedHeal);
if(selfFixedHeal>0&&attacker.alive&&!attacker.downed){
attacker.hp=clamp((attacker.hp||1)+selfFixedHeal,1,attacker.maxHp||100);
}
const allyHealRatio=Math.max(apm.basicAttackHealAllyPct||0,apm.dmgToAllyHealPct||0);
if(allyHealRatio>0&&state){
const allyTeam=(attacker.side==="enemy"?state.enemies:state.allies)||[];
const injured=allyTeam.filter(a=>a&&a.alive&&!a.downed&&a.hp<a.maxHp&&(a.id===attacker.id||!(a.noAllyHeal||(a._passiveMods&&a._passiveMods.noAllyHeal))))
.sort((a,b)=>(a.hp/Math.max(1,a.maxHp))-(b.hp/Math.max(1,b.maxHp)))[0];
if(injured){
const hAmt=Math.max(1,Math.round(dmgRes.dealt*allyHealRatio));
const prevHp=injured.hp;
injured.hp=clamp(injured.hp+hAmt,1,injured.maxHp||100);
if(injured.hp>prevHp)applyHealPassives(state,attacker,injured,injured.hp-prevHp);
}
}
if(apm.aftershockPct>0&&defender.alive&&!defender.downed){
const asRaw=Math.max(1,Math.round(baseDmg*apm.aftershockPct));
applyDamage(state,attacker,defender,asRaw,{channel:effChannel,armorPierce:effArmorPierce,ranged:effRanged,isTalentFollowup:true,isSplash:true});
}
if(apm.closeRangeDoubleHit>0&&defender.alive&&!defender.downed){
const isCloseRange=(attacker.row==="front"&&defender.row==="front")||(sk.distance!=null&&sk.distance<=140);
if(isCloseRange){
const retRaw=Math.max(1,Math.round(baseDmg*apm.closeRangeDoubleHit));
applyDamage(state,attacker,defender,retRaw,{channel:effChannel,armorPierce:effArmorPierce,ranged:effRanged,isTalentFollowup:true,isSplash:true});
}
}
if(apm.splashDmgPct>0&&state){
const defTeam=(defender.side==="ally"?state.allies:state.enemies)||[];
const sameRow=defTeam.filter(e=>e&&e.id!==defender.id&&e.alive&&!e.downed&&e.row===defender.row);
const splashPool=sameRow.length?sameRow:defTeam.filter(e=>e&&e.id!==defender.id&&e.alive&&!e.downed);
const spRaw=Math.max(1,Math.round(baseDmg*apm.splashDmgPct));
splashPool.slice(0,2).forEach(t=>{
applyDamage(state,attacker,t,spRaw,{channel:effChannel,armorPierce:effArmorPierce,ranged:effRanged,isTalentFollowup:true,isSplash:true});
});
}
if(apm.chainJumpTargets>0&&state){
const defTeam=(defender.side==="ally"?state.allies:state.enemies)||[];
const jumpPool=defTeam.filter(e=>e&&e.id!==defender.id&&e.alive&&!e.downed);
const jumps=Math.min(Math.round(apm.chainJumpTargets),jumpPool.length);
for(let ji=0;ji<jumps;ji++){
const jumpMult=Math.max(0.35,0.70-ji*0.15);
const jRaw=Math.max(1,Math.round(baseDmg*jumpMult));
applyDamage(state,attacker,jumpPool[ji],jRaw,{channel:effChannel,armorPierce:effArmorPierce,ranged:effRanged,isTalentFollowup:true,isSplash:true});
}
}
}
let doubleTapRes=null;
if(sk.ranged&&!sk.isTalentFollowup&&(apt.RESERVE_DOUBLETAP||apm.doubleTapChance>0)&&defender.alive&&!defender.downed){
const dtRoll=sk.fixedDoubleTapRoll!=null?sk.fixedDoubleTapRoll:Math.random();
if(dtRoll<(apm.doubleTapChance||0.25)){
doubleTapRes=resolveAttack(state,attacker,defender,{
freeAction:true,
ranged:true,
allowCrit:true,
critBonus:(sk.critBonus||0)+(apm.doubleTapCritBonus||0.15),
powerMult:(sk.powerMult||1.0)*0.85,
channel:effChannel,
isTalentFollowup:true,
fixedRoll:0.01
});
}
}
let staggeredNow=false;
let guardBrokenFinal=!!dmgRes.guardBroken;
if(defender.alive&&!defender.downed&&postureDmg>0&&(defender.ccToleranceTurns||0)<=0&&!guardBrokenFinal&&!defender.guardBrokenThisTurn){
const wasGuarding=!!defender.guarding;
defender.posture=Math.max(0,defender.posture-postureDmg);
if(defender.posture===0&&defender.staggeredTurns===0){
if(wasGuarding){
guardBrokenFinal=true;
defender.guarding=false;
defender.guardBrokenThisTurn=true;
defender._guardBreakPendingReset=true;
}else{
defender.staggeredTurns=1;
defender.ccBreakCount=(defender.ccBreakCount||0)+1;
if(defender.isBoss||defender.tier==="elite"){
defender.postureMax=Math.round((defender.basePostureMax||defender.postureMax)*(1+0.35*defender.ccBreakCount));
}
defender.posture=defender.postureMax;
if(defender.intent){
defender.intent.interrupted=true;
defender.intent.type="staggered_skip";
}
staggeredNow=true;
}
}
}
let breakPunish=lightBreakExploit?{weight:"light",armorPierceBonus:COMBAT_V2_TUNING.LIGHT_BREAK_ARMOR_PIERCE,critBonus:COMBAT_V2_TUNING.LIGHT_BREAK_CRIT_BONUS}:null;
const triggeredBreakNow=staggeredNow||(guardBrokenFinal&&!defenderBrokenBefore);
if(triggeredBreakNow&&attacker.alive&&!attacker.downed){
if(attacker.weaponWeight==="medium"){
const prevSta=attacker.stamina||0;
attacker.stamina=clamp(prevSta+COMBAT_V2_TUNING.MEDIUM_BREAK_STA_REFUND,0,attacker.staminaMax||100);
let tpGained=0;
if(state&&typeof state.tp==="number"&&attacker.side==="ally"){
const prevTp=state.tp;
state.tp=clamp(state.tp+COMBAT_V2_TUNING.MEDIUM_BREAK_TP_REFUND,0,state.tpMax);
tpGained=state.tp-prevTp;
}
breakPunish={weight:"medium",staGained:attacker.stamina-prevSta,tpGained};
}else if(attacker.weaponWeight==="heavy"&&defender.alive&&!defender.downed){
defender.fracturedTurns=Math.max(defender.fracturedTurns||0,COMBAT_V2_TUNING.HEAVY_BREAK_FRACTURE_TURNS);
breakPunish={weight:"heavy",fracturedTurns:defender.fracturedTurns};
}
}
let lifestealHealed=0;
if(sk.lifestealPct>0&&dmgRes.dealt>0&&attacker.alive&&!attacker.downed){
lifestealHealed=Math.max(1,Math.round(dmgRes.dealt*sk.lifestealPct));
attacker.hp=Math.min(attacker.maxHp,attacker.hp+lifestealHealed);
}
let shieldReflectDmg=0;
if(defender.alive&&!defender.downed&&defender.guarding&&!guardBrokenFinal&&!sk.ranged&&attacker.alive&&!attacker.downed){
const dClass=(defender.loadout&&defender.loadout.guardClass)||defender.guardClass;
const dMode=defender.loadout&&defender.loadout.mode;
if(dClass==="shield"||dClass==="shield_medium"){
const refScale=dMode==="shield_only"?0.65:(dClass==="shield"?0.45:0.30);
const refPos=dMode==="shield_only"?12:(dClass==="shield"?8:5);
shieldReflectDmg=Math.max(4,Math.round((defender.def||18)*refScale));
attacker.hp=Math.max(0,attacker.hp-shieldReflectDmg);
if(attacker.hp===0)attacker.alive=false;
if(attacker.alive&&typeof attacker.posture==="number"){
attacker.posture=Math.max(0,attacker.posture-refPos);
}
}
}
let impRes=null;
if(defender.alive&&!defender.downed&&sk.impairmentType&&sk.impairmentAmount>0){
const effImpAmt=quickDrawSurprise?Math.round(sk.impairmentAmount*(sk.surpriseStatusMult||1.30)):sk.impairmentAmount;
impRes=applyImpairment(state,attacker,defender,sk.impairmentType,effImpAmt);
}
return{
ok:true,
quickDrawTriggered,
quickDrawSurprise,
lifestealHealed,
shieldReflectDmg,
thermiteProcced,
doubleTapRes,
missed:false,
crit:isCrit,
clash,
exposedHit,
dealt:dmgRes.dealt,
shieldBlocked:!!dmgRes.shieldBlocked,
guardBlocked:!!dmgRes.guardBlocked,
guardCutAmount:dmgRes.guardCutAmount||0,
guardBroken:guardBrokenFinal,
breakPunish,
barrierAbsorbed:dmgRes.barrierAbsorbed||0,
resisted:!!dmgRes.resisted,
reflectedDmg:dmgRes.reflectedDmg||0,
killed:dmgRes.killed,
downed:!!dmgRes.downed,
intercepted:dmgRes.intercepted,
tpRefunded:dmgRes.tpRefunded||0,
postureDmg,
staggeredNow,
impairment:impRes,
boomResults:dmgRes.boomResults||null
};
}
function getUnitTpProfile(unit){
const u=unit||{};
const tac=Math.max(5,Math.round(u.tac||35));
let startTp=1;
let tpMax=8;
let regenPerTurn=1;
let regenEveryTurns=1;
let tier="mid";
if(tac<30){
startTp=0;
tpMax=6;
regenPerTurn=1;
regenEveryTurns=2;
tier="low";
}else if(tac>=60){
startTp=2;
tpMax=10;
regenPerTurn=1;
regenEveryTurns=1;
tier="high";
}
const cls=String(u.classId||u.baseClass||u.role||"").toLowerCase();
const br=String(u.branchId||u.subclass||"").toLowerCase();
if(cls==="vanguard")tpMax=Math.max(tpMax,12);
if(br==="sub_flagbearer"||br==="flagbearer")tpMax=Math.max(tpMax,14);
return{startTp,tpMax,regenPerTurn,regenEveryTurns,tier};
}
function syncLeadAllyTpToState(state){
if(!state||!Array.isArray(state.allies))return;
const lead=state.allies.find(a=>a&&a.alive&&!a.downed&&!a.isDummy&&(a.isPlayer||a.id==="player"))
||state.allies.find(a=>a&&a.alive&&!a.downed&&!a.isDummy);
if(lead&&typeof lead.tp==="number"){
state.tp=lead.tp;
state.tpMax=lead.tpMax||state.tpMax||10;
}
}
function spendUnitTp(state,unit,cost){
const c=Math.max(0,Math.round(cost||0));
if(!unit)return{ok:false,reason:"no_unit"};
const cur=typeof unit.tp==="number"?unit.tp:0;
if(cur<c)return{ok:false,reason:"insufficient_tp",needed:c,current:cur};
unit.tp=clamp(cur-c,0,unit.tpMax||10);
syncLeadAllyTpToState(state);
return{ok:true,tpSpent:c,tpLeft:unit.tp};
}
function gainUnitTp(state,unit,amount,reason){
const a=Math.max(0,Math.round(amount||0));
if(!unit||!unit.alive||unit.downed||a<=0)return{ok:false,gained:0};
const prev=typeof unit.tp==="number"?unit.tp:0;
unit.tp=clamp(prev+a,0,unit.tpMax||10);
syncLeadAllyTpToState(state);
return{ok:true,gained:unit.tp-prev,tp:unit.tp,reason:reason||"gain"};
}
function tickPerUnitTpAndCommands(state){
const perUnitRegen=[];
const buffBonus=(state&&state.tpRegenBuffTurns>0)?(state.tpRegenBuffAmt||0):0;
(state.allies||[]).forEach(u=>{
if(!u||!u.alive||u.downed||u.isDummy)return;
const prof=getUnitTpProfile(u);
u.tpMax=Math.max(u.tpMax||0,prof.tpMax);
let gained=0;
if(prof.regenEveryTurns<=1){
gained=prof.regenPerTurn+buffBonus;
}else{
u.tpRegenCounter=(u.tpRegenCounter||0)+1;
if(u.tpRegenCounter>=prof.regenEveryTurns){
u.tpRegenCounter=0;
gained=prof.regenPerTurn+buffBonus;
}else if(buffBonus>0){
gained=buffBonus;
}
}
if(gained>0){
const prev=typeof u.tp==="number"?u.tp:0;
u.tp=clamp(prev+gained,0,u.tpMax);
perUnitRegen.push({id:u.id,name:u.name,gained:u.tp-prev,tp:u.tp,tpMax:u.tpMax});
}
if(u.commandCds){
Object.keys(u.commandCds).forEach(cid=>{
if(u.commandCds[cid]>0)u.commandCds[cid]-=1;
if(u.commandCds[cid]<=0)delete u.commandCds[cid];
});
}
u.ignoreZocThisTurn=false;
u.flashCastDiscount=0;
u.movBonus=0;
u.guardWidthCommandBonus=0;
if(u.aoeMitigationTurns>0)u.aoeMitigationTurns-=1;
if(u.overwatchActive)u.overwatchActive=false;
});
syncLeadAllyTpToState(state);
return perUnitRegen;
}
const COMMAND_SLOT_LIMITS={
vanguard:3,
supporter:3,
specialist:3,
guard:2,
defender:2,
sniper:2,
caster:2,
medic:2
};
function getCommandSlotLimit(unit){
const cls=String((unit&&(unit.classId||unit.baseClass||unit.role))||"").toLowerCase();
return COMMAND_SLOT_LIMITS[cls]||2;
}
const COMMAND_DEFS={
cmd_analyze:{id:"cmd_analyze",name:"Analyze",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"core",target:"enemy",desc:"Reveal 1 target's intent for 1 round (1 TP for Supporter/Strategist)."},
cmd_mark:{id:"cmd_mark",name:"Mark",tier:"bonus",apCost:1,tpCost:2,cd:1,pool:"core",target:"enemy",desc:"Mark 1 target for focus fire and Posture bonus."},
cmd_stride:{id:"cmd_stride",name:"Stride",tier:"quick",apCost:0,tpCost:2,cd:2,pool:"core",target:"self",desc:"+65m movement burst and +10% Evasion this turn."},
cmd_all_out:{id:"cmd_all_out",name:"All-Out Attack",tier:"main",apCost:1,tpCost:6,cd:3,pool:"core",target:"all_enemies",squadTpLeader:6,squadTpPerAlly:4,req:{tac:55,bypassBranches:["sub_tactician","sub_flagbearer"]},desc:"Requires TAC 55+ (or Tactician/Flagbearer). Drains 6 TP from the initiator and 4 TP from every other living ally for a synchronized all-enemy strike."},
cmd_breathe:{id:"cmd_breathe",name:"Breathe",tier:"quick",apCost:0,tpCost:1,cd:2,pool:"universal",target:"self",desc:"Recover +15 Stamina immediately."},
cmd_steadfast:{id:"cmd_steadfast",name:"Steadfast",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"universal",target:"self",desc:"+25 Posture and +12% Guard Cut for 1 round."},
cmd_fall_back:{id:"cmd_fall_back",name:"Fall Back",tier:"bonus",apCost:1,tpCost:1,cd:2,pool:"universal",target:"self",desc:"Disengage without ZoC penalty and shift to backline."},
cmd_take_cover:{id:"cmd_take_cover",name:"Take Cover",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"universal",target:"self",desc:"+18% DEF and ranged cover mitigation for 1 round."},
cmd_flare:{id:"cmd_flare",name:"Flare",tier:"bonus",apCost:1,tpCost:2,cd:3,pool:"universal",target:"all_enemies",req:{tac:35},desc:"Strip Stealth/Camouflage from all enemies and boost squad accuracy."},
cmd_first_aid:{id:"cmd_first_aid",name:"First Aid",tier:"main",apCost:1,tpCost:2,cd:3,pool:"universal",target:"self",req:{resStat:35},desc:"Restore 10% max HP to self."},
cmd_root:{id:"cmd_root",name:"Root",tier:"bonus",apCost:1,tpCost:2,cd:3,pool:"universal",target:"self",req:{physOrRes:40},desc:"Anchor stance against knockback/pull and +20% Posture resist."},
cmd_duck_cover:{id:"cmd_duck_cover",name:"Duck & Cover",tier:"main",apCost:1,tpCost:2,cd:3,pool:"universal",target:"squad",req:{tac:50},desc:"Squad-wide AOE damage mitigation for 1 round."},
cmd_recon_sweep:{id:"cmd_recon_sweep",name:"Recon Sweep",tier:"main",apCost:1,tpCost:4,cd:4,pool:"universal",target:"all_enemies",req:{tac:55},desc:"Reveal ALL living enemy intents for 1 round."},
cmd_iron_nerve:{id:"cmd_iron_nerve",name:"Iron Nerve",tier:"bonus",apCost:1,tpCost:2,cd:4,pool:"universal",target:"self",req:{age:50},desc:"Veteran composure: +20 Posture and +12% ATK/DEF for 2 rounds."},
cmd_relay:{id:"cmd_relay",name:"Relay",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"class",classes:["vanguard"],target:"ally",req:{tac:35},desc:"Transfer 2 TP to target ally."},
cmd_switch:{id:"cmd_switch",name:"Switch",tier:"main",apCost:1,tpCost:2,cd:2,pool:"class",classes:["vanguard","specialist"],target:"ally",desc:"Swap positions with an ally cleanly."},
cmd_overwatch:{id:"cmd_overwatch",name:"Overwatch",tier:"main",apCost:1,tpCost:2,cd:3,pool:"class",classes:["vanguard","sniper"],target:"self",req:{tac:40},desc:"Arm automatic intercept strike when an enemy enters range."},
cmd_fade:{id:"cmd_fade",name:"Fade",tier:"quick",apCost:0,tpCost:1,cd:2,pool:"class",classes:["vanguard","specialist","sniper"],target:"self",desc:"Drop aggro weight sharply for 1 round."},
cmd_overdrive:{id:"cmd_overdrive",name:"Overdrive",tier:"bonus",apCost:1,tpCost:2,cd:3,pool:"class",classes:["guard"],target:"self",staCost:10,desc:"+18% ATK for 2 rounds at the cost of 10 STA."},
cmd_disrupt:{id:"cmd_disrupt",name:"Disrupt",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"class",classes:["guard","specialist"],target:"enemy",desc:"Deal -18 Posture damage to target enemy."},
cmd_intercept:{id:"cmd_intercept",name:"Intercept",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"class",classes:["defender"],target:"self",desc:"Widen Guard ZoC & projectile block width by +25% and draw aggro."},
cmd_channel_impact:{id:"cmd_channel_impact",name:"Channel Impact",tier:"bonus",apCost:1,tpCost:2,cd:3,pool:"class",classes:["defender"],target:"self",req:{physOrRes:45},desc:"Grant +2 Defensive Charge to Defensive Auto/Charge skills."},
cmd_pin_down:{id:"cmd_pin_down",name:"Pin Down",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"class",classes:["sniper"],target:"enemy",desc:"Suppress target enemy movement and deal -12 Posture."},
cmd_flash_cast:{id:"cmd_flash_cast",name:"Flash Cast",tier:"quick",apCost:0,tpCost:3,cd:3,pool:"class",classes:["caster"],target:"self",req:{arts:45},desc:"Reduce next Arts skill AP cost by 1 this turn."},
cmd_vent:{id:"cmd_vent",name:"Vent",tier:"quick",apCost:0,tpCost:2,cd:2,pool:"class",classes:["caster","supporter"],target:"self",staCost:12,desc:"Spend 12 STA to reduce Arts skill cooldowns by 1 turn."},
cmd_triage:{id:"cmd_triage",name:"Triage",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"class",classes:["medic"],target:"ally",desc:"Light emergency HP heal (14% max HP); does not cleanse Impairment."},
cmd_evac:{id:"cmd_evac",name:"Evac",tier:"main",apCost:1,tpCost:2,cd:3,pool:"class",classes:["medic","supporter"],target:"ally",req:{tac:40},desc:"Pull an injured (<40% HP) ally to backline with a 10% Barrier."},
cmd_sync:{id:"cmd_sync",name:"Sync",tier:"main",apCost:1,tpCost:2,cd:3,pool:"class",classes:["supporter"],target:"ally",req:{tac:45},desc:"Reduce target ally's active skill cooldowns by 1 turn."},
cmd_strip:{id:"cmd_strip",name:"Strip",tier:"main",apCost:1,tpCost:2,cd:3,pool:"class",classes:["supporter"],target:"enemy",req:{artsOrTac:40},desc:"Dispel 1 active buff from target enemy."},
cmd_slip_through:{id:"cmd_slip_through",name:"Slip Through",tier:"bonus",apCost:1,tpCost:2,cd:2,pool:"class",classes:["specialist"],target:"self",desc:"Ignore enemy Zone of Control for the rest of this turn."},
cmd_call_partner:{id:"cmd_call_partner",name:"Call Partner",tier:"main",apCost:1,tpCost:2,cd:3,pool:"branch",branchId:"sub_tactician",target:"self",desc:"Deploy or rally your Tactician Reinforcement Partner."},
cmd_deploy_summon:{id:"cmd_deploy_summon",name:"Deploy Summon",tier:"main",apCost:1,tpCost:3,cd:3,pool:"branch",branchId:"sub_summoner",target:"self",desc:"Deploy a Summoner tactical construct onto the field."},
cmd_deploy_spotter:{id:"cmd_deploy_spotter",name:"Deploy Spotter",tier:"main",apCost:1,tpCost:2,cd:3,pool:"passive",passiveTag:"HAS_BONDED_COMPANION",target:"all_enemies",desc:"Bonded Companion scouts the field, stripping stealth and enabling free Analyze."},
cmd_stone_obelisk:{id:"cmd_stone_obelisk",name:"Stone Obelisk",tier:"main",apCost:1,tpCost:2,cd:3,pool:"passive",passiveTag:"EARTH_OBELISK",target:"self",desc:"Raise a 2-turn physical Stone Obelisk obstacle (blocks movement/projectiles, NO aggro/taunt)."},
cmd_spectral_cage:{id:"cmd_spectral_cage",name:"Spectral Cage",tier:"main",apCost:1,tpCost:2,cd:3,pool:"passive",passiveTag:"SPECTRAL_CAGE",target:"squad",desc:"Deploy an Arts ward granting +25 squad Arts RES for 2 rounds."},
cmd_aegis:{id:"cmd_aegis",name:"Aegis",tier:"main",apCost:1,tpCost:3,cd:4,pool:"passive",passiveTag:"AEGIS_WARD",target:"self",desc:"Project a 20% max HP Barrier and widen Guard block width for 2 rounds."}
};
function meetsUniversalCommandReq(cmd,unit,playerRef){
if(!cmd||!cmd.req)return true;
const r=cmd.req;
const br=String((unit&&(unit.branchId||unit.subclass||unit.branch))||(playerRef&&(playerRef.subclass||playerRef.branchId))||"").toLowerCase();
if(Array.isArray(r.bypassBranches)&&br&&r.bypassBranches.indexOf(br)!==-1)return true;
const tac=(playerRef&&playerRef.tac!=null)?playerRef.tac:((unit&&unit.tac)||35);
const resStat=(playerRef&&playerRef.res!=null)?playerRef.res:((unit&&unit.resStat)||35);
const phys=(playerRef&&playerRef.phys!=null)?playerRef.phys:((unit&&unit.phys)||35);
const arts=(playerRef&&playerRef.arts!=null)?playerRef.arts:((unit&&(unit.artsStat||unit.arts))||30);
const cmb=(playerRef&&playerRef.cmb!=null)?playerRef.cmb:((unit&&unit.cmb)||35);
const age=(playerRef&&playerRef.age!=null)?playerRef.age:((unit&&unit.age)||20);
if(r.tac!=null&&tac<r.tac)return false;
if(r.resStat!=null&&resStat<r.resStat)return false;
if(r.phys!=null&&phys<r.phys)return false;
if(r.arts!=null&&arts<r.arts)return false;
if(r.cmb!=null&&cmb<r.cmb)return false;
if(r.physOrRes!=null&&phys<r.physOrRes&&resStat<r.physOrRes)return false;
if(r.artsOrTac!=null&&arts<r.artsOrTac&&tac<r.artsOrTac)return false;
if(r.age!=null&&age<r.age)return false;
return true;
}
function getAvailableCommandsForUnit(unit,playerRef){
const cls=String((unit&&(unit.classId||unit.baseClass||unit.role))||"").toLowerCase();
const br=String((unit&&(unit.branchId||unit.subclass||unit.branch))||"").toLowerCase();
const pTags=(unit&&unit._passiveTags)||{};
const core=[];
const classOptions=[];
const universalUnlocked=[];
const branchCommands=[];
const passiveCommands=[];
const lockedCommands=[];
Object.keys(COMMAND_DEFS).forEach(id=>{
const cmd=COMMAND_DEFS[id];
if(cmd.pool==="core"){
if(meetsUniversalCommandReq(cmd,unit,playerRef))core.push(cmd);
else lockedCommands.push({cmd,req:cmd.req});
}else if(cmd.pool==="universal"){
if(meetsUniversalCommandReq(cmd,unit,playerRef))universalUnlocked.push(cmd);
else lockedCommands.push({cmd,req:cmd.req});
}else if(cmd.pool==="class"){
if(Array.isArray(cmd.classes)&&cmd.classes.indexOf(cls)!==-1){
if(meetsUniversalCommandReq(cmd,unit,playerRef))classOptions.push(cmd);
else lockedCommands.push({cmd,req:cmd.req});
}
}else if(cmd.pool==="branch"){
if(cmd.branchId&&br===cmd.branchId)branchCommands.push(cmd);
}else if(cmd.pool==="passive"){
const hasCompanion=!!(playerRef&&(playerRef.bondedCompanion||(Array.isArray(playerRef.companions)&&playerRef.companions.length>0)));
if(cmd.passiveTag==="HAS_BONDED_COMPANION"&&(hasCompanion||pTags.HAS_BONDED_COMPANION)){
passiveCommands.push(cmd);
}else if(cmd.passiveTag&&pTags[cmd.passiveTag]){
passiveCommands.push(cmd);
}
}
});
return{
slotLimit:getCommandSlotLimit(unit),
core,
classOptions,
universalUnlocked,
branchCommands,
passiveCommands,
lockedCommands
};
}
function getEffectiveCommandTpCost(cmd,actor){
if(!cmd)return 0;
let cost=cmd.tpCost||0;
if(cmd.id==="cmd_analyze"&&actor){
const cls=String(actor.classId||actor.baseClass||actor.role||"").toLowerCase();
const br=String(actor.branchId||actor.subclass||"").toLowerCase();
const am=actor._passiveMods||{};
if(cls==="supporter"||br==="sub_strategist"||br==="sub_tactician"||am.analyzeCostDelta>0){
cost=Math.max(1,cost-1);
}
}
return cost;
}
function canExecuteCommand(state,actor,cmdId,target,opts){
const o=opts||{};
const cmd=COMMAND_DEFS[cmdId];
if(!cmd)return{ok:false,reason:"unknown_command"};
if(!state||!actor||!actor.alive||actor.downed)return{ok:false,reason:"actor_unable"};
const cdLeft=(actor.commandCds&&actor.commandCds[cmdId])||0;
if(cdLeft>0)return{ok:false,reason:"on_cooldown",cdLeft};
if(cmd.id==="cmd_all_out"){
const aoa=canExecuteAllOutAttack(state,actor,o);
if(!aoa.ok)return aoa;
}else{
const tpCost=getEffectiveCommandTpCost(cmd,actor);
const curTp=typeof actor.tp==="number"?actor.tp:0;
if(curTp<tpCost)return{ok:false,reason:"insufficient_tp",needed:tpCost,current:curTp};
}
if(cmd.staCost&&(actor.stamina||0)<cmd.staCost){
return{ok:false,reason:"insufficient_stamina",needed:cmd.staCost,current:actor.stamina||0};
}
if(cmd.id==="cmd_evac"){
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
if((target.hp/Math.max(1,target.maxHp))>=0.40)return{ok:false,reason:"target_not_critical"};
}
if(!o.freeAction&&cmd.tier!=="quick"){
const reqSlot=cmd.tier==="main"?"main":"bonus";
if(actor.actions&&actor.actions[reqSlot]<=0&&(actor.ap==null||actor.ap<(cmd.apCost||1))){
return{ok:false,reason:reqSlot==="main"?"no_main_action":"no_bonus_action"};
}
}
return{ok:true,cmd,tpCost:getEffectiveCommandTpCost(cmd,actor)};
}
function executeCommand(state,actor,cmdId,target,opts){
const o=opts||{};
const check=canExecuteCommand(state,actor,cmdId,target,o);
if(!check.ok)return check;
const cmd=check.cmd;
if(cmd.id==="cmd_all_out"){
const res=executeAllOutAssault(state,actor,o);
if(res.ok){
actor.commandCds=actor.commandCds||{};
actor.commandCds[cmdId]=cmd.cd||3;
}
return res;
}
if(!o.freeAction&&cmd.tier!=="quick"){
const slot=cmd.tier==="main"?"main":"bonus";
if(actor.actions&&actor.actions[slot]>0){
spendAction(actor,slot,cmd.id);
}else if(typeof actor.ap==="number"&&actor.ap>=(cmd.apCost||1)){
actor.ap-=(cmd.apCost||1);
}else{
return{ok:false,reason:slot==="main"?"no_main_action":"no_bonus_action"};
}
}
const tpCost=check.tpCost;
if(tpCost>0)spendUnitTp(state,actor,tpCost);
if(cmd.staCost)actor.stamina=Math.max(0,(actor.stamina||0)-cmd.staCost);
actor.commandCds=actor.commandCds||{};
if(cmd.cd>0)actor.commandCds[cmdId]=cmd.cd;
const detail={cmdId:cmd.id,name:cmd.name,tier:cmd.tier,tpSpent:tpCost,tpLeft:actor.tp};
switch(cmd.id){
case"cmd_analyze":
if(!target||!target.alive||!target.intent)return{ok:false,reason:"no_intent"};
target.intent.revealed=true;
target.intent.display=target.intent.type;
detail.intent=target.intent;
break;
case"cmd_mark":
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
target.markedTurns=Math.max(target.markedTurns||0,1);
detail.markedTurns=target.markedTurns;
break;
case"cmd_stride":
actor.movBonus=(actor.movBonus||0)+65;
applyCategorizedBuff(actor,"buff","EVA",0.10,1);
detail.movBonus=actor.movBonus;
break;
case"cmd_breathe":
actor.stamina=clamp((actor.stamina||0)+15,0,actor.staminaMax||100);
detail.stamina=actor.stamina;
break;
case"cmd_steadfast":
actor.posture=clamp((actor.posture||0)+25,0,actor.postureMax||100);
actor.guardCutBonus=Math.max(actor.guardCutBonus||0,0.12);
detail.posture=actor.posture;
break;
case"cmd_fall_back":
actor.ignoreZocThisTurn=true;
actor.row="back";
detail.row=actor.row;
break;
case"cmd_take_cover":
applyCategorizedBuff(actor,"buff","DEF",0.18,1);
break;
case"cmd_flare":
(state.enemies||[]).forEach(e=>{
if(!e||!e.alive)return;
if(e.discrete_statuses){
e.discrete_statuses.stealth=0;
e.discrete_statuses.camouflage=0;
}
e.stealthSuppressedTurns=Math.max(e.stealthSuppressedTurns||0,2);
});
(state.allies||[]).forEach(a=>{
if(a&&a.alive&&!a.downed)applyCategorizedBuff(a,"buff","ACC",0.10,2);
});
break;
case"cmd_first_aid":{
const healAmt=Math.max(1,Math.round((actor.maxHp||100)*0.10));
actor.hp=clamp(actor.hp+healAmt,0,actor.maxHp);
detail.healed=healAmt;
break;
}
case"cmd_root":
actor.anchoredTurns=Math.max(actor.anchoredTurns||0,2);
applyCategorizedBuff(actor,"buff","DEF",0.12,2);
break;
case"cmd_duck_cover":
(state.allies||[]).forEach(a=>{
if(a&&a.alive&&!a.downed)a.aoeMitigationTurns=Math.max(a.aoeMitigationTurns||0,1);
});
break;
case"cmd_recon_sweep":{
let revealedCount=0;
(state.enemies||[]).forEach(e=>{
if(e&&e.alive&&!e.downed&&e.intent){
e.intent.revealed=true;
e.intent.display=e.intent.type;
revealedCount++;
}
});
detail.revealedCount=revealedCount;
break;
}
case"cmd_iron_nerve":
actor.posture=clamp((actor.posture||0)+20,0,actor.postureMax||100);
applyCategorizedBuff(actor,"buff","ATK",0.12,2);
applyCategorizedBuff(actor,"buff","DEF",0.12,2);
break;
case"cmd_relay":
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
detail.transferred=gainUnitTp(state,target,2,"cmd_relay").gained;
break;
case"cmd_switch":
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
{
const tmpRow=actor.row;
actor.row=target.row;
target.row=tmpRow;
detail.swappedWith=target.id;
}
break;
case"cmd_overwatch":
actor.overwatchActive=true;
detail.overwatchActive=true;
break;
case"cmd_fade":
actor.aggro_weight=Math.max(0.1,Number(((actor.aggro_weight||1)*0.4).toFixed(2)));
detail.aggro_weight=actor.aggro_weight;
break;
case"cmd_overdrive":
applyCategorizedBuff(actor,"buff","ATK",0.18,2);
break;
case"cmd_disrupt":
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
target.posture=Math.max(0,(target.posture||0)-18);
detail.targetPosture=target.posture;
break;
case"cmd_intercept":
actor.guardWidthCommandBonus=0.25;
actor.aggro_weight=Math.max(actor.aggro_weight||1,2.2);
detail.guardWidthCommandBonus=0.25;
break;
case"cmd_channel_impact":{
const _skMod=typeof window!=="undefined"?(window.AK_COMBAT_SKILLS||window.AK_COMBAT_V2_SKILLS):null;
if(_skMod&&typeof _skMod.addDefensiveCharge==="function"){
_skMod.addDefensiveCharge(actor,2);
}else{
actor._defChargeBonus=(actor._defChargeBonus||0)+2;
}
detail.chargeAdded=2;
break;
}
case"cmd_pin_down":
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
target.posture=Math.max(0,(target.posture||0)-12);
target.pinnedTurns=Math.max(target.pinnedTurns||0,1);
detail.targetPosture=target.posture;
break;
case"cmd_flash_cast":
actor.flashCastDiscount=1;
detail.flashCastDiscount=1;
break;
case"cmd_vent":
if(actor.skillCooldowns){
Object.keys(actor.skillCooldowns).forEach(sid=>{
if(actor.skillCooldowns[sid]>0)actor.skillCooldowns[sid]-=1;
});
}
break;
case"cmd_triage":{
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
const healAmt=Math.max(1,Math.round((target.maxHp||100)*0.14));
target.hp=clamp(target.hp+healAmt,0,target.maxHp);
detail.healed=healAmt;
break;
}
case"cmd_evac":{
target.row="back";
const barAmt=Math.max(1,Math.round((target.maxHp||100)*0.10));
grantBarrier(target,barAmt);
detail.evacTarget=target.id;
detail.barrier=barAmt;
break;
}
case"cmd_sync":
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
if(target.skillCooldowns){
Object.keys(target.skillCooldowns).forEach(sid=>{
if(target.skillCooldowns[sid]>0)target.skillCooldowns[sid]-=1;
});
}
detail.syncedTarget=target.id;
break;
case"cmd_strip":
if(!target||!target.alive||target.downed)return{ok:false,reason:"invalid_target"};
if(target.buffs){
const bKeys=Object.keys(target.buffs);
if(bKeys.length>0){
delete target.buffs[bKeys[0]];
detail.strippedBuff=bKeys[0];
}
}
break;
case"cmd_slip_through":
actor.ignoreZocThisTurn=true;
detail.ignoreZocThisTurn=true;
break;
case"cmd_call_partner":
case"cmd_deploy_summon":
detail.summoned=summonDummy(state,actor,{
name:cmd.id==="cmd_call_partner"?"Tactical Partner":"Summoner Construct",
hp:Math.round((actor.maxHp||100)*0.45),
row:"front"
});
break;
case"cmd_deploy_spotter":
(state.enemies||[]).forEach(e=>{
if(!e||!e.alive)return;
if(e.discrete_statuses){
e.discrete_statuses.stealth=0;
e.discrete_statuses.camouflage=0;
}
if(e.intent){
e.intent.revealed=true;
e.intent.display=e.intent.type;
}
});
detail.spotterDeployed=true;
break;
case"cmd_stone_obelisk":
state.hazards=state.hazards||{ally:[],enemy:[]};
state.hazards.ally.push({
id:"stone_obelisk_"+state.round,
type:"stone_obelisk",
turns:2,
blocksMovement:true,
blocksProjectiles:true,
aggro_weight:0,
noTaunt:true,
ownerId:actor.id
});
detail.obstacleSpawned="stone_obelisk";
break;
case"cmd_spectral_cage":
(state.allies||[]).forEach(a=>{
if(a&&a.alive&&!a.downed)applyCategorizedBuff(a,"buff","RES",0.25,2);
});
detail.artsWardTurns=2;
break;
case"cmd_aegis":{
const barAmt=Math.max(1,Math.round((actor.maxHp||100)*0.20));
grantBarrier(actor,barAmt);
actor.guardWidthCommandBonus=0.20;
detail.barrier=barAmt;
break;
}
default:
break;
}
return Object.assign({ok:true},detail);
}
function getUnitSpecialAttack(unit){
if(!unit)return null;
const _g=(typeof globalThis!=="undefined")?globalThis:((typeof window!=="undefined")?window:(typeof global!=="undefined"?global:null));
const traitApi=(_g&&_g.AK_COMBAT_TRAITS)?_g.AK_COMBAT_TRAITS:null;
if(!traitApi||typeof traitApi.getTraitById!=="function")return null;
const ctSrc=unit.combatTraits||(unit._player&&unit._player.combatTraits)||null;
const subId=(ctSrc&&ctSrc.subclassId)||unit.subclassId||null;
const baseId=(ctSrc&&ctSrc.baseClassId)||unit.baseClassId||null;
if(subId){
const subDef=traitApi.getTraitById(subId);
if(subDef&&subDef.specialAttack){
return Object.assign({},subDef.specialAttack,{
_sourceTraitId:subId,
_sourceTier:"subclass",
_impairmentSpec:subDef.impairmentSpec||null
});
}
}
if(baseId){
const baseDef=traitApi.getTraitById(baseId);
if(baseDef&&baseDef.specialAttack){
return Object.assign({},baseDef.specialAttack,{
_sourceTraitId:baseId,
_sourceTier:"base",
_impairmentSpec:baseDef.impairmentSpec||null
});
}
}
return null;
}
function resolveSpecialAttack(state,attacker,target,opts){
const o=opts||{};
if(!state||!attacker||!attacker.alive||attacker.downed){
return{ok:false,reason:"actor_unable"};
}
const sa=o.specialAttack||getUnitSpecialAttack(attacker);
if(!sa)return{ok:false,reason:"no_special_attack"};
if(sa.merchantOverdrive&&attacker._merchantOverdriveActive){
attacker._merchantOverdriveActive=false;
attacker._merchantOverdriveTurns=0;
attacker._merchantOverdriveStep=0;
attacker._specialAttackCd=Math.max(attacker._specialAttackCd||0,Math.round(sa.cd||4));
return{ok:true,id:sa.id,nameEn:sa.nameEn||sa.id,isOffensive:false,toggledOff:true,apSpent:0,staSpent:0,tpSpent:0,totalDealt:0,totalHealed:0,totalBarrier:0,kills:0,hitsLanded:0,missedHits:0,targetsHit:[],effects:["merchant_overdrive_off"]};
}
if(!o.ignoreCd&&(attacker._specialAttackCd||0)>0){
return{ok:false,reason:"on_cooldown",cdLeft:attacker._specialAttackCd};
}
const isFreeAct=!!(o.freeAction||sa.freeAction);
const apmPre=attacker._passiveMods||{};
const isTrapSpecial=!!(sa.deployTrap||sa.id==="sp_trapmaster_snare");
const tpDiscount=(!o.freeAction&&isTrapSpecial&&apmPre.trapFreeTpPerTurn>0&&!attacker._trapFreeTpUsedThisTurn)
?Math.max(0,Math.round(apmPre.trapFreeTpPerTurn))
:0;
const tpCost=Math.max(0,Math.round(sa.tpCost||0)-tpDiscount);
if(!o.freeAction&&tpCost>0){
const curTp=(typeof state.tp==="number")?state.tp:(attacker.tp||0);
if(curTp<tpCost)return{ok:false,reason:"insufficient_tp",needed:tpCost,current:curTp};
}
const allyTeam=(attacker.side==="enemy"?state.enemies:state.allies)||[];
const enemyTeam=(attacker.side==="enemy"?state.allies:state.enemies)||[];
const livingAllies=allyTeam.filter(u=>u&&u.alive&&!u.downed);
const livingEnemies=enemyTeam.filter(u=>u&&u.alive&&!u.downed);
const isOffensive=(sa.mult>0)||!!sa.deployTrap;
let primaryEnemy=(target&&target.alive&&!target.downed&&target.side!==attacker.side)?target:(livingEnemies[0]||null);
let primaryAlly=(target&&target.alive&&!target.downed&&target.side===attacker.side)?target:null;
if(!primaryAlly){
if(sa.allyHpCostPct>0){
primaryAlly=livingAllies.find(a=>a.id!==attacker.id)||attacker;
}else if(sa.healMult>0||sa.allyHealPct>0||sa.allyStaRestore>0||sa.cleanse>0){
const healable=livingAllies.filter(a=>!(a.noAllyHeal||(a._passiveMods&&a._passiveMods.noAllyHeal))||a.id===attacker.id);
const pool=healable.length?healable:livingAllies;
primaryAlly=pool.slice().sort((a,b)=>(a.hp/Math.max(1,a.maxHp||1))-(b.hp/Math.max(1,b.maxHp||1)))[0]||attacker;
}else{
primaryAlly=attacker;
}
}
if(sa.mult>0){
if(!primaryEnemy)return{ok:false,reason:"no_targets"};
if(!sa.aoe&&!canTargetRow(state,attacker,primaryEnemy,{ranged:!!sa.ranged,antiAir:!!sa.antiAir,ignoreFrontline:(sa.range||0)>=2})){
const fallbackTgt=livingEnemies.find(e=>canTargetRow(state,attacker,e,{ranged:!!sa.ranged,antiAir:!!sa.antiAir,ignoreFrontline:(sa.range||0)>=2}));
if(!fallbackTgt)return{ok:false,reason:"target_out_of_row_or_air"};
primaryEnemy=fallbackTgt;
}
}else if(sa.deployTrap){
if(!primaryEnemy)return{ok:false,reason:"no_targets"};
}
const apCost=isFreeAct?0:(sa.apCost!=null?Math.max(0,Math.round(sa.apCost)):1);
const staCost=isFreeAct?0:(sa.staCost!=null?Math.max(0,Math.round(sa.staCost)):0);
let staSpent=0;
if(!isFreeAct){
if(o.useMultiAp===false){
const pm=attacker._passiveMods||{};
const momentumMult=((attacker._attacksThisTurn||0)>0&&pm.momentumStaDiscount>0)?(1-clamp(pm.momentumStaDiscount,0,0.50)):1.0;
const merchantStaMult=(attacker._merchantOverdriveActive||(attacker._merchantOverdriveTurns||0)>0)?0.80:1.0;
const staMult=((attacker.loadout&&typeof attacker.loadout.staCostMult==="number")?attacker.loadout.staCostMult:1.0)*momentumMult*merchantStaMult;
const effSta=staCost>0?Math.max(1,Math.round(staCost*staMult)):0;
if(effSta>0&&(attacker.stamina||0)<effSta)return{ok:false,reason:"no_stamina"};
if(!spendAction(attacker,"main",sa.id||"special_attack"))return{ok:false,reason:"no_main_action"};
attacker.stamina=Math.max(0,(attacker.stamina||0)-effSta);
attacker.ap=Math.max(0,(attacker.ap||0)-apCost);
staSpent=effSta;
}else{
const apRes=spendAp(attacker,apCost,staCost);
if(!apRes.ok)return apRes;
staSpent=apRes.staSpent||0;
}
}
if(!o.freeAction){
if(tpDiscount>0)attacker._trapFreeTpUsedThisTurn=true;
if(tpCost>0)spendUnitTp(state,attacker,tpCost);
if(sa.cd>0&&!sa.merchantOverdrive)attacker._specialAttackCd=Math.round(sa.cd);
}
const result={
ok:true,
id:sa.id,
nameEn:sa.nameEn||sa.id,
isOffensive,
apSpent:isFreeAct?0:apCost,
staSpent,
tpSpent:o.freeAction?0:tpCost,
totalDealt:0,
totalHealed:0,
totalBarrier:0,
kills:0,
hitsLanded:0,
missedHits:0,
targetsHit:[],
effects:[]
};
const _healAlly=function(ally,rawAmt,isAuraHeal){
if(!ally||!ally.alive||ally.downed)return 0;
if(!isAuraHeal&&ally.id!==attacker.id&&(ally.noAllyHeal||(ally._passiveMods&&ally._passiveMods.noAllyHeal)))return 0;
const healCat=getCategoryMod(attacker,"HEAL");
const pasHealMult=(attacker._passiveMods&&attacker._passiveMods.healPowerMult>0)?attacker._passiveMods.healPowerMult:1.0;
const effHeal=Math.max(1,Math.round(rawAmt*(1+(healCat?healCat.net:0))*pasHealMult));
const prevHp=ally.hp||0;
ally.hp=clamp(prevHp+effHeal,1,ally.maxHp||100);
const actual=Math.max(0,ally.hp-prevHp);
if(actual>0){
result.totalHealed+=actual;
applyHealPassives(state,attacker,ally,actual);
}
return actual;
};
if(sa.mult>0&&primaryEnemy){
let targetList=[primaryEnemy];
if(sa.aoe==="all_enemies"){
targetList=livingEnemies.slice();
}else if(sa.aoe==="front_line"){
const front=livingEnemies.filter(e=>e.row==="front");
targetList=front.length?front:livingEnemies.slice();
}else if(sa.aoe==="line"){
const oppRow=primaryEnemy.row==="front"?"back":"front";
const behind=livingEnemies.find(e=>e.id!==primaryEnemy.id&&e.row===oppRow);
targetList=behind?[primaryEnemy,behind]:[primaryEnemy];
}
const numHits=Math.max(1,Math.round(sa.hits||1));
const effChannel=sa.channel||attacker.mitigation_channel||"PHYSICAL";
for(let ti=0;ti<targetList.length;ti++){
const curT=targetList[ti];
if(!curT||!curT.alive||curT.downed)continue;
let aftershockDone=false;
for(let hi=0;hi<numHits;hi++){
if(!curT.alive||curT.downed)break;
let powerMult=sa.mult;
if(sa.execute&&curT.maxHp>0&&(curT.hp/curT.maxHp)<=(sa.execute.threshold||0.35)){
powerMult*=(sa.execute.dmgMult||1.25);
}
if(sa.lowHpBonusMult>0&&attacker.maxHp>0){
const missingPct=clamp(1-((attacker.hp||0)/attacker.maxHp),0,1);
powerMult*=(1+missingPct*sa.lowHpBonusMult);
}
const wasAlive=curT.alive&&!curT.downed;
const atkRes=resolveAttack(state,attacker,curT,{
freeAction:true,
powerMult,
channel:effChannel,
ranged:!!sa.ranged,
antiAir:!!sa.antiAir,
ignoreFrontline:!!sa.aoe||(sa.range||0)>=2,
isSpecialAttack:true,
postureDmg:sa.postureDmg!=null?sa.postureDmg:undefined,
armorPierce:sa.armorPierce||0,
critBonus:sa.critBonus||0,
lifestealPct:sa.lifesteal||0,
fixedRoll:o.fixedRoll
});
if(!atkRes||!atkRes.ok)continue;
if(atkRes.missed){
result.missedHits+=1;
continue;
}
result.hitsLanded+=1;
result.totalDealt+=(atkRes.dealt||0);
if(!result.targetsHit.includes(curT.id))result.targetsHit.push(curT.id);
if(wasAlive&&(!curT.alive||curT.downed))result.kills+=1;
if(curT.alive&&!curT.downed){
if(sa.armorShred){
const shredVal=typeof sa.armorShred==="object"?(sa.armorShred.value||0.15):sa.armorShred;
const shredTurns=typeof sa.armorShred==="object"?(sa.armorShred.turns||2):2;
applyCategorizedBuff(curT,"debuff","DEF",shredVal,shredTurns,attacker);
result.effects.push("armor_shred");
}
if(sa.resShred){
const rv=sa.resShred>1?+(sa.resShred/100).toFixed(4):sa.resShred;
applyCategorizedBuff(curT,"debuff","RES",rv,2,attacker);
result.effects.push("res_shred");
}
if(sa.impairmentAmount>0){
const eqSkillImp=Array.isArray(attacker.skills)
?(attacker.skills.find(s=>s&&s.impairment&&s.impairment.type)||null)
:null;
const impType=attacker._activeElement
||(attacker.skillBuffs&&attacker.skillBuffs.infuseType)
||(eqSkillImp&&eqSkillImp.impairment.type)
||(curT.impairment_gauge&&curT.impairment_gauge.type)
||(sa._impairmentSpec&&sa._impairmentSpec.type)
||(attacker._passiveMods&&attacker._passiveMods.impairmentType)
||(sa._sourceTraitId==="sub_ritualist"?"necrosis":"burn");
applyImpairment(state,attacker,curT,impType,sa.impairmentAmount);
result.effects.push("impairment_"+impType);
}
if(sa.slowTurns>0){
curT.discrete_statuses=curT.discrete_statuses||{};
curT.discrete_statuses.slow=Math.max(curT.discrete_statuses.slow||0,Math.round(sa.slowTurns));
result.effects.push("slow");
}
if(sa.bindTurns>0){
curT.discrete_statuses=curT.discrete_statuses||{};
curT.discrete_statuses.bind=Math.max(curT.discrete_statuses.bind||0,Math.round(sa.bindTurns));
result.effects.push("bind");
}
if(sa.markTurns>0){
markTarget(state,attacker,curT,{freeAction:true,tpCost:0,turns:Math.round(sa.markTurns)});
result.effects.push("mark");
}
if(sa.rowShift){
const apmS=attacker._passiveMods||{};
const dispTiles=Math.max(1,Math.round(sa.rowShift==="front"?(apmS.pullTiles||1):(apmS.pushTiles||1)));
if(curT.row!==sa.rowShift){
swapRow(state,curT,{free:true,ignoreBind:true});
curT.posture=Math.max(0,(curT.posture||0)-dispTiles*8);
result.effects.push("row_shift_"+sa.rowShift);
}else if(dispTiles>=2){
const slamDmg=Math.max(1,Math.round((attacker.atk||40)*0.20*dispTiles));
const slamRes=applyDamage(state,attacker,curT,slamDmg,{channel:"PHYSICAL",isTalentFollowup:true});
result.totalDealt+=(slamRes.dealt||0);
result.effects.push("wall_slam");
}
}
if(sa.aftershockPct>0&&!aftershockDone&&atkRes.dealt>0){
aftershockDone=true;
const asDmg=Math.max(1,Math.round(atkRes.dealt*sa.aftershockPct));
const wasA2=curT.alive&&!curT.downed;
const asRes=applyDamage(state,attacker,curT,asDmg,{channel:effChannel,armorPierce:sa.armorPierce||0,ranged:!!sa.ranged,isTalentFollowup:true,isSplash:true});
result.totalDealt+=(asRes.dealt||0);
if(wasA2&&(!curT.alive||curT.downed))result.kills+=1;
result.effects.push("aftershock");
}
}
if(sa.splashPct>0&&atkRes.dealt>0){
const others=enemyTeam.filter(e=>e&&e.id!==curT.id&&e.alive&&!e.downed);
const sameRow=others.filter(e=>e.row===curT.row);
const pool=(sameRow.length?sameRow:others).slice(0,2);
const spDmg=Math.max(1,Math.round(atkRes.dealt*sa.splashPct));
for(let si=0;si<pool.length;si++){
const st=pool[si];
const wasA=st.alive&&!st.downed;
const sRes=applyDamage(state,attacker,st,spDmg,{channel:effChannel,ranged:!!sa.ranged,isTalentFollowup:true,isSplash:true});
result.totalDealt+=(sRes.dealt||0);
if(!result.targetsHit.includes(st.id))result.targetsHit.push(st.id);
if(wasA&&(!st.alive||st.downed))result.kills+=1;
}
if(pool.length)result.effects.push("splash");
}
if(sa.chainTargets>1&&atkRes.dealt>0){
const jumpPool=enemyTeam.filter(e=>e&&e.id!==curT.id&&e.alive&&!e.downed);
const jumps=Math.min(Math.round(sa.chainTargets)-1,jumpPool.length);
for(let ji=0;ji<jumps;ji++){
const jt=jumpPool[ji];
const jMult=Math.max(0.40,0.75-ji*0.15);
const jDmg=Math.max(1,Math.round(atkRes.dealt*jMult));
const wasA=jt.alive&&!jt.downed;
const jRes=applyDamage(state,attacker,jt,jDmg,{channel:effChannel,ranged:!!sa.ranged,isTalentFollowup:true,isSplash:true});
result.totalDealt+=(jRes.dealt||0);
if(!result.targetsHit.includes(jt.id))result.targetsHit.push(jt.id);
if(wasA&&(!jt.alive||jt.downed))result.kills+=1;
}
if(jumps>0)result.effects.push("chain");
}
if(sa.commandSummons&&curT.alive&&!curT.downed){
const apmS=attacker._passiveMods||{};
const maxSum=Math.round(apmS.maxSummons||3);
const sumTp=Math.round(apmS.summonTpCost||2);
const activeSums=allyTeam.filter(a=>a&&a.alive&&!a.downed&&(a.isDummy||a.isCompanion||a.isSummon));
if(activeSums.length<maxSum&&(attacker._summonCd||0)<=0&&(state.tp||0)>=sumTp){
spendUnitTp(state,attacker,sumTp);
const sRes=summonDummy(state,attacker,{
name:"Mecha-Drone",
row:"front",
hp:Math.max(25,Math.round((attacker.maxHp||120)*0.45)),
atk:Math.max(14,Math.round((attacker.atk||40)*0.55)),
maxDummies:maxSum,
taunt:false
});
if(sRes.ok){
sRes.dummy.isSummon=true;
activeSums.push(sRes.dummy);
attacker._summonCd=Math.round(apmS.summonCommandCd||2);
result.effects.push("summon_deployed");
}
}
const strikeCount=Math.max(1,activeSums.length);
for(let si=0;si<strikeCount;si++){
if(!curT.alive||curT.downed)break;
const sumDmg=Math.max(1,Math.round((attacker.atk||40)*0.35));
const wasA=curT.alive&&!curT.downed;
const sumRes=applyDamage(state,attacker,curT,sumDmg,{channel:"ARTS_RES",ranged:true,isTalentFollowup:true});
result.totalDealt+=(sumRes.dealt||0);
if(wasA&&(!curT.alive||curT.downed))result.kills+=1;
}
result.effects.push("command_summons");
}
}
}
if(sa.fixedHeal>0&&result.hitsLanded>0){
_healAlly(attacker,Math.round(sa.fixedHeal),true);
result.effects.push("fixed_self_heal");
}
if(sa.fixedHealPerTarget>0&&result.targetsHit.length>0){
_healAlly(attacker,Math.round(sa.fixedHealPerTarget)*result.targetsHit.length,true);
result.effects.push("fixed_heal_per_target");
}
if(sa.healFromDmgPct>0&&result.totalDealt>0){
const injured=livingAllies.filter(a=>!(a.noAllyHeal||(a._passiveMods&&a._passiveMods.noAllyHeal))||a.id===attacker.id)
.sort((a,b)=>(a.hp/Math.max(1,a.maxHp||1))-(b.hp/Math.max(1,b.maxHp||1)))[0]||attacker;
_healAlly(injured,Math.max(1,Math.round(result.totalDealt*sa.healFromDmgPct)));
result.effects.push("heal_from_dmg");
}
if(sa.allyHealPct>0){
const injured=livingAllies.filter(a=>a.id!==attacker.id&&!(a.noAllyHeal||(a._passiveMods&&a._passiveMods.noAllyHeal)))
.sort((a,b)=>(a.hp/Math.max(1,a.maxHp||1))-(b.hp/Math.max(1,b.maxHp||1)))[0]||attacker;
_healAlly(injured,Math.max(1,Math.round((injured.maxHp||100)*sa.allyHealPct)));
result.effects.push("ally_heal");
}
if(sa.tpOnKill>0&&result.kills>0){
gainUnitTp(state,attacker,sa.tpOnKill*result.kills,"special_kill");
result.effects.push("tp_on_kill");
}
if(sa.killStaRefund>0&&result.kills>0){
attacker.stamina=clamp((attacker.stamina||0)+sa.killStaRefund*result.kills,0,attacker.staminaMax||100);
result.effects.push("kill_sta_refund");
}
if(sa.allyTpRefundWindow>0){
attacker._allyTpRefundWindow=Math.max(attacker._allyTpRefundWindow||0,Math.round(sa.allyTpRefundWindow));
gainUnitTp(state,attacker,1,"strategist_window");
result.effects.push("tp_refund_window");
}
if(sa.swapSubstitute){
const barRes=grantBarrier(attacker,Math.round((attacker.maxHp||100)*0.15),attacker);
if(barRes.ok)result.totalBarrier+=(barRes.added||0);
cleanseImpairment(attacker,25);
result.effects.push("swap_substitute");
}
}
if(sa.healMult>0){
const baseHeal=Math.max(12,Math.round((attacker.atk||40)*sa.healMult));
_healAlly(primaryAlly,baseHeal);
if(sa.chainAllies>0){
const others=livingAllies.filter(a=>a.id!==primaryAlly.id&&!(a.noAllyHeal||(a._passiveMods&&a._passiveMods.noAllyHeal)))
.sort((a,b)=>(a.hp/Math.max(1,a.maxHp||1))-(b.hp/Math.max(1,b.maxHp||1)))
.slice(0,Math.round(sa.chainAllies));
others.forEach((oa,idx)=>{
_healAlly(oa,Math.max(8,Math.round(baseHeal*Math.max(0.50,0.75-idx*0.15))));
});
}
result.effects.push("heal");
}
if(sa.teamHealMult>0){
const healBase=Math.max(attacker.artsAtk||0,attacker.atk||40);
const pm=attacker._passiveMods||{};
const baseHeal=Math.max(12,Math.round(healBase*sa.teamHealMult*(pm.healPowerMult||1.0)));
const selfMult=pm.selfHealBonusMult||1.0;
const isAura=!!(sa.isAuraHeal||pm.noAttackAllowed);
livingAllies.forEach(a=>_healAlly(a,a.id===attacker.id?Math.round(baseHeal*selfMult):baseHeal,isAura));
result.effects.push(isAura?"team_aura_heal":"team_heal");
}
if(sa.cleanse>0){
const cleanseTargets=sa.target==="all_allies"?livingAllies:(sa.target==="ally"?[primaryAlly]:[attacker]);
cleanseTargets.forEach(u=>cleanseImpairment(u,sa.cleanse));
result.effects.push("cleanse");
}
if(sa.allyStaRestore>0){
const staTargets=sa.target==="all_allies"?livingAllies:[primaryAlly];
staTargets.forEach(u=>{
if(u&&u.alive&&!u.downed)u.stamina=clamp((u.stamina||0)+sa.allyStaRestore,0,u.staminaMax||100);
});
result.effects.push("sta_restore");
}
if(sa.barrierPct>0){
const barTargets=sa.target==="all_allies"?livingAllies:(sa.target==="ally"?[primaryAlly]:[attacker]);
barTargets.forEach(u=>{
const br=grantBarrier(u,Math.round((u.maxHp||100)*sa.barrierPct),attacker);
if(br.ok)result.totalBarrier+=(br.added||0);
});
result.effects.push("barrier");
}
if(sa.enterGuard){
enterGuard(attacker,{freeAction:true});
result.effects.push("guard");
}
if(sa.tauntTurns>0){
applyCategorizedBuff(attacker,"buff","TAUNT",1.0,Math.round(sa.tauntTurns),attacker);
attacker.aggro_weight=Math.max(attacker.aggro_weight||1,3.0);
result.effects.push("taunt");
}
if(sa.postureRestore>0){
attacker.posture=clamp((attacker.posture||0)+sa.postureRestore,0,attacker.postureMax||100);
result.effects.push("posture_restore");
}
if(sa.teamAtkBuff>0){
const v=sa.teamAtkBuff>1?+(sa.teamAtkBuff-1).toFixed(4):sa.teamAtkBuff;
livingAllies.forEach(a=>applyCategorizedBuff(a,"buff","ATK",v,2,attacker));
result.effects.push("team_atk_buff");
}
if(sa.teamDefBuff>0){
const v=sa.teamDefBuff>1?+(sa.teamDefBuff-1).toFixed(4):sa.teamDefBuff;
livingAllies.forEach(a=>applyCategorizedBuff(a,"buff","DEF",v,2,attacker));
result.effects.push("team_def_buff");
}
if(sa.teamStaRestore>0){
const staGain=Math.round(sa.teamStaRestore);
livingAllies.forEach(a=>{
if(a.staminaMax>0)a.stamina=clamp((a.stamina||0)+staGain,0,a.staminaMax);
});
result.effects.push("team_sta_restore");
}
if(sa.teamTacBuff>0){
const v=sa.teamTacBuff>1?+(sa.teamTacBuff/100).toFixed(4):sa.teamTacBuff;
livingAllies.forEach(a=>{
applyCategorizedBuff(a,"buff","ACC",v,2,attacker);
applyCategorizedBuff(a,"buff","EVA",v,2,attacker);
});
result.effects.push("team_tac_buff");
}
if(sa.allyHpCostPct>0&&primaryAlly&&primaryAlly.alive&&!primaryAlly.downed){
const costHp=Math.round((primaryAlly.maxHp||100)*sa.allyHpCostPct);
primaryAlly.hp=Math.max(1,(primaryAlly.hp||1)-costHp);
result.effects.push("ally_hp_cost");
}
if(sa.buff&&typeof sa.buff==="object"&&primaryAlly&&primaryAlly.alive&&!primaryAlly.downed){
const bTurns=sa.buff.turns||2;
if(sa.buff.atkMult>1){
applyCategorizedBuff(primaryAlly,"buff","ATK",+(sa.buff.atkMult-1).toFixed(4),bTurns,attacker);
}
if(sa.buff.critBonus>0){
applyCategorizedBuff(primaryAlly,"buff","ACC",sa.buff.critBonus,bTurns,attacker);
primaryAlly.combatCritBonus=Math.max(primaryAlly.combatCritBonus||0,sa.buff.critBonus);
}
if(sa.buff.staRestore>0){
primaryAlly.stamina=clamp((primaryAlly.stamina||0)+sa.buff.staRestore,0,primaryAlly.staminaMax||100);
}
result.effects.push("stim_buff");
}
if(sa.tpGain>0){
gainUnitTp(state,attacker,sa.tpGain,"special_attack");
result.effects.push("tp_gain");
}
if(sa.revealIntent&&primaryEnemy&&primaryEnemy.alive&&!primaryEnemy.downed){
analyzeEnemyIntent(state,attacker,primaryEnemy,{freeAction:true,tpCost:0});
result.effects.push("reveal_intent");
}
if(sa.freeStep>0){
if(attacker.actions)attacker.actions.bonus=(attacker.actions.bonus||0)+Math.round(sa.freeStep);
if(typeof attacker.movLeft==="number")attacker.movLeft+=90;
result.effects.push("free_step");
}
if(sa.airborneTurns>0){
attacker.altitude="air";
attacker._airborneTurns=Math.max(attacker._airborneTurns||0,Math.round(sa.airborneTurns));
result.effects.push("airborne");
}
if(sa.reloadAmmo>0){
const maxAmmo=attacker.ammoMax||8;
attacker.ammo=Math.min(maxAmmo,(attacker.ammo||0)+Math.round(sa.reloadAmmo));
result.effects.push("reload_ammo");
}
if(sa.deployDevice){
const apmF=attacker._passiveMods||{};
const devTgt=primaryAlly||attacker;
const sumMult=(apmF.deviceSummonBuffMult&&apmF.deviceSummonBuffMult>1)?apmF.deviceSummonBuffMult:1.0;
const tgtMult=(devTgt.isDummy||devTgt.isSummon)?sumMult:1.0;
applyCategorizedBuff(devTgt,"buff","ATK",+(0.15*tgtMult).toFixed(4),2,attacker);
applyCategorizedBuff(devTgt,"buff","DEF",+(0.15*tgtMult).toFixed(4),2,attacker);
const br=grantBarrier(devTgt,Math.round((devTgt.maxHp||100)*0.10*tgtMult),attacker);
if(br.ok)result.totalBarrier+=(br.added||0);
livingAllies.filter(a=>(a.isDummy||a.isSummon)&&a.id!==devTgt.id).forEach(s=>{
applyCategorizedBuff(s,"buff","ATK",+(0.15*sumMult).toFixed(4),2,attacker);
applyCategorizedBuff(s,"buff","DEF",+(0.15*sumMult).toFixed(4),2,attacker);
const sbr=grantBarrier(s,Math.round((s.maxHp||100)*0.10*sumMult),attacker);
if(sbr.ok)result.totalBarrier+=(sbr.added||0);
});
state.hazards=state.hazards||{ally:[],enemy:[]};
const maxDev=Math.round(apmF.maxDevices||2);
const curDevs=state.hazards.ally.filter(h=>h&&h.type==="device"&&h.ownerId===attacker.id).length;
if(curDevs<maxDev&&(attacker._deviceCd||0)<=0){
state.hazards.ally.push({type:"device",ownerId:attacker.id,targetId:devTgt.id,turns:3,atkBonus:0.10,defBonus:0.10,tpCost:apmF.deviceTpCost||1});
attacker._deviceCd=Math.round(apmF.deviceCommandCd||2);
}
result.effects.push("deploy_device");
}
if(sa.deployTrap&&primaryEnemy&&primaryEnemy.alive&&!primaryEnemy.downed){
const apmF=attacker._passiveMods||{};
const wasA=primaryEnemy.alive&&!primaryEnemy.downed;
const trapDmg=Math.max(1,Math.round((attacker.atk||40)*0.85));
const tRes=applyDamage(state,attacker,primaryEnemy,trapDmg,{channel:"PHYSICAL",ranged:true,postureDmg:18,isTalentFollowup:true});
result.totalDealt+=(tRes.dealt||0);
if(!result.targetsHit.includes(primaryEnemy.id))result.targetsHit.push(primaryEnemy.id);
if(wasA&&(!primaryEnemy.alive||primaryEnemy.downed))result.kills+=1;
if(primaryEnemy.alive&&!primaryEnemy.downed){
primaryEnemy.discrete_statuses=primaryEnemy.discrete_statuses||{};
primaryEnemy.discrete_statuses.bind=Math.max(primaryEnemy.discrete_statuses.bind||0,Math.round(sa.bindTurns||1));
if(apmF.trapDefShred>0)applyCategorizedBuff(primaryEnemy,"debuff","DEF",apmF.trapDefShred,2,attacker);
}
state.hazards=state.hazards||{ally:[],enemy:[]};
const maxTraps=Math.round(apmF.maxTraps||3);
const curTraps=state.hazards.ally.filter(h=>h&&h.type==="trap"&&h.ownerId===attacker.id).length;
if(curTraps<maxTraps&&(attacker._trapCd||0)<=0){
state.hazards.ally.push({type:"trap",ownerId:attacker.id,dmg:trapDmg,bindTurns:Math.round(sa.bindTurns||1),turns:3,tpCost:apmF.trapTpCost||1});
attacker._trapCd=Math.round(apmF.trapCommandCd||2);
}
result.effects.push("deploy_trap");
}
if(sa.deployFlask){
const apmF=attacker._passiveMods||{};
const hurtAlly=livingAllies.find(a=>(a.hp/Math.max(1,a.maxHp||1))<0.70);
let flaskMode="support";
if(primaryEnemy&&(!hurtAlly||(target&&target.side!==attacker.side))){
flaskMode="offense";
livingEnemies.forEach(e=>{
const wasA=e.alive&&!e.downed;
const fRes=applyDamage(state,attacker,e,Math.max(1,Math.round((attacker.atk||40)*0.95)),{channel:"ARTS_RES",ranged:true,isTalentFollowup:true,isSplash:true});
result.totalDealt+=(fRes.dealt||0);
if(!result.targetsHit.includes(e.id))result.targetsHit.push(e.id);
if(wasA&&(!e.alive||e.downed))result.kills+=1;
if(e.alive&&!e.downed)applyCategorizedBuff(e,"debuff","DEF",0.15,2,attacker);
});
result.effects.push("deploy_flask_offense");
}else if(livingAllies.length){
const healAmt=Math.max(12,Math.round((attacker.atk||40)*0.80));
livingAllies.forEach(a=>{
_healAlly(a,healAmt,true);
cleanseImpairment(a,20);
});
result.effects.push("deploy_flask_support_aura");
}
state.hazards=state.hazards||{ally:[],enemy:[]};
if((attacker._flaskCd||0)<=0){
const dur=Math.max(2,Math.round(apmF.flaskDuration||3));
state.hazards.ally.push({type:"flask",ownerId:attacker.id,mode:flaskMode,power:Math.max(10,Math.round((attacker.atk||40)*0.45)),turns:dur,tpCost:apmF.flaskTpCost||1});
attacker._flaskCd=Math.round(apmF.flaskCommandCd||2);
}
}
if(sa.merchantOverdrive){
attacker._merchantOverdriveActive=true;
attacker._merchantOverdriveTurns=1;
attacker._merchantOverdriveStep=0;
attacker._merchantTpDrainRamp=Array.isArray(sa.tpDrainRamp)&&sa.tpDrainRamp.length?sa.tpDrainRamp.slice():[1,1,2,2,3];
applyCategorizedBuff(attacker,"buff","ATK",0.25,1,attacker);
applyCategorizedBuff(attacker,"buff","DEF",0.20,1,attacker);
attacker.ap=clamp((attacker.ap||0)+1,1,COMBAT_V2_TUNING.AP_HARD_CAP);
result.effects.push("merchant_overdrive_on");
}
return result;
}
function stepRound(state){
state.round+=1;
state.phase="player";
const koRes=tickDownedCountdowns(state);
(state.allies||[]).forEach(tickUnitBuffs);
(state.enemies||[]).forEach(tickUnitBuffs);
const perUnitTpRegen=tickPerUnitTpAndCommands(state);
const tpGain=calcTacTpRegen(state);
if(state.tpRegenBuffTurns>0){
state.tpRegenBuffTurns-=1;
if(state.tpRegenBuffTurns<=0)state.tpRegenBuffAmt=0;
}
if(state.hazards&&Array.isArray(state.hazards.ally)){
state.hazards.ally=state.hazards.ally.filter(h=>{
if(typeof h.turns==="number")h.turns-=1;
return h.turns==null||h.turns>0;
});
}
const talentTick=tickTurnStartTalents(state);
const reinf=spawnReinforcements(state);
state.enemies.forEach(e=>{
if(e.alive&&!e.newlySpawned)generateEnemyIntent(state,e);
});
const outcome=checkBattleOutcome(state);
return{
round:state.round,
tp:state.tp,
tpGain,
perUnitTpRegen,
talentTriggers:talentTick.triggered,
spawned:reinf.spawned,
antiStallTriggered:reinf.antiStallTriggered,
expiredAllies:koRes.expiredIds,
playerDied:koRes.playerDied,
outcome
};
}
const api={
COMBAT_V2_TUNING,
WEAPON_HANDING_TABLE,
resolveLoadoutProfile,
toggleGripOrHolster,
IMPAIRMENT_TYPES,
COUNTER_TRIANGLE,
BUFF_CATEGORIES,
MAX_DEF_SHRED,
KO_BLEEDOUT_TURNS,
SUPPLY_ITEMS,
FACTION_DISPATCH_KITS,
effStat,
bumpWeaponGrade,
calcWeaponScalingAtk,
calcMaxStamina,
getFatigueZone,
spendAp,
enterGuard,
previewEndTurnRecovery,
endUnitTurn,
normalizeUnit,
createBattleState,
hasLivingFrontline,
canTargetRow,
isUnitExposed,
isUnitIncapacitated,
swapRow,
calcSquadCarryCapacity,
createSupplyBag,
mergePantryIntoBag,
addSupplyItem,
removeSupplyItem,
buySupplyForBag,
getSupplyCatalog,
useSupplyInCombat,
useSupplyOutOfCombat,
applyCategorizedBuff,
getCategoryMod,
tickUnitBuffs,
grantBarrier,
grantShieldCharges,
hydrateUnitPassives,
applyHealPassives,
applyDuelLock,
summonDummy,
triggerBattleStartTalents,
tickTurnStartTalents,
applyOnHitTalents,
applyOnBurstTalents,
selectEnemyTarget,
reviveUnit,
tickDownedCountdowns,
getReservePreview,
spawnReinforcements,
checkBattleOutcome,
calcMoveDist,
getTacBuffPotencyMult,
getTacElementalMods,
calcTacTpRegen,
getUnitTpProfile,
spendUnitTp,
gainUnitTp,
COMMAND_SLOT_LIMITS,
COMMAND_DEFS,
getCommandSlotLimit,
getAvailableCommandsForUnit,
getEffectiveCommandTpCost,
canExecuteAllOutAttack,
canExecuteCommand,
executeCommand,
startUnitTurn,
spendAction,
triggerOripathyOverclock,
generateEnemyIntent,
analyzeEnemyIntent,
markTarget,
executeAllOutAssault,
applyImpairment,
cleanseImpairment,
applyDamage,
resolveAttack,
getUnitSpecialAttack,
resolveSpecialAttack,
stepRound
};
if(typeof window!=="undefined")window.AK_COMBAT_V2=api;
if(typeof module==="object"&&module.exports)module.exports=api;
})();
