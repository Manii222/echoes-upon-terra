(function(root,factory){
var api=factory(root);
if(typeof module==="object"&&module.exports){
module.exports=api;
}
if(root){
root.AK_COMBAT_SKILLS=api;
}
})(typeof window!=="undefined"?window:globalThis,function(root){
"use strict";
var MAX_SKILL_BOOK=10;
var MAX_EQUIPPED_SKILLS=4;
var DEFAULT_RELEARN_COST=800;
var EPIPHANY_COOLDOWN_YEARS=4;
var FALLBACK_WEAPON_FAMILIES={
wf_blades:{weapons:["wp_blade","wp_katana","leg_wp_01","leg_wp_03","leg_wp_10","leg_wp_11"],row:"front",name:"ดาบและคาตานะ",nameEn:"Blades & Katanas"},
wf_dual_daggers:{weapons:["wp_stiletto","wp_whip","wp_twin_blades","leg_wp_07"],row:"front",name:"มีดสั้นและอาวุธคู่",nameEn:"Daggers & Twin Blades"},
wf_polearms:{weapons:["wp_lance","wp_scythe","wp_aegir_alloy","leg_wp_02","leg_wp_04","leg_wp_08"],row:"front",name:"หอก ง้าว และเคียว",nameEn:"Polearms & Scythes"},
wf_martial:{weapons:["wp_gauntlet"],row:"front",name:"สนับมือและศิลปะต่อสู้",nameEn:"Gauntlets & Martial Arts"},
wf_heavy_industrial:{weapons:["wp_greataxe","wp_piledriver","wp_chainsaw"],row:"front",name:"ค้อนหนักและอาวุธอุตสาหกรรม",nameEn:"Heavy & Industrial Arms"},
wf_shields:{weapons:["wp_shield","wp_tactical_shield","wp_buckler","wp_shield_cannon","leg_wp_12"],row:"front",name:"โล่ยุทธวิธี",nameEn:"Tactical Shields"},
wf_bows:{weapons:["wp_xbow","wp_heavy_xbow","wp_longbow"],row:"back",name:"ธนูและหน้าไม้",nameEn:"Bows & Crossbows"},
wf_firearms_explosives:{weapons:["wp_patron_gun","wp_sankta_gun","wp_apostolic_gun","wp_tactical_gun","wp_inquisitor","wp_explosive","leg_wp_05"],row:"back",name:"ปืนอาร์ตส์และวัตถุระเบิด",nameEn:"Arts Firearms & Explosives"},
wf_catalysts_tech:{weapons:["wp_staff","wp_alch_flask","wp_tech_cannon","wp_drone","leg_wp_06","leg_wp_09"],row:"back",name:"คทาอาร์ตส์และอุปกรณ์เทค",nameEn:"Arts Catalysts & Tech"},
wf_instruments:{weapons:["wp_instrument"],row:"back",name:"เครื่องดนตรีอาร์ตส์",nameEn:"Arts Instruments"},
};
var MELEE_WEAPON_FAMILIES=["wf_blades","wf_dual_daggers","wf_polearms","wf_martial","wf_heavy_industrial"];
var RANGED_WEAPON_FAMILIES=["wf_bows","wf_firearms_explosives"];
var ARTS_WEAPON_FAMILIES=["wf_catalysts_tech","wf_instruments"];
var SUB_ARTS_TO_SCHOOL={
sub_thermal:"arts_elemental",
sub_hydro:"arts_elemental",
sub_cryo:"arts_elemental",
sub_electro:"arts_elemental",
sub_aero:"arts_elemental",
sub_photonic:"arts_elemental",
sub_barrier:"arts_kinetic",
sub_shockwave:"arts_kinetic",
sub_telekinesis:"arts_kinetic",
sub_geo:"arts_transmute",
sub_alch:"arts_transmute",
sub_calcify:"arts_transmute",
sub_body_aug:"arts_augment",
sub_firearm:"arts_sankta_gun",
sub_hemostasis:"arts_healing",
sub_bio_flame:"arts_healing",
sub_empathy:"arts_empathic",
sub_illusion:"arts_empathic",
sub_foresight:"arts_empathic",
sub_res_shock:"arts_acoustic",
sub_hypnosis:"arts_acoustic",
sub_sonar:"arts_acoustic",
sub_banshee:"arts_witchcraft",
sub_blood:"arts_witchcraft",
sub_gargoyle:"arts_witchcraft",
sub_djall:"arts_witchcraft",
sub_snowpriest:"arts_witchcraft",
sub_gravity:"arts_gravity",
sub_shadow:"arts_shadow",
sub_detonation:"arts_explosive",
sub_chrono:"arts_chrono",
sub_spatial:"arts_spatial",
};
var SUB_ARTS_TO_IMPAIRMENT={
sub_thermal:"burn",
sub_bio_flame:"burn",
sub_detonation:"burn",
sub_photonic:"burn",
sub_cryo:"freeze",
sub_hydro:"freeze",
sub_snowpriest:"freeze",
sub_electro:"nervous",
sub_sonar:"nervous",
sub_res_shock:"nervous",
sub_hypnosis:"nervous",
sub_alch:"corrosion",
sub_geo:"corrosion",
sub_calcify:"corrosion",
sub_blood:"necrosis",
sub_banshee:"necrosis",
sub_djall:"necrosis",
sub_shadow:"necrosis",
};
function getV2Core(){
if(root&&root.AK_COMBAT_V2)return root.AK_COMBAT_V2;
return null;
}
function getArtsCombo(){
if(root&&root.AK_ARTS_COMBO)return root.AK_ARTS_COMBO;
return null;
}
function getLang(){
if(root&&root.AK_I18N&&typeof root.AK_I18N.getLang==="function"){
return root.AK_I18N.getLang();
}
return"th";
}
function _tr(th,en){
var lg=getLang();
if(lg==="th")return th;
if(lg==="en")return en;
if(root&&root.AK_I18N&&typeof root.AK_I18N.tr==="function"){
var res=root.AK_I18N.tr(th,en);
if(res&&!/[\u0E00-\u0E7F]/.test(res))return res;
}
return en;
}
function weaponIdToFamily(weaponId){
if(!weaponId)return null;
if(FALLBACK_WEAPON_FAMILIES[weaponId])return weaponId;
var ac=getArtsCombo();
if(ac&&ac.WEAPON_FAMILIES){
var fKeys=Object.keys(ac.WEAPON_FAMILIES);
for(var i=0;i<fKeys.length;i++){
var fam=ac.WEAPON_FAMILIES[fKeys[i]];
if(fam&&Array.isArray(fam.weapons)&&fam.weapons.indexOf(weaponId)!==-1){
return fKeys[i];
}
}
}
var keys=Object.keys(FALLBACK_WEAPON_FAMILIES);
for(var j=0;j<keys.length;j++){
if(FALLBACK_WEAPON_FAMILIES[keys[j]].weapons.indexOf(weaponId)!==-1){
return keys[j];
}
}
return null;
}
function _extractWeaponId(v){
if(!v)return null;
if(typeof v==="string")return v;
if(typeof v==="object"&&v.id)return v.id;
return null;
}
function getPlayerWeaponFamily(P){
if(!P)return null;
if(P.weaponFamily&&FALLBACK_WEAPON_FAMILIES[P.weaponFamily])return P.weaponFamily;
var wId=
_extractWeaponId(P._weapon)||
P.weaponId||
(P.loadout&&P.loadout.mainId)||
(P.equip&&(P.equip.weaponId||_extractWeaponId(P.equip.weapon)))||
_extractWeaponId(P.weapon)||
(P.arsenal&&P.arsenal.equippedWeapon)||
null;
return weaponIdToFamily(wId);
}
function getPlayerLoadoutFamilies(P){
if(!P)return{main:null,offhand:null,holsteredOffhand:null,isHolstered:false,loadout:null};
var V2=getV2Core();
var mainFam=getPlayerWeaponFamily(P);
var loadout=P.loadout||null;
if(!loadout&&V2&&typeof V2.resolveLoadoutProfile==="function"){
try{loadout=V2.resolveLoadoutProfile(P);}catch(_e){loadout=null;}
}
var rawOffId=
_extractWeaponId(P._weaponOffhand)||
P.offhandWeaponId||
(P.equip&&(P.equip.offhandWeaponId||_extractWeaponId(P.equip.offhand)))||
(P.arsenal&&P.arsenal.equippedOffhand)||
(loadout&&(loadout.rawOffhandId||loadout.offhandId))||
null;
var rawOffFam=weaponIdToFamily(rawOffId);
var isHolstered=!!(loadout?loadout.offhandHolstered:(P._gripMode==="holstered"||P.gripMode==="holstered"));
var mainId=(loadout&&loadout.mainId)||_extractWeaponId(P._weapon)||P.weaponId||null;
var mainSpec=(V2&&V2.WEAPON_HANDING_TABLE&&mainId)?V2.WEAPON_HANDING_TABLE[mainId]:null;
var mainHanding=mainSpec?mainSpec.handing:null;
var offBlockedBy2H=mainHanding==="2h_locked"||mainHanding==="paired_builtin";
var activeOffFam=(!rawOffFam||isHolstered||offBlockedBy2H)?null:rawOffFam;
var holsteredOffFam=(rawOffFam&&isHolstered&&!offBlockedBy2H)?rawOffFam:null;
return{
main:mainFam,
offhand:activeOffFam,
holsteredOffhand:holsteredOffFam,
isHolstered:isHolstered,
loadout:loadout
};
}
function getPlayerOffhandWeaponFamily(P){
return getPlayerLoadoutFamilies(P).offhand;
}
function _getRacialLoadoutPerkForEntity(P){
if(!P)return null;
if(P.loadout&&P.loadout.racialPerk)return P.loadout.racialPerk;
var raceId=P.race||P._race||(P.profile&&P.profile.race)||null;
if(!raceId)return null;
if(root&&typeof root.getRacialLoadoutPerk==="function")return root.getRacialLoadoutPerk(raceId);
if(typeof globalThis!=="undefined"&&typeof globalThis.getRacialLoadoutPerk==="function")return globalThis.getRacialLoadoutPerk(raceId);
return null;
}
function getPlayerSubArts(P){
var out=[];
if(!P)return out;
var pushUnique=function(v){
if(typeof v==="string"&&v&&out.indexOf(v)===-1)out.push(v);
};
if(Array.isArray(P.subArts))P.subArts.forEach(pushUnique);
else if(typeof P.subArts==="string")pushUnique(P.subArts);
if(Array.isArray(P._subArts))P._subArts.forEach(pushUnique);
else if(typeof P._subArts==="string")pushUnique(P._subArts);
if(typeof P.artsBranch==="string")pushUnique(P.artsBranch);
if(typeof P.artsSub==="string")pushUnique(P.artsSub);
if(P.arts&&typeof P.arts==="object"){
if(typeof P.arts.sub==="string")pushUnique(P.arts.sub);
if(typeof P.arts.branch==="string")pushUnique(P.arts.branch);
if(Array.isArray(P.arts.branches))P.arts.branches.forEach(pushUnique);
}
if(P.flags&&typeof P.flags.artsSub==="string")pushUnique(P.flags.artsSub);
return out;
}
function getPlayerArtsSchools(P){
var out=[];
if(!P)return out;
var pushUnique=function(v){
if(typeof v==="string"&&v&&out.indexOf(v)===-1)out.push(v);
};
if(typeof P.artsSchool==="string")pushUnique(P.artsSchool);
if(typeof P._artsSchool==="string")pushUnique(P._artsSchool);
if(typeof P._arts==="string")pushUnique(P._arts);
if(Array.isArray(P.artsSchools))P.artsSchools.forEach(pushUnique);
if(P.arts&&typeof P.arts.school==="string")pushUnique(P.arts.school);
var subs=getPlayerSubArts(P);
for(var i=0;i<subs.length;i++){
var sch=SUB_ARTS_TO_SCHOOL[subs[i]];
if(sch)pushUnique(sch);
}
return out;
}
function getPlayerPrimaryImpairment(P){
var subs=getPlayerSubArts(P);
for(var i=0;i<subs.length;i++){
if(SUB_ARTS_TO_IMPAIRMENT[subs[i]])return SUB_ARTS_TO_IMPAIRMENT[subs[i]];
}
return"burn";
}
function getWeaponFamilyLabel(famId,en){
var f=FALLBACK_WEAPON_FAMILIES[famId];
if(!f)return famId||"";
return en?f.nameEn:f.name;
}
function isAbyssalHunterPlayer(P){
if(!P)return false;
if(root&&root.AK_CHECK&&typeof root.AK_CHECK.isAbyssalHunter==="function"){
return!!root.AK_CHECK.isAbyssalHunter(P);
}
if(P.flags&&(P.flags.abyssalHunter||P.flags.abyssal_hunter))return true;
if(P._lcState&&P._lcState.careerId==="aeg_abyssal_hunter")return true;
var rx=/abyssal|นักล่าห้วงลึก/i;
if(P.job&&rx.test(String(P.job)))return true;
if(P.org&&rx.test(String(P.org)))return true;
if(P._careerBranch&&rx.test(String(P._careerBranch)))return true;
if(Array.isArray(P.orgs)&&P.orgs.some(function(o){return rx.test(String(o));}))return true;
if(Array.isArray(P._traits)&&P._traits.some(function(t){return rx.test(String(t));}))return true;
return false;
}
function isSealedArtsSkill(skill){
if(!skill)return false;
if(skill.nonOriginium||skill.abyssalOnly)return false;
return!!(skill.isArtsOnly||skill.category==="arts"||skill.channel==="ARTS_RES");
}
var ABYSSAL_IMPRINTS={
control:{
id:"control",
name:"สายน้ำวนและถ่วงน้ำหนัก (รอยประทับอาร์ตส์ควบคุม)",
nameEn:"Maelstrom & Weight Imprint (from Control Arts)",
starters:["sk_abyssal_vortex","sk_abyssal_undertow"],
schools:["arts_kinetic","arts_gravity","arts_spatial","arts_chrono","arts_acoustic","arts_empathic"]
},
undying:{
id:"undying",
name:"สายอมตะไร้ขีดจำกัด (รอยประทับอาร์ตส์ฟื้นฟู)",
nameEn:"Undying Vessel Imprint (from Healing Arts)",
starters:["sk_abyssal_regen","sk_abyssal_undying"],
schools:["arts_healing"]
},
sniper:{
id:"sniper",
name:"สายซุ่มล่าฉมวกห้วงลึก (รอยประทับอาร์ตส์ยิงไกล/เงา)",
nameEn:"Abyssal Harpoon Imprint (from Shadow/Marksman Arts)",
starters:["sk_abyssal_harpoon","sk_abyssal_resonance"],
schools:["arts_augment","arts_shadow","arts_sankta_gun"]
},
force:{
id:"force",
name:"สายแรงอัดทำลายล้าง (รอยประทับอาร์ตส์ธาตุ/ทำลายล้าง)",
nameEn:"Hadal Force Imprint (from Elemental/Destruction Arts)",
starters:["sk_abyssal_surge","sk_abyssal_resonance"],
schools:["arts_elemental","arts_explosive","arts_transmute","arts_witchcraft"]
},
pure:{
id:"pure",
name:"สายพละกำลังก้นสมุทรบริสุทธิ์",
nameEn:"Pure Abyssal Might Imprint",
starters:["sk_abyssal_surge","sk_abyssal_regen"],
schools:[]
}
};
function detectAbyssalImprint(P){
if(P&&P._abyssalImprint&&ABYSSAL_IMPRINTS[P._abyssalImprint]){
return ABYSSAL_IMPRINTS[P._abyssalImprint];
}
var schools=getPlayerArtsSchools(P);
if(P&&typeof P._preAbyssalArtsSchool==="string"&&P._preAbyssalArtsSchool&&schools.indexOf(P._preAbyssalArtsSchool)===-1){
schools.unshift(P._preAbyssalArtsSchool);
}
var order=["undying","control","sniper","force"];
for(var i=0;i<order.length;i++){
var prof=ABYSSAL_IMPRINTS[order[i]];
for(var j=0;j<schools.length;j++){
if(prof.schools.indexOf(schools[j])!==-1)return prof;
}
}
return ABYSSAL_IMPRINTS.pure;
}
var SKILL_DEFS={
sk_power_strike:{
id:"sk_power_strike",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponScaledRange:true,
weaponFamilies:["wf_blades","wf_polearms","wf_heavy_industrial","wf_martial","wf_shields","wf_dual_daggers","wf_bows","wf_firearms_explosives","wf_catalysts_tech","wf_instruments"],
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.45,
hits:1,
postureDmg:22,
armorPierce:0.1,
armorShred:{value:0.15,turns:2},
weaponPerk:{family:"wf_blades",execute:{threshold:0.40,dmgMult:1.25}},
rowBonus:{row:"front",dmgMult:1.10},
name:"Power Strike α",
nameEn:"Power Strike α",
desc:"รวบรวมพลังโจมตีหนักตามอาวุธที่ถือ (หอก 2 ช่อง · สื่ออาร์ตส์ 3 ช่องและคิดเป็นดาเมจอาร์ตส์ · ธนู/ปืน 4 ช่อง) กัดเซาะเกราะและสั่นคลอนการตั้งรับของเป้าหมาย",
descEn:"Channels a decisive weapon-scaled strike (Polearms 2 tiles · Arts Units 3 tiles as Arts dmg · Bows/Firearms 4 tiles) that cracks armor and shakes enemy stance.",
tiers:{
α:{mult:1.45,postureDmg:22,armorPierce:0.1},
β:{mult:1.7,postureDmg:28,armorPierce:0.15},
γ:{mult:1.95,postureDmg:35,armorPierce:0.22},
},
},
sk_tactical_chant:{
id:"sk_tactical_chant",
tier:1,
rank:"α",
actionType:"sub",
category:"arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_elemental","arts_kinetic","arts_transmute","arts_empathic","arts_acoustic","arts_witchcraft"],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"ARTS_RES",
tpGain:1,
buff:{id:"sk_tactical_chant",turns:2,atkMult:1.2,artsBonus:1.2,label:"ร่ายยุทธวิธี",labelEn:"Tactical Chant"},
name:"Tactical Chant α",
nameEn:"Tactical Chant α",
desc:"เอ่ยคำร่ายสั้นปรับจังหวะวงจรออริจิเนียม เร่งอานุภาพอาร์ตส์และการโจมตีรอบถัดไปอย่างฉับไว",
descEn:"Recites a crisp tactical incantation that harmonizes Originium flow and empowers upcoming strikes.",
tiers:{
α:{buff:{turns:2,atkMult:1.2,artsBonus:1.2},tpGain:1},
β:{buff:{turns:2,atkMult:1.3,artsBonus:1.3},tpGain:2},
γ:{buff:{turns:3,atkMult:1.4,artsBonus:1.4},tpGain:2},
},
},
sk_swift_strike:{
id:"sk_swift_strike",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_dual_daggers","wf_martial","wf_polearms"],
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:0.78,
hits:2,
postureDmg:18,
weaponPerk:{family:"wf_dual_daggers",bonusHits:1,lifesteal:0.15},
name:"Swift Strike α",
nameEn:"Swift Strike α",
desc:"จู่โจมประชิดด้วยจังหวะต่อเนื่องรวดเร็ว กดดันศัตรูไม่ให้ตั้งตัว หากใช้มีดสั้นหรืออาวุธคู่จะเพิ่มจังหวะซ้ำพร้อมฟื้นฟูกำลังกายจากแรงปะทะ",
descEn:"Unleashes a rapid flurry of consecutive strikes; with daggers or twin blades, weaves in an extra follow-up cut while siphoning vitality.",
tiers:{
α:{mult:0.78,hits:2,postureDmg:18},
β:{mult:0.86,hits:2,postureDmg:24},
γ:{mult:0.78,hits:3,postureDmg:30},
},
},
sk_def_up:{
id:"sk_def_up",
tier:1,
rank:"α",
actionType:"sub",
category:"tactical",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_kinetic","arts_transmute"],
tpCost:1,
cd:3,
cdUnit:"turns",
postureRestore:25,
buff:{id:"sk_def_up",turns:2,defMult:1.3,label:"ตั้งมั่นป้องกัน",labelEn:"Fortified Guard"},
name:"DEF Up α",
nameEn:"DEF Up α",
desc:"จัดระเบียบท่าตั้งรับและฟื้นสมดุลร่างกาย ลดแรงกระแทกจากการโจมตีของศัตรู",
descEn:"Tightens defensive footing and restores balance to weather incoming assaults.",
tiers:{
α:{postureRestore:25,buff:{turns:2,defMult:1.3}},
β:{postureRestore:35,buff:{turns:2,defMult:1.45}},
γ:{postureRestore:45,buff:{turns:3,defMult:1.6}},
},
},
sk_healing_up:{
id:"sk_healing_up",
tier:1,
rank:"α",
actionType:"sub",
category:"arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_healing"],
tpCost:2,
cd:3,
cdUnit:"turns",
healMult:0.22,
cleanse:15,
buff:{id:"sk_healing_up",turns:2,healBonus:1.25,label:"ฟื้นฟูเร่งด่วน",labelEn:"Mending Surge"},
name:"Healing Up α",
nameEn:"Healing Up α",
desc:"ถ่ายทอดอาร์ตส์เยียวยาสมานบาดแผลและบรรเทาอาการผิดปกติ พร้อมเสริมประสิทธิภาพการรักษา",
descEn:"Channels restorative Arts to mend wounds, ease affliction, and heighten ongoing recovery.",
tiers:{
α:{healMult:0.22,cleanse:15,buff:{turns:2,healBonus:1.25}},
β:{healMult:0.3,cleanse:25,buff:{turns:2,healBonus:1.4}},
γ:{healMult:0.38,cleanse:35,buff:{turns:3,healBonus:1.55}},
},
},
sk_arts_infuse:{
id:"sk_arts_infuse",
tier:1,
rank:"α",
actionType:"sub",
category:"arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_elemental","arts_transmute","arts_witchcraft"],
tpCost:0,
cd:3,
cdUnit:"turns",
buff:{id:"sk_arts_infuse",turns:2,atkMult:1.15,infuseAuto:true,infuseAmount:25,channel:"ARTS_RES",label:"เคลือบอาร์ตส์",labelEn:"Arts Infusion"},
name:"Arts Infusion α",
nameEn:"Arts Infusion α",
desc:"ห่อหุ้มอาวุธด้วยกระแสอาร์ตส์ประจำตัว เปลี่ยนการโจมตีให้แทรกซึมธาตุและกัดเซาะแนวป้องกันศัตรู",
descEn:"Coats your weapon in signature Originium Arts, infusing strikes with elemental pressure.",
tiers:{
α:{buff:{turns:2,atkMult:1.15,infuseAuto:true,infuseAmount:25,channel:"ARTS_RES"}},
β:{buff:{turns:2,atkMult:1.25,infuseAuto:true,infuseAmount:35,channel:"ARTS_RES"}},
γ:{buff:{turns:3,atkMult:1.35,infuseAuto:true,infuseAmount:45,channel:"ARTS_RES"}},
},
},
sk_quick_draw:{
id:"sk_quick_draw",
tier:1,
rank:"α",
actionType:"sub",
category:"tactical",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_augment","arts_sankta_gun"],
tpCost:0,
cd:3,
cdUnit:"turns",
buff:{id:"sk_quick_draw",turns:1,atkMult:1.22,bonusPosture:18,armorPierce:0.15,label:"ชักอาวุธฉับพลัน",labelEn:"Quick Draw"},
name:"Quick Draw α",
nameEn:"Quick Draw α",
desc:"จัดท่าเตรียมโจมตีในเสี้ยววินาที ทำให้การลงมือครั้งถัดไปเฉียบคมและเจาะทำลายสมดุลศัตรูได้ลึกขึ้น",
descEn:"Snaps into a hair-trigger stance, sharpening your next strike to bite through guard and poise.",
tiers:{
α:{buff:{turns:1,atkMult:1.22,bonusPosture:18,armorPierce:0.15}},
β:{buff:{turns:1,atkMult:1.34,bonusPosture:26,armorPierce:0.22}},
γ:{buff:{turns:2,atkMult:1.42,bonusPosture:32,armorPierce:0.28}},
},
},
sk_assault_order:{
id:"sk_assault_order",
tier:1,
rank:"α",
actionType:"sub",
category:"tactical",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_empathic","arts_acoustic"],
tpCost:2,
cd:4,
cdUnit:"turns",
teamBuff:true,
buff:{id:"sk_assault_order",turns:2,atkMult:1.18,label:"คำสั่งรุกคืบ",labelEn:"Assault Order"},
name:"Assault Order α",
nameEn:"Assault Order α",
desc:"ส่งสัญญาณประสานแนวรบ ปลุกขวัญและเพิ่มแรงบุกให้พันธมิตรทั้งหมดในสนามรบ",
descEn:"Issues a crisp tactical call that rallies every ally to press the offensive together.",
tiers:{
α:{buff:{turns:2,atkMult:1.18}},
β:{buff:{turns:2,atkMult:1.28}},
γ:{buff:{turns:3,atkMult:1.36}},
},
},
sk_guard_counter:{
id:"sk_guard_counter",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_shields","wf_blades","wf_polearms","wf_martial"],
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.25,
hits:1,
postureDmg:20,
postureRestore:20,
rowBonus:{row:"front",dmgMult:1.10},
buff:{id:"sk_guard_counter",turns:1,defMult:1.25,counterReady:true,label:"ตั้งรับสวนกลับ",labelEn:"Guard Counter"},
name:"Guard Counter α",
nameEn:"Guard Counter α",
desc:"ปะทะพลางยกแนวป้องกันคุมจังหวะ พร้อมตั้งท่าสวนกลับทันทีเมื่อศัตรูเปิดช่องว่าง",
descEn:"Strikes while holding a disciplined guard, steadying your stance to punish enemy openings.",
tiers:{
α:{mult:1.25,postureDmg:20,postureRestore:20},
β:{mult:1.48,postureDmg:26,postureRestore:28},
γ:{mult:1.7,postureDmg:34,postureRestore:36},
},
},
sk_pinning_shot:{
id:"sk_pinning_shot",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_bows","wf_firearms_explosives","wf_catalysts_tech"],
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.35,
hits:1,
postureDmg:24,
markTurns:2,
stunChance:0.20,
weaponPerk:{family:"wf_bows",armorPierceBonus:0.15},
ranged:true,
antiAir:true,
ignoreRowGuard:true,
rowBonus:{row:"back",dmgMult:1.12},
name:"Pinning Shot α",
nameEn:"Pinning Shot α",
desc:"เล็งยิงแม่นยำข้ามแนวหน้าเพื่อทำเครื่องหมายชี้เป้าและมีโอกาสหยุดชะงักศัตรูแนวหลังหรือกลางอากาศ หากใช้ธนูหรือหน้าไม้จะเจาะเกราะได้ลึกขึ้น",
descEn:"Fires a disciplined suppressing shot past the frontline that marks targets and can stagger them; bows and crossbows pierce armor deeper.",
tiers:{
α:{mult:1.35,postureDmg:24},
β:{mult:1.58,postureDmg:30},
γ:{mult:1.82,postureDmg:38},
},
},
sk_mental_focus:{
id:"sk_mental_focus",
tier:1,
rank:"α",
actionType:"sub",
category:"arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_empathic","arts_witchcraft","arts_healing"],
tpCost:0,
cd:3,
cdUnit:"turns",
cleanse:25,
buff:{id:"sk_mental_focus",turns:2,resBonus:18,artsBonus:1.2,label:"สมาธิแน่วแน่",labelEn:"Mental Focus"},
name:"Mental Focus α",
nameEn:"Mental Focus α",
desc:"ขจัดความปั่นป่วนทางอาร์ตส์และต้านทานแรงกดดันทางจิต เสริมความคมชัดให้เวทมนตร์รอบถัดไป",
descEn:"Clears elemental interference and steadies the mind, sharpening Arts precision and resistance.",
tiers:{
α:{cleanse:25,buff:{turns:2,resBonus:18,artsBonus:1.2}},
β:{cleanse:38,buff:{turns:2,resBonus:26,artsBonus:1.3}},
γ:{cleanse:50,buff:{turns:3,resBonus:34,artsBonus:1.4}},
},
},
sk_heavy_smash:{
id:"sk_heavy_smash",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_heavy_industrial","wf_shields","wf_martial","wf_polearms"],
artsSchools:[],
tpCost:1,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.65,
hits:1,
postureDmg:34,
armorPierce:0.25,
rowShift:"back",
name:"Heavy Smash α",
nameEn:"Heavy Smash α",
desc:"ทุ่มน้ำหนักอาวุธกระแทกเต็มแรง เจาะทะลุเกราะหนาและบดขยี้การทรงตัวของศัตรู",
descEn:"Brings overwhelming weight down on the target, cracking heavy plating and shattering poise.",
tiers:{
α:{mult:1.65,postureDmg:34,armorPierce:0.25},
β:{mult:1.9,postureDmg:42,armorPierce:0.32},
γ:{mult:2.18,postureDmg:52,armorPierce:0.4},
},
},
sk_herbal_balm:{
id:"sk_herbal_balm",
tier:1,
rank:"α",
actionType:"sub",
category:"medical",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:3,
cdUnit:"turns",
healMult:0.12,
cleanse:35,
buff:{id:"sk_herbal_balm",turns:3,regenPct:0.08,regenCleanse:15,label:"สมุนไพรบำบัด",labelEn:"Herbal Balm"},
name:"Herbal Balm α",
nameEn:"Herbal Balm α",
desc:"ใช้สูตรสมุนไพรพื้นบ้านและผงเกลือกุหลาบห้ามเลือด ชะล้างพิษตกค้าง และสมานแผลต่อเนื่องโดยไม่อาศัยอาร์ตส์",
descEn:"Applies a field herbal poultice and rose-salt balm to cleanse toxins and steadily mend wounds without Originium Arts.",
tiers:{
α:{healMult:0.12,cleanse:35,buff:{turns:3,regenPct:0.08,regenCleanse:15}},
β:{healMult:0.16,cleanse:45,buff:{turns:3,regenPct:0.11,regenCleanse:20}},
γ:{healMult:0.22,cleanse:60,buff:{turns:4,regenPct:0.14,regenCleanse:25}},
},
},
sk_field_triage:{
id:"sk_field_triage",
tier:1,
rank:"α",
actionType:"sub",
category:"medical",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:null,
artsSchools:[],
tpCost:2,
cd:3,
cdUnit:"turns",
healMult:0.18,
lowHpHealMult:0.34,
cleanse:40,
name:"Field Triage α",
nameEn:"Field Triage α",
desc:"ใช้สายรัดห้ามเลือดและชุดเวชภัณฑ์สนามประคองอาการทันที ฟื้นตัวได้มากเป็นพิเศษเมื่อร่างกายใกล้ขีดอันตราย",
descEn:"Deploys tourniquets and trauma dressings for rapid stabilization, delivering stronger recovery when critically wounded.",
tiers:{
α:{healMult:0.18,lowHpHealMult:0.34,cleanse:40},
β:{healMult:0.24,lowHpHealMult:0.44,cleanse:50},
γ:{healMult:0.3,lowHpHealMult:0.55,cleanse:65},
},
},
sk_med_drone_pulse:{
id:"sk_med_drone_pulse",
tier:1,
rank:"α",
actionType:"sub",
category:"medical",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:null,
artsSchools:[],
tpCost:2,
cd:4,
cdUnit:"turns",
teamBuff:true,
teamHealMult:0.16,
cleanse:45,
name:"Med-Drone Pulse α",
nameEn:"Med-Drone Pulse α",
desc:"ปล่อยโดรนแพทย์ภาคสนามพ่นละอองยาและคลื่นต้านพิษทั่วแนวรบ ฟื้นฟูและบรรเทาอาการผิดปกติให้ทั้งทีม",
descEn:"Launches a field med-drone to disperse antiseptic mist and neutralizing pulses, restoring and cleansing the whole squad.",
tiers:{
α:{teamHealMult:0.16,cleanse:45},
β:{teamHealMult:0.22,cleanse:58},
γ:{teamHealMult:0.28,cleanse:72},
},
},
sk_combat_stim:{
id:"sk_combat_stim",
tier:1,
rank:"α",
actionType:"sub",
category:"medical",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:3,
cdUnit:"turns",
postureRestore:30,
selfRecoilPct:0.06,
buff:{id:"sk_combat_stim",turns:2,atkMult:1.28,bonusPosture:12,label:"กระตุ้นฉุกเฉิน",labelEn:"Combat Stimulant"},
name:"Combat Stimulant α",
nameEn:"Combat Stimulant α",
desc:"ฉีดยากระตุ้นอะดรีนาลีนภาคสนามดึงสติและสมดุลตั้งรับกลับมาทันที เร่งแรงปะทะชั่วคราวโดยแลกกับความล้าของร่างกายเล็กน้อย",
descEn:"Injects a field stimulant to snap poise back and surge striking power, trading a minor physical toll that never proves fatal.",
tiers:{
α:{postureRestore:30,selfRecoilPct:0.06,buff:{turns:2,atkMult:1.28,bonusPosture:12}},
β:{postureRestore:40,selfRecoilPct:0.05,buff:{turns:2,atkMult:1.38,bonusPosture:18}},
γ:{postureRestore:50,selfRecoilPct:0.04,buff:{turns:3,atkMult:1.48,bonusPosture:24}},
},
},
sk_vanguard_charge:{
id:"sk_vanguard_charge",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_polearms","wf_blades","wf_dual_daggers","wf_martial","wf_heavy_industrial"],
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.48,
hits:1,
postureDmg:26,
armorPierce:0.15,
tpOnKill:2,
weaponPerk:{family:"wf_polearms",selfHealPct:0.08,armorPierceBonus:0.10},
rowBonus:{row:"front",dmgMult:1.12},
name:"Vanguard Charge α",
nameEn:"Vanguard Charge α",
desc:"พุ่งเข้าฟาดฟันศัตรูเบื้องหน้าอย่างเฉียบขาด หากปลิดชีพได้จะฟื้นฟูแต้มยุทธวิธีกลับสู่ทีม และหากใช้หอกหรือง้าวจะเจาะเกราะลึกขึ้นพร้อมฟื้นฟูสภาพร่างกายระหว่างบุก",
descEn:"Lunges into a decisive melee strike that rallies tactical momentum on a kill; polearms deepen armor penetration and steady your own vitality.",
tiers:{
α:{mult:1.48,postureDmg:26,armorPierce:0.15,tpOnKill:2},
β:{mult:1.66,postureDmg:32,armorPierce:0.2,tpOnKill:2},
γ:{mult:1.85,postureDmg:38,armorPierce:0.25,tpOnKill:3},
},
},
sk_tactical_banner:{
id:"sk_tactical_banner",
tier:1,
rank:"α",
actionType:"sub",
category:"tactical",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:4,
cdUnit:"turns",
tpRegenBuffTurns:3,
tpRegenBuffAmt:1,
name:"Tactical Banner α",
nameEn:"Tactical Banner α",
desc:"ปักธงส่งสัญญาณประสานกำลังกลางแนวรบ เร่งอัตราฟื้นฟูแต้มยุทธวิธีของกองกำลังต่อเนื่องหลายรอบ",
descEn:"Plants a rallying standard across the line, accelerating shared tactical point recovery over the coming rounds.",
tiers:{
α:{tpRegenBuffTurns:3,tpRegenBuffAmt:1},
β:{tpRegenBuffTurns:3,tpRegenBuffAmt:2},
γ:{tpRegenBuffTurns:4,tpRegenBuffAmt:2},
},
},
sk_field_resuscitation:{
id:"sk_field_resuscitation",
tier:1,
rank:"α",
actionType:"main",
category:"medical",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:null,
artsSchools:[],
tpCost:2,
cd:4,
cdUnit:"turns",
reviveHpPct:0.28,
fallbackHealMult:0.14,
cleanse:15,
name:"Field Resuscitation α",
nameEn:"Field Resuscitation α",
desc:"ใช้อุปกรณ์กู้ชีพฉุกเฉินดึงเพื่อนร่วมทีมที่ล้มหมดสติกลับคืนสู่แนวรบ หากเป้าหมายยังมีสติอยู่จะช่วยปฐมพยาบาลเบาๆ แทน",
descEn:"Deploys emergency trauma gear to pull a downed ally back into the fight, or administers light stabilization if they are still standing.",
tiers:{
α:{reviveHpPct:0.28,fallbackHealMult:0.14,cleanse:15},
β:{reviveHpPct:0.36,fallbackHealMult:0.18,cleanse:22},
γ:{reviveHpPct:0.45,fallbackHealMult:0.22,cleanse:30},
},
},
sk_bulwark_taunt:{
id:"sk_bulwark_taunt",
tier:1,
rank:"α",
actionType:"sub",
category:"tactical",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:3,
cdUnit:"turns",
postureRestore:25,
categorizedBuffs:[
{kind:"buff",category:"TAUNT",value:1,turns:2},
{kind:"buff",category:"DEF",value:0.35,turns:2},
],
buff:{id:"sk_bulwark_taunt",turns:2,defMult:1.35,label:"ปราการตรึงแนวหน้า",labelEn:"Bulwark Taunt"},
name:"Bulwark Taunt α",
nameEn:"Bulwark Taunt α",
desc:"กระแทกแนวป้องกันประกาศท้าทายศัตรู ดึงความสนใจการโจมตีทั้งหมดเข้าหาตนเองพร้อมเสริมความแข็งแกร่งของเกราะ",
descEn:"Slams into an unyielding guard stance, drawing hostile focus onto yourself while reinforcing your armor.",
tiers:{
α:{
postureRestore:25,
categorizedBuffs:[
{kind:"buff",category:"TAUNT",value:1,turns:2},
{kind:"buff",category:"DEF",value:0.35,turns:2},
],
buff:{turns:2,defMult:1.35},
},
β:{
postureRestore:35,
categorizedBuffs:[
{kind:"buff",category:"TAUNT",value:1,turns:2},
{kind:"buff",category:"DEF",value:0.45,turns:2},
],
buff:{turns:2,defMult:1.45},
},
γ:{
postureRestore:45,
categorizedBuffs:[
{kind:"buff",category:"TAUNT",value:1,turns:3},
{kind:"buff",category:"DEF",value:0.55,turns:3},
],
buff:{turns:3,defMult:1.55},
},
},
},
sk_rousing_cadence:{
id:"sk_rousing_cadence",
tier:1,
rank:"α",
actionType:"sub",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_instruments"],
artsSchools:["arts_acoustic","arts_empathic"],
tpCost:1,
cd:4,
cdUnit:"turns",
teamBuff:true,
postureRestore:20,
cleanse:20,
buff:{id:"sk_rousing_cadence",turns:2,atkMult:1.16,artsBonus:1.16,label:"ท่วงทำนองปลุกใจ",labelEn:"Rousing Cadence"},
name:"Rousing Cadence α",
nameEn:"Rousing Cadence α",
desc:"บรรเลงจังหวะปลุกขวัญทั่วแนวรบ ฟื้นสมดุลการตั้งรับ ชะล้างอาการผิดปกติ และเร่งแรงปะทะให้ทั้งทีม",
descEn:"Plays an uplifting cadence across the line, steadying ally poise, easing afflictions, and sharpening team offense.",
tiers:{
α:{postureRestore:20,cleanse:20,buff:{turns:2,atkMult:1.16,artsBonus:1.16}},
β:{postureRestore:28,cleanse:30,buff:{turns:2,atkMult:1.24,artsBonus:1.24}},
γ:{postureRestore:36,cleanse:40,buff:{turns:3,atkMult:1.32,artsBonus:1.32}},
},
},
sk_blast_shells:{
id:"sk_blast_shells",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_firearms_explosives"],
artsSchools:["arts_explosive","arts_sankta_gun"],
tpCost:1,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
ranged:true,
antiAir:true,
mult:1.15,
hits:1,
postureDmg:22,
armorPierce:0.18,
armorShred:{value:0.15,turns:2},
weaponPerk:{family:"wf_firearms_explosives",stunChance:0.20},
name:"Concussive Shells α",
nameEn:"Concussive Shells α",
desc:"ยิงกระสุนแรงอัดระเบิดกระจายสะเก็ดทั่วแนวรบศัตรู กัดกร่อนเกราะและสั่นคลอนแนวตั้งรับ หากใช้ปืนอาร์ตส์หรือวัตถุระเบิดมีโอกาสทำให้ศัตรูมึนงงชะงักงัน",
descEn:"Fires concussive blast shells across the entire hostile formation, cracking armor and rattling poise; firearms and explosives can briefly stun targets.",
tiers:{
α:{mult:1.15,postureDmg:22,armorPierce:0.18},
β:{mult:1.34,postureDmg:28,armorPierce:0.24},
γ:{mult:1.55,postureDmg:36,armorPierce:0.30},
},
},
sk_piercing_arrow:{
id:"sk_piercing_arrow",
tier:1,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_bows"],
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
ranged:true,
antiAir:true,
ignoreRowGuard:true,
mult:1.42,
hits:1,
postureDmg:28,
armorPierce:0.25,
execute:{threshold:0.50,dmgMult:1.25},
weaponPerk:{family:"wf_bows",markTurns:2},
rowBonus:{row:"back",dmgMult:1.12},
name:"Weakpoint Arrow α",
nameEn:"Weakpoint Arrow α",
desc:"น้าวสายธนูเล็งรอยต่อเกราะของศัตรูแนวหลังหรือกลางอากาศ ยิงซ้ำเติมเป้าหมายที่บาดเจ็บได้เฉียบขาด และเมื่อใช้ธนูหรือหน้าไม้จะทิ้งเครื่องหมายชี้เป้าให้ทีมรุมโจมตีต่อ",
descEn:"Draws a disciplined shot aimed at armor seams that punishes wounded targets; bows and crossbows also mark the target for follow-up fire.",
tiers:{
α:{mult:1.42,postureDmg:28,armorPierce:0.25},
β:{mult:1.66,postureDmg:35,armorPierce:0.32},
γ:{mult:1.92,postureDmg:44,armorPierce:0.40},
},
},
sk_gravity_well:{
id:"sk_gravity_well",
tier:1,
rank:"α",
actionType:"sub",
category:"arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_gravity","arts_spatial"],
tpCost:1,
cd:4,
cdUnit:"turns",
aoe:"all_enemies",
enemyPostureDmg:20,
enemyDebuffs:[{category:"ATK",value:0.20,turns:2}],
name:"Gravity Well α",
nameEn:"Gravity Well α",
desc:"บีบอัดแรงโน้มถ่วงรอบแนวรบศัตรู ตรึงน้ำหนักกดทับให้เสียสมดุลและบั่นทอนแรงโจมตีของข้าศึก",
descEn:"Compresses localized gravity over hostile ranks, weighing down enemy footing and blunting their strikes.",
tiers:{
α:{enemyPostureDmg:20,enemyDebuffs:[{category:"ATK",value:0.20,turns:2}]},
β:{enemyPostureDmg:28,enemyDebuffs:[{category:"ATK",value:0.26,turns:2}]},
γ:{enemyPostureDmg:36,enemyDebuffs:[{category:"ATK",value:0.32,turns:3}]},
},
},
sk_crag_splitter:{
id:"sk_crag_splitter",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_heavy_industrial"],
artsSchools:["arts_transmute"],
synergyReq:{weaponFamilies:["wf_heavy_industrial"],subArts:["sub_geo"],artsSchools:["arts_transmute"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.85,
hits:1,
postureDmg:42,
armorPierce:0.3,
rowShift:"back",
weaponPerk:{family:"wf_heavy_industrial",stunChance:0.30,selfHealPct:0.10},
impairment:{type:"corrosion",amount:35},
name:"Crag Splitter",
nameEn:"Crag Splitter",
desc:"ผนึกอาร์ตส์ปฐพีลงในค้อนหนักแล้วกระแทกพื้นแยกหินผา บดทำลายเกราะและซัดศัตรูกระเด็น หากใช้ค้อนหนักหรืออาวุธอุตสาหกรรมมีโอกาสทำให้เป้าหมายมึนงงพร้อมดึงพลังปฐพีฟื้นฟูร่างกายตนเอง",
descEn:"Drives geomantic Arts through an industrial hammer to split bedrock and knock foes back; heavy industrial arms can stun targets while drawing earth resonance to mend your wounds.",
},
sk_calcification:{
id:"sk_calcification",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_shields","wf_martial"],
artsSchools:["arts_transmute","arts_healing"],
synergyReq:{weaponFamilies:["wf_shields","wf_martial"],subArts:["sub_calcify"],artsSchools:["arts_transmute"]},
tpCost:2,
cd:5,
delayCdUntilEnd:true,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
mult:0.72,
hits:1,
postureDmg:16,
impairment:{type:"corrosion",amount:32},
teamHealMult:0.16,
cleanse:18,
enemyDebuff:{category:"RES",value:0.25,turns:2},
channelStance:{
turns:3,
lockMainAction:true,
mode:"hybrid_calcify",
postCd:5,
mult:0.72,
postureDmg:16,
teamHealPct:0.16,
cleanse:18,
impairment:{type:"corrosion",amount:32},
enemyDebuff:{category:"RES",value:0.25,turns:2},
},
enhanceCategory:"self_row",
name:"Calcification",
nameEn:"Calcification",
desc:"เข้าสู่ท่าร่ายแปรสภาพหินปูนต่อเนื่อง 3 เทิร์น (ล็อกการโจมตีหลัก) ฟื้นฟูทีมและกัดกร่อนพร้อมลด RES ศัตรูทุกเทิร์น จบแล้วติด CD 5",
descEn:"Enters a 3-turn Channeled Stance (locks Main Attack), healing allies while corroding and shredding enemy RES every turn; CD 5 starts after channeling ends.",
},
sk_destreza:{
id:"sk_destreza",
tier:2,
actionType:"sub",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_blades"],
artsSchools:["arts_transmute"],
synergyReq:{weaponFamilies:["wf_blades"],subArts:["sub_alch"],artsSchools:["arts_transmute"]},
tpCost:2,
cd:5,
delayCdUntilEnd:true,
cdUnit:"turns",
channel:"HYBRID",
ranged:true,
transformBuff:{
id:"destreza",
turns:3,
postCd:5,
ranged:true,
atkMult:1.35,
impairment:{type:"corrosion",amount:32},
label:"Destreza",
labelEn:"Destreza",
},
buff:{
id:"sk_destreza",
turns:3,
atkMult:1.35,
ranged:true,
infuseElement:"corrosion",
infuseAmount:32,
postCd:5,
isTransform:true,
label:"Destreza",
labelEn:"Destreza",
},
enhanceCategory:"weapon_arts",
name:"Destreza",
nameEn:"Destreza",
desc:"ปลดปล่อยกระบวนดาบอัลเคมี 3 เทิร์น การตีปกติกลายเป็นระยะไกล+เพิ่มพลังโจมตีและสะสมพิษกัดกร่อนทุกครั้ง จบแล้วเริ่มนับ CD 5",
descEn:"Enters a 3-turn Transform Buff: basic attacks become ranged with boosted ATK and stack Corrosion/Poison; CD 5 begins once the buff expires.",
},
sk_volcano:{
id:"sk_volcano",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech"],
artsSchools:["arts_elemental"],
synergyReq:{weaponFamilies:["wf_catalysts_tech"],subArts:["sub_thermal"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
randomTargets:true,
channelStance:{turns:2,lockMainAction:true,hitsMin:3,hitsMax:5,mult:0.58,postureDmg:10,impairment:{type:"burn",amount:22}},
mult:0.58,
hits:4,
postureDmg:10,
ranged:true,
antiAir:true,
impairment:{type:"burn",amount:22},
name:"Volcano",
nameEn:"Volcano",
desc:"เข้าสู่ท่าร่ายปะทุต่อเนื่องสองรอบโดยหยุดการโจมตีปกติ ระดมยิงห่าลาวาหลอมละลายสุ่มถล่มศัตรูหลายระลอกพร้อมสะสมเพลิงเผาไหม้ทั่วแนวรบ",
descEn:"Enters a two-turn volcanic channeling stance that locks main attacks while raining erratic barrages of molten lava across random enemies.",
},
sk_overloading_mode:{
id:"sk_overloading_mode",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_firearms_explosives"],
artsSchools:["arts_sankta_gun"],
synergyReq:{weaponFamilies:["wf_firearms_explosives"],subArts:["sub_firearm"],artsSchools:["arts_sankta_gun"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
randomTargets:true,
mult:0.46,
hits:5,
postureDmg:28,
weaponPerk:{family:"wf_firearms_explosives",bonusHits:1},
ranged:true,
antiAir:true,
ignoreRowGuard:true,
rowBonus:{row:"back",dmgMult:1.12},
name:"Overloading Mode",
nameEn:"Overloading Mode",
desc:"เร่งอัตราเหนี่ยวไกปืนอาร์ตส์สาดกระสุนสุ่มถล่มเป้าหมายทั่วสนามรบอย่างต่อเนื่อง หากถือปืนอาร์ตส์หรือวัตถุระเบิดจะยิงเสริมเพิ่มอีกหนึ่งระลอก",
descEn:"Pushes your firearm into rapid-fire overdrive, peppering random enemies across the field; dedicated firearms squeeze out an extra burst.",
},
sk_chixiao_unsheath:{
id:"sk_chixiao_unsheath",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_dual_daggers"],
artsSchools:[],
synergyReq:{weaponFamilies:["wf_blades","wf_dual_daggers"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
pierceRows:true,
mult:1.12,
hits:2,
postureDmg:32,
armorPierce:0.25,
stunChance:0.25,
weaponPerk:{family:"wf_blades",execute:{threshold:0.45,dmgMult:1.30}},
artsBonusPerk:{subArts:["sub_body_aug","sub_thermal"],artsSchools:["arts_augment","arts_elemental"],bonusHits:2,bonusArtsPct:0.15},
rowBonus:{row:"front",dmgMult:1.10},
name:"Chi Xiao: Unsheath",
nameEn:"Chi Xiao: Unsheath",
desc:"วิถีดาบคู่และดาบยาวฟาดคลื่นสีชาดทะลุทั้งแนวหน้าและแนวหลังพร้อมมีโอกาสทำให้ชะงัก หากมีอาร์ตส์เสริมกายาหรือเพลิงร่วมด้วยจะเร่งจังหวะฟันซ้ำพร้อมแทรกอานุภาพอาร์ตส์ทุกคมดาบ",
descEn:"A pure twin-blade unsheathing arc cleaving both rows with a chance to stun; if paired with Augment or Thermal Arts, unleashes rapid follow-up cuts laced with bonus Arts damage.",
},
sk_phase_ambush:{
id:"sk_phase_ambush",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_dual_daggers"],
artsSchools:["arts_spatial","arts_shadow"],
synergyReq:{weaponFamilies:["wf_dual_daggers"],subArts:["sub_spatial","sub_shadow"],artsSchools:["arts_spatial","arts_shadow"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.02,
hits:2,
postureDmg:26,
armorPierce:0.3,
ignoreRowGuard:true,
rowShift:"front",
name:"Phase-Step Ambush",
nameEn:"Phase-Step Ambush",
desc:"ก้าวผ่านเงามืดและรอยแยกมิติอ้อมแนวป้องกัน บุกจู่โจมจุดตายของศัตรูแนวหลังโดยตรง",
descEn:"Slips through shadow and spatial folds past the vanguard to ambush exposed backline targets.",
},
sk_glass_aegis:{
id:"sk_glass_aegis",
tier:2,
actionType:"sub",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_shields","wf_catalysts_tech"],
artsSchools:["arts_transmute","arts_kinetic"],
synergyReq:{weaponFamilies:["wf_shields","wf_catalysts_tech"],subArts:["sub_geo","sub_barrier"],artsSchools:["arts_transmute","arts_kinetic"]},
tpCost:1,
cd:5,
cdUnit:"turns",
teamBuff:true,
postureRestore:30,
barrierSpec:{target:"team",hpPct:0.16,flat:14},
shieldChargesSpec:{target:"team",charges:1},
enhanceCategory:"self_row",
buff:{id:"sk_glass_aegis",turns:2,defMult:1.35,resBonus:20,label:"โล่ผลึกแก้ว",labelEn:"Glass Aegis"},
name:"Glass Aegis",
nameEn:"Glass Aegis",
desc:"กางม่านผลึกซิลิกาและแรงต้านจลน์คลุมพันธมิตร ปัดป้องทั้งแรงกระแทกและคลื่นอาร์ตส์",
descEn:"Raises a crystalline kinetic barrier across your squad, blunting both physical shock and hostile Arts.",
},
sk_rail_lance:{
id:"sk_rail_lance",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_polearms"],
artsSchools:["arts_elemental","arts_transmute"],
synergyReq:{weaponFamilies:["wf_polearms"],subArts:["sub_electro","sub_geo"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
pierceRows:true,
mult:1.68,
hits:1,
postureDmg:30,
armorPierce:0.35,
impairment:{type:"nervous",amount:30},
name:"Rail-Lance",
nameEn:"Rail-Lance",
desc:"เหนี่ยวนำกระแสไฟฟ้าแรงสูงตามด้ามหอก พุ่งแทงเป็นเส้นตรงเจาะทะลุศัตรูตั้งแต่แนวหน้าถึงแนวหลัง",
descEn:"Accelerates a polearm thrust along an electromagnetic arc, impaling targets from front to back row.",
},
sk_frost_nova_echo:{
id:"sk_frost_nova_echo",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech","wf_instruments"],
artsSchools:["arts_elemental"],
synergyReq:{weaponFamilies:["wf_catalysts_tech","wf_instruments"],subArts:["sub_cryo"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
mult:1.38,
hits:1,
postureDmg:22,
ranged:true,
impairment:{type:"freeze",amount:42},
name:"Frost Nova Echo",
nameEn:"Frost Nova Echo",
desc:"ปลดปล่อยคลื่นไอเย็นเยือกแข็งกระจายทั่วสมรภูมิ แช่แข็งข้อต่อและบั่นทอนจังหวะศัตรูทุกแถว",
descEn:"Sends a bitter wave of sub-zero Originium frost across the battlefield, chilling every foe to the bone.",
},
sk_neural_static:{
id:"sk_neural_static",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_instruments","wf_catalysts_tech"],
artsSchools:["arts_acoustic","arts_elemental"],
synergyReq:{weaponFamilies:["wf_instruments","wf_catalysts_tech"],subArts:["sub_sonar","sub_electro","sub_res_shock"],artsSchools:["arts_acoustic"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
mult:1.32,
hits:1,
postureDmg:26,
ranged:true,
impairment:{type:"nervous",amount:44},
name:"Neural Static",
nameEn:"Neural Static",
desc:"แผ่คลื่นสั่นพ้องความถี่สูงแทรกแซงระบบประสาทศัตรู ทำให้การร่ายอาร์ตส์และท่าตั้งรับแตกกระเจิง",
descEn:"Broadcasts dissonant acoustic static that scrambles enemy nerves and fractures their concentration.",
},
sk_radiant_lance:{
id:"sk_radiant_lance",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_polearms"],
artsSchools:["arts_elemental"],
synergyReq:{weaponFamilies:["wf_polearms"],subArts:["sub_photonic"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"TRUE",
mult:1.62,
hits:1,
postureDmg:30,
impairment:{type:"burn",amount:28},
name:"Radiant Lance",
nameEn:"Radiant Lance",
desc:"ควบแน่นลำแสงคาซิเมียร์ซไว้ที่ปลายหอก พุ่งทลายม่านป้องกันและเกราะทุกชนิดด้วยความสว่างเจิดจ้า",
descEn:"Condenses blinding Kazimierzian radiance along the spearhead, piercing defenses with pure light.",
},
sk_gale_volley:{
id:"sk_gale_volley",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_bows"],
artsSchools:["arts_elemental"],
synergyReq:{weaponFamilies:["wf_bows"],subArts:["sub_aero"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
mult:1.35,
hits:1,
postureDmg:22,
markTurns:2,
weaponPerk:{family:"wf_bows",postureBonus:10},
ranged:true,
antiAir:true,
rowBonus:{row:"back",dmgMult:1.12},
name:"Gale Volley",
nameEn:"Gale Volley",
desc:"ใช้กระแสลมนำวิถีลูกศรกวาดศัตรูทั้งแนวรบและกลางอากาศพร้อมเปิดจุดอ่อนชี้เป้าทั่วสนามรบ หากใช้ธนูหรือหน้าไม้จะยิ่งกระแทกสมดุลศัตรูได้หนักหน่วงขึ้น",
descEn:"Guides a storm of wind-borne arrows across grounded and airborne enemies, marking the formation; bows and crossbows deal heavier posture shock.",
},
sk_synaptic_palm:{
id:"sk_synaptic_palm",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_martial"],
artsSchools:["arts_augment","arts_elemental"],
synergyReq:{weaponFamilies:["wf_martial"],subArts:["sub_electro","sub_body_aug"],artsSchools:["arts_augment"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.68,
hits:1,
postureDmg:40,
armorPierce:0.25,
impairment:{type:"nervous",amount:36},
name:"Synaptic Palm",
nameEn:"Synaptic Palm",
desc:"กระตุ้นเส้นประสาทด้วยประจุไฟฟ้าแล้วซัดฝ่ามือเข้าจุดศูนย์ถ่วง ทำให้ศัตรูชะงักและเสียสมดุลในพริบตา",
descEn:"Delivers a bio-electric palm strike straight into the target's core, jarring nerves and collapsing poise.",
},
sk_bio_flame_ward:{
id:"sk_bio_flame_ward",
tier:2,
actionType:"sub",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech"],
artsSchools:["arts_healing"],
synergyReq:{weaponFamilies:["wf_catalysts_tech"],subArts:["sub_bio_flame","sub_hemostasis"],artsSchools:["arts_healing"]},
tpCost:2,
cd:5,
cdUnit:"turns",
teamBuff:true,
teamHealMult:0.24,
cleanse:32,
barrierSpec:{target:"team",hpPct:0.18,flat:16},
enhanceCategory:"self_row",
buff:{id:"sk_bio_flame_ward",turns:2,resBonus:18,healBonus:1.25,label:"เปลวไฟชีวภาพ",labelEn:"Bio-Flame Ward"},
name:"Bio-Flame Ward",
nameEn:"Bio-Flame Ward",
desc:"จุดเปลวไฟชีวภาพอันอบอุ่นโอบล้อมพันธมิตร สมานบาดแผลและเผาผลาญพิษอาร์ตส์ที่ตกค้างให้หมดสิ้น",
descEn:"Kindles a gentle bio-flame around your squad, knitting wounds and burning away lingering afflictions.",
},
sk_sanguine_reap:{
id:"sk_sanguine_reap",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_polearms","wf_blades"],
artsSchools:["arts_witchcraft"],
synergyReq:{weaponFamilies:["wf_polearms","wf_blades"],subArts:["sub_blood"],artsSchools:["arts_witchcraft"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"ARTS_RES",
mult:1.62,
hits:1,
postureDmg:24,
lifesteal:0.3,
impairment:{type:"necrosis",amount:36},
name:"Sanguine Reap",
nameEn:"Sanguine Reap",
desc:"เหวี่ยงคมอาวุธผนึกอาร์ตส์โลหิตซาร์คาซ ฉีกกระชากพลังชีวิตศัตรูมาหล่อเลี้ยงบาดแผลของตนเอง",
descEn:"Sweeps a Sarkaz blood-Arts arc that drains enemy vitality and knits your own wounds.",
},
sk_boreal_snare:{
id:"sk_boreal_snare",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_bows"],
artsSchools:["arts_witchcraft","arts_elemental"],
synergyReq:{weaponFamilies:["wf_bows"],subArts:["sub_snowpriest","sub_cryo"],artsSchools:["arts_witchcraft"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.56,
hits:1,
postureDmg:28,
ranged:true,
antiAir:true,
ignoreRowGuard:true,
rowShift:"front",
impairment:{type:"freeze",amount:40},
name:"Boreal Snare",
nameEn:"Boreal Snare",
desc:"ยิงลูกศรจารึกคาถาแดนเหนือพุ่งตรึงศัตรูแนวหลังให้แข็งค้างกลางเกล็ดน้ำแข็ง",
descEn:"Looses a northern rune-carved arrow that pins backline targets inside creeping rime.",
},
sk_phantom_chorus:{
id:"sk_phantom_chorus",
tier:2,
actionType:"sub",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_instruments"],
artsSchools:["arts_acoustic","arts_empathic"],
synergyReq:{weaponFamilies:["wf_instruments"],subArts:["sub_hypnosis","sub_illusion","sub_empathy"],artsSchools:["arts_empathic","arts_acoustic"]},
tpCost:1,
cd:5,
cdUnit:"turns",
teamBuff:true,
buff:{id:"sk_phantom_chorus",turns:2,atkMult:1.24,artsBonus:1.28,label:"ประสานเสียงมายา",labelEn:"Phantom Chorus"},
name:"Phantom Chorus",
nameEn:"Phantom Chorus",
desc:"บรรเลงท่วงทำนองลวงตาปลุกเร้าจิตใจพันธมิตรให้ปลดปล่อยอาร์ตส์และอาวุธได้เหนือขีดจำกัด",
descEn:"Weaves a haunting refrain that elevates ally resolve and amplifies Arts resonance across the squad.",
},
sk_gravity_collapse:{
id:"sk_gravity_collapse",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech","wf_polearms","wf_heavy_industrial"],
artsSchools:["arts_gravity","arts_spatial"],
synergyReq:{weaponFamilies:["wf_catalysts_tech","wf_polearms","wf_heavy_industrial"],subArts:["sub_gravity"],artsSchools:["arts_gravity"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
ranged:true,
antiAir:true,
mult:1.45,
hits:1,
postureDmg:36,
enemyDebuffs:[{category:"ATK",value:0.22,turns:2}],
name:"Gravitational Collapse",
nameEn:"Gravitational Collapse",
desc:"สร้างหลุมแรงดึงดูดฉับพลันเหนือแนวรบข้าศึก ดึงเป้าหมายกลางอากาศลงกระแทกพื้นพร้อมกดทับสมดุลทั้งกองกำลัง",
descEn:"Triggers a sudden gravity sink over hostile ranks, dragging airborne foes down and crushing enemy poise.",
},
sk_pyro_detonator:{
id:"sk_pyro_detonator",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_firearms_explosives","wf_catalysts_tech"],
artsSchools:["arts_explosive","arts_elemental"],
synergyReq:{weaponFamilies:["wf_firearms_explosives","wf_catalysts_tech"],subArts:["sub_detonation"],artsSchools:["arts_explosive"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
ranged:true,
antiAir:true,
mult:1.52,
hits:1,
postureDmg:28,
impairment:{type:"burn",amount:44},
name:"Ignition Detonator",
nameEn:"Ignition Detonator",
desc:"จุดชนวนดินระเบิดออริจิเนียมแบบลูกโซ่ทั่วแนวรบ ส่งคลื่นความร้อนแผดเผาและทำลายแนวตั้งรับศัตรูพร้อมกัน",
descEn:"Triggers a chain of Originium charges across enemy lines, engulfing the field in searing blast waves.",
},
sk_chrono_stillness:{
id:"sk_chrono_stillness",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech","wf_dual_daggers","wf_blades"],
artsSchools:["arts_chrono","arts_spatial"],
synergyReq:{weaponFamilies:["wf_catalysts_tech","wf_dual_daggers","wf_blades"],subArts:["sub_chrono"],artsSchools:["arts_chrono"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"ARTS_RES",
ranged:true,
ignoreRowGuard:true,
mult:1.55,
hits:1,
postureDmg:26,
stunChance:0.35,
markTurns:2,
tpGain:2,
name:"Stolen Second",
nameEn:"Stolen Second",
desc:"แช่แข็งเสี้ยววินาทีรอบเป้าหมายแนวหลัง เปิดจุดอ่อนและมีโอกาสตรึงศัตรูให้หยุดชะงัก พร้อมดึงจังหวะยุทธวิธีกลับคืนสู่ฝ่ายตนเอง",
descEn:"Freezes a heartbeat around a distant target, marking and potentially stunning them while reclaiming tactical momentum.",
},
sk_hydro_jet:{
id:"sk_hydro_jet",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech","wf_bows","wf_firearms_explosives"],
artsSchools:["arts_elemental"],
synergyReq:{weaponFamilies:["wf_catalysts_tech","wf_bows","wf_firearms_explosives"],subArts:["sub_hydro"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"ARTS_RES",
pierceRows:true,
ranged:true,
antiAir:true,
mult:1.58,
hits:1,
postureDmg:32,
impairment:{type:"freeze",amount:36},
name:"High-Pressure Hydro Jet",
nameEn:"High-Pressure Hydro Jet",
desc:"บีบอัดกระแสน้ำแรงดันสูงพุ่งทะลวงเป็นเส้นตรงตั้งแต่แนวหน้าถึงแนวหลัง ซัดศัตรูให้หนาวสะท้านและเสียหลัก",
descEn:"Blasts a razor-thin jet of pressurized water straight through front and back rows, chilling and staggering targets.",
},
sk_kinetic_rebound:{
id:"sk_kinetic_rebound",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_heavy_industrial","wf_shields","wf_martial"],
artsSchools:["arts_kinetic"],
synergyReq:{weaponFamilies:["wf_heavy_industrial","wf_shields","wf_martial"],subArts:["sub_shockwave","sub_telekinesis"],artsSchools:["arts_kinetic"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
mult:1.46,
hits:1,
postureDmg:40,
armorPierce:0.22,
rowShift:"back",
name:"Kinetic Shockwave",
nameEn:"Kinetic Shockwave",
desc:"อัดแรงสั่นสะเทือนจลน์ลงสู่พื้นดินและอาวุธหนัก ปลดปล่อยคลื่นกระแทกซัดแนวรบศัตรูให้พังทลายพร้อมกัน",
descEn:"Channels kinetic force through heavy arms into a ground-shattering shockwave that breaks enemy formations.",
},
sk_prescient_gaze:{
id:"sk_prescient_gaze",
tier:2,
actionType:"sub",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_instruments","wf_catalysts_tech"],
artsSchools:["arts_empathic"],
synergyReq:{weaponFamilies:["wf_instruments","wf_catalysts_tech"],subArts:["sub_foresight"],artsSchools:["arts_empathic"]},
tpCost:1,
cd:5,
cdUnit:"turns",
teamBuff:true,
cleanse:30,
postureRestore:28,
buff:{id:"sk_prescient_gaze",turns:2,defMult:1.32,resBonus:22,label:"เนตรหยั่งรู้",labelEn:"Prescient Gaze"},
name:"Prescient Gaze",
nameEn:"Prescient Gaze",
desc:"อ่านเจตนาและจังหวะการลงมือของศัตรูล่วงหน้า เตือนภัยให้ทั้งทีมตั้งรับได้แม่นยำและขจัดอาการปั่นป่วนทางจิต",
descEn:"Reads hostile intent moments ahead, guiding allies to brace cleanly while clearing mental interference.",
},
sk_banshee_curse:{
id:"sk_banshee_curse",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech","wf_instruments"],
artsSchools:["arts_witchcraft"],
synergyReq:{weaponFamilies:["wf_catalysts_tech","wf_instruments"],subArts:["sub_banshee"],artsSchools:["arts_witchcraft"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"TRUE",
ranged:true,
mult:1.58,
hits:1,
postureDmg:26,
impairment:{type:"necrosis",amount:44},
name:"Banshee Bone-Curse",
nameEn:"Banshee Bone-Curse",
desc:"จารึกวาจาสิทธิ์แห่งเผ่าแบนชีผ่านเสียงและคทา ทะลุเกราะป้องกันเข้ากัดกร่อนแก่นชีวิตของเป้าหมายโดยตรง",
descEn:"Etches an ancient Banshee hex into resonance, bypassing armor to rot the target's vitality from within.",
},
sk_gargoyle_bulwark:{
id:"sk_gargoyle_bulwark",
tier:2,
actionType:"sub",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_shields","wf_heavy_industrial"],
artsSchools:["arts_witchcraft","arts_transmute"],
synergyReq:{weaponFamilies:["wf_shields","wf_heavy_industrial"],subArts:["sub_gargoyle"],artsSchools:["arts_witchcraft"]},
tpCost:2,
cd:4,
cdUnit:"turns",
postureRestore:38,
barrierSpec:{target:"self",hpPct:0.25,flat:24},
shieldChargesSpec:{target:"self",charges:2},
enhanceCategory:"self_row",
buff:{id:"sk_gargoyle_bulwark",turns:2,defMult:1.50,counterReady:true,infuseElement:"corrosion",infuseAmount:30,label:"ศิลาการ์กอยล์",labelEn:"Gargoyle Stone"},
name:"Gargoyle Stonework",
nameEn:"Gargoyle Stonework",
desc:"เคลือบเกราะและอาวุธด้วยอาร์ตส์ศิลาโบราณแห่งการ์กอยล์ ตั้งหลักรับแรงปะทะพร้อมสวนกลับด้วยผงกัดกร่อน",
descEn:"Encases armor and arms in ancient Gargoyle stone-Arts, bracing for punishing counters laced with corrosion.",
},
sk_djall_nightmare:{
id:"sk_djall_nightmare",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_dual_daggers","wf_instruments"],
artsSchools:["arts_witchcraft","arts_empathic"],
synergyReq:{weaponFamilies:["wf_dual_daggers","wf_instruments"],subArts:["sub_djall"],artsSchools:["arts_witchcraft"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"ARTS_RES",
ignoreRowGuard:true,
mult:1.54,
hits:1,
postureDmg:26,
lifesteal:0.28,
impairment:{type:"necrosis",amount:40},
name:"Djall Nightmare Veil",
nameEn:"Djall Nightmare Veil",
desc:"แทรกซึมเข้าสู่ห้วงภวังค์ของศัตรูแนวหลัง กัดกินจิตวิญญาณและสูบพลังชีวิตกลับมาหล่อเลี้ยงตนเอง",
descEn:"Slips into a backline foe's waking nightmare, withering their spirit while siphoning vitality back to you.",
},
sk_shadow_fang:{
id:"sk_shadow_fang",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_dual_daggers","wf_bows"],
artsSchools:["arts_shadow"],
synergyReq:{weaponFamilies:["wf_dual_daggers","wf_bows"],subArts:["sub_shadow"],artsSchools:["arts_shadow"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
ranged:true,
antiAir:true,
ignoreRowGuard:true,
mult:0.86,
hits:2,
postureDmg:26,
armorPierce:0.34,
impairment:{type:"necrosis",amount:30},
name:"Umbral Fang",
nameEn:"Umbral Fang",
desc:"ซ่อนเร้นคมอาวุธในเงามืดแล้วจู่โจมข้ามแนวป้องกันสองจังหวะซ้อน เจาะเกราะและทิ้งรอยกัดกร่อนแห่งเงา",
descEn:"Strikes twice out of living shadow past the frontline, rending armor and leaving creeping necrosis behind.",
},
sk_return_to_silence:{
id:"sk_return_to_silence",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:["wf_dual_daggers","wf_blades"],
artsSchools:[],
synergyReq:{weaponFamilies:["wf_dual_daggers","wf_blades"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
randomTargets:true,
mult:0.50,
hits:5,
postureDmg:24,
armorPierce:0.22,
stunChance:0.22,
execute:{threshold:0.40,dmgMult:1.30},
weaponPerk:{family:"wf_dual_daggers",bonusHits:1},
artsBonusPerk:{subArts:["sub_body_aug","sub_shadow"],artsSchools:["arts_augment","arts_shadow"],bonusArtsPct:0.15},
name:"Return to Silence",
nameEn:"Return to Silence",
desc:"เพลงดาบคู่อัศวินดำอันบริสุทธิ์ไร้ซึ่งอาร์ตส์ สาดคมดาบพายุสังหารสุ่มฟันทั่วสนามรบพร้อมปลดอาวุธและเผด็จศึกศัตรูที่บาดเจ็บ หากถือมีดคู่จะเร่งจังหวะฟันถี่ขึ้นอย่างเหนือชั้น",
descEn:"Pure Arts-free twin-blade mastery inspired by the Black Knight, storming random foes with disarming strikes and lethal finishers; twin blades unleash extra cuts.",
},
sk_fortress_breaker:{
id:"sk_fortress_breaker",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:["wf_heavy_industrial","wf_shields"],
artsSchools:[],
synergyReq:{weaponFamilies:["wf_heavy_industrial","wf_shields"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.80,
hits:1,
postureDmg:48,
armorPierce:0.35,
armorShred:{value:0.25,turns:2},
stunChance:0.30,
rowShift:"back",
weaponPerk:{family:"wf_heavy_industrial",selfHealPct:0.10},
artsBonusPerk:{subArts:["sub_geo","sub_shockwave"],artsSchools:["arts_transmute","arts_kinetic"],bonusArtsPct:0.18},
name:"Fortress Breaker",
nameEn:"Fortress Breaker",
desc:"ประสานโล่หนักและค้อนอุตสาหกรรมกระแทกเปิดแนวหน้า บดทำลายเกราะและซัดเป้าหมายกระเด็นพร้อมโอกาสทำให้มึนงง",
descEn:"Combines heavy shield momentum with industrial hammer force to shatter armor, knock targets back, and stagger foes without Arts.",
},
sk_skirmisher_volley:{
id:"sk_skirmisher_volley",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:["wf_bows","wf_polearms"],
artsSchools:[],
synergyReq:{weaponFamilies:["wf_bows","wf_polearms"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
ranged:true,
antiAir:true,
ignoreRowGuard:true,
mult:0.88,
hits:2,
postureDmg:28,
armorPierce:0.28,
markTurns:2,
weaponPerk:{family:"wf_bows",bonusHits:1},
artsBonusPerk:{subArts:["sub_aero","sub_electro"],artsSchools:["arts_elemental"],bonusArtsPct:0.15},
name:"Skirmisher Volley",
nameEn:"Skirmisher Volley",
desc:"ผสานศาสตร์อาวุธระยะไกลกับหอกซัดโจมตีต่อเนื่องข้ามแนวหน้า ชี้เป้าจุดอ่อนและสกัดเป้าหมายกลางอากาศได้อย่างแม่นยำ",
descEn:"Blends ranged archery with polearm skirmishing to strike past the frontline, marking targets and grounding airborne foes.",
},
sk_twin_fang_flurry:{
id:"sk_twin_fang_flurry",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:["wf_martial","wf_dual_daggers"],
artsSchools:[],
synergyReq:{weaponFamilies:["wf_martial","wf_dual_daggers"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
mult:0.60,
hits:3,
postureDmg:34,
armorPierce:0.22,
lifesteal:0.20,
weaponPerk:{family:"wf_martial",stunChance:0.30},
artsBonusPerk:{subArts:["sub_body_aug"],artsSchools:["arts_augment"],bonusHits:1,bonusArtsPct:0.12},
name:"Twin-Fang Flurry",
nameEn:"Twin-Fang Flurry",
desc:"รุกประชิดด้วยศิลปะหมัดมวยผสานมีดสั้นจู่โจมสามจังหวะซ้อน ฟื้นฟูกำลังกายจากจังหวะปะทะและกดดันสมดุลศัตรูไม่หยุดยั้ง",
descEn:"Weaves martial strikes with twin-blade slashes in a relentless three-hit rush that sustains your stamina and overwhelms guard.",
},
sk_bayonet_breach:{
id:"sk_bayonet_breach",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:["wf_firearms_explosives","wf_blades"],
artsSchools:[],
synergyReq:{weaponFamilies:["wf_firearms_explosives","wf_blades"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
pierceRows:true,
ranged:true,
mult:0.96,
hits:2,
postureDmg:32,
armorPierce:0.32,
armorShred:{value:0.18,turns:2},
weaponPerk:{family:"wf_firearms_explosives",bonusHits:1},
artsBonusPerk:{subArts:["sub_firearm","sub_detonation"],artsSchools:["arts_sankta_gun","arts_explosive"],bonusArtsPct:0.16},
name:"Bayonet Breach",
nameEn:"Bayonet Breach",
desc:"ยิงเปิดทางแล้วพุ่งแทงซ้ำทะลุแนวหน้าถึงแนวหลัง กัดเซาะเกราะและเปิดช่องโหว่ให้แนวรบของทีมบุกต่อได้ทันที",
descEn:"Fires a point-blank breaching shot followed by a piercing blade lunge through both rows, shredding enemy armor.",
},
sk_phalanx_impale:{
id:"sk_phalanx_impale",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:["wf_polearms","wf_shields"],
artsSchools:[],
synergyReq:{weaponFamilies:["wf_polearms","wf_shields"]},
tpCost:2,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
pierceRows:true,
mult:1.56,
hits:1,
postureDmg:36,
postureRestore:22,
armorPierce:0.30,
buff:{id:"sk_phalanx_impale",turns:1,defMult:1.25,label:"ขบวนหอกโล่",labelEn:"Phalanx Guard"},
weaponPerk:{family:"wf_polearms",execute:{threshold:0.45,dmgMult:1.25}},
artsBonusPerk:{subArts:["sub_barrier","sub_photonic"],artsSchools:["arts_kinetic","arts_elemental"],bonusArtsPct:0.15},
name:"Phalanx Impale",
nameEn:"Phalanx Impale",
desc:"ตั้งแนวโล่พร้อมแทงหอกเป็นเส้นตรงทะลุสองแนวรบ ฟื้นสมดุลและเสริมแนวป้องกันของตนเองในจังหวะเดียวกัน",
descEn:"Locks shields while driving a spear straight through front and back rows, steadying your stance and raising guard.",
},
sk_pyro_cyclone:{
id:"sk_pyro_cyclone",
tier:2,
actionType:"main",
category:"synergy",
comboType:"arts_arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_elemental"],
synergyReq:{subArts:["sub_thermal","sub_aero"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
randomTargets:true,
channelStance:{turns:2,lockMainAction:true,hitsMin:3,hitsMax:5,mult:0.56,postureDmg:10,impairment:{type:"burn",amount:24}},
mult:0.56,
hits:4,
postureDmg:10,
ranged:true,
antiAir:true,
impairment:{type:"burn",amount:24},
name:"Pyroclastic Cyclone",
nameEn:"Pyroclastic Cyclone",
desc:"หลอมรวมอาร์ตส์เพลิงและวายุเข้าสู่ท่าร่ายต่อเนื่องสองรอบ ปั่นเกลียวไฟโหมกระหน่ำสุ่มเผาผลาญศัตรูทั่วทั้งพื้นดินและกลางอากาศ",
descEn:"Fuses Thermal and Aero Arts into a two-turn channeled firestorm, whipping random incandescent blasts across ground and air.",
},
sk_cryo_arc:{
id:"sk_cryo_arc",
tier:2,
actionType:"main",
category:"synergy",
comboType:"arts_arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_elemental"],
synergyReq:{subArts:["sub_cryo","sub_electro"],artsSchools:["arts_elemental"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
ranged:true,
antiAir:true,
mult:1.48,
hits:1,
postureDmg:30,
stunChance:0.30,
impairment:{type:"freeze",amount:44},
name:"Superconduct Arc",
nameEn:"Superconduct Arc",
desc:"ประสานอาร์ตส์เหมันต์และสายฟ้าปล่อยกระแสไฟฟ้าไหลผ่านผลึกน้ำแข็ง แช่แข็งและมีโอกาสช็อกแนวรบศัตรูให้หยุดชะงัก",
descEn:"Chains Electro Arts through Cryo frost across hostile ranks, freezing foes with a high chance to shock them immobile.",
},
sk_event_horizon:{
id:"sk_event_horizon",
tier:2,
actionType:"main",
category:"synergy",
comboType:"arts_arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_gravity","arts_spatial","arts_chrono"],
synergyReq:{subArts:["sub_gravity","sub_spatial","sub_chrono"],artsSchools:["arts_gravity","arts_spatial","arts_chrono"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"TRUE",
aoe:"all_enemies",
ranged:true,
antiAir:true,
mult:1.44,
hits:1,
postureDmg:38,
markTurns:2,
enemyDebuffs:[{category:"ATK",value:0.22,turns:2}],
name:"Event Horizon",
nameEn:"Event Horizon",
desc:"ผสานแรงโน้มถ่วงและรอยแยกมิติสร้างแรงบีบอัดบริสุทธิ์ทะลุเกราะ เปิดจุดอ่อนและบั่นทอนแรงโจมตีของข้าศึกทั้งสนามรบ",
descEn:"Fuses Gravity and Spatial Arts into an armor-ignoring distortion wave that marks enemies and blunts their offense.",
},
sk_sanguine_hex:{
id:"sk_sanguine_hex",
tier:2,
actionType:"main",
category:"synergy",
comboType:"arts_arts",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_witchcraft","arts_empathic"],
synergyReq:{subArts:["sub_blood","sub_banshee","sub_djall"],artsSchools:["arts_witchcraft"]},
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
ranged:true,
mult:1.46,
hits:1,
postureDmg:24,
lifesteal:0.28,
armorShred:{value:0.18,turns:2},
impairment:{type:"necrosis",amount:46},
name:"Sanguine Witch-Hex",
nameEn:"Sanguine Witch-Hex",
desc:"ประสานมนต์โลหิตและวาจาสิทธิ์ซาร์คาซกัดกร่อนแนวป้องกันและวิญญาณข้าศึกทั่วสนามรบ พร้อมสูบพลังชีวิตกลับมาหล่อเลี้ยงผู้ร่าย",
descEn:"Weaves Sarkaz blood-Arts and ancient hexes across the battlefield, eroding defenses while siphoning vitality back to the caster.",
},
sk_laevatain:{
id:"sk_laevatain",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_heavy_industrial","wf_polearms"],
artsSchools:["arts_elemental"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"HYBRID",
damageSplit:{physical:0.45,arts:0.55},
aoe:"all_enemies",
pierceRows:true,
mult:2.20,
hits:1,
postureDmg:38,
armorPierce:0.20,
impairment:{type:"burn",amount:55},
name:"Laevatain",
nameEn:"Laevatain",
desc:"ปลดปล่อยคลื่นดาบและเพลิงสีชาดขนาดมหึมาผสานทั้งแรงฟันกายภาพและอาร์ตส์เพลิง หลอมละลายทุกแนวรบในคราเดียว",
descEn:"Unleashes a towering hybrid wave of steel and scarlet fire, blending physical cleave with searing Arts across every row.",
},
sk_molten_giant:{
id:"sk_molten_giant",
tier:3,
actionType:"sub",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_elemental","arts_transmute"],
tpCost:3,
cd:5,
cdUnit:"turns",
buff:{
id:"sk_molten_giant",
turns:2,
atkMult:1.35,
infuseElement:"burn",
infuseAmount:38,
pierceRows:true,
channel:"ARTS_RES",
label:"ยักษ์เพลิงหลอมละลาย",
labelEn:"Molten Giant",
},
name:"Molten Giant",
nameEn:"Molten Giant",
desc:"ปลุกเปลวเพลิงยักษ์ห่อหุ้มร่างและอาวุธ เสริมอานุภาพโจมตีอย่างมหาศาลพร้อมแผ่ไฟทะลุแนวหน้าถึงแนวหลังต่อเนื่อง",
descEn:"Summons a towering mantle of molten fire that surges attack power and lets your strikes cleave through both front and back rows.",
},
sk_truesilver_slash:{
id:"sk_truesilver_slash",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_polearms"],
artsSchools:[],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
pierceRows:true,
ranged:true,
antiAir:true,
mult:2.25,
hits:1,
postureDmg:36,
armorPierce:0.25,
selfDefDebuff:{value:0.35,turns:2},
weaponPerk:{family:"wf_blades",armorPierceBonus:0.15},
name:"Truesilver Slash",
nameEn:"Truesilver Slash",
desc:"ทุ่มสุดกำลังฟาดคลื่นดาบสีเงินกวาดล้างศัตรูทุกแถวและกลางอากาศโดยยอมเปิดช่องว่างแนวป้องกันของตนชั่วคราว หากใช้ดาบหรือคาตานะจะเจาะเกราะได้ลึกยิ่งขึ้น",
descEn:"Unleashes expansive silver shockwaves across every row and the sky at the cost of briefly lowering your own guard; blades bite deeper through armor.",
},
sk_bloodline_desecration:{
id:"sk_bloodline_desecration",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_witchcraft"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
mult:2.1,
hits:1,
postureDmg:32,
lifesteal:0.25,
impairment:{type:"necrosis",amount:55},
name:"Bloodline of Desecration",
nameEn:"Bloodline of Desecration",
desc:"ปลดปล่อยมนตราต้องห้ามแห่งราชสำนักซาร์คาซ ระเบิดคลื่นเนโครซิสกลืนกินศัตรูทั่วสนามรบ",
descEn:"Invokes forbidden Royal Court witchcraft, erupting in a wave of necrosis that devours enemy lines.",
},
sk_wolf_pack:{
id:"sk_wolf_pack",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_dual_daggers"],
artsSchools:[],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
randomTargets:true,
mult:0.68,
hits:5,
postureDmg:24,
armorPierce:0.25,
stunChance:0.28,
name:"Wolf Pack",
nameEn:"Wolf Pack",
desc:"โปรยห่าดาบแห่งซิราคูซาสุ่มถล่มศัตรูหลายระลอกจากฟากฟ้า ตรึงการเคลื่อนไหวและมีโอกาสทำให้เป้าหมายชะงักงัน",
descEn:"Rains a relentless storm of Siracusan blades across random foes from above, shattering poise with a chance to stun.",
},
sk_banshee_elegy:{
id:"sk_banshee_elegy",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_witchcraft","arts_acoustic"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"TRUE",
aoe:"all_enemies",
randomTargets:true,
channelStance:{turns:2,lockMainAction:true,hitsMin:3,hitsMax:4,mult:0.64,postureDmg:12,impairment:{type:"necrosis",amount:26}},
mult:0.64,
hits:3,
postureDmg:12,
impairment:{type:"necrosis",amount:26},
name:"Banshee Elegy",
nameEn:"Banshee Elegy",
desc:"เข้าสู่ท่าร่ายขับขานวาจาสิทธิ์โบราณต่อเนื่องสองรอบ ส่งคำสาปทะลุเกราะสุ่มกัดกร่อนจิตวิญญาณข้าศึกหลายระลอก",
descEn:"Enters a two-turn Banshee incantation stance, chanting armor-ignoring necrosis hexes across random foes each turn.",
},
sk_twilight_flame:{
id:"sk_twilight_flame",
tier:3,
actionType:"sub",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_elemental"],
tpCost:3,
cd:5,
cdUnit:"turns",
buff:{
id:"sk_twilight_flame",
turns:2,
atkMult:1.45,
artsBonus:1.35,
infuseElement:"burn",
infuseAmount:42,
channel:"ARTS_RES",
label:"เปลวเพลิงสนธยา",
labelEn:"Twilight Flame",
},
name:"Twilight Flame",
nameEn:"Twilight Flame",
desc:"เผาผลาญขีดจำกัดของอาร์ตส์เพลิงจนลุกโชนถึงขีดสุด เร่งพลังโจมตีและเปลวไฟให้พร้อมกวาดล้างทุกสิ่ง",
descEn:"Pushes thermal Arts to an incandescent zenith, surging offensive power and searing every follow-up blow.",
},
sk_abyssal_tide:{
id:"sk_abyssal_tide",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_heavy_industrial","wf_polearms","wf_blades"],
artsSchools:["arts_elemental"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
mult:1.95,
hits:1,
postureDmg:46,
impairment:{type:"freeze",amount:45},
name:"Aegirian Cryo-Tide",
nameEn:"Aegirian Cryo-Tide",
desc:"ปลดปล่อยอาร์ตส์ธาตุน้ำแข็งแรงดันสูงสายเอเกียร์ ซัดกระแทกแนวป้องกันศัตรูให้พังทลายพร้อมกัน",
descEn:"Unleashes high-pressure Aegirian cryo-hydro Originium Arts to crush and chill enemy formations.",
},
sk_celestial_aegis:{
id:"sk_celestial_aegis",
tier:3,
actionType:"sub",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_healing","arts_kinetic"],
tpCost:3,
cd:6,
cdUnit:"turns",
teamBuff:true,
teamHealMult:0.34,
cleanse:50,
postureRestore:35,
buff:{id:"sk_celestial_aegis",turns:2,defMult:1.45,resBonus:25,label:"วิหารคุ้มภัย",labelEn:"Celestial Aegis"},
name:"Celestial Aegis",
nameEn:"Celestial Aegis",
desc:"กางม่านแสงบริสุทธิ์โอบอุ้มทั้งกองกำลัง ฟื้นฟูบาดแผล ชำระล้างสถานะผิดปกติ และเสริมแนวรับแข็งแกร่ง",
descEn:"Raises a radiant sanctuary over every ally, mending wounds, purging afflictions, and fortifying guard.",
},
sk_glacial_execution:{
id:"sk_glacial_execution",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_elemental","arts_witchcraft"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
ranged:true,
mult:2.05,
hits:1,
postureDmg:36,
impairment:{type:"freeze",amount:60},
name:"Glacial Execution",
nameEn:"Glacial Execution",
desc:"บีบอัดพายุหิมะจนทุกอณูแข็งตัวแล้วระเบิดผลึกน้ำแข็งฉีกแนวรบศัตรูอย่างไร้ปรานี",
descEn:"Compresses a howling blizzard to absolute stillness before shattering every frozen foe in sight.",
},
sk_storm_railgun:{
id:"sk_storm_railgun",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_firearms_explosives","wf_polearms","wf_catalysts_tech"],
artsSchools:["arts_sankta_gun","arts_elemental"],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
pierceRows:true,
ranged:true,
antiAir:true,
ignoreRowGuard:true,
mult:2.25,
hits:1,
postureDmg:40,
armorPierce:0.45,
impairment:{type:"nervous",amount:45},
name:"Storm Railgun",
nameEn:"Storm Railgun",
desc:"ยิงกระสุนแม่เหล็กไฟฟ้าความเร็วเหนือเสียงเจาะทะลุเกราะหนา ทะลวงจากแนวหน้าสู่แนวหลังในนัดเดียว",
descEn:"Fires a hypersonic electromagnetic bolt that punches straight through armor from frontline to backline.",
},
sk_crimson_waltz:{
id:"sk_crimson_waltz",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_dual_daggers","wf_polearms"],
artsSchools:["arts_witchcraft","arts_transmute"],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"HYBRID",
damageSplit:{physical:0.55,arts:0.45},
mult:0.85,
hits:3,
postureDmg:32,
armorPierce:0.3,
lifesteal:0.3,
impairment:{type:"necrosis",amount:40},
name:"Crimson Waltz",
nameEn:"Crimson Waltz",
desc:"ร่ายรำคมดาบผสานอาร์ตส์โลหิตสามจังหวะต่อเนื่อง สร้างความเสียหายผสมกายภาพและอาร์ตส์พร้อมสูบพลังชีวิตศัตรู",
descEn:"Weaves a three-step hybrid flurry of steel and crimson alchemy, dealing mixed physical and Arts damage while draining vitality.",
},
sk_ashen_judgement:{
id:"sk_ashen_judgement",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_heavy_industrial","wf_shields"],
artsSchools:["arts_transmute","arts_elemental"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"HYBRID",
damageSplit:{physical:0.55,arts:0.45},
aoe:"all_enemies",
mult:2.08,
hits:1,
postureDmg:50,
armorPierce:0.35,
impairment:{type:"burn",amount:45},
name:"Ashen Judgement",
nameEn:"Ashen Judgement",
desc:"ฟาดอาวุธหนักปลุกธารแมกมาและเศษศิลาปะทุใต้เท้าศัตรู บดขยี้สมดุลและเผาผลาญทั่วสมรภูมิ",
descEn:"Slams the earth to awaken magma and jagged stone beneath the enemy, crushing poise and scorching the field.",
},
sk_solar_cataclysm:{
id:"sk_solar_cataclysm",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_polearms","wf_blades","wf_catalysts_tech"],
artsSchools:["arts_elemental"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"TRUE",
aoe:"all_enemies",
mult:1.95,
hits:1,
postureDmg:36,
impairment:{type:"burn",amount:40},
name:"Solar Cataclysm",
nameEn:"Solar Cataclysm",
desc:"ปลดปล่อยแสงตะวันเจิดจ้าดุจหอกอัศวินรุ่งอรุณ ชำระล้างแนวรบศัตรูด้วยอานุภาพที่เกราะใดไม่อาจต้าน",
descEn:"Calls down a blazing knightly nova whose pure radiance cuts straight through any defense.",
},
sk_corrosive_deluge:{
id:"sk_corrosive_deluge",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_transmute"],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
mult:1.85,
hits:1,
postureDmg:34,
impairment:{type:"corrosion",amount:60},
name:"Corrosive Deluge",
nameEn:"Corrosive Deluge",
desc:"สาดกระแสสารแปรธาตุเข้มข้นท่วมสมรภูมิ กัดกร่อนเกราะเหล็กและโครงสร้างอาร์ตส์ศัตรูจนผุพัง",
descEn:"Floods the battlefield with volatile alchemical reagents that melt enemy armor and defensive matrices.",
},
sk_chrono_sever:{
id:"sk_chrono_sever",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_dual_daggers","wf_blades"],
artsSchools:["arts_chrono","arts_spatial"],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"TRUE",
ignoreRowGuard:true,
mult:0.78,
hits:3,
postureDmg:34,
execute:{threshold:0.40,dmgMult:1.35},
weaponPerk:{family:"wf_dual_daggers",armorPierceBonus:0.20},
name:"Chrono Sever",
nameEn:"Chrono Sever",
desc:"บิดเบือนจังหวะเวลากระหน่ำฟันซ้อนทับสามครั้งตรงจุดตายพร้อมเผด็จศึกศัตรูที่บาดเจ็บหนัก หากใช้มีดสั้นหรืออาวุธคู่จะคมกริบจนทลายเกราะได้เหนือชั้น",
descEn:"Fractures a heartbeat of time to land three overlapping slashes that execute weakened targets; daggers and twin blades sharpen penetration.",
},
sk_iron_bastion:{
id:"sk_iron_bastion",
tier:3,
actionType:"sub",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_shields","wf_heavy_industrial","wf_polearms"],
artsSchools:["arts_kinetic","arts_transmute"],
tpCost:2,
cd:5,
cdUnit:"turns",
postureRestore:50,
buff:{id:"sk_iron_bastion",turns:2,defMult:1.65,resBonus:22,counterReady:true,label:"ป้อมปราการเหล็ก",labelEn:"Iron Bastion"},
name:"Iron Bastion",
nameEn:"Iron Bastion",
desc:"ปักหลักดุจกำแพงเมืองเคลื่อนที่ ฟื้นสมดุลตั้งรับเต็มกำลังและเตรียมตอบโต้ศัตรูที่กล้าบุกเข้ามา",
descEn:"Roots yourself like a mobile city wall, restoring stance and readying punishing counterblows.",
},
sk_dragon_cleave:{
id:"sk_dragon_cleave",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_martial","wf_polearms"],
artsSchools:["arts_augment"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"HYBRID",
damageSplit:{physical:0.60,arts:0.40},
aoe:"all_enemies",
pierceRows:true,
mult:2.15,
hits:1,
postureDmg:48,
armorPierce:0.35,
impairment:{type:"nervous",amount:35},
name:"Dragon Cleave",
nameEn:"Dragon Cleave",
desc:"ผสานยอดวรยุทธ์ต้าเหยียนกับอาร์ตส์สายฟ้า ฟาดคลื่นมังกรผสมกายภาพและอาร์ตส์ทลายทั้งแนวหน้าและแนวหลัง",
descEn:"Unites Yanese martial mastery with thunder Arts, roaring across both rows with blended physical and Arts force.",
},
sk_horizon_barrage:{
id:"sk_horizon_barrage",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_bows"],
artsSchools:["arts_elemental","arts_augment"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
randomTargets:true,
channelStance:{turns:2,lockMainAction:true,hitsMin:4,hitsMax:6,mult:0.50,postureDmg:10,markTurns:2},
ranged:true,
antiAir:true,
ignoreRowGuard:true,
mult:0.50,
hits:5,
postureDmg:10,
armorPierce:0.32,
markTurns:2,
rowBonus:{row:"back",dmgMult:1.12},
name:"Horizon Barrage",
nameEn:"Horizon Barrage",
desc:"ตั้งท่าปักหลักระดมยิงห่าศรต่อเนื่องสองรอบโดยหยุดการโจมตีปกติ สุ่มโปรยลูกศรเจาะเกราะและเปิดจุดอ่อนชี้เป้าทั่วทั้งฟากฟ้าและพื้นดิน",
descEn:"Enters a two-turn firing stance that locks main attacks while loosing erratic armor-piercing arrow volleys that mark targets across ground and air.",
},
sk_cataclysm_salvo:{
id:"sk_cataclysm_salvo",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_firearms_explosives","wf_catalysts_tech"],
artsSchools:["arts_explosive","arts_elemental"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"HYBRID",
damageSplit:{physical:0.40,arts:0.60},
aoe:"all_enemies",
randomTargets:true,
channelStance:{turns:2,lockMainAction:true,hitsMin:4,hitsMax:6,mult:0.52,postureDmg:12,impairment:{type:"burn",amount:26},armorShred:{value:0.18,turns:2}},
ranged:true,
antiAir:true,
mult:0.52,
hits:5,
postureDmg:12,
impairment:{type:"burn",amount:26},
name:"Cataclysm Salvo",
nameEn:"Cataclysm Salvo",
desc:"เข้าสู่โหมดระดมยิงปืนใหญ่และหัวรบเพลิงต่อเนื่องสองรอบ สุ่มปูพรมระเบิดผสมกายภาพและอาร์ตส์ทำลายเกราะทั่วสมรภูมิ",
descEn:"Enters a two-turn artillery barrage stance, raining erratic hybrid incendiary shells that shred armor and ignite enemy lines.",
},
sk_spire_symphony:{
id:"sk_spire_symphony",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_instruments"],
artsSchools:["arts_empathic","arts_acoustic"],
tpCost:3,
cd:6,
cdUnit:"turns",
teamBuff:true,
teamHealMult:0.22,
cleanse:40,
postureRestore:30,
channelStance:{turns:2,lockMainAction:true,mode:"support",teamHealPct:0.18,cleanse:35,postureRestore:24},
buff:{id:"sk_spire_symphony",turns:3,atkMult:1.34,artsBonus:1.38,resBonus:22,label:"ซิมโฟนีหอคอย",labelEn:"Spire Symphony"},
name:"Spire Symphony",
nameEn:"Spire Symphony",
desc:"เปิดการบรรเลงมหาดุริยางค์ต่อเนื่องสองรอบโดยหยุดการโจมตีปกติ เพื่อฟื้นฟูบาดแผล ล้างมลทิน และยกระดับทั้งทีมอย่างต่อเนื่อง",
descEn:"Performs a two-turn channeled Leithanian concerto that locks main attacks while continuously healing, cleansing, and elevating the entire squad.",
},
sk_singularity_crush:{
id:"sk_singularity_crush",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:true,
weaponFamilies:null,
artsSchools:["arts_gravity","arts_spatial"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
randomTargets:true,
channelStance:{turns:2,lockMainAction:true,hitsMin:3,hitsMax:5,mult:0.56,postureDmg:16,enemyDebuff:{category:"ATK",value:0.28,turns:2}},
ranged:true,
antiAir:true,
mult:0.56,
hits:4,
postureDmg:16,
enemyDebuffs:[{category:"ATK",value:0.28,turns:2}],
name:"Gravitational Singularity",
nameEn:"Gravitational Singularity",
desc:"คงสภาพหลุมแรงโน้มถ่วงกลางสมรภูมิต่อเนื่องสองรอบ สุ่มบดอัดศัตรูหลายระลอกพร้อมกดทับสมดุลและลดแรงโจมตีข้าศึก",
descEn:"Sustains a two-turn gravitational singularity that repeatedly crushes random enemies, shattering poise and weakening hostile attacks.",
},
sk_eclipse_requiem:{
id:"sk_eclipse_requiem",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_dual_daggers","wf_bows"],
artsSchools:["arts_shadow","arts_witchcraft"],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
ignoreRowGuard:true,
mult:0.84,
hits:3,
postureDmg:36,
armorPierce:0.38,
lifesteal:0.30,
impairment:{type:"necrosis",amount:50},
name:"Eclipse Requiem",
nameEn:"Eclipse Requiem",
desc:"กลืนร่างลงสู่ความมืดสนิทแล้วปลิดชีพเป้าหมายแนวหลังสามจังหวะซ้อน ฉีกเกราะและสูบพลังชีวิตท่ามกลางเงาสังหาร",
descEn:"Vanishes into total eclipse to carve a backline target three times, shredding armor and drinking their vitality.",
},
sk_mountain_shatter:{
id:"sk_mountain_shatter",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_martial","wf_heavy_industrial"],
artsSchools:["arts_kinetic","arts_augment"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"TRUE",
mult:2.22,
hits:1,
postureDmg:56,
armorPierce:0.40,
stunChance:0.45,
weaponPerk:{family:"wf_martial",selfHealPct:0.12},
name:"Mountain-Shattering Fist",
nameEn:"Mountain-Shattering Fist",
desc:"รวมลมปราณและแรงสั่นสะเทือนจลน์ในหมัดเดียว ทลายเกราะพร้อมมีโอกาสซัดศัตรูมึนงง หากใช้สนับมือหรือศิลปะต่อสู้จะโคจรลมปราณฟื้นฟูร่างกายตนเองไปพร้อมกัน",
descEn:"Focuses pure martial kinetic power into an armor-breaking blow that can stun targets; gauntlets and martial arts circulate chi to restore your own vitality.",
},
sk_maelstrom_deluge:{
id:"sk_maelstrom_deluge",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech","wf_bows","wf_firearms_explosives"],
artsSchools:["arts_elemental"],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
randomTargets:true,
channelStance:{turns:2,lockMainAction:true,hitsMin:3,hitsMax:5,mult:0.58,postureDmg:14,impairment:{type:"freeze",amount:28}},
ranged:true,
antiAir:true,
mult:0.58,
hits:4,
postureDmg:14,
impairment:{type:"freeze",amount:28},
name:"Maelstrom Deluge",
nameEn:"Maelstrom Deluge",
desc:"เข้าสู่ท่าร่ายเรียกเกลียวคลื่นน้ำแข็งแรงดันมหาศาลถล่มต่อเนื่องสองรอบ สุ่มซัดศัตรูหลายระลอกและสะสมไอเย็นแช่แข็งทั่วสนามรบ",
descEn:"Enters a two-turn channeling stance that unleashes erratic pressurized freezing torrents across the battlefield, chilling and locking foes in ice.",
},
sk_monolith_bastion:{
id:"sk_monolith_bastion",
tier:3,
actionType:"sub",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_shields","wf_heavy_industrial"],
artsSchools:["arts_witchcraft","arts_transmute"],
tpCost:3,
cd:5,
cdUnit:"turns",
healMult:0.26,
postureRestore:55,
buff:{id:"sk_monolith_bastion",turns:3,defMult:1.72,resBonus:26,counterReady:true,label:"ศิลาอมตะ",labelEn:"Eternal Monolith"},
name:"Eternal Monolith",
nameEn:"Eternal Monolith",
desc:"หลอมรวมปราการศิลาการ์กอยล์เข้ากับแนวตั้งรับสมบูรณ์แบบ สมานบาดแผล ฟื้นสมดุล และพร้อมตอบโต้ทุกการโจมตี",
descEn:"Fuses ancient Gargoyle stonework with unyielding guard, mending wounds and turning your stance into a living fortress.",
},
sk_abyssal_surge:{
id:"sk_abyssal_surge",
icon:"🌊",
tier:1,
rank:"α",
actionType:"main",
category:"abyssal",
abyssalArchetype:"force",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.44,
hits:1,
postureDmg:28,
armorPierce:0.22,
armorShred:{value:0.15,turns:2},
selfHealPct:0.08,
rowBonus:{row:"front",dmgMult:1.10},
name:"Abyssal Pressure Surge α",
nameEn:"Abyssal Pressure Surge α",
desc:"ปลดปล่อยแรงเหวี่ยงระดับก้นสมุทรกระแทกบดขยี้และกัดเซาะเกราะศัตรู พร้อมกระตุ้นการฟื้นฟูชีวภาพของนักล่าห้วงลึกในจังหวะปะทะ",
descEn:"Unleashes abyssal-grade physical pressure that cracks enemy armor while triggering rapid hunter bio-recovery on impact.",
tiers:{
α:{mult:1.44,postureDmg:28,armorPierce:0.22},
β:{mult:1.62,postureDmg:36,armorPierce:0.28},
γ:{mult:1.80,postureDmg:44,armorPierce:0.35},
},
},
sk_abyssal_regen:{
id:"sk_abyssal_regen",
icon:"🫧",
tier:1,
rank:"α",
actionType:"sub",
category:"abyssal",
abyssalArchetype:"undying",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:3,
cdUnit:"turns",
healMult:0.24,
cleanse:30,
postureRestore:20,
buff:{id:"sk_abyssal_regen",turns:2,regenPct:0.10,regenCleanse:15,label:"ฟื้นฟูชีวภาพห้วงลึก",labelEn:"Abyssal Bio-Regen"},
name:"Abyssal Bio-Regen α",
nameEn:"Abyssal Bio-Regen α",
desc:"กระตุ้นเซลล์ชีวภาพสายเลือดนักล่าห้วงลึกสมานบาดแผลและขับไล่พิษตกค้างด้วยตนเองอย่างรวดเร็วโดยไม่ต้องใช้อาร์ตส์",
descEn:"Triggers rapid Abyssal Hunter cellular regeneration to knit wounds, purge toxins, and restore balance without Arts.",
tiers:{
α:{healMult:0.24,cleanse:30,postureRestore:20,buff:{turns:2,regenPct:0.10,regenCleanse:15}},
β:{healMult:0.32,cleanse:42,postureRestore:28,buff:{turns:2,regenPct:0.13,regenCleanse:20}},
γ:{healMult:0.40,cleanse:55,postureRestore:36,buff:{turns:3,regenPct:0.16,regenCleanse:25}},
},
},
sk_abyssal_resonance:{
id:"sk_abyssal_resonance",
icon:"🦈",
tier:1,
rank:"α",
actionType:"sub",
category:"abyssal",
abyssalArchetype:"force",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:0,
cd:3,
cdUnit:"turns",
tpGain:1,
buff:{id:"sk_abyssal_resonance",turns:2,atkMult:1.24,bonusPosture:18,armorPierce:0.15,label:"เสียงสะท้อนสายเลือด",labelEn:"Blood Resonance"},
name:"Hunter's Blood Resonance α",
nameEn:"Hunter's Blood Resonance α",
desc:"ปลุกสัญชาตญาณนักล่าห้วงลึกเร่งชีพจรและประสาทสัมผัส เสริมแรงปะทะและอำนาจทะลวงเกราะโดยไม่อาศัยอาร์ตส์",
descEn:"Awakens predatory Abyssal instincts, surging striking power and armor penetration purely through biology.",
tiers:{
α:{tpGain:1,buff:{turns:2,atkMult:1.24,bonusPosture:18,armorPierce:0.15}},
β:{tpGain:2,buff:{turns:2,atkMult:1.34,bonusPosture:24,armorPierce:0.20}},
γ:{tpGain:2,buff:{turns:3,atkMult:1.44,bonusPosture:30,armorPierce:0.25}},
},
},
sk_abyssal_vortex:{
id:"sk_abyssal_vortex",
icon:"🔱",
tier:1,
rank:"α",
actionType:"main",
category:"abyssal",
abyssalArchetype:"control",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:0.85,
hits:2,
postureDmg:24,
rowShift:"front",
markTurns:2,
ranged:true,
ignoreRowGuard:true,
name:"Abyssal Maelstrom Lance α",
nameEn:"Abyssal Maelstrom Lance α",
desc:"สะบัดแรงเหวี่ยงสร้างกระแสน้ำวนความดันสูงพุ่งทะลวงข้ามแนวหน้า กระชากศัตรูแนวหลังเข้ามาประชิดพร้อมทำเครื่องหมายเปิดจุดอ่อน",
descEn:"Whips a high-pressure hydrodynamic vortex across the frontline, yanking backline targets forward and marking them.",
tiers:{
α:{mult:0.85,hits:2,postureDmg:24},
β:{mult:0.96,hits:2,postureDmg:30},
γ:{mult:0.88,hits:3,postureDmg:38},
},
},
sk_abyssal_undertow:{
id:"sk_abyssal_undertow",
icon:"🌀",
tier:1,
rank:"α",
actionType:"sub",
category:"abyssal",
abyssalArchetype:"control",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:4,
cdUnit:"turns",
aoe:"all_enemies",
enemyPostureDmg:22,
enemyDebuffs:[{category:"ATK",value:0.22,turns:2}],
name:"Abyssal Undertow α",
nameEn:"Abyssal Undertow α",
desc:"ดึงแรงดันน้ำลึกกดทับและถ่วงน้ำหนักศัตรูทั้งแนวรบ สั่นคลอนสมดุลและลดแรงปะทะของศัตรูโดยไม่อาศัยอาร์ตส์",
descEn:"Drags crushing abyssal weight across hostile lines, staggering poise and blunting enemy strikes without Originium Arts.",
tiers:{
α:{enemyPostureDmg:22,enemyDebuffs:[{category:"ATK",value:0.22,turns:2}]},
β:{enemyPostureDmg:30,enemyDebuffs:[{category:"ATK",value:0.28,turns:2}]},
γ:{enemyPostureDmg:38,enemyDebuffs:[{category:"ATK",value:0.35,turns:3}]},
},
},
sk_abyssal_undying:{
id:"sk_abyssal_undying",
icon:"🕯️",
tier:1,
rank:"α",
actionType:"sub",
category:"abyssal",
abyssalArchetype:"undying",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:2,
cd:3,
cdUnit:"turns",
postureRestore:25,
buff:{id:"sk_abyssal_undying",turns:2,undying:true,atkMult:1.28,label:"กายาไม่ยอมจำนน",labelEn:"Undying Vessel"},
name:"Undying Abyssal Vessel α",
nameEn:"Undying Abyssal Vessel α",
desc:"ปลุกสัญชาตญาณเอาชีวิตรอดเหนือมนุษย์ ต้านทานการล้มตายไว้ที่ขีดสุดชั่วคราว พร้อมเร่งแรงฟาดอย่างบ้าคลั่ง",
descEn:"Triggers superhuman Abyssal survival instincts, defying lethal blows temporarily while surging attack power.",
tiers:{
α:{postureRestore:25,buff:{turns:2,undying:true,atkMult:1.28}},
β:{postureRestore:32,buff:{turns:2,undying:true,atkMult:1.38}},
γ:{postureRestore:40,buff:{turns:3,undying:true,atkMult:1.48}},
},
},
sk_abyssal_harpoon:{
id:"sk_abyssal_harpoon",
icon:"🎯",
tier:1,
rank:"α",
actionType:"main",
category:"abyssal",
abyssalArchetype:"sniper",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:1,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.48,
hits:1,
postureDmg:26,
armorPierce:0.35,
markTurns:2,
execute:{threshold:0.45,dmgMult:1.25},
ranged:true,
antiAir:true,
ignoreRowGuard:true,
rowShift:"front",
throwMechanic:"harpoon_pull",
enemyDebuffs:[{category:"DEF",value:-0.15,turns:2}],
name:"Abyssal Ink Harpoon α",
nameEn:"Abyssal Ink Harpoon α",
desc:"ยิงฉมวกแรงดันน้ำลึกข้ามแนวป้องกันพุ่งเสียบและกระชากเป้าหมายแนวหลัง ชี้เป้าจุดอ่อน ตรึงลดเกราะ -15% DEF พร้อมเผด็จศึกศัตรูที่บาดเจ็บหนัก",
descEn:"Fires a high-velocity abyssal harpoon past guards to yank, mark, and tether distant foes (-15% DEF), dealing heightened finishing damage to weakened targets.",
tiers:{
α:{mult:1.48,postureDmg:26,armorPierce:0.35},
β:{mult:1.72,postureDmg:32,armorPierce:0.42},
γ:{mult:2.00,postureDmg:40,armorPierce:0.50},
},
},
sk_hoshiguma_shield_throw:{
id:"sk_hoshiguma_shield_throw",
icon:"🛡️",
tier:2,
rank:"α",
actionType:"sub",
subAttack:true,
category:"weapon",
isArtsOnly:false,
nonOriginium:true,
weaponFamilies:["wf_shields"],
artsSchools:[],
tpCost:1,
staCost:10,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.15,
hits:1,
postureDmg:30,
armorPierce:0.15,
ranged:true,
ignoreRowGuard:true,
throwMechanic:"shield_throw",
buff:{id:"sk_hoshiguma_shield_throw",turns:2,atkMult:1.15,bonusPosture:12,label:"มือว่างสองมือ",labelEn:"Unbound 2H Surge"},
name:"Hannya Shield Throw",
nameEn:"Hannya Shield Throw",
desc:"ขว้างโล่หมุนปั่นกระแทกเป้าหมายและตัดสมดุลหนักหน่วง (Sub Action) — ช่วงโล่ไม่อยู่ในมือ 2 เทิร์น จะปลดล็อกสถานะจับอาวุธหลักสองมือ (2H) + Iaijutsu พร้อมเร่งพลังโจมตี +15% ก่อนโล่บินกลับเข้ามือ",
descEn:"Hurls your spinning shield to batter and stagger foes (Sub Action). While the shield is out for 2 turns, frees your grip into 2H Stance + Iaijutsu Ready with +15% ATK Surge before returning.",
tiers:{
α:{mult:1.15,postureDmg:30},
β:{mult:1.32,postureDmg:36},
γ:{mult:1.50,postureDmg:44},
},
},
sk_abyssal_anchor_drop:{
id:"sk_abyssal_anchor_drop",
icon:"⚓",
tier:2,
rank:"α",
actionType:"main",
category:"weapon",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
weaponFamilies:["wf_heavy_industrial","wf_polearms","wf_shields"],
artsSchools:[],
tpCost:2,
staCost:14,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.75,
hits:1,
postureDmg:42,
armorPierce:0.30,
ranged:true,
ignoreRowGuard:true,
rowShift:"front",
throwMechanic:"anchor_drop",
barrierSpec:{hpPct:0.18,turns:2,target:"self"},
enemyDebuffs:[
{category:"DEF",value:-0.15,turns:2},
{category:"SPD",value:-0.20,turns:2}
],
name:"Hadal Anchor Toss",
nameEn:"Hadal Anchor Toss",
desc:"เหวี่ยงสมอเรือน้ำหนักมหาศาลฟาดกระแทกจากระยะไกล ฉีกเกราะ -15% DEF และตรึงความเร็ว -20% SPD พร้อมกระชากตัวพุ่งเข้าแนวหน้าและกางบาเรียรับแรงปะทะ",
descEn:"Hurls a colossal deep-sea anchor to crush distant foes (-15% DEF, -20% SPD), yanking yourself into the frontline with a defensive Barrier.",
tiers:{
α:{mult:1.75,postureDmg:42,armorPierce:0.30},
β:{mult:2.00,postureDmg:50,armorPierce:0.38},
γ:{mult:2.28,postureDmg:58,armorPierce:0.45},
},
},
sk_abyssal_blood_frenzy:{
id:"sk_abyssal_blood_frenzy",
icon:"🩸",
tier:2,
actionType:"main",
category:"abyssal",
abyssalArchetype:"undying",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.88,
hits:1,
postureDmg:42,
armorPierce:0.35,
lifesteal:0.32,
selfRecoilPct:0.05,
name:"Abyssal Blood Frenzy",
nameEn:"Abyssal Blood Frenzy",
desc:"ปลดพันธนาการสัญชาตญาณดิบฟาดฟันอย่างบ้าคลั่ง ฉีกกระชากเกราะหนักและฟื้นฟูร่างกายจากจังหวะการล่า",
descEn:"Unleashes unrestrained Abyssal ferocity to rend heavy armor while sustaining your body through the hunt.",
},
sk_abyssal_hydro_crush:{
id:"sk_abyssal_hydro_crush",
icon:"🌊",
tier:2,
actionType:"main",
category:"abyssal",
abyssalArchetype:"control",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
aoe:"all_enemies",
mult:1.52,
hits:1,
postureDmg:38,
armorPierce:0.28,
stunChance:0.25,
armorShred:{value:0.20,turns:2},
name:"Hadal Pressure Crush",
nameEn:"Hadal Pressure Crush",
desc:"กระแทกแรงดันมหาสมุทรลึกกระจายทั่วสมรภูมิ กัดเซาะเกราะและมีโอกาสบดอัดศัตรูหลายตนให้หยุดชะงักพร้อมกันด้วยกำลังกายภาพล้วน",
descEn:"Slams a crushing hadal shockwave across the entire battlefield, shredding armor and potentially stunning foes through pure physical force.",
},
sk_abyssal_tidal_elegy:{
id:"sk_abyssal_tidal_elegy",
icon:"🌊",
tier:3,
isSignature:true,
actionType:"main",
category:"abyssal",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:4,
cd:6,
cdUnit:"turns",
channel:"TRUE",
aoe:"all_enemies",
pierceRows:true,
mult:2.28,
hits:1,
postureDmg:52,
lifesteal:0.25,
name:"Tidal Elegy of the Abyss",
nameEn:"Tidal Elegy of the Abyss",
desc:"ทุ่มพละกำลังเหนือมนุษย์ของนักล่าห้วงลึกฟาดคลื่นแรงดันทลายทุกแนวรบ อานุภาพกายภาพล้วนที่ไม่มีเกราะใดต้านทานได้",
descEn:"Channels the full superhuman might of an Abyssal Hunter into a cataclysmic pressure wave that no mundane armor can withstand.",
},
sk_abyssal_leviathan_hunt:{
id:"sk_abyssal_leviathan_hunt",
icon:"🔱",
tier:3,
isSignature:true,
actionType:"main",
category:"abyssal",
isArtsOnly:false,
nonOriginium:true,
immuneToSilence:true,
abyssalOnly:true,
weaponFamilies:null,
artsSchools:[],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
pierceRows:true,
ignoreRowGuard:true,
mult:0.92,
hits:3,
postureDmg:48,
armorPierce:0.45,
lifesteal:0.30,
name:"Leviathan Hunt",
nameEn:"Leviathan Hunt",
desc:"พุ่งทะยานด้วยความเร็วเหนือสายตาปักสังหารต่อเนื่องสามจังหวะทะลุแนวป้องกัน ราวกับล่าอสูรยักษ์ใต้ท้องทะเลลึก",
descEn:"Surges at blinding velocity to deliver three armor-shredding hunter strikes straight through enemy formations.",
},
sk_blazing_sun_duel:{
id:"sk_blazing_sun_duel",
tier:2,
actionType:"main",
category:"duelist",
isArtsOnly:false,
weaponFamilies:["wf_polearms","wf_blades","wf_shields"],
artsSchools:["arts_kinetic","arts_healing"],
tpCost:2,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
armorPierce:0.35,
ignoreRowGuard:true,
ignoreFrontline:true,
mult:1.75,
hits:1,
postureDmg:28,
categorizedBuffs:[
{kind:"buff",category:"ATK",value:0.25,turns:3},
{kind:"buff",category:"MOB",value:0.30,turns:3},
],
buff:{id:"sk_blazing_sun_duel",turns:3,atkMult:1.25,mobBonus:30,label:"Blazing Sun",labelEn:"Blazing Sun"},
duelLock:{turns:2,allowBackline:true,pvpMobCheck:true},
enhanceCategory:"enemy_state",
name:"Blazing Sun Duel",
nameEn:"Blazing Sun Duel",
desc:"พุ่งลงสนามดวลเดี่ยวทะลุแนวหน้า รับบัฟ MOB+ATK 3 เทิร์น พร้อมล็อกดวล 1-ต่อ-1 ใส่เป้าหมาย (ล็อกแนวหลังได้ / PvP วัดค่า MOB)",
descEn:"Fast-deploy duelist strike ignoring frontline; grants MOB + ATK buff for 3 turns and applies 1-v-1 Duel Lock (can lock backline; PvP resolves via MOB).",
},
sk_wave_leaping_strike:{
id:"sk_wave_leaping_strike",
tier:3,
actionType:"main",
category:"duelist",
isArtsOnly:false,
weaponFamilies:["wf_blades","wf_heavy_industrial","wf_polearms"],
artsSchools:[],
tpCost:3,
cd:6,
cdUnit:"turns",
channel:"PHYSICAL",
armorPierce:0.40,
ignoreRowGuard:true,
ignoreFrontline:true,
mult:2.35,
hits:1,
postureDmg:42,
categorizedBuffs:[
{kind:"buff",category:"ATK",value:0.35,turns:3},
{kind:"buff",category:"MOB",value:0.35,turns:3},
],
buff:{id:"sk_wave_leaping_strike",turns:3,atkMult:1.35,mobBonus:35,label:"Wave-Leaping",labelEn:"Wave-Leaping"},
duelLock:{turns:3,allowBackline:true,pvpMobCheck:true},
enhanceCategory:"enemy_state",
name:"Wave-Leaping Strike",
nameEn:"Wave-Leaping Strike",
desc:"ทะยานฟาดคลื่นยักษ์ฝ่าแนวป้องกันเข้าดวลเดี่ยว รับบัฟ MOB+ATK 3 เทิร์น พร้อมล็อกดวล 1-ต่อ-1 ต่อเนื่อง 3 เทิร์น (ล็อกแนวหลังได้)",
descEn:"Surges past the frontline for a devastating duelist blow; grants MOB + ATK buff and applies a 3-turn 1-v-1 Duel Lock (can lock backline; PvP resolves via MOB).",
},
sk_decoy_mine:{
id:"sk_decoy_mine",
tier:2,
actionType:"sub",
category:"tactical",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech","wf_firearms_explosives","wf_bows","wf_shields"],
artsSchools:["arts_kinetic","arts_transmute"],
tpCost:2,
cd:5,
cdUnit:"turns",
summonDummy:{count:2,name:"Decoy Mine",hpPct:0.28,row:"front",explodeDmgMult:0.85,taunt:true},
barrierSpec:{target:"self",hpPct:0.22,flat:18},
enhanceCategory:"self_row",
name:"Decoy Minefield",
nameEn:"Decoy Minefield",
desc:"วางหุ่นล่อติดกับระเบิด 2 ตัวไว้แนวหน้าเพื่อรับแรงปะทะแทน พร้อมกางม่านบาเรียป้องกันให้ตนเอง",
descEn:"Deploys 2 explosive Decoy Dummies to the frontline to absorb enemy fire while granting yourself a protective Barrier.",
},
sk_tempest_barrage:{
id:"sk_tempest_barrage",
tier:2,
actionType:"main",
category:"synergy",
comboType:"weapon_weapon",
synergyReq:{weaponFamilies:["wf_bows","wf_firearms_explosives","wf_instruments"]},
isArtsOnly:false,
weaponFamilies:["wf_bows","wf_firearms_explosives","wf_instruments"],
artsSchools:[],
tpCost:1,
tpGain:1,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.05,
hits:2,
postureDmg:16,
armorPierce:0.15,
name:"Tempest Barrage",
nameEn:"Tempest Barrage",
desc:"ยิงประสานหรือส่งคลื่นเสียงจู่โจมต่อเนื่อง 2 ครั้งจากระยะไกล พร้อมฟื้น +1 TP เพื่อคุมจังหวะสนามรบ",
descEn:"Unleashes a rapid 2-hit ranged or acoustic volley that pierces light armor and refunds +1 TP.",
},
sk_saintly_benediction:{
id:"sk_saintly_benediction",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:null,
artsSchools:["arts_healing"],
tpCost:3,
cd:5,
cdUnit:"turns",
target:"all_allies",
teamHealMult:1.45,
cleanse:65,
barrierSpec:{target:"team",hpPct:0.24,flat:25},
buff:{id:"sk_saintly_benediction",turns:3,defMult:1.25,label:"Benediction",labelEn:"Benediction"},
teamBuff:true,
name:"Saintly Benediction",
nameEn:"Saintly Benediction",
desc:"ฟื้นฟูพลังชีวิตทั้งทีมอย่างมหาศาล ล้างสถานะสะสม กางบาเรียคุ้มกัน และเสริมพลังป้องกันทั้งฝ่าย 3 เทิร์น",
descEn:"Restores substantial squad HP, cleanses impairments, grants a team-wide Barrier, and boosts DEF for 3 turns.",
},
sk_overclocked_triage:{
id:"sk_overclocked_triage",
tier:3,
actionType:"main",
category:"fusion",
nonOriginium:true,
isArtsOnly:false,
weaponFamilies:null,
artsSchools:[],
tpCost:2,
tpGain:2,
cd:5,
cdUnit:"turns",
target:"all_allies",
teamHealMult:1.15,
cleanse:45,
postureRestore:30,
buff:{id:"sk_overclocked_triage",turns:3,atkMult:1.22,label:"Overclocked Triage",labelEn:"Overclocked Triage"},
teamBuff:true,
name:"Overclocked Triage",
nameEn:"Overclocked Triage",
desc:"ฉีดสารกระตุ้นและปล่อยคลื่นโดรนแพทย์พร้อมกัน ฟื้น HP และ Posture ทั้งทีม +2 TP และเพิ่มพลังโจมตีฝ่ายเรา 3 เทิร์น",
descEn:"Deploys medical drones and combat stims simultaneously: heals squad HP & Posture, restores +2 TP, and buffs ATK for 3 turns.",
},
sk_vanguard_clarion:{
id:"sk_vanguard_clarion",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_polearms","wf_blades","wf_shields"],
artsSchools:[],
tpCost:2,
tpGain:3,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.35,
hits:2,
postureDmg:28,
armorPierce:0.25,
buff:{id:"sk_vanguard_clarion",turns:3,atkMult:1.20,mobBonus:20,label:"Clarion Charge",labelEn:"Clarion Charge"},
teamBuff:true,
name:"Vanguard's Clarion",
nameEn:"Vanguard's Clarion",
desc:"นำทัพพุ่งทะลวงแนวหน้าด้วยหอกหรือดาบ 2 จังหวะ เร่ง +3 TP ทันที พร้อมปลุกขวัญเพิ่ม ATK และความคล่องตัวทั้งทีม 3 เทิร์น",
descEn:"Leads a relentless 2-hit frontline breakthrough, generating +3 TP and rallying the squad with ATK and MOB buffs for 3 turns.",
},
sk_fortress_command:{
id:"sk_fortress_command",
tier:3,
actionType:"main",
category:"fusion",
nonOriginium:true,
isArtsOnly:false,
weaponFamilies:["wf_shields","wf_heavy_industrial","wf_firearms_explosives","wf_catalysts_tech"],
artsSchools:[],
tpCost:2,
cd:5,
cdUnit:"turns",
target:"all_allies",
barrierSpec:{target:"team",hpPct:0.28,flat:30},
postureRestore:35,
buff:{id:"sk_fortress_command",turns:3,defMult:1.35,atkMult:1.15,label:"Fortress Command",labelEn:"Fortress Command"},
teamBuff:true,
name:"Fortress Command",
nameEn:"Fortress Command",
desc:"บัญชาการแนวรับเหล็กกล้า กางม่านบาเรียและฟื้น Posture ทั้งทีม พร้อมเพิ่ม DEF/ATK และตรึงแนวปะทะอย่างมั่นคง 3 เทิร์น",
descEn:"Issues an ironclad defensive order: grants squad Barrier & Posture recovery while boosting DEF and ATK for 3 turns.",
},
sk_deadeye_requiem:{
id:"sk_deadeye_requiem",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_bows","wf_firearms_explosives"],
artsSchools:[],
tpCost:3,
cd:4,
cdUnit:"turns",
channel:"PHYSICAL",
mult:2.35,
hits:1,
postureDmg:38,
armorPierce:0.65,
execute:{threshold:0.35,dmgMult:1.30},
name:"Deadeye Requiem",
nameEn:"Deadeye Requiem",
desc:"เล็งสังหารระยะไกลสุดขีดด้วยลูกศรหรือกระสุนเจาะเกราะทะลุ 65% สร้างความเสียหายรุนแรงมากและเผด็จศึกเป้าหมายเลือดต่ำได้ทันที",
descEn:"Fires an extreme-range armor-piercing killshot (65% armor pierce) with massive posture break and execute bonus against low-HP foes.",
},
sk_ballistic_annihilation:{
id:"sk_ballistic_annihilation",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_firearms_explosives","wf_catalysts_tech"],
artsSchools:[],
tpCost:3,
cd:5,
cdUnit:"turns",
channel:"HYBRID",
target:"all_enemies",
mult:1.85,
hits:2,
postureDmg:34,
armorShred:{value:0.25,turns:3},
impairment:{type:"burn",amount:35},
name:"Ballistic Annihilation",
nameEn:"Ballistic Annihilation",
desc:"ปูพรมระเบิดและกระสุนเพลิงเป็นวงกว้าง 2 ระลอก ทำลายเกราะศัตรู -25% พร้อมสะสมธาตุเผาไหม้ (Burn) อย่างรุนแรง",
descEn:"Blankets the target zone in two waves of explosive shells, shredding armor by 25% and inflicting heavy Burn buildup.",
},
sk_crescendo_finale:{
id:"sk_crescendo_finale",
tier:3,
actionType:"main",
category:"fusion",
isArtsOnly:false,
weaponFamilies:["wf_instruments","wf_catalysts_tech"],
artsSchools:["arts_acoustic","arts_witchcraft"],
tpCost:3,
cd:5,
cdUnit:"turns",
channel:"ARTS_RES",
target:"all_enemies",
mult:1.70,
hits:2,
postureDmg:30,
impairment:{type:"necrosis",amount:38},
buff:{id:"sk_crescendo_finale",turns:3,atkMult:1.25,label:"Crescendo",labelEn:"Crescendo"},
teamBuff:true,
name:"Crescendo Finale",
nameEn:"Crescendo Finale",
desc:"บรรเลงท่วงทำนองอาร์ตส์ขั้นสูงสุด แผ่คลื่นเสื่อมสลาย (Necrosis) ใส่ศัตรูเป็นวงกว้างพร้อมปลุกขวัญเพิ่ม ATK ทั้งทีม 3 เทิร์น",
descEn:"Performs a resonant Arts finale that overwhelms enemies with Necrosis waves while inspiring the entire squad (+25% ATK) for 3 turns.",
},
sk_iron_body_brace:{
id:"sk_iron_body_brace",
tier:1,
actionType:"sub",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_martial"],
artsSchools:null,
tpCost:1,
apCost:0,
bonusActionCost:1,
staCost:8,
cd:3,
cdUnit:"turns",
orderSlotEligible:true,
orderTier:"quick",
buff:{id:"sk_iron_body_brace",turns:2,defMult:1.15,guardCutBonus:0.15,maxPostureMult:1.20,label:"Iron-Bone Guard",labelEn:"Iron-Bone Guard"},
name:"Iron-Bone Guard",
nameEn:"Iron-Bone Guard",
desc:"ตั้งหลักจัดระเบียบลมหายใจและกล้ามเนื้อสายวรยุทธ์ เพิ่ม Guard Cut +15% และเกจ Posture +20% นาน 2 เทิร์น",
descEn:"Sets a grounded martial stance, granting +15% Guard Cut and +20% Max Posture for 2 turns.",
},
sk_yanese_palm_break:{
id:"sk_yanese_palm_break",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_martial"],
artsSchools:null,
tpCost:2,
apCost:1,
staCost:18,
cd:3,
cdUnit:"turns",
channel:"PHYSICAL",
mult:1.45,
hits:1,
armorPierce:0.30,
postureDmg:38,
name:"Shattering Palm",
nameEn:"Shattering Palm",
desc:"ฝ่ามือส่งแรงกระแทกภายในแบบสำนักต้าหยาน ทะลุเกราะ DEF 30% และทุบเกจ Posture ศัตรูอย่างรุนแรง",
descEn:"Delivers an internal Yanese palm strike that ignores 30% DEF and deals heavy Posture damage.",
},
sk_mountain_breaker_combo:{
id:"sk_mountain_breaker_combo",
tier:3,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_martial"],
artsSchools:null,
tpCost:3,
apCost:2,
staCost:32,
cd:5,
cdUnit:"turns",
channel:"PHYSICAL",
mult:0.72,
hits:3,
postureDmg:50,
onBreakStaRefund:10,
name:"Mountain-Breaker Kata",
nameEn:"Mountain-Breaker Kata",
desc:"ชุดกระบวนท่าประชิด 3 จังหวะต่อเนื่อง ทุบทำลายเกจทรงตัวศัตรูอย่างหนักและคืน +10 STA เมื่อทำลายการ์ดสำเร็จ",
descEn:"Unleashes a 3-hit martial kata that shreds enemy Posture and refunds +10 STA on Guard Break.",
},
sk_spire_overture:{
id:"sk_spire_overture",
tier:2,
actionType:"sub",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_instruments"],
artsSchools:["arts_kinetic","arts_elemental","arts_mental"],
tpCost:2,
apCost:0,
bonusActionCost:1,
staCost:6,
cd:3,
cdUnit:"turns",
target:"all_allies",
orderSlotEligible:true,
orderTier:"quick",
buff:{id:"sk_spire_overture",turns:2,artsDmgMult:1.18,resBonus:10,label:"Spire Overture",labelEn:"Spire Overture"},
teamBuff:true,
name:"Spire Overture",
nameEn:"Spire Overture",
desc:"บรรเลงคอร์ดเปิดทางสายหอคอยไลทาเนียน เสริมพลังอาร์ตส์ทั้งทีม +18% และต้านอาร์ตส์ +10 นาน 2 เทิร์น",
descEn:"Plays a Leithanian Spire harmonic chord, granting the squad +18% Arts DMG and +10 Arts RES for 2 turns.",
},
sk_dissonant_requiem:{
id:"sk_dissonant_requiem",
tier:2,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_instruments"],
artsSchools:["arts_mental","arts_kinetic"],
tpCost:2,
apCost:1,
staCost:8,
cd:4,
cdUnit:"turns",
channel:"ARTS_RES",
aoe:"all_enemies",
mult:1.25,
hits:1,
postureDmg:22,
impairment:{type:"nervous",amount:30},
name:"Dissonant Requiem",
nameEn:"Dissonant Requiem",
desc:"ยิงคลื่นเสียงแปร่งความถี่สูงสายไลทาเนียน สร้างดาเมจอาร์ตส์หมู่พร้อมสะสม Nervous Impairment รบกวนสมาธิศัตรู",
descEn:"Projects high-frequency discordant acoustic Arts across all enemies, inflicting Nervous Impairment.",
},
sk_cathedral_chorale:{
id:"sk_cathedral_chorale",
tier:3,
actionType:"main",
category:"synergy",
isArtsOnly:false,
weaponFamilies:["wf_instruments"],
artsSchools:["arts_healing","arts_mental"],
tpCost:3,
apCost:2,
staCost:10,
cd:5,
cdUnit:"turns",
target:"all_allies",
orderSlotEligible:true,
orderTier:"command",
channelingNoAttack:true,
channelTurns:2,
channelStance:{mode:"support",turns:2,lockMainAction:true,teamHealPct:0.22,cleanse:45,postureRestore:20},
teamHealMult:1.15,
cleanse:45,
buff:{id:"sk_cathedral_chorale",turns:2,resBonus:15,resCapBonus:15,label:"Cathedral Chorale",labelEn:"Cathedral Chorale"},
teamBuff:true,
name:"Cathedral Chorale",
nameEn:"Cathedral Chorale",
desc:"เข้าสู่โหมดบรรเลงประสานเสียงห้ามโจมตี 2 เทิร์น ฟื้นฟูและล้างสถานะทั้งทีมพร้อมดัน Arts RES +15 (ทะลุเพดาน 60%)",
descEn:"Channels a 2-turn non-attacking choral aura that heals, cleanses, and boosts squad Arts RES by +15 (exceeding the 60% cap).",
},
sk_hydraulic_push:{
id:"sk_hydraulic_push",
tier:2,
actionType:"main",
category:"weapon",
isArtsOnly:false,
nonOriginium:true,
weaponFamilies:["wf_heavy_industrial","wf_shields"],
tpCost:1,
apCost:1,
staCost:9,
cd:2,
cdUnit:"turns",
target:"enemy",
channel:"PHYSICAL",
mult:1.35,
postureDmg:34,
rowShift:"back",
name:"Hydraulic Repulsion",
nameEn:"Hydraulic Repulsion",
desc:"ปล่อยแรงดันไฮดรอลิกหรือกระแทกโล่ผลักศัตรูถอยไปแนวหลังพร้อมสร้างความเสียหาย Posture หนักหน่วง",
descEn:"Unleashes a pressurized hydraulic or shield blast that pushes the target to the Back Row with heavy Posture damage.",
},
sk_winch_hook:{
id:"sk_winch_hook",
tier:2,
actionType:"main",
category:"weapon",
isArtsOnly:false,
nonOriginium:true,
weaponFamilies:["wf_dual_daggers","wf_polearms"],
tpCost:1,
apCost:1,
staCost:8,
cd:2,
cdUnit:"turns",
target:"enemy",
channel:"PHYSICAL",
mult:1.30,
postureDmg:28,
rowShift:"front",
ignoreRowGuard:true,
name:"Winch Grapple",
nameEn:"Winch Grapple",
desc:"ยิงตะขอสลิงทะลุแนวป้องกันดึงศัตรูแนวหลังมากองหน้า พร้อมกระชากเสียหลัก (Posture Break)",
descEn:"Fires a mechanized grapple past frontline cover, pulling a Back Row target to the Front Row and breaking their Posture.",
},
sk_vanguard_decoy_drop:{
id:"sk_vanguard_decoy_drop",
tier:2,
actionType:"sub",
category:"tactical",
isArtsOnly:false,
nonOriginium:true,
weaponFamilies:["wf_dual_daggers","wf_shields","wf_blades"],
tpCost:1,
apCost:0,
bonusActionCost:1,
staCost:6,
cd:3,
cdUnit:"turns",
target:"self",
orderSlotEligible:true,
orderTier:"quick",
barrierSpec:{ratioMaxHp:0.32,turns:2},
categorizedBuff:{id:"TAUNT",turns:1,label:"Flash-Drop Taunt",labelEn:"Flash-Drop Taunt"},
name:"Flash-Drop Barrier",
nameEn:"Flash-Drop Barrier",
desc:"พุ่งสกัดฉับพลันแบบไม่ใช้อาร์ตส์ สร้างม่านรับแรงกระแทก 32% Max HP และดึงความสนใจศัตรูทันที 1 เทิร์น",
descEn:"Rapid non-Originium interception granting a 32% Max HP barrier and drawing enemy Taunt for 1 turn.",
},
sk_umbral_snare_whip:{
id:"sk_umbral_snare_whip",
tier:2,
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_dual_daggers","wf_martial"],
tpCost:2,
apCost:1,
staCost:9,
cd:3,
cdUnit:"turns",
target:"all_enemies",
aoe:"all_enemies",
channel:"PHYSICAL",
mult:1.15,
postureDmg:22,
bindChance:0.65,
bindTurns:1,
buff:{id:"sk_umbral_snare_whip",turns:1,camouflage:true,evasionBonus:0.18,label:"Umbral Camouflage",labelEn:"Umbral Camouflage"},
name:"Umbral Snare",
nameEn:"Umbral Snare",
desc:"ตวัดโซ่เงากวาดตรึงศัตรูทุกตัว (โอกาสติด Bind 65%) พร้อมพรางตัวเข้าโหมด Camouflage นาน 1 เทิร์น",
descEn:"Sweeps all enemies with binding lashes (65% Bind chance) while slipping into Umbral Camouflage for 1 turn.",
},
sk_chimera_true_flux:{
id:"sk_chimera_true_flux",
tier:3,
actionType:"main",
category:"arts",
isArtsOnly:true,
weaponFamilies:["wf_catalysts_tech"],
artsSchools:["arts_mental","arts_spatial"],
tpCost:3,
apCost:2,
staCost:14,
cd:4,
cdUnit:"turns",
target:"enemy",
channel:"TRUE",
mult:2.35,
selfRecoilPct:0.10,
name:"Chimera Flux",
nameEn:"Chimera Flux",
desc:"ปลดปล่อยกระแสอาร์ตส์บริสุทธิ์ระดับสูงสุด สร้าง True DMG ทะลุทุกเกราะและค่า RES แลกกับแรงตีกลับ 10% Max HP",
descEn:"Unleashes an unrestrained Originium surge dealing massive True DMG that bypasses all DEF and RES, at the cost of 10% Max HP recoil.",
},
sk_unstable_plasma:{
id:"sk_unstable_plasma",
tier:2,
actionType:"sub",
category:"medical",
isArtsOnly:false,
weaponFamilies:["wf_catalysts_tech"],
artsSchools:["arts_healing","arts_bio"],
tpCost:2,
apCost:0,
bonusActionCost:1,
staCost:7,
cd:3,
cdUnit:"turns",
target:"ally",
orderSlotEligible:true,
orderTier:"quick",
buff:{id:"sk_unstable_plasma",turns:2,atkBonus:0.35,label:"Hemolytic Plasma",labelEn:"Hemolytic Plasma"},
selfRecoilPct:0.08,
name:"Hemolytic Plasma",
nameEn:"Hemolytic Plasma",
desc:"ฉีดพลาสมาเร่งการไหลเวียนเลือดระดับสูง เพิ่ม ATK +35% นาน 2 เทิร์น แลกกับการเสีย HP 8% จากภาระร่างกาย",
descEn:"Injects high-potency hemolytic stimulant granting +35% ATK for 2 turns at the cost of 8% HP recoil.",
},
sk_thermite_breach:{
id:"sk_thermite_breach",
tier:2,
actionType:"main",
category:"weapon",
isArtsOnly:false,
nonOriginium:true,
weaponFamilies:["wf_blades"],
tpCost:2,
apCost:1,
staCost:9,
cd:2,
cdUnit:"turns",
target:"enemy",
channel:"PHYSICAL",
mult:1.55,
armorPierce:0.65,
selfDefDebuff:{value:0.20,turns:1},
name:"Thermite Breach",
nameEn:"Thermite Breach",
desc:"เร่งความร้อนคมดาบเทอร์ไมต์ฟันทะลุเกราะ DEF 65% แต่แลกกับเกราะป้องกันตนเองลดลง 20% เป็นเวลา 1 เทิร์น",
descEn:"Superheats a thermite blade to slice through 65% of enemy DEF, lowering your own DEF by 20% for 1 turn.",
},
sk_hannya_thorns:{
id:"sk_hannya_thorns",
tier:2,
actionType:"main",
category:"weapon",
isArtsOnly:false,
nonOriginium:true,
weaponFamilies:["wf_shields"],
tpCost:2,
apCost:1,
staCost:10,
cd:3,
cdUnit:"turns",
target:"all_enemies",
aoe:"all_enemies",
channel:"PHYSICAL",
mult:1.30,
postureRestore:28,
buff:{id:"sk_hannya_thorns",turns:2,defBonus:0.22,reflectRatio:0.25,label:"Sawtooth Bulwark",labelEn:"Sawtooth Bulwark"},
name:"Sawtooth Bulwark",
nameEn:"Sawtooth Bulwark",
desc:"เร่งรอบหมุนโล่ฟันเลื่อยปัดกวาดศัตรูรอบทิศ ฟื้นฟู Posture +28 พร้อมรับบัฟ DEF +22% และสะท้อนดาเมจประชิด 25% นาน 2 เทิร์น",
descEn:"Spins a serrated heavy shield to shred nearby foes, restoring +28 Posture while gaining +22% DEF and 25% melee reflect for 2 turns.",
},
sk_crescent_moon_arc:{
id:"sk_crescent_moon_arc",
tier:2,
actionType:"main",
category:"weapon",
isArtsOnly:false,
nonOriginium:true,
weaponFamilies:["wf_blades"],
tpCost:2,
apCost:1,
staCost:9,
cd:2,
cdUnit:"turns",
target:"enemy",
channel:"PHYSICAL",
hits:2,
mult:0.85,
lifesteal:0.28,
lowHpBonusMult:0.40,
name:"Crescent Moon Arc",
nameEn:"Crescent Moon Arc",
desc:"ตวัดดาบเสี้ยวจันทร์สองจังหวะต่อเนื่อง ดูดซับพลังชีวิต 28% ของความเสียหาย และทวีความรุนแรงสูงสุด +40% เมื่อ HP เหลือน้อย",
descEn:"Delivers a twin-arc crescent slash with 28% lifesteal, scaling up to +40% stronger as your HP drops.",
},
sk_karlan_deterrent:{
id:"sk_karlan_deterrent",
tier:2,
actionType:"sub",
category:"tactical",
isArtsOnly:false,
weaponFamilies:["wf_instruments","wf_catalysts_tech"],
artsSchools:["arts_mental"],
tpCost:2,
apCost:0,
bonusActionCost:1,
staCost:8,
cd:3,
cdUnit:"turns",
target:"all_enemies",
aoe:"all_enemies",
orderSlotEligible:true,
orderTier:"quick",
enemyDebuffs:{defReduction:0.35,resReduction:0.25,turns:2},
name:"Karlan Deterrent Bell",
nameEn:"Karlan Deterrent Bell",
desc:"สั่นระฆังพิธีกรรมแห่งคาจีรักส่งคลื่นกดดันทั่วสนาม ลดเกราะ DEF ศัตรูลง 35% และลด Arts RES 25% นาน 2 เทิร์น",
descEn:"Tolls a ritual Kjerag bell across the field, stripping -35% DEF and -25% Arts RES from all enemies for 2 turns.",
},
sk_rhine_thermal_lane:{
id:"sk_rhine_thermal_lane",
tier:3,
actionType:"main",
category:"arts",
isArtsOnly:true,
weaponFamilies:["wf_catalysts_tech"],
artsSchools:["arts_pyro"],
tpCost:3,
apCost:2,
staCost:12,
cd:3,
cdUnit:"turns",
target:"all_enemies",
aoe:"all_enemies",
pierceRows:true,
channel:"ARTS_RES",
mult:1.75,
impairment:{type:"burn",amount:38},
enemyDebuffs:{resReduction:0.22,turns:2},
name:"Pyroclastic Corridor",
nameEn:"Pyroclastic Corridor",
desc:"พ่นลำเพลิงความร้อนสูงทะลุแนวหน้าถึงแนวหลัง สร้างดาเมจอาร์ตส์หมู่ สะสม Burn Impairment และหลอมลด Arts RES 22% นาน 2 เทิร์น",
descEn:"Blasts a scorching thermal corridor piercing Front and Back Rows, dealing AoE Arts DMG, Burn Impairment, and -22% Arts RES for 2 turns.",
},
sk_anura_venom_volley:{
id:"sk_anura_venom_volley",
tier:2,
actionType:"main",
category:"weapon",
isArtsOnly:false,
weaponFamilies:["wf_bows"],
tpCost:2,
apCost:1,
staCost:8,
cd:2,
cdUnit:"turns",
target:"enemy",
ranged:true,
antiAir:true,
channel:"PHYSICAL",
hits:2,
mult:0.80,
impairment:{type:"corrosion",amount:28},
artsDot:{ratio:0.22,turns:2},
name:"Anura Venom Volley",
nameEn:"Anura Venom Volley",
desc:"ยิงลูกดอกเคลือบพิษประสาท 2 นัดซ้อน (ต่อต้านอากาศยาน) สะสม Corrosion Impairment และสร้างดาเมจอาร์ตส์พิษต่อเนื่อง 2 เทิร์น",
descEn:"Fires a rapid 2-bolt anti-air venom volley inflicting Corrosion Impairment and an Arts neurotoxin DoT for 2 turns.",
},
};
var SKILL_MECHANIC_ROSTER={
sk_blast_shells:{mechType:"ammo",ammo:{maxAmmo:3,postCd:4}},
sk_abyssal_harpoon:{mechType:"ammo",ammo:{maxAmmo:3,postCd:3}},
sk_overloading_mode:{mechType:"ammo",ammo:{maxAmmo:5,postCd:5}},
sk_bayonet_breach:{mechType:"ammo",ammo:{maxAmmo:4,postCd:4}},
sk_skirmisher_volley:{mechType:"ammo",ammo:{maxAmmo:4,postCd:4}},
sk_anura_venom_volley:{mechType:"ammo",ammo:{maxAmmo:4,postCd:2}},
sk_ballistic_annihilation:{mechType:"ammo",ammo:{maxAmmo:4,postCd:5}},
sk_quick_draw:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:2,maxPerTurn:1}},
sk_field_triage:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:2,maxPerTurn:1}},
sk_herbal_balm:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:2,maxPerTurn:1}},
sk_hydraulic_push:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:2,maxPerTurn:1}},
sk_winch_hook:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:2,maxPerTurn:1}},
sk_chixiao_unsheath:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:3,maxPerTurn:1}},
sk_phase_ambush:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:3,maxPerTurn:1}},
sk_decoy_mine:{mechType:"multi_stock",multiStock:{maxCharges:2,startCharges:1,rechargeTurns:3,maxPerTurn:1}},
sk_rail_lance:{mechType:"overcharge",overcharge:{holdTurns:2,dmgMult:1.45,postureBonus:18,pierceBonus:0.15}},
sk_radiant_lance:{mechType:"overcharge",overcharge:{holdTurns:2,dmgMult:1.45,postureBonus:18,pierceBonus:0.15}},
sk_frost_nova_echo:{mechType:"overcharge",overcharge:{holdTurns:2,dmgMult:1.42,postureBonus:16,pierceBonus:0.12}},
sk_event_horizon:{mechType:"overcharge",overcharge:{holdTurns:2,dmgMult:1.44,postureBonus:16,pierceBonus:0.12}},
sk_storm_railgun:{mechType:"overcharge",overcharge:{holdTurns:2,dmgMult:1.48,postureBonus:22,pierceBonus:0.18}},
sk_deadeye_requiem:{mechType:"overcharge",overcharge:{holdTurns:2,dmgMult:1.48,postureBonus:20,pierceBonus:0.18}},
sk_rhine_thermal_lane:{mechType:"overcharge",overcharge:{holdTurns:2,dmgMult:1.45,postureBonus:18,pierceBonus:0.15}},
sk_hannya_thorns:{mechType:"passive",passiveSkill:true,passiveConfig:{defMult:1.12,reflectAllRanges:true,reflectRatio:0.28,reflectPosture:10}},
sk_gargoyle_bulwark:{mechType:"passive",passiveSkill:true,passiveConfig:{barrierInterval:2,barrierRatio:0.14}},
sk_abyssal_regen:{mechType:"passive",passiveSkill:true,passiveConfig:{regenPct:0.07,cleanse:12}},
sk_prescient_gaze:{mechType:"passive",passiveSkill:true,passiveConfig:{autoRevealIntent:true,evaBonus:0.10,antiCrit:true}},
sk_iron_body_brace:{mechType:"passive",passiveSkill:true,passiveConfig:{guardCutBonus:0.12,onHitCdReduce:1}},
sk_blazing_sun_duel:{mechType:"toggle",toggleStance:{atkMult:1.24,defMult:0.82,selfHealPct:0.05}},
sk_abyssal_blood_frenzy:{mechType:"toggle",toggleStance:{atkMult:1.28,armorPierce:0.18,lifestealPct:0.12,defMult:0.80}},
sk_twilight_flame:{mechType:"toggle",toggleStance:{artsBonus:1.32,hpDrainPct:0.07}},
sk_crag_splitter:{mechType:"def_auto",defensiveAuto:{maxCharge:3,aoeMult:1.35,selfHealPct:0.10,postureDmg:20,channel:"PHYSICAL"}},
sk_iron_bastion:{mechType:"def_auto",defensiveAuto:{maxCharge:3,aoeMult:1.05,postureRestore:22,barrierRatio:0.12,postureDmg:16,channel:"PHYSICAL"}},
sk_kinetic_rebound:{mechType:"def_charge",defensiveCharge:{maxCharge:3,cdReducePerHit:1,dmgPerCharge:0.14}},
sk_fortress_breaker:{mechType:"def_charge",defensiveCharge:{maxCharge:3,cdReducePerHit:1,dmgPerCharge:0.15,piercePerCharge:0.08}}
};
(function hydrateSixMechanicSkills(){
var ids=Object.keys(SKILL_MECHANIC_ROSTER);
for(var i=0;i<ids.length;i++){
var id=ids[i];
var def=SKILL_DEFS[id];
var cfg=SKILL_MECHANIC_ROSTER[id];
if(!def||!cfg||def.channelStance||def.transformBuff)continue;
def.mechType=cfg.mechType;
if(cfg.ammo){
def.ammo=cloneObj(cfg.ammo);
def.delayCdUntilEnd=true;
}
if(cfg.multiStock){
def.multiStock=cloneObj(cfg.multiStock);
}
if(cfg.overcharge){
def.overcharge=cloneObj(cfg.overcharge);
}
if(cfg.passiveSkill){
def.passiveSkill=true;
def.passiveConfig=cloneObj(cfg.passiveConfig||{});
def.actionType="passive";
def.tpCost=0;
def.cd=0;
}
if(cfg.toggleStance){
def.toggleStance=cloneObj(cfg.toggleStance);
def.actionType="free";
def.tpCost=0;
def.cd=0;
}
if(cfg.defensiveAuto){
def.defensiveAuto=cloneObj(cfg.defensiveAuto);
}
if(cfg.defensiveCharge){
def.defensiveCharge=cloneObj(cfg.defensiveCharge);
}
}
})();
function _ensureSkillMech(unit){
if(!unit||typeof unit!=="object")return null;
if(!unit._skillMech||typeof unit._skillMech!=="object"){
unit._skillMech={
ammo:{},
charges:{},
overcharge:{},
toggles:{},
defCharge:{},
castsThisTurn:{},
passiveTurn:0,
autoFiredThisEnemyTurn:false,
braceReducedThisTurn:false,
};
}
var m=unit._skillMech;
if(!m.ammo)m.ammo={};
if(!m.charges)m.charges={};
if(!m.overcharge)m.overcharge={};
if(!m.toggles)m.toggles={};
if(!m.defCharge)m.defCharge={};
if(!m.castsThisTurn)m.castsThisTurn={};
return m;
}
function _isUnitCCd(unit){
if(!unit||typeof unit!=="object")return false;
if(unit.stunned||unit.frozen||unit.paralyzed||unit.asleep)return true;
if(unit.statuses&&typeof unit.statuses==="object"){
if((unit.statuses.stun||0)>0||(unit.statuses.freeze||0)>0||(unit.statuses.sleep||0)>0||(unit.statuses.paralyze||0)>0)return true;
}
if(Array.isArray(unit.ccEffects)&&unit.ccEffects.length>0)return true;
return false;
}
function _getUnitSubclassId(entity){
if(!entity||typeof entity!=="object")return"";
return String(entity.subclassId||entity.subclass||(entity.classInfo&&entity.classInfo.subclassId)||entity.branchId||"").toLowerCase();
}
function _getUnitEquippedSkillIds(unit,playerRef){
var src=playerRef||unit;
var ids=[];
if(src&&Array.isArray(src.equippedSkills)&&src.equippedSkills.length){
for(var i=0;i<src.equippedSkills.length;i++){
var e=src.equippedSkills[i];
var sid=typeof e==="string"?e:(e&&e.id);
if(sid&&ids.indexOf(sid)===-1)ids.push(sid);
}
}else if(src&&src.skills&&Array.isArray(src.skills.equipped)){
for(var j=0;j<src.skills.equipped.length;j++){
var s2=src.skills.equipped[j];
if(s2&&ids.indexOf(s2)===-1)ids.push(s2);
}
}
if(!ids.length&&unit&&Array.isArray(unit.equippedSkills)){
for(var k=0;k<unit.equippedSkills.length;k++){
var u3=unit.equippedSkills[k];
var sid3=typeof u3==="string"?u3:(u3&&u3.id);
if(sid3&&ids.indexOf(sid3)===-1)ids.push(sid3);
}
}
return ids;
}
function _resolveBaseSkillDef(skillId){
var def=getSkillDef(skillId);
if(!def)return null;
if(!def.mechType&&typeof parseSkillRankId==="function"){
var parsed=parseSkillRankId(skillId);
if(parsed&&parsed.baseId&&SKILL_DEFS[parsed.baseId]&&SKILL_DEFS[parsed.baseId].mechType){
var base=SKILL_DEFS[parsed.baseId];
def.mechType=base.mechType;
if(base.ammo){def.ammo=cloneObj(base.ammo);def.delayCdUntilEnd=true;}
if(base.multiStock)def.multiStock=cloneObj(base.multiStock);
if(base.overcharge)def.overcharge=cloneObj(base.overcharge);
if(base.passiveSkill){def.passiveSkill=true;def.passiveConfig=cloneObj(base.passiveConfig||{});def.actionType="passive";def.tpCost=0;def.cd=0;}
if(base.toggleStance){def.toggleStance=cloneObj(base.toggleStance);def.actionType="free";def.tpCost=0;def.cd=0;}
if(base.defensiveAuto)def.defensiveAuto=cloneObj(base.defensiveAuto);
if(base.defensiveCharge)def.defensiveCharge=cloneObj(base.defensiveCharge);
}
}
return def;
}
var SKILL_INIT_CD_ROSTER={
sk_volcano:1,sk_calcification:1,sk_destreza:1,sk_frost_nova_echo:1,
sk_neural_static:1,sk_gale_volley:1,sk_gravity_collapse:1,sk_pyro_detonator:1,
sk_return_to_silence:1,sk_pyro_cyclone:1,sk_cryo_arc:1,sk_event_horizon:1,
sk_sanguine_hex:1,sk_abyssal_hydro_crush:1,sk_dissonant_requiem:1,
sk_molten_giant:1,sk_monolith_bastion:1,sk_celestial_aegis:1,
sk_spire_symphony:1,sk_wave_leaping_strike:1,sk_saintly_benediction:1,
sk_overclocked_triage:1,sk_fortress_command:1,sk_crescendo_finale:1,
sk_cathedral_chorale:1,sk_wolf_pack:1,sk_storm_railgun:1,
sk_crimson_waltz:1,sk_chrono_sever:1,sk_eclipse_requiem:1,
sk_mountain_shatter:1,sk_abyssal_leviathan_hunt:1,sk_deadeye_requiem:1,
sk_ballistic_annihilation:1,sk_mountain_breaker_combo:1,sk_chimera_true_flux:1,
sk_rhine_thermal_lane:1,
sk_truesilver_slash:2,sk_laevatain:2,sk_bloodline_desecration:2,
sk_banshee_elegy:2,sk_abyssal_tide:2,sk_glacial_execution:2,
sk_ashen_judgement:2,sk_solar_cataclysm:2,sk_corrosive_deluge:2,
sk_dragon_cleave:2,sk_horizon_barrage:2,sk_cataclysm_salvo:2,
sk_singularity_crush:2,sk_maelstrom_deluge:2,sk_abyssal_tidal_elegy:2
};
var SKILL_EXCLUSIVE_GROUP_ROSTER={
sk_quick_draw:"helidrop",
sk_phase_ambush:"helidrop",
sk_vanguard_decoy_drop:"helidrop",
sk_umbral_snare_whip:"helidrop",
sk_tactical_chant:"self_stance",
sk_def_up:"self_stance",
sk_arts_infuse:"self_stance",
sk_mental_focus:"self_stance",
sk_combat_stim:"self_stance",
sk_bulwark_taunt:"self_stance",
sk_guard_counter:"self_stance",
sk_destreza:"self_stance",
sk_molten_giant:"self_stance",
sk_iron_bastion:"self_stance",
sk_monolith_bastion:"self_stance",
sk_abyssal_resonance:"self_stance",
sk_abyssal_undying:"self_stance",
sk_wave_leaping_strike:"self_stance",
sk_unstable_plasma:"self_stance",
sk_hoshiguma_shield_throw:"self_stance",
sk_phalanx_impale:"self_stance"
};
function getSkillInitCd(skillId){
if(!skillId)return 0;
var baseId=String(skillId).replace(/_[αβγ]$/,"");
var sk=SKILL_DEFS[skillId]||SKILL_DEFS[baseId];
if(sk&&typeof sk.initCd==="number")return Math.max(0,Math.round(sk.initCd));
if(typeof SKILL_INIT_CD_ROSTER[skillId]==="number")return SKILL_INIT_CD_ROSTER[skillId];
if(typeof SKILL_INIT_CD_ROSTER[baseId]==="number")return SKILL_INIT_CD_ROSTER[baseId];
return 0;
}
function initBattleSkillMechanics(state,unit,playerRef){
if(!unit)return null;
var m=_ensureSkillMech(unit);
m.ammo={};
m.charges={};
m.overcharge={};
m.toggles={};
m.defCharge={};
m.castsThisTurn={};
m.passiveTurn=0;
m.autoFiredThisEnemyTurn=false;
m.braceReducedThisTurn=false;
var eqIds=_getUnitEquippedSkillIds(unit,playerRef);
unit._equippedSkillIds=eqIds.slice();
if(!unit._skillCooldowns||typeof unit._skillCooldowns!=="object")unit._skillCooldowns={};
if(playerRef&&(!playerRef._skillCooldowns||typeof playerRef._skillCooldowns!=="object"))playerRef._skillCooldowns={};
for(var i=0;i<eqIds.length;i++){
var sid=eqIds[i];
var sk=_resolveBaseSkillDef(sid);
if(!sk)continue;
var initCd=getSkillInitCd(sid);
if(initCd>0){
unit._skillCooldowns[sk.id]=Math.max(unit._skillCooldowns[sk.id]||0,initCd);
if(playerRef&&playerRef._skillCooldowns){
playerRef._skillCooldowns[sk.id]=Math.max(playerRef._skillCooldowns[sk.id]||0,initCd);
}
}
if(!sk.mechType)continue;
if(sk.mechType==="multi_stock"&&sk.multiStock){
m.charges[sid]={
current:typeof sk.multiStock.startCharges==="number"?sk.multiStock.startCharges:1,
max:sk.multiStock.maxCharges||2,
rechargeLeft:sk.multiStock.rechargeTurns||2,
rechargeTurns:sk.multiStock.rechargeTurns||2,
};
}else if(sk.mechType==="overcharge"){
m.overcharge[sid]=0;
}else if(sk.mechType==="def_auto"||sk.mechType==="def_charge"){
m.defCharge[sid]=0;
}else if(sk.mechType==="passive"&&sk.passiveConfig){
if(sk.passiveConfig.barrierRatio>0&&typeof unit.maxHp==="number"&&unit.maxHp>0){
var bAmt=Math.max(8,Math.round(unit.maxHp*sk.passiveConfig.barrierRatio));
unit.barrier=Math.max(unit.barrier||0,bAmt);
}
if(sk.passiveConfig.autoRevealIntent&&state&&Array.isArray(state.enemies)){
for(var e=0;e<state.enemies.length;e++){
if(state.enemies[e])state.enemies[e].intentRevealed=true;
}
}
}
}
return m;
}
function getSkillMechanicState(unit,skillId,playerRef){
var sk=_resolveBaseSkillDef(skillId);
if(!sk)return null;
var m=_ensureSkillMech(unit);
var checkEntity=playerRef||unit;
var compat=checkWeaponCompatibility(checkEntity,sk);
var isDegraded=!!(compat&&compat.tier==="degraded");
var subId=_getUnitSubclassId(checkEntity);
var baseTp=sk.tpCost||0;
var baseCd=sk.cd||0;
var out={
skillId:sk.id,
mechType:sk.mechType||null,
effectiveTpCost:baseTp,
effectiveCd:baseCd,
isDegradedPenalty:false,
isPassive:sk.mechType==="passive",
isToggle:sk.mechType==="toggle",
toggleActive:!!(m&&m.toggles[sk.id]),
ammoLoaded:0,
ammoMax:0,
ammoActive:false,
canUnload:false,
charges:0,
maxCharges:0,
rechargeLeft:0,
castsThisTurn:(m&&m.castsThisTurn[sk.id])||0,
maxPerTurn:1,
holdTurns:0,
holdReq:0,
isOvercharged:false,
defCharge:0,
maxDefCharge:0,
isPrimed:false,
};
if(sk.mechType==="ammo"&&sk.ammo){
var maxA=sk.ammo.maxAmmo||3;
var effMaxA=isDegraded?Math.max(1,maxA-1):maxA;
var effPostCd=(sk.ammo.postCd||baseCd||3)+(isDegraded?1:0);
var loaded=(m&&typeof m.ammo[sk.id]==="number")?m.ammo[sk.id]:0;
var hunterDiscount=(subId==="sub_hunter"||subId==="hunter")?1:0;
out.ammoMax=effMaxA;
out.ammoLoaded=loaded;
out.ammoActive=loaded>0;
out.canUnload=loaded>0;
out.effectiveTpCost=loaded>0?0:Math.max(0,baseTp-hunterDiscount);
out.effectiveCd=effPostCd;
out.isDegradedPenalty=isDegraded;
}else if(sk.mechType==="multi_stock"&&sk.multiStock){
var ms=m&&m.charges[sk.id];
if(!ms){
ms={current:typeof sk.multiStock.startCharges==="number"?sk.multiStock.startCharges:1,max:sk.multiStock.maxCharges||2,rechargeLeft:sk.multiStock.rechargeTurns||2,rechargeTurns:sk.multiStock.rechargeTurns||2};
if(m)m.charges[sk.id]=ms;
}
out.charges=ms.current;
out.maxCharges=ms.max;
out.rechargeLeft=ms.rechargeLeft;
out.maxPerTurn=sk.multiStock.maxPerTurn||1;
out.effectiveCd=ms.rechargeTurns;
}else if(sk.mechType==="overcharge"&&sk.overcharge){
var baseHold=sk.overcharge.holdTurns||2;
if(subId==="sub_mystic_caster"||subId==="mystic_caster")baseHold=Math.max(1,baseHold-1);
var effHold=baseHold+(isDegraded?1:0);
var held=(m&&typeof m.overcharge[sk.id]==="number")?m.overcharge[sk.id]:0;
out.holdReq=effHold;
out.holdTurns=held;
out.isOvercharged=held>=effHold;
out.isDegradedPenalty=isDegraded;
}else if(sk.mechType==="def_auto"&&sk.defensiveAuto){
var maxDC=sk.defensiveAuto.maxCharge||3;
var curDC=(m&&typeof m.defCharge[sk.id]==="number")?m.defCharge[sk.id]:0;
out.defCharge=curDC;
out.maxDefCharge=maxDC;
out.isPrimed=curDC>=maxDC;
if(out.isPrimed)out.effectiveTpCost=0;
}else if(sk.mechType==="def_charge"&&sk.defensiveCharge){
var maxDC2=sk.defensiveCharge.maxCharge||3;
var curDC2=(m&&typeof m.defCharge[sk.id]==="number")?m.defCharge[sk.id]:0;
out.defCharge=curDC2;
out.maxDefCharge=maxDC2;
}
return out;
}
function unloadSkillAmmo(state,unit,skillId,playerRef){
var sk=_resolveBaseSkillDef(skillId);
if(!unit||!sk||sk.mechType!=="ammo"||!sk.ammo){
return{ok:false,reason:"not_ammo_skill"};
}
var m=_ensureSkillMech(unit);
var loaded=m.ammo[sk.id]||0;
if(loaded<=0){
return{ok:false,reason:"magazine_empty"};
}
var ms=getSkillMechanicState(unit,sk.id,playerRef);
m.ammo[sk.id]=0;
var postCd=(ms&&ms.effectiveCd)?ms.effectiveCd:(sk.ammo.postCd||sk.cd||3);
if(!unit._skillCooldowns)unit._skillCooldowns={};
unit._skillCooldowns[sk.id]=postCd;
if(unit.skillCds)unit.skillCds[sk.id]=postCd;
if(playerRef&&playerRef._skillCooldowns)playerRef._skillCooldowns[sk.id]=postCd;
var disp=sk.nameEn||sk.name;
var logTh="🔄 ["+disp+"] ปลดแมกกาซีนก่อนกำหนด (0 AP) เริ่มนับคูลดาวน์ทันที ("+postCd+" เทิร์น)";
var logEn="🔄 ["+disp+"] Unloaded magazine early (0 AP) — cooldown started ("+postCd+"t).";
if(state&&Array.isArray(state.log))state.log.push(_tr(logTh,logEn));
return{ok:true,skillId:sk.id,unloadedRounds:loaded,cdSet:postCd,log:_tr(logTh,logEn),logTh:logTh,logEn:logEn};
}
function toggleSkillStance(state,unit,skillId,playerRef){
var sk=_resolveBaseSkillDef(skillId);
if(!unit||!sk||sk.mechType!=="toggle"||!sk.toggleStance){
return{ok:false,reason:"not_toggle_skill"};
}
var m=_ensureSkillMech(unit);
var nextActive=!m.toggles[sk.id];
m.toggles[sk.id]=nextActive;
var disp=sk.nameEn||sk.name;
var logTh=nextActive
?"⚡ เปิดโหมด ["+disp+"] (0 AP / 0 TP)"
:"⏹️ ปิดโหมด ["+disp+"] (0 AP / 0 TP)";
var logEn=nextActive
?"⚡ Activated ["+disp+"] stance (0 AP / 0 TP)."
:"⏹️ Deactivated ["+disp+"] stance (0 AP / 0 TP).";
if(state&&Array.isArray(state.log))state.log.push(_tr(logTh,logEn));
return{ok:true,skillId:sk.id,isToggle:true,active:nextActive,tpSpent:0,cdSet:0,log:_tr(logTh,logEn),logTh:logTh,logEn:logEn};
}
function _fireDefensiveAutoSkill(state,unit,sk,playerRef,sourceLabel){
if(!state||!unit||!sk||!sk.defensiveAuto)return{ok:false};
var V2=getV2Core();
var m=_ensureSkillMech(unit);
var cfg=sk.defensiveAuto;
m.defCharge[sk.id]=0;
var enemies=(state.enemies||[]).filter(function(e){return e&&e.alive!==false&&(e.hp==null||e.hp>0);});
var activeBuff=getActiveBuffSummary(unit,playerRef);
var rawAtk=(unit.atk||50)*activeBuff.atkMult*(cfg.aoeMult||1.2);
var totalDmg=0;
var targetsHit=[];
for(var i=0;i<enemies.length;i++){
var en=enemies[i];
var r=applyDirectDamage(V2,state,unit,en,rawAtk,{channel:cfg.channel||"PHYSICAL",postureDmg:cfg.postureDmg||18});
totalDmg+=(r&&typeof r.dealt==="number")?r.dealt:0;
targetsHit.push(en.id);
}
var healed=0;
if(cfg.selfHealPct>0&&typeof unit.hp==="number"&&unit.maxHp>0){
var hAmt=Math.max(1,Math.round(unit.maxHp*cfg.selfHealPct));
var prev=unit.hp;
unit.hp=Math.min(unit.maxHp,unit.hp+hAmt);
healed=unit.hp-prev;
}
var postureRestored=0;
if(cfg.postureRestore>0&&typeof unit.posture==="number"&&unit.maxPosture>0){
var prevP=unit.posture;
unit.posture=Math.min(unit.maxPosture,unit.posture+cfg.postureRestore);
postureRestored=unit.posture-prevP;
}
var barrierGranted=0;
if(cfg.barrierRatio>0&&unit.maxHp>0){
barrierGranted=Math.max(8,Math.round(unit.maxHp*cfg.barrierRatio));
unit.barrier=(unit.barrier||0)+barrierGranted;
}
var disp=sk.nameEn||sk.name;
var tagTh=sourceLabel==="manual_free"?"ปลดปล่อยฟรี (0 AP)":(sourceLabel==="enemy_turn_start"?"ปลดปล่อยอัตโนมัติ (ต้นเทิร์นศัตรู)":"สวนกลับอัตโนมัติ!");
var tagEn=sourceLabel==="manual_free"?"Free Release (0 AP)":(sourceLabel==="enemy_turn_start"?"Auto-Trigger (Enemy Turn Start)":"Auto-Counter!");
var logTh="💥 ["+disp+"] "+tagTh+" ซัดศัตรู "+targetsHit.length+" เป้าหมาย ("+totalDmg+" ดาเมจ)"+(healed>0?" · ฟื้นฟู +"+healed+" HP":"")+(barrierGranted>0?" · บาเรีย +"+barrierGranted:"");
var logEn="💥 ["+disp+"] "+tagEn+" struck "+targetsHit.length+" foe(s) for "+totalDmg+" dmg"+(healed>0?" · +"+healed+" HP":"")+(barrierGranted>0?" · +"+barrierGranted+" Barrier":"");
if(state&&Array.isArray(state.log))state.log.push(_tr(logTh,logEn));
return{
ok:true,
skillId:sk.id,
name:disp,
freePrimedRelease:sourceLabel==="manual_free",
autoTriggered:sourceLabel!=="manual_free",
dmg:totalDmg,
targetsHit:targetsHit,
healed:healed,
postureRestored:postureRestored,
barrierGranted:barrierGranted,
tpSpent:0,
cdSet:0,
log:_tr(logTh,logEn),
logTh:logTh,
logEn:logEn,
};
}
function triggerPrimedAutoSkills(state,unit,playerRef){
if(!state||!unit||unit.alive===false||(typeof unit.hp==="number"&&unit.hp<=0))return[];
var m=_ensureSkillMech(unit);
var eqIds=_getUnitEquippedSkillIds(unit,playerRef);
var results=[];
for(var i=0;i<eqIds.length;i++){
var sk=_resolveBaseSkillDef(eqIds[i]);
if(!sk||sk.mechType!=="def_auto"||!sk.defensiveAuto)continue;
var maxC=sk.defensiveAuto.maxCharge||3;
if((m.defCharge[sk.id]||0)>=maxC){
var r=_fireDefensiveAutoSkill(state,unit,sk,playerRef,"enemy_turn_start");
if(r&&r.ok)results.push(r);
}
}
return results;
}
function addDefensiveCharge(unit,amount,playerRef){
if(!unit||!amount)return{};
var m=_ensureSkillMech(unit);
var eqIds=_getUnitEquippedSkillIds(unit,playerRef);
var updated={};
for(var i=0;i<eqIds.length;i++){
var sk=_resolveBaseSkillDef(eqIds[i]);
if(!sk)continue;
if(sk.mechType==="def_auto"&&sk.defensiveAuto){
var maxC=sk.defensiveAuto.maxCharge||3;
m.defCharge[sk.id]=Math.min(maxC,(m.defCharge[sk.id]||0)+amount);
updated[sk.id]=m.defCharge[sk.id];
}else if(sk.mechType==="def_charge"&&sk.defensiveCharge){
var maxC2=sk.defensiveCharge.maxCharge||3;
m.defCharge[sk.id]=Math.min(maxC2,(m.defCharge[sk.id]||0)+amount);
updated[sk.id]=m.defCharge[sk.id];
}
}
return updated;
}
function onUnitDamaged(state,defender,attacker,hitRes,playerRef){
var out={reflectDmg:0,reflectPosture:0,cdReducedIds:[],defChargeAdded:0,autoTriggeredResults:[],logs:[]};
if(!defender||defender.alive===false||(typeof defender.hp==="number"&&defender.hp<=0))return out;
if(hitRes&&hitRes.missed)return out;
var m=_ensureSkillMech(defender);
var eqIds=_getUnitEquippedSkillIds(defender,playerRef);
var isGuarding=!!(defender.guarding||defender.isGuarding||(hitRes&&hitRes.guarded));
var chargeGain=isGuarding?2:1;
var rawIncoming=Math.max(1,Number((hitRes&&(hitRes.dealt||hitRes.barrierAbsorbed||hitRes.rawDmg))||(attacker&&attacker.atk)||20));
for(var i=0;i<eqIds.length;i++){
var sk=_resolveBaseSkillDef(eqIds[i]);
if(!sk||!sk.mechType)continue;
if(sk.mechType==="passive"&&sk.passiveConfig&&sk.passiveConfig.reflectAllRanges&&attacker&&attacker.alive!==false&&(attacker.hp==null||attacker.hp>0)){
var refDmg=Math.max(4,Math.round(rawIncoming*(sk.passiveConfig.reflectRatio||0.28)+(defender.def||0)*0.25));
var refPost=sk.passiveConfig.reflectPosture||10;
if(typeof attacker.hp==="number")attacker.hp=Math.max(0,attacker.hp-refDmg);
if(typeof attacker.hp==="number"&&attacker.hp<=0)attacker.alive=false;
if(typeof attacker.posture==="number")attacker.posture=Math.max(0,attacker.posture-refPost);
out.reflectDmg+=refDmg;
out.reflectPosture+=refPost;
var tTh="🌵 ["+(sk.nameEn||sk.name)+"] สะท้อนหนามทุกระยะใส่ "+(attacker.name||"ศัตรู")+" (-"+refDmg+" HP, -"+refPost+" Posture)";
var tEn="🌵 ["+(sk.nameEn||sk.name)+"] Reflected all-range thorns onto "+(attacker.name||"foe")+" (-"+refDmg+" HP, -"+refPost+" Posture).";
out.logs.push({th:tTh,en:tEn,text:_tr(tTh,tEn)});
}
if(sk.mechType==="passive"&&sk.passiveConfig&&sk.passiveConfig.onHitCdReduce>0&&!m.braceReducedThisTurn){
m.braceReducedThisTurn=true;
var red=sk.passiveConfig.onHitCdReduce;
var cds=defender._skillCooldowns||{};
var cdKeys=Object.keys(cds);
for(var c=0;c<cdKeys.length;c++){
var cid=cdKeys[c];
if(cid===sk.id||cds[cid]<=0)continue;
cds[cid]=Math.max(0,cds[cid]-red);
if(defender.skillCds&&defender.skillCds[cid]>0)defender.skillCds[cid]=Math.max(0,defender.skillCds[cid]-red);
if(playerRef&&playerRef._skillCooldowns&&playerRef._skillCooldowns[cid]>0)playerRef._skillCooldowns[cid]=Math.max(0,playerRef._skillCooldowns[cid]-red);
if(cds[cid]<=0)delete cds[cid];
out.cdReducedIds.push(cid);
}
if(out.cdReducedIds.length>0){
var bTh="🛡️ ["+(sk.nameEn||sk.name)+"] แรงปะทะเร่งคูลดาวน์สกิลอื่น -"+red+" เทิร์น";
var bEn="🛡️ ["+(sk.nameEn||sk.name)+"] Impact accelerated other skill cooldowns by -"+red+"t.";
out.logs.push({th:bTh,en:bEn,text:_tr(bTh,bEn)});
}
}
if(sk.mechType==="def_charge"&&sk.defensiveCharge){
var maxC=sk.defensiveCharge.maxCharge||3;
m.defCharge[sk.id]=Math.min(maxC,(m.defCharge[sk.id]||0)+chargeGain);
out.defChargeAdded=Math.max(out.defChargeAdded,chargeGain);
if(sk.defensiveCharge.cdReducePerHit>0&&defender._skillCooldowns&&defender._skillCooldowns[sk.id]>0){
defender._skillCooldowns[sk.id]=Math.max(0,defender._skillCooldowns[sk.id]-sk.defensiveCharge.cdReducePerHit);
if(defender.skillCds&&defender.skillCds[sk.id]>0)defender.skillCds[sk.id]=Math.max(0,defender.skillCds[sk.id]-sk.defensiveCharge.cdReducePerHit);
if(playerRef&&playerRef._skillCooldowns&&playerRef._skillCooldowns[sk.id]>0)playerRef._skillCooldowns[sk.id]=Math.max(0,playerRef._skillCooldowns[sk.id]-sk.defensiveCharge.cdReducePerHit);
if(defender._skillCooldowns[sk.id]<=0)delete defender._skillCooldowns[sk.id];
}
}
if(sk.mechType==="def_auto"&&sk.defensiveAuto){
var maxA=sk.defensiveAuto.maxCharge||3;
m.defCharge[sk.id]=Math.min(maxA,(m.defCharge[sk.id]||0)+chargeGain);
out.defChargeAdded=Math.max(out.defChargeAdded,chargeGain);
if(m.defCharge[sk.id]>=maxA&&!m.autoFiredThisEnemyTurn){
m.autoFiredThisEnemyTurn=true;
var autoRes=_fireDefensiveAutoSkill(state,defender,sk,playerRef,"on_hit_auto");
if(autoRes&&autoRes.ok)out.autoTriggeredResults.push(autoRes);
}
}
}
return out;
}
var PASSIVE_TACTICAL_ORDERS={
ord_spectral_cage:{
id:"ord_spectral_cage",
tier:3,
actionType:"sub",
category:"tactical",
isArtsOnly:false,
passiveUnlockedBy:"pas_v13_spectral_cage",
tpCost:4,
apCost:0,
bonusActionCost:1,
staCost:8,
cd:4,
cdUnit:"turns",
target:"ally_field",
orderSlotEligible:true,
orderTier:"command",
summonDecoy:{id:"spectral_cage",res:75,turns:2,hpDecayPerTurn:0.25,forceRangedArtsTarget:true},
name:"Spectral Cage",
nameEn:"Spectral Cage",
desc:"คำสั่งแทคติคอล (4 TP): วางกรงล่ออาร์ตส์ RES 75 นาน 2 เทิร์น บังคับให้การโจมตีระยะไกลและอาร์ตส์ของศัตรูทั้งหมดต้องเล็งมาที่กรงนี้เท่านั้น",
descEn:"4-TP Tactical Order: deploys a 2-turn Spectral Decoy (RES 75) that forces all enemy ranged and Arts attacks to target only the cage.",
},
};
var FUSION_POOLS={
t1_ranged:{
id:"t1_ranged",
labelTh:"สกิลยิง T1 ใดก็ได้",
labelEn:"Any T1 Ranged Skill",
skills:["sk_pinning_shot","sk_blast_shells","sk_piercing_arrow"],
},
t1_melee:{
id:"t1_melee",
labelTh:"สกิลประชิด T1 ใดก็ได้",
labelEn:"Any T1 Melee Skill",
skills:["sk_power_strike","sk_swift_strike","sk_heavy_smash","sk_vanguard_charge"],
},
t1_arts:{
id:"t1_arts",
labelTh:"สกิลอาร์ตส์ T1 ใดก็ได้",
labelEn:"Any T1 Arts Skill",
skills:["sk_tactical_chant","sk_arts_infuse","sk_mental_focus"],
},
t1_guard:{
id:"t1_guard",
labelTh:"สกิลตั้งรับ T1 ใดก็ได้",
labelEn:"Any T1 Defense Skill",
skills:["sk_def_up","sk_guard_counter","sk_bulwark_taunt","sk_iron_body_brace"],
},
t1_medic:{
id:"t1_medic",
labelTh:"สกิลแพทย์ T1 ใดก็ได้",
labelEn:"Any T1 Medical Skill",
skills:["sk_healing_up","sk_herbal_balm","sk_field_triage","sk_med_drone_pulse"],
},
};
function _isFlexibleSlot(slot){
return!!(slot&&typeof slot==="object"&&(slot.pool||Array.isArray(slot.anyOf)));
}
function _resolveRecipeSlot(slot){
if(typeof slot==="string")return[slot];
if(slot&&typeof slot==="object"){
if(slot.pool&&FUSION_POOLS[slot.pool]&&Array.isArray(FUSION_POOLS[slot.pool].skills)){
return FUSION_POOLS[slot.pool].skills.slice();
}
if(Array.isArray(slot.anyOf))return slot.anyOf.slice();
}
return[];
}
function _matchesRecipeSlot(baseId,slot){
if(!baseId||!slot)return false;
if(typeof slot==="string")return baseId===slot;
var list=_resolveRecipeSlot(slot);
return list.indexOf(baseId)!==-1;
}
function formatFusionSlot(slot,lang){
if(typeof slot==="string"){
var d=SKILL_DEFS[slot];
return(d&&(d.nameEn||d.name))||slot;
}
if(slot&&typeof slot==="object"){
if(slot.pool&&FUSION_POOLS[slot.pool]){
return lang==="th"?FUSION_POOLS[slot.pool].labelTh:FUSION_POOLS[slot.pool].labelEn;
}
if(Array.isArray(slot.anyOf)){
return slot.anyOf.map(function(id){
var sd=SKILL_DEFS[id];
return(sd&&(sd.nameEn||sd.name))||id;
}).join(" / ");
}
}
return"-";
}
var FUSION_RECIPES=[
{id:"rec_laevatain_1",inputs:["sk_power_strike","sk_volcano"],result:"sk_laevatain"},
{id:"rec_laevatain_2",inputs:["sk_chixiao_unsheath","sk_volcano"],result:"sk_laevatain"},
{id:"rec_molten_giant_1",inputs:["sk_arts_infuse","sk_heavy_smash"],result:"sk_molten_giant"},
{id:"rec_molten_giant_2",inputs:["sk_arts_infuse","sk_volcano"],result:"sk_molten_giant"},
{id:"rec_molten_giant_3",inputs:["sk_arts_infuse","sk_power_strike"],result:"sk_molten_giant"},
{id:"rec_truesilver_1",inputs:["sk_power_strike","sk_swift_strike"],result:"sk_truesilver_slash"},
{id:"rec_truesilver_2",inputs:["sk_chixiao_unsheath","sk_gale_volley"],result:"sk_truesilver_slash"},
{id:"rec_bloodline",inputs:["sk_sanguine_reap","sk_mental_focus"],result:"sk_bloodline_desecration"},
{id:"rec_wolf_pack",inputs:["sk_swift_strike","sk_phase_ambush"],result:"sk_wolf_pack"},
{id:"rec_banshee_elegy",inputs:["sk_neural_static","sk_phantom_chorus"],result:"sk_banshee_elegy"},
{id:"rec_twilight_flame",inputs:["sk_tactical_chant","sk_volcano"],result:"sk_twilight_flame"},
{id:"rec_abyssal_tide",inputs:["sk_heavy_smash","sk_frost_nova_echo"],result:"sk_abyssal_tide"},
{id:"rec_celestial_aegis_1",inputs:["sk_def_up","sk_healing_up"],result:"sk_celestial_aegis"},
{id:"rec_celestial_aegis_2",inputs:["sk_glass_aegis","sk_bio_flame_ward"],result:"sk_celestial_aegis"},
{id:"rec_glacial_exec",inputs:["sk_frost_nova_echo","sk_boreal_snare"],result:"sk_glacial_execution"},
{id:"rec_storm_railgun",inputs:["sk_overloading_mode","sk_rail_lance"],result:"sk_storm_railgun"},
{id:"rec_crimson_waltz",inputs:["sk_destreza","sk_sanguine_reap"],result:"sk_crimson_waltz"},
{id:"rec_ashen_judgement",inputs:["sk_crag_splitter","sk_volcano"],result:"sk_ashen_judgement"},
{id:"rec_solar_cataclysm",inputs:["sk_radiant_lance","sk_assault_order"],result:"sk_solar_cataclysm"},
{id:"rec_corrosive_deluge",inputs:["sk_calcification","sk_destreza"],result:"sk_corrosive_deluge"},
{id:"rec_chrono_sever",inputs:["sk_quick_draw","sk_phase_ambush"],result:"sk_chrono_sever"},
{id:"rec_iron_bastion",inputs:["sk_guard_counter","sk_glass_aegis"],result:"sk_iron_bastion"},
{id:"rec_dragon_cleave",inputs:["sk_chixiao_unsheath","sk_synaptic_palm"],result:"sk_dragon_cleave"},
{id:"rec_abyssal_tidal_1",inputs:["sk_abyssal_surge","sk_abyssal_hydro_crush"],result:"sk_abyssal_tidal_elegy"},
{id:"rec_abyssal_tidal_2",inputs:["sk_abyssal_surge","sk_abyssal_resonance"],result:"sk_abyssal_tidal_elegy"},
{id:"rec_abyssal_tidal_3",inputs:["sk_abyssal_undertow","sk_abyssal_vortex"],result:"sk_abyssal_tidal_elegy"},
{id:"rec_abyssal_leviathan_1",inputs:["sk_abyssal_vortex","sk_abyssal_blood_frenzy"],result:"sk_abyssal_leviathan_hunt"},
{id:"rec_abyssal_leviathan_2",inputs:["sk_abyssal_vortex","sk_abyssal_regen"],result:"sk_abyssal_leviathan_hunt"},
{id:"rec_abyssal_leviathan_3",inputs:["sk_abyssal_undying","sk_abyssal_blood_frenzy"],result:"sk_abyssal_leviathan_hunt"},
{id:"rec_abyssal_leviathan_4",inputs:["sk_abyssal_harpoon","sk_abyssal_resonance"],result:"sk_abyssal_leviathan_hunt"},
{id:"rec_horizon_1",inputs:["sk_piercing_arrow","sk_gale_volley"],result:"sk_horizon_barrage"},
{id:"rec_horizon_2",inputs:["sk_pinning_shot","sk_boreal_snare"],result:"sk_horizon_barrage"},
{id:"rec_cataclysm_1",inputs:["sk_blast_shells","sk_pyro_detonator"],result:"sk_cataclysm_salvo"},
{id:"rec_cataclysm_2",inputs:["sk_pyro_detonator","sk_volcano"],result:"sk_cataclysm_salvo"},
{id:"rec_spire_symphony_1",inputs:["sk_rousing_cadence","sk_phantom_chorus"],result:"sk_spire_symphony"},
{id:"rec_spire_symphony_2",inputs:["sk_rousing_cadence","sk_prescient_gaze"],result:"sk_spire_symphony"},
{id:"rec_singularity_1",inputs:["sk_gravity_well","sk_gravity_collapse"],result:"sk_singularity_crush"},
{id:"rec_singularity_2",inputs:["sk_gravity_collapse","sk_chrono_stillness"],result:"sk_singularity_crush"},
{id:"rec_eclipse_1",inputs:["sk_shadow_fang","sk_djall_nightmare"],result:"sk_eclipse_requiem"},
{id:"rec_eclipse_2",inputs:["sk_phase_ambush","sk_shadow_fang"],result:"sk_eclipse_requiem"},
{id:"rec_mountain_shatter_1",inputs:["sk_kinetic_rebound","sk_synaptic_palm"],result:"sk_mountain_shatter"},
{id:"rec_mountain_shatter_2",inputs:["sk_heavy_smash","sk_kinetic_rebound"],result:"sk_mountain_shatter"},
{id:"rec_maelstrom_deluge_1",inputs:["sk_hydro_jet","sk_frost_nova_echo"],result:"sk_maelstrom_deluge"},
{id:"rec_monolith_bastion_1",inputs:["sk_gargoyle_bulwark","sk_def_up"],result:"sk_monolith_bastion"},
{id:"rec_banshee_elegy_2",inputs:["sk_banshee_curse","sk_phantom_chorus"],result:"sk_banshee_elegy"},
{id:"rec_chrono_sever_2",inputs:["sk_chrono_stillness","sk_phase_ambush"],result:"sk_chrono_sever"},
{id:"rec_saintly_1",inputs:["sk_herbal_balm","sk_healing_up"],result:"sk_saintly_benediction"},
{id:"rec_saintly_2",inputs:["sk_field_triage","sk_field_resuscitation"],result:"sk_saintly_benediction"},
{id:"rec_celestial_aegis_3",inputs:["sk_herbal_balm","sk_field_resuscitation"],result:"sk_celestial_aegis"},
{id:"rec_overclocked_triage_1",inputs:["sk_med_drone_pulse","sk_combat_stim"],result:"sk_overclocked_triage"},
{id:"rec_overclocked_triage_2",inputs:["sk_field_triage","sk_med_drone_pulse"],result:"sk_overclocked_triage"},
{id:"rec_vanguard_clarion_1",inputs:["sk_vanguard_charge","sk_tactical_banner"],result:"sk_vanguard_clarion"},
{id:"rec_vanguard_clarion_2",inputs:["sk_vanguard_charge","sk_assault_order"],result:"sk_vanguard_clarion"},
{id:"rec_vanguard_clarion_3",inputs:["sk_phalanx_impale","sk_vanguard_charge"],result:"sk_vanguard_clarion"},
{id:"rec_fortress_command_1",inputs:["sk_bulwark_taunt","sk_tactical_banner"],result:"sk_fortress_command"},
{id:"rec_fortress_command_2",inputs:["sk_bulwark_taunt","sk_def_up"],result:"sk_fortress_command"},
{id:"rec_fortress_command_3",inputs:["sk_combat_stim","sk_decoy_mine"],result:"sk_fortress_command"},
{id:"rec_deadeye_1",inputs:["sk_skirmisher_volley","sk_piercing_arrow"],result:"sk_deadeye_requiem"},
{id:"rec_deadeye_2",inputs:["sk_tempest_barrage","sk_pinning_shot"],result:"sk_deadeye_requiem"},
{id:"rec_ballistic_1",inputs:["sk_bayonet_breach","sk_blast_shells"],result:"sk_ballistic_annihilation"},
{id:"rec_ballistic_2",inputs:["sk_decoy_mine","sk_pyro_detonator"],result:"sk_ballistic_annihilation"},
{id:"rec_crescendo_1",inputs:["sk_rousing_cadence","sk_sanguine_hex"],result:"sk_crescendo_finale"},
{id:"rec_crescendo_2",inputs:["sk_rousing_cadence","sk_tempest_barrage"],result:"sk_crescendo_finale"},
{id:"rec_wave_leaping_1",inputs:["sk_blazing_sun_duel","sk_hydro_jet"],result:"sk_wave_leaping_strike"},
{id:"rec_wave_leaping_2",inputs:["sk_blazing_sun_duel","sk_return_to_silence"],result:"sk_wave_leaping_strike"},
{id:"rec_eclipse_3",inputs:["sk_return_to_silence","sk_shadow_fang"],result:"sk_eclipse_requiem"},
{id:"rec_mountain_shatter_3",inputs:["sk_fortress_breaker","sk_heavy_smash"],result:"sk_mountain_shatter"},
{id:"rec_wolf_pack_2",inputs:["sk_twin_fang_flurry","sk_quick_draw"],result:"sk_wolf_pack"},
{id:"rec_solar_cataclysm_2",inputs:["sk_pyro_cyclone","sk_blazing_sun_duel"],result:"sk_solar_cataclysm"},
{id:"rec_glacial_exec_2",inputs:["sk_cryo_arc","sk_frost_nova_echo"],result:"sk_glacial_execution"},
{id:"rec_singularity_3",inputs:["sk_event_horizon","sk_gravity_well"],result:"sk_singularity_crush"},
{id:"rec_bloodline_2",inputs:["sk_sanguine_hex","sk_banshee_curse"],result:"sk_bloodline_desecration"},
{id:"rec_mountain_breaker_1",inputs:["sk_yanese_palm_break","sk_iron_body_brace"],result:"sk_mountain_breaker_combo"},
{id:"rec_mountain_breaker_2",inputs:["sk_synaptic_palm","sk_iron_body_brace"],result:"sk_mountain_breaker_combo"},
{id:"rec_cathedral_chorale_1",inputs:["sk_spire_overture","sk_bio_flame_ward"],result:"sk_cathedral_chorale"},
{id:"rec_cathedral_chorale_2",inputs:["sk_spire_overture","sk_healing_up"],result:"sk_cathedral_chorale"},
{id:"rec_chimera_flux_1",inputs:["sk_unstable_plasma","sk_neural_static"],result:"sk_chimera_true_flux"},
{id:"rec_chimera_flux_2",inputs:["sk_unstable_plasma","sk_mental_focus"],result:"sk_chimera_true_flux"},
{id:"rec_rhine_thermal_1",inputs:["sk_pyro_cyclone","sk_volcano"],result:"sk_rhine_thermal_lane"},
{id:"rec_rhine_thermal_2",inputs:["sk_pyro_cyclone","sk_tactical_chant"],result:"sk_rhine_thermal_lane"},
{id:"rec_t2_overloading_mode",inputs:[{pool:"t1_ranged"},"sk_quick_draw"],result:"sk_overloading_mode"},
{id:"rec_t2_boreal_snare",inputs:[{pool:"t1_ranged"},"sk_gravity_well"],result:"sk_boreal_snare"},
{id:"rec_t2_gale_volley",inputs:[{pool:"t1_ranged"},"sk_tactical_chant"],result:"sk_gale_volley"},
{id:"rec_t2_skirmisher_volley",inputs:[{pool:"t1_ranged"},"sk_assault_order"],result:"sk_skirmisher_volley"},
{id:"rec_t2_pyro_detonator",inputs:[{pool:"t1_ranged"},"sk_arts_infuse"],result:"sk_pyro_detonator"},
{id:"rec_t2_chixiao_unsheath",inputs:[{pool:"t1_melee"},"sk_quick_draw"],result:"sk_chixiao_unsheath"},
{id:"rec_t2_phase_ambush",inputs:[{pool:"t1_melee"},"sk_guard_counter"],result:"sk_phase_ambush"},
{id:"rec_t2_destreza",inputs:[{pool:"t1_melee"},"sk_tactical_chant"],result:"sk_destreza"},
{id:"rec_t2_sanguine_reap",inputs:[{pool:"t1_melee"},"sk_combat_stim"],result:"sk_sanguine_reap"},
{id:"rec_t2_synaptic_palm",inputs:[{pool:"t1_melee"},"sk_iron_body_brace"],result:"sk_synaptic_palm"},
{id:"rec_t2_winch_hook",inputs:[{pool:"t1_melee"},"sk_gravity_well"],result:"sk_winch_hook"},
{id:"rec_t2_radiant_lance",inputs:[{pool:"t1_melee"},"sk_tactical_banner"],result:"sk_radiant_lance"},
{id:"rec_t2_volcano",inputs:[{pool:"t1_arts"},"sk_assault_order"],result:"sk_volcano"},
{id:"rec_t2_gravity_collapse",inputs:[{pool:"t1_arts"},"sk_gravity_well"],result:"sk_gravity_collapse"},
{id:"rec_t2_phantom_chorus",inputs:[{pool:"t1_arts"},"sk_rousing_cadence"],result:"sk_phantom_chorus"},
{id:"rec_t2_frost_nova_echo",inputs:[{pool:"t1_arts"},"sk_quick_draw"],result:"sk_frost_nova_echo"},
{id:"rec_t2_neural_static",inputs:[{pool:"t1_arts"},"sk_combat_stim"],result:"sk_neural_static"},
{id:"rec_t2_glass_aegis",inputs:[{pool:"t1_guard"},"sk_mental_focus"],result:"sk_glass_aegis"},
{id:"rec_t2_fortress_breaker",inputs:[{pool:"t1_guard"},"sk_assault_order"],result:"sk_fortress_breaker"},
{id:"rec_t2_calcification",inputs:[{pool:"t1_guard"},"sk_healing_up"],result:"sk_calcification"},
{id:"rec_t2_bio_flame_ward",inputs:[{pool:"t1_medic"},"sk_arts_infuse"],result:"sk_bio_flame_ward"},
{id:"rec_t2_spire_overture",inputs:[{pool:"t1_medic"},"sk_rousing_cadence"],result:"sk_spire_overture"},
];
function stripTierSuffix(skillId){
if(typeof skillId!=="string")return{baseId:"",rank:"α"};
if(skillId.slice(-6)==="__beta")return{baseId:skillId.slice(0,-6),rank:"β"};
if(skillId.slice(-7)==="__gamma")return{baseId:skillId.slice(0,-7),rank:"γ"};
return{baseId:skillId,rank:"α"};
}
function cloneObj(o){
if(!o||typeof o!=="object")return o;
if(Array.isArray(o))return o.slice();
var c={};
var ks=Object.keys(o);
for(var i=0;i<ks.length;i++){
c[ks[i]]=cloneObj(o[ks[i]]);
}
return c;
}
function buildUpgradedSkillDef(baseDef,rank){
var copy=cloneObj(baseDef);
var suffix=rank==="β"?"__beta":"__gamma";
copy.id=baseDef.id+suffix;
copy.baseId=baseDef.id;
copy.rank=rank;
copy.tier=rank==="γ"?3:2;
copy.name=baseDef.name.replace(/α$/,rank);
copy.nameEn=baseDef.nameEn.replace(/α$/,rank);
var tData=baseDef.tiers&&baseDef.tiers[rank];
if(tData){
var ks=Object.keys(tData);
for(var i=0;i<ks.length;i++){
if(ks[i]==="buff"&&copy.buff){
var bks=Object.keys(tData.buff);
for(var j=0;j<bks.length;j++)copy.buff[bks[j]]=tData.buff[bks[j]];
}else{
copy[ks[i]]=cloneObj(tData[ks[i]]);
}
}
}
return copy;
}
function buildHybridSkillDef(idA,idB){
var a=getSkillDef(idA);
var b=getSkillDef(idB);
if(!a||!b)return null;
var primary=a;
var secondary=b;
if(a.actionType==="sub"&&b.actionType==="main"){
primary=b;
secondary=a;
}else if(a.actionType===b.actionType&&(b.tier||1)>(a.tier||1)){
primary=b;
secondary=a;
}
var pair=[idA,idB].sort();
var hybridId="sk_hybrid__"+pair[0]+"__"+pair[1];
var copy=cloneObj(primary);
copy.id=hybridId;
copy.tier=Math.min(3,Math.max(primary.tier||1,secondary.tier||1)+1);
copy.category="hybrid";
copy.isHybrid=true;
copy.fusionInputs=pair;
copy.tpCost=Math.min(5,Math.max(primary.tpCost||2,(secondary.tpCost||1)+1));
copy.cd=Math.max(2,primary.cd||2);
if(copy.actionType==="main"){
copy.mult=Math.round(((copy.mult||1.35)*1.22)*100)/100;
copy.postureDmg=Math.round((copy.postureDmg||22)+8);
if(secondary.impairment&&!copy.impairment){
copy.impairment=cloneObj(secondary.impairment);
}else if(secondary.buff&&secondary.buff.infuseAuto&&!copy.impairment){
copy.impairment={type:"burn",amount:28};
copy.channel="ARTS_RES";
}
if(secondary.aoe&&!copy.aoe)copy.pierceRows=true;
}else{
if(copy.buff){
copy.buff.turns=Math.min(3,(copy.buff.turns||2)+1);
if(copy.buff.atkMult)copy.buff.atkMult=Math.round(copy.buff.atkMult*1.12*100)/100;
if(copy.buff.defMult)copy.buff.defMult=Math.round(copy.buff.defMult*1.12*100)/100;
}
if(secondary.healMult&&!copy.healMult)copy.healMult=secondary.healMult;
if(secondary.cleanse&&!copy.cleanse)copy.cleanse=secondary.cleanse;
}
var cleanNameA=primary.name.replace(/\s*[αβγ]$/,"");
var cleanNameB=secondary.name.replace(/\s*[αβγ]$/,"");
var cleanEnA=primary.nameEn.replace(/\s*[αβγ]$/,"");
var cleanEnB=secondary.nameEn.replace(/\s*[αβγ]$/,"");
copy.name=cleanEnA+" · "+cleanEnB;
copy.nameEn=cleanEnA+" · "+cleanEnB;
copy.desc="ทักษะผสานเฉพาะตัวที่หลอมรวมแก่นของ "+cleanEnA+" เข้ากับ "+cleanEnB+" เพื่อปลดปล่อยอานุภาพเหนือชั้นในสนามรบ";
copy.descEn="A bespoke fused technique weaving "+cleanEnA+" with "+cleanEnB+" for heightened battlefield impact.";
return copy;
}
function getSkillDef(skillId){
if(!skillId||typeof skillId!=="string")return null;
if(SKILL_DEFS[skillId])return cloneObj(SKILL_DEFS[skillId]);
if(PASSIVE_TACTICAL_ORDERS[skillId])return cloneObj(PASSIVE_TACTICAL_ORDERS[skillId]);
if(skillId.indexOf("sk_hybrid__")===0){
var body=skillId.slice("sk_hybrid__".length);
var parts=body.split("__");
if(parts.length>=2){
var idx=body.indexOf("__sk_");
if(idx!==-1){
var idA=body.slice(0,idx);
var idB=body.slice(idx+2);
return buildHybridSkillDef(idA,idB);
}
}
return null;
}
var parsed=stripTierSuffix(skillId);
if(parsed.rank!=="α"&&SKILL_DEFS[parsed.baseId]){
return buildUpgradedSkillDef(SKILL_DEFS[parsed.baseId],parsed.rank);
}
return null;
}
function dedupeList(arr,maxLen){
var out=[];
if(!Array.isArray(arr))return out;
for(var i=0;i<arr.length;i++){
var id=arr[i];
if(typeof id==="string"&&getSkillDef(id)&&out.indexOf(id)===-1){
out.push(id);
if(maxLen&&out.length>=maxLen)break;
}
}
return out;
}
function pickStarterSkills(P){
if(isAbyssalHunterPlayer(P)){
return detectAbyssalImprint(P).starters.slice();
}
var fam=getPlayerWeaponFamily(P);
var schools=getPlayerArtsSchools(P);
if(fam==="wf_bows"){
return["sk_piercing_arrow","sk_quick_draw"];
}
if(fam==="wf_firearms_explosives"){
return["sk_blast_shells","sk_quick_draw"];
}
if(fam==="wf_instruments"){
return["sk_rousing_cadence","sk_tactical_chant"];
}
if(fam==="wf_catalysts_tech"){
if(schools.indexOf("arts_gravity")!==-1)return["sk_tactical_chant","sk_gravity_well"];
return schools.indexOf("arts_healing")!==-1
?["sk_tactical_chant","sk_healing_up"]
:["sk_tactical_chant","sk_arts_infuse"];
}
if(fam==="wf_shields"){
return["sk_guard_counter","sk_def_up"];
}
if(fam==="wf_heavy_industrial"){
return["sk_heavy_smash","sk_power_strike"];
}
if(fam==="wf_dual_daggers"){
return["sk_swift_strike","sk_quick_draw"];
}
if(schools.length>0){
return["sk_power_strike","sk_arts_infuse"];
}
return["sk_power_strike","sk_tactical_chant"];
}
function ensurePlayerSkills(P){
if(!P||typeof P!=="object")return null;
if(!Array.isArray(P._skillBook))P._skillBook=[];
if(!Array.isArray(P._equippedSkills))P._equippedSkills=[];
if(!Array.isArray(P._learnedSkillHistory))P._learnedSkillHistory=[];
if(!P._skillCooldowns||typeof P._skillCooldowns!=="object")P._skillCooldowns={};
if(typeof P._lastSkillEpiphanyAge!=="number")P._lastSkillEpiphanyAge=null;
P._skillBook=dedupeList(P._skillBook,MAX_SKILL_BOOK);
P._learnedSkillHistory=dedupeList(P._learnedSkillHistory);
if(P._skillBook.length===0&&P._learnedSkillHistory.length===0){
var starters=pickStarterSkills(P);
for(var i=0;i<starters.length;i++){
P._skillBook.push(starters[i]);
P._learnedSkillHistory.push(starters[i]);
}
P._equippedSkills=starters.slice(0,MAX_EQUIPPED_SKILLS);
}else{
for(var j=0;j<P._skillBook.length;j++){
if(P._learnedSkillHistory.indexOf(P._skillBook[j])===-1){
P._learnedSkillHistory.push(P._skillBook[j]);
}
}
P._equippedSkills=dedupeList(P._equippedSkills,MAX_EQUIPPED_SKILLS).filter(function(id){
return P._skillBook.indexOf(id)!==-1;
});
if(P._equippedSkills.length===0&&P._skillBook.length>0){
P._equippedSkills=P._skillBook.slice(0,Math.min(2,MAX_EQUIPPED_SKILLS));
}
}
return P;
}
function _getCombatTraitsApi(){
if(root&&root.AK_COMBAT_TRAITS)return root.AK_COMBAT_TRAITS;
if(typeof window!=="undefined"&&window.AK_COMBAT_TRAITS)return window.AK_COMBAT_TRAITS;
if(typeof globalThis!=="undefined"&&globalThis.AK_COMBAT_TRAITS)return globalThis.AK_COMBAT_TRAITS;
return null;
}
function _getActiveClassProfile(P){
var api=_getCombatTraitsApi();
if(!api||typeof api.getActiveClassProfile!=="function"||!P)return null;
try{
return api.getActiveClassProfile(P);
}catch(_){
return null;
}
}
function getMaxEquippedSkills(P){
var prof=_getActiveClassProfile(P);
if(prof&&prof.baseClassId){
return prof.maxSkillSlots||(prof.subclassSlotUnlocked?4:3);
}
return MAX_EQUIPPED_SKILLS;
}
function _getFusionIngredientDefs(skillId){
var out=[];
var seen={};
if(!Array.isArray(FUSION_RECIPES))return out;
for(var i=0;i<FUSION_RECIPES.length;i++){
var rec=FUSION_RECIPES[i];
var list=rec&&(Array.isArray(rec.inputs)?rec.inputs:rec.ingredients);
if(rec&&rec.result===skillId&&Array.isArray(list)){
for(var j=0;j<list.length;j++){
var resolved=_resolveRecipeSlot(list[j]);
for(var k=0;k<resolved.length;k++){
var sid=resolved[k];
if(!seen[sid]&&SKILL_DEFS[sid]){
seen[sid]=true;
out.push(SKILL_DEFS[sid]);
}
}
}
}
}
return out;
}
function skillMatchesClass(skill,classKey){
if(!skill||!classKey)return true;
var sk=typeof skill==="string"?SKILL_DEFS[skill]:skill;
if(!sk)return false;
if(Array.isArray(sk.classTags)&&sk.classTags.indexOf(classKey)!==-1)return true;
if(sk.tier>=3){
var ings=_getFusionIngredientDefs(sk.id);
for(var i=0;i<ings.length;i++){
if(Array.isArray(ings[i].classTags)&&ings[i].classTags.indexOf(classKey)!==-1)return true;
}
}
return false;
}
function _getSpecificBranchTags(profile){
if(!profile||!Array.isArray(profile.branchTags))return[];
var cls=profile.classKey||"";
var out=[];
for(var i=0;i<profile.branchTags.length;i++){
var t=profile.branchTags[i];
if(t&&t!==cls)out.push(t);
}
if(profile.subclassId){
var subShort=String(profile.subclassId).replace(/^sub_/,"");
if(out.indexOf(subShort)===-1)out.push(subShort);
}
return out;
}
function skillMatchesSubclass(skill,profile){
if(!skill||!profile)return false;
var sk=typeof skill==="string"?SKILL_DEFS[skill]:skill;
if(!sk)return false;
if(!profile.subclassId){
return profile.classKey?skillMatchesClass(sk,profile.classKey):true;
}
var specTags=_getSpecificBranchTags(profile);
if(Array.isArray(sk.branchTags)){
for(var i=0;i<specTags.length;i++){
if(sk.branchTags.indexOf(specTags[i])!==-1)return true;
}
}
if(sk.tier>=3){
var ings=_getFusionIngredientDefs(sk.id);
for(var j=0;j<ings.length;j++){
if(Array.isArray(ings[j].branchTags)){
for(var k=0;k<specTags.length;k++){
if(ings[j].branchTags.indexOf(specTags[k])!==-1)return true;
}
}
}
}
return false;
}
function canSkillFitSlot(P,skill,slotSpec,profile){
var sk=typeof skill==="string"?SKILL_DEFS[skill]:skill;
if(!sk||!slotSpec)return false;
var prof=profile||_getActiveClassProfile(P);
if(typeof slotSpec.maxTier==="number"&&(sk.tier||1)>slotSpec.maxTier){
return false;
}
if(!prof||!prof.baseClassId)return true;
if(slotSpec.type==="subclass"){
return skillMatchesSubclass(sk,prof);
}
if(slotSpec.type==="base_class"){
return skillMatchesClass(sk,prof.classKey);
}
if(slotSpec.type==="flex_universal"){
return skillMatchesClass(sk,prof.classKey)||(Array.isArray(sk.classTags)&&sk.classTags.indexOf("universal")!==-1);
}
if(slotSpec.type==="wildcard_t2"){
return(sk.tier||1)<=2;
}
return true;
}
var SKILL_WEAPON_SYNERGY_ROSTER={
sk_volcano:{
special:{weapons:["wp_drone","leg_wp_06","leg_wp_09"],dmgMult:1.12,spatial:{shape:"circle",origin:"target",range:260,radius:145},labelTh:"★ Mr. Dolly / โดรน: เลือกจุดวางภูเขาไฟอิสระในระยะ 260m (+12% DMG)",labelEn:"★ Drone / Mr. Dolly: Free-place Volcano AoE anywhere within 260m (+12% DMG)"},
pos:{families:["wf_catalysts_tech"],dmgMult:1.10,spatial:{radiusDelta:20},labelTh:"+ คทา/สื่ออาร์ตส์: ขยายรัศมีลาวา +20m (+10% DMG)",labelEn:"+ Arts Catalyst: +20m lava radius (+10% DMG)"},
neg:{families:["wf_heavy_industrial","wf_shields","wf_martial"],dmgMult:0.84,spatial:{radiusDelta:-25},labelTh:"- อาวุธหนัก/โล่/สนับมือ: คุมคลื่นลาวายาก (-16% DMG, -25m)",labelEn:"- Heavy/Shield/Martial: Unstable channeling (-16% DMG, -25m)"}
},
sk_truesilver_slash:{
special:{weapons:["wp_katana","leg_wp_01","leg_wp_10"],dmgMult:1.14,armorPierceBonus:0.18,spatial:{halfAngle:0.84,lengthDelta:35},labelTh:"★ ดาบคาตานะ/ตำนาน: ขยายองศาฟัน 0.84 rad +35m และเจาะเกราะ +18%",labelEn:"★ Katana/Legend Blade: Wide 0.84 rad arc (+35m) & +18% Armor Pierce"},
pos:{families:["wf_blades","wf_polearms"],dmgMult:1.10,postureMult:1.12,labelTh:"+ ดาบ/หอก: แรงคลื่นดาบ +10% · Posture +12%",labelEn:"+ Blades/Polearms: +10% wave DMG & +12% Posture"},
neg:{families:["wf_dual_daggers","wf_martial","wf_bows"],dmgMult:0.84,spatial:{lengthDelta:-45},labelTh:"- มีดสั้น/มือเปล่า: คลื่นดาบสั้นลง (-16% DMG, -45m)",labelEn:"- Short/Unarmed: Shortened shockwave (-16% DMG, -45m)"}
},
sk_laevatain:{
special:{weapons:["leg_wp_01","leg_wp_10","wp_greataxe"],dmgMult:1.16,armorPierceBonus:0.12,spatial:{lengthDelta:50,rangeDelta:50},labelTh:"★ ดาบเพลิง/ขวานใหญ่: คลื่นเพลิงยาวขึ้น +50m · +16% DMG · เจาะเกราะ +12%",labelEn:"★ Flame/Greatblade: +50m scorching wave, +16% DMG & +12% Pierce"},
pos:{families:["wf_blades","wf_heavy_industrial"],dmgMult:1.10,postureMult:1.15,labelTh:"+ ดาบ/อาวุธหนัก: +10% DMG · +15% Posture",labelEn:"+ Blades/Heavy: +10% DMG & +15% Posture"},
neg:{families:["wf_dual_daggers","wf_bows","wf_instruments"],dmgMult:0.82,labelTh:"- อาวุธเบา/ไกล: แบกเพลิงไม่เต็มที่ (-18% DMG)",labelEn:"- Light/Ranged: Reduced flame cleave (-18% DMG)"}
},
sk_storm_railgun:{
special:{weapons:["wp_apostolic_gun","leg_wp_05","wp_tech_cannon"],dmgMult:1.16,armorPierceBonus:0.22,spatial:{rangeDelta:70,lengthDelta:70},labelTh:"★ ปืนหนัก/เรลกัน: ยิงทะลุไกลขึ้น +70m · เจาะเกราะ +22%",labelEn:"★ Heavy Cannon/Railgun: +70m piercing rail & +22% Pierce"},
pos:{families:["wf_firearms_explosives","wf_bows"],dmgMult:1.12,spatial:{rangeDelta:30},labelTh:"+ ปืน/ธนู: +12% DMG · +30m ระยะยิง",labelEn:"+ Firearms/Bows: +12% DMG & +30m range"},
neg:{families:["wf_shields","wf_martial","wf_blades"],dmgMult:0.80,spatial:{rangeDelta:-50},labelTh:"- อาวุธประชิด: ยิงเรลกันเสียระยะ (-20% DMG, -50m)",labelEn:"- Melee weapons: Poor rail trajectory (-20% DMG, -50m)"}
},
sk_deadeye_requiem:{
special:{weapons:["wp_heavy_xbow","wp_longbow","leg_wp_05","wp_apostolic_gun"],dmgMult:1.18,armorPierceBonus:0.20,spatial:{rangeDelta:65},labelTh:"★ ธนูยาว/หน้าไม้หนัก/ปืนซุ่ม: ระยะยิง +65m · +18% DMG · เจาะเกราะ +20%",labelEn:"★ Longbow/Heavy Xbow/Sniper: +65m reach, +18% DMG & +20% Pierce"},
pos:{families:["wf_bows","wf_firearms_explosives"],dmgMult:1.12,labelTh:"+ ธนู/ปืน: +12% DMG",labelEn:"+ Bows/Firearms: +12% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields","wf_martial"],dmgMult:0.80,spatial:{rangeDelta:-55},labelTh:"- อาวุธหนัก/ประชิด: เล็งซุ่มไม่ได้ (-20% DMG, -55m)",labelEn:"- Heavy/Melee: Unsuitable for sniping (-20% DMG, -55m)"}
},
sk_overloading_mode:{
special:{weapons:["wp_tactical_gun","wp_patron_gun"],dmgMult:1.10,bonusHits:1,labelTh:"★ ปืนยุทธวิธี/ปืนสั้น: เพิ่มนัดยิง +1 ฮิต (+10% DMG)",labelEn:"★ Tactical/Patron Gun: +1 bonus volley hit (+10% DMG)"},
pos:{families:["wf_firearms_explosives","wf_bows"],dmgMult:1.12,labelTh:"+ ปืน/หน้าไม้: +12% DMG",labelEn:"+ Firearms/Bows: +12% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.84,labelTh:"- อาวุธหนัก/โล่: ยิงรัวไม่ทัน (-16% DMG)",labelEn:"- Heavy/Shield: Too slow for rapid burst (-16% DMG)"}
},
sk_ballistic_annihilation:{
special:{weapons:["wp_apostolic_gun","wp_tactical_gun","wp_explosive"],dmgMult:1.15,bonusHits:1,spatial:{radiusDelta:30},labelTh:"★ ปืนหนัก/ระเบิด: +1 ฮิตปูพรม และขยายรัศมี +30m",labelEn:"★ Heavy Firearms/Ordnance: +1 barrage hit & +30m AoE"},
pos:{families:["wf_firearms_explosives"],dmgMult:1.12,labelTh:"+ ปืน/ระเบิด: +12% DMG",labelEn:"+ Firearms: +12% DMG"},
neg:{families:["wf_blades","wf_martial","wf_shields"],dmgMult:0.82,labelTh:"- ประชิด: ไม่มีกระสุนปูพรม (-18% DMG)",labelEn:"- Melee: Reduced ballistic output (-18% DMG)"}
},
sk_phase_ambush:{
special:{weapons:["wp_stiletto","wp_twin_blades","leg_wp_07"],dmgMult:1.18,armorPierceBonus:0.15,spatial:{rangeDelta:35},labelTh:"★ มีดสั้น/มีดคู่/คมเขี้ยวไร้เงา: พุ่งซุ่มไกลขึ้น +35m · +18% DMG · เจาะเกราะ +15%",labelEn:"★ Stiletto/Twin Blades: +35m ambush reach, +18% DMG & +15% Pierce"},
pos:{families:["wf_dual_daggers","wf_blades"],dmgMult:1.12,labelTh:"+ มีดคู่/ดาบ: +12% DMG",labelEn:"+ Daggers/Blades: +12% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.82,spatial:{rangeDelta:-35},labelTh:"- อาวุธหนัก/โล่: หนักเกินซุ่มโจมตี (-18% DMG, -35m)",labelEn:"- Heavy/Shield: Too heavy for ambush (-18% DMG, -35m)"}
},
sk_quick_draw:{
special:{weapons:["wp_katana","wp_stiletto","leg_wp_07","leg_wp_10"],dmgMult:1.16,armorPierceBonus:0.12,labelTh:"★ คาตานะ/มีดสั้น: ชักฟันไว +16% DMG · เจาะเกราะ +12%",labelEn:"★ Katana/Stiletto: Iaijutsu draw +16% DMG & +12% Pierce"},
pos:{families:["wf_blades","wf_dual_daggers"],dmgMult:1.10,labelTh:"+ ดาบ/มีดคู่: +10% DMG",labelEn:"+ Blades/Daggers: +10% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.85,labelTh:"- อาวุธหนัก/โล่: ชักอาวุธช้า (-15% DMG)",labelEn:"- Heavy/Shield: Slow draw penalty (-15% DMG)"}
},
sk_wolf_pack:{
special:{weapons:["wp_twin_blades","wp_stiletto","leg_wp_07"],dmgMult:1.14,bonusHits:1,spatial:{radiusDelta:30},labelTh:"★ มีดคู่/มีดสั้น: เพิ่มคอมโบ +1 ฮิต และขยายวงฟัน +30m",labelEn:"★ Twin Blades/Stiletto: +1 flurry hit & +30m sweep radius"},
pos:{families:["wf_dual_daggers","wf_blades"],dmgMult:1.10,labelTh:"+ มีดคู่/ดาบ: +10% DMG",labelEn:"+ Daggers/Blades: +10% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.82,labelTh:"- อาวุธหนัก/โล่: ลดความเร็วคอมโบ (-18% DMG)",labelEn:"- Heavy/Shield: Combo speed penalty (-18% DMG)"}
},
sk_chixiao_unsheath:{
special:{weapons:["wp_katana","leg_wp_01","leg_wp_10"],dmgMult:1.16,bonusHits:1,armorPierceBonus:0.14,labelTh:"★ คาตานะ/ดาบอัคคี: ชักฟันซ้อน +1 ฮิต · +16% DMG · เจาะเกราะ +14%",labelEn:"★ Katana/Flame Blade: +1 unsheath strike, +16% DMG & +14% Pierce"},
pos:{families:["wf_blades"],dmgMult:1.10,labelTh:"+ ดาบ: +10% DMG",labelEn:"+ Blades: +10% DMG"},
neg:{families:["wf_shields","wf_bows","wf_instruments"],dmgMult:0.84,labelTh:"- ไม่ใช่ดาบ: ชักฟันไม่สมบูรณ์ (-16% DMG)",labelEn:"- Non-blade: Imperfect unsheath (-16% DMG)"}
},
sk_dragon_cleave:{
special:{weapons:["wp_katana","leg_wp_01","leg_wp_10"],dmgMult:1.16,armorPierceBonus:0.16,spatial:{lengthDelta:40},labelTh:"★ คาตานะ/ดาบตำนาน: คลื่นมังกรยาว +40m · +16% DMG · เจาะเกราะ +16%",labelEn:"★ Katana/Legend Blade: +40m dragon wave, +16% DMG & +16% Pierce"},
pos:{families:["wf_blades","wf_polearms"],dmgMult:1.10,labelTh:"+ ดาบ/หอก: +10% DMG",labelEn:"+ Blades/Polearms: +10% DMG"},
neg:{families:["wf_bows","wf_instruments"],dmgMult:0.84,labelTh:"- อาวุธไกล/ดนตรี: ลดแรงฟัน (-16% DMG)",labelEn:"- Ranged/Instrument: Reduced cleave (-16% DMG)"}
},
sk_abyssal_tide:{
special:{weapons:["wp_aegir_alloy","leg_wp_08"],dmgMult:1.18,postureMult:1.20,spatial:{radiusDelta:40,lengthDelta:40},labelTh:"★ โลหะเอเกียร์/คลื่นตัดกระแสน้ำ: ขยายคลื่น +40m · +18% DMG · +20% Posture",labelEn:"★ Aegir Alloy/Tide Cutter: +40m wave, +18% DMG & +20% Posture"},
pos:{families:["wf_polearms","wf_heavy_industrial"],dmgMult:1.10,labelTh:"+ หอก/อาวุธหนัก: +10% DMG",labelEn:"+ Polearms/Heavy: +10% DMG"},
neg:{families:["wf_catalysts_tech","wf_instruments"],dmgMult:0.85,labelTh:"- สื่ออาร์ตส์: แรงคลื่นกายภาพลดลง (-15% DMG)",labelEn:"- Catalysts: Reduced physical tide (-15% DMG)"}
},
sk_abyssal_tidal_elegy:{
special:{weapons:["wp_aegir_alloy","leg_wp_08","wp_greataxe"],dmgMult:1.18,postureMult:1.25,spatial:{radiusDelta:45},labelTh:"★ อาวุธเอเกียร์: ขยายคลื่นห้วงลึก +45m · +18% DMG · +25% Posture",labelEn:"★ Aegir Armament: +45m abyssal surge, +18% DMG & +25% Posture"},
pos:{families:["wf_polearms","wf_heavy_industrial","wf_blades"],dmgMult:1.10,labelTh:"+ อาวุธประชิดหนัก: +10% DMG",labelEn:"+ Heavy Melee: +10% DMG"},
neg:{families:["wf_bows","wf_catalysts_tech"],dmgMult:0.84,labelTh:"- อาวุธเบา/อาร์ตส์: ลดแรงกระแทก (-16% DMG)",labelEn:"- Ranged/Arts: Reduced impact (-16% DMG)"}
},
sk_wave_leaping_strike:{
special:{weapons:["wp_aegir_alloy","leg_wp_08","wp_lance"],dmgMult:1.18,armorPierceBonus:0.15,spatial:{rangeDelta:45},labelTh:"★ หอก/โลหะเอเกียร์: พุ่งฟาดไกลขึ้น +45m · +18% DMG · เจาะเกราะ +15%",labelEn:"★ Aegir/Lance: +45m leap reach, +18% DMG & +15% Pierce"},
pos:{families:["wf_polearms","wf_blades"],dmgMult:1.10,labelTh:"+ หอก/ดาบ: +10% DMG",labelEn:"+ Polearms/Blades: +10% DMG"},
neg:{families:["wf_shields","wf_bows"],dmgMult:0.84,labelTh:"- โล่/ธนู: กระโดดไม่คล่อง (-16% DMG)",labelEn:"- Shield/Bow: Clumsy leap (-16% DMG)"}
},
sk_calcification:{
special:{weapons:["wp_shield","wp_tactical_shield","leg_wp_12"],dmgMult:1.12,spatial:{radiusDelta:45},labelTh:"★ โล่ใหญ่/โล่ตำนาน: ขยายรัศมีออร่า +45m (+12% ผลสกิล)",labelEn:"★ Heavy/Legend Shield: +45m Calcification aura (+12% power)"},
pos:{families:["wf_shields","wf_catalysts_tech"],dmgMult:1.08,spatial:{radiusDelta:20},labelTh:"+ โล่/สื่ออาร์ตส์: ขยายออร่า +20m",labelEn:"+ Shield/Catalyst: +20m aura"},
neg:{families:["wf_dual_daggers","wf_bows"],dmgMult:0.88,spatial:{radiusDelta:-20},labelTh:"- อาวุธเบา/ธนู: ออร่าแคบลง (-20m)",labelEn:"- Light/Bow: Narrower aura (-20m)"}
},
sk_celestial_aegis:{
special:{weapons:["wp_shield","leg_wp_12"],dmgMult:1.12,spatial:{radiusDelta:50},labelTh:"★ โล่ใหญ่/โล่ตำนาน: ขยายรัศมีโล่สวรรค์ +50m",labelEn:"★ Heavy/Legend Shield: +50m Celestial Aegis radius"},
pos:{families:["wf_shields"],dmgMult:1.08,spatial:{radiusDelta:25},labelTh:"+ โล่: +25m รัศมี",labelEn:"+ Shield: +25m radius"},
neg:{families:["wf_dual_daggers","wf_heavy_industrial"],dmgMult:0.90,spatial:{radiusDelta:-20},labelTh:"- ไม่มีโล่: รัศมีแคบลง (-20m)",labelEn:"- No Shield: Narrower aura (-20m)"}
},
sk_spire_symphony:{
special:{weapons:["wp_instrument"],dmgMult:1.15,spatial:{radiusDelta:55},labelTh:"★ เครื่องดนตรีอาร์ตส์: ขยายวงซิมโฟนี +55m (+15% พลังเพลง)",labelEn:"★ Arts Instrument: +55m symphony radius (+15% resonance)"},
pos:{families:["wf_instruments","wf_catalysts_tech"],dmgMult:1.08,spatial:{radiusDelta:25},labelTh:"+ เครื่องดนตรี/สื่ออาร์ตส์: +25m วงเพลง",labelEn:"+ Instrument/Catalyst: +25m radius"},
neg:{families:["wf_heavy_industrial","wf_firearms_explosives"],dmgMult:0.85,spatial:{radiusDelta:-30},labelTh:"- อาวุธหนัก/ปืน: เสียงรบกวน (-15%, -30m)",labelEn:"- Heavy/Firearms: Dissonance penalty (-15%, -30m)"}
},
sk_phantom_chorus:{
special:{weapons:["wp_instrument"],dmgMult:1.14,spatial:{radiusDelta:45},labelTh:"★ เครื่องดนตรีอาร์ตส์: ขยายวงประสานเสียง +45m",labelEn:"★ Arts Instrument: +45m chorus radius"},
pos:{families:["wf_instruments","wf_catalysts_tech"],dmgMult:1.08,labelTh:"+ เครื่องดนตรี/สื่ออาร์ตส์: +8% ประสิทธิภาพ",labelEn:"+ Instrument/Catalyst: +8% potency"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.88,spatial:{radiusDelta:-25},labelTh:"- อาวุธหนัก/โล่: วงเสียงแคบลง (-25m)",labelEn:"- Heavy/Shield: Narrower chorus (-25m)"}
},
sk_rhine_thermal_lane:{
special:{weapons:["wp_tech_cannon","wp_explosive","leg_wp_06"],dmgMult:1.16,armorPierceBonus:0.15,spatial:{lengthDelta:55,rangeDelta:55},labelTh:"★ ปืนใหญ่เทค/ประภาคาร: ขยายลำแสงเพลิง +55m · เจาะเกราะ +15%",labelEn:"★ Tech Cannon/Lighthouse: +55m thermal corridor & +15% Pierce"},
pos:{families:["wf_catalysts_tech","wf_firearms_explosives"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์/ปืน: +10% DMG",labelEn:"+ Catalyst/Firearms: +10% DMG"},
neg:{families:["wf_blades","wf_martial","wf_shields"],dmgMult:0.82,labelTh:"- อาวุธประชิด: ไม่รองรับลำแสง (-18% DMG)",labelEn:"- Melee: Reduced beam output (-18% DMG)"}
},
sk_frost_nova_echo:{
special:{weapons:["leg_wp_09","wp_staff","wp_drone"],dmgMult:1.16,spatial:{shape:"circle",origin:"target",range:260,radius:155},labelTh:"★ นิมิตหิมะ/คทา/โดรน: วางพายุน้ำแข็งอิสระระยะ 260m รัศมี 155m (+16% DMG)",labelEn:"★ Snow Vision/Staff/Drone: Free-place frost storm at 260m, 155m AoE (+16% DMG)"},
pos:{families:["wf_catalysts_tech"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์: +10% DMG",labelEn:"+ Catalyst: +10% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.84,labelTh:"- อาวุธหนัก/โล่: ร่ายอาร์ตส์ช้า (-16% DMG)",labelEn:"- Heavy/Shield: Reduced frost resonance (-16% DMG)"}
},
sk_glacial_execution:{
special:{weapons:["leg_wp_09","wp_staff"],dmgMult:1.18,armorPierceBonus:0.14,spatial:{radiusDelta:35},labelTh:"★ นิมิตหิมะ/คทา: ขยายรัศมีเยือกแข็ง +35m · +18% DMG",labelEn:"★ Snow Vision/Staff: +35m glacial AoE & +18% DMG"},
pos:{families:["wf_catalysts_tech","wf_blades"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์/ดาบ: +10% DMG",labelEn:"+ Catalyst/Blades: +10% DMG"},
neg:{families:["wf_martial","wf_shields"],dmgMult:0.85,labelTh:"- สนับมือ/โล่: ลดแรงอาร์ตส์ (-15% DMG)",labelEn:"- Martial/Shield: Reduced Arts burst (-15% DMG)"}
},
sk_bloodline_desecration:{
special:{weapons:["leg_wp_11","wp_scythe","wp_staff"],dmgMult:1.16,spatial:{radiusDelta:35},labelTh:"★ พันธสัญญาโลหิต/เคียว/คทา: ขยายวงโลหิต +35m · +16% DMG",labelEn:"★ Blood Pact/Scythe/Staff: +35m crimson AoE & +16% DMG"},
pos:{families:["wf_catalysts_tech","wf_polearms"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์/เคียว: +10% DMG",labelEn:"+ Catalyst/Polearms: +10% DMG"},
neg:{families:["wf_shields","wf_bows"],dmgMult:0.84,labelTh:"- โล่/ธนู: สื่อโลหิตไม่เข้ากัน (-16% DMG)",labelEn:"- Shield/Bow: Poor hemomancy conduit (-16% DMG)"}
},
sk_mountain_shatter:{
special:{weapons:["wp_gauntlet"],dmgMult:1.18,postureMult:1.30,bonusHits:1,labelTh:"★ สนับมือ: เพิ่มหมัดปิด +1 ฮิต · +18% DMG · +30% Posture",labelEn:"★ Gauntlets: +1 finishing blow, +18% DMG & +30% Posture"},
pos:{families:["wf_martial","wf_heavy_industrial"],dmgMult:1.12,postureMult:1.15,labelTh:"+ ศิลปะต่อสู้/อาวุธหนัก: +12% DMG · +15% Posture",labelEn:"+ Martial/Heavy: +12% DMG & +15% Posture"},
neg:{families:["wf_bows","wf_catalysts_tech","wf_instruments"],dmgMult:0.80,labelTh:"- อาวุธไกล/อาร์ตส์: ออกหมัดไม่ถนัด (-20% DMG)",labelEn:"- Ranged/Arts: Cannot channel fist impact (-20% DMG)"}
},
sk_mountain_breaker_combo:{
special:{weapons:["wp_gauntlet"],dmgMult:1.16,postureMult:1.25,bonusHits:1,labelTh:"★ สนับมือ: คอมโบเพิ่ม +1 ฮิต · +16% DMG · +25% Posture",labelEn:"★ Gauntlets: +1 combo hit, +16% DMG & +25% Posture"},
pos:{families:["wf_martial"],dmgMult:1.12,labelTh:"+ ศิลปะต่อสู้: +12% DMG",labelEn:"+ Martial: +12% DMG"},
neg:{families:["wf_bows","wf_firearms_explosives","wf_shields"],dmgMult:0.82,labelTh:"- อาวุธไกล/โล่: ขัดจังหวะกระบวนท่า (-18% DMG)",labelEn:"- Ranged/Shield: Breaks martial flow (-18% DMG)"}
},
sk_crag_splitter:{
special:{weapons:["wp_greataxe","wp_piledriver","wp_chainsaw"],dmgMult:1.16,postureMult:1.30,spatial:{lengthDelta:35},labelTh:"★ ขวานใหญ่/ค้อนเจาะ/เลื่อยยนต์: ทุบ Posture +30% · กวาดไกล +35m",labelEn:"★ Heavy 2H Industrial: +30% Posture & +35m cleave reach"},
pos:{families:["wf_heavy_industrial"],dmgMult:1.12,postureMult:1.15,labelTh:"+ อาวุธหนัก: +12% DMG · +15% Posture",labelEn:"+ Heavy: +12% DMG & +15% Posture"},
neg:{families:["wf_dual_daggers","wf_bows","wf_instruments"],dmgMult:0.82,labelTh:"- อาวุธเบา: น้ำหนักทุบไม่พอ (-18% DMG)",labelEn:"- Light gear: Lacks crushing weight (-18% DMG)"}
},
sk_hoshiguma_shield_throw:{
special:{weapons:["wp_shield","wp_shield_cannon","leg_wp_12"],dmgMult:1.18,postureMult:1.25,spatial:{rangeDelta:45},labelTh:"★ โล่ใหญ่/โล่ปืน/โล่ตำนาน: ขว้างไกล +45m · +18% DMG · +25% Posture",labelEn:"★ Heavy/Cannon Shield: +45m throw, +18% DMG & +25% Posture"},
pos:{families:["wf_shields"],dmgMult:1.12,labelTh:"+ โล่: +12% DMG",labelEn:"+ Shield: +12% DMG"},
neg:{families:["wf_bows","wf_catalysts_tech","wf_dual_daggers"],dmgMult:0.80,labelTh:"- ไม่มีโล่: ลดแรงกระแทก (-20% DMG)",labelEn:"- No Shield: Reduced impact (-20% DMG)"}
},
sk_hydraulic_push:{
special:{weapons:["wp_piledriver","wp_shield","wp_shield_cannon"],dmgMult:1.15,postureMult:1.28,spatial:{rangeDelta:30},labelTh:"★ ค้อนเจาะ/โล่หนัก: แรงผลัก+Posture +28% · ระยะ +30m",labelEn:"★ Piledriver/Heavy Shield: +28% Posture push & +30m reach"},
pos:{families:["wf_heavy_industrial","wf_shields"],dmgMult:1.10,postureMult:1.15,labelTh:"+ อาวุธหนัก/โล่: +15% Posture",labelEn:"+ Heavy/Shield: +15% Posture"},
neg:{families:["wf_dual_daggers","wf_instruments"],dmgMult:0.85,labelTh:"- อาวุธเบา: แรงปะทะต่ำ (-15% DMG)",labelEn:"- Light gear: Weak knockback (-15% DMG)"}
},
sk_winch_hook:{
special:{weapons:["wp_whip","wp_aegir_alloy","wp_lance"],dmgMult:1.15,postureMult:1.22,spatial:{rangeDelta:45},labelTh:"★ แส้/หอกเอเกียร์: ดึงไกลขึ้น +45m · +22% Posture",labelEn:"★ Whip/Aegir Polearm: +45m grapple range & +22% Posture"},
pos:{families:["wf_polearms","wf_dual_daggers"],dmgMult:1.10,spatial:{rangeDelta:20},labelTh:"+ หอก/แส้: +20m ระยะดึง",labelEn:"+ Polearm/Whip: +20m pull reach"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.85,spatial:{rangeDelta:-25},labelTh:"- อาวุธหนัก/โล่: เหวี่ยงตะขอช้า (-15% DMG, -25m)",labelEn:"- Heavy/Shield: Clumsy hook (-15% DMG, -25m)"}
},
sk_unstable_plasma:{
special:{weapons:["wp_alch_flask","wp_drone"],dmgMult:1.15,spatial:{shape:"circle",origin:"target",range:240,radius:130},labelTh:"★ ขวดแปรธาตุ/โดรน: โยนวงพลาสมาอิสระระยะ 240m (+15% DMG)",labelEn:"★ Alchemical Flask/Drone: Free-place plasma zone at 240m (+15% DMG)"},
pos:{families:["wf_catalysts_tech"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์/แปรธาตุ: +10% DMG",labelEn:"+ Catalyst/Alchemy: +10% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.85,labelTh:"- อาวุธหนัก/โล่: คุมสารเคมีลำบาก (-15% DMG)",labelEn:"- Heavy/Shield: Unstable delivery (-15% DMG)"}
},
sk_anura_venom_volley:{
special:{weapons:["wp_alch_flask","wp_xbow","wp_longbow"],dmgMult:1.15,bonusHits:1,labelTh:"★ ขวดแปรธาตุ/หน้าไม้/ธนู: ยิงพิษเพิ่ม +1 ฮิต (+15% DMG)",labelEn:"★ Flask/Crossbow/Bow: +1 venom dart hit (+15% DMG)"},
pos:{families:["wf_bows","wf_catalysts_tech"],dmgMult:1.10,labelTh:"+ ธนู/แปรธาตุ: +10% DMG",labelEn:"+ Bows/Alchemy: +10% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.84,labelTh:"- อาวุธหนัก/โล่: ยิงช้า (-16% DMG)",labelEn:"- Heavy/Shield: Slow volley (-16% DMG)"}
},
sk_solar_cataclysm:{
special:{weapons:["wp_drone","leg_wp_06","wp_staff"],dmgMult:1.16,spatial:{shape:"circle",origin:"target",range:280,radius:165},labelTh:"★ โดรน/ประภาคาร/คทา: เลือกจุดวางมหาเพลิงอิสระ 280m รัศมี 165m (+16% DMG)",labelEn:"★ Drone/Lighthouse/Staff: Free-place Solar Cataclysm 280m, 165m AoE (+16% DMG)"},
pos:{families:["wf_catalysts_tech"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์: +10% DMG",labelEn:"+ Catalyst: +10% DMG"},
neg:{families:["wf_shields","wf_martial"],dmgMult:0.84,labelTh:"- โล่/สนับมือ: ร่ายมหาเวทไม่เต็มที่ (-16% DMG)",labelEn:"- Shield/Martial: Reduced solar output (-16% DMG)"}
},
sk_singularity_crush:{
special:{weapons:["wp_drone","wp_staff","leg_wp_09"],dmgMult:1.16,spatial:{shape:"circle",origin:"target",range:270,radius:160},labelTh:"★ โดรน/คทา: วางหลุมแรงโน้มถ่วงอิสระ 270m รัศมี 160m (+16% DMG)",labelEn:"★ Drone/Staff: Free-place Singularity at 270m, 160m AoE (+16% DMG)"},
pos:{families:["wf_catalysts_tech"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์: +10% DMG",labelEn:"+ Catalyst: +10% DMG"},
neg:{families:["wf_heavy_industrial","wf_martial"],dmgMult:0.84,labelTh:"- กายภาพล้วน: คุมแรงโน้มถ่วงยาก (-16% DMG)",labelEn:"- Pure melee: Weak gravity control (-16% DMG)"}
},
sk_cataclysm_salvo:{
special:{weapons:["wp_explosive","wp_tech_cannon","wp_apostolic_gun"],dmgMult:1.16,spatial:{shape:"circle",origin:"target",range:290,radius:165},labelTh:"★ ระเบิด/ปืนใหญ่เทค: ปูพรมอิสระ 290m รัศมี 165m (+16% DMG)",labelEn:"★ Ordnance/Tech Cannon: Free-place barrage 290m, 165m AoE (+16% DMG)"},
pos:{families:["wf_firearms_explosives"],dmgMult:1.10,labelTh:"+ ปืน/ระเบิด: +10% DMG",labelEn:"+ Firearms/Explosives: +10% DMG"},
neg:{families:["wf_blades","wf_shields","wf_martial"],dmgMult:0.82,labelTh:"- ประชิด: ไม่มีกระสุนระเบิด (-18% DMG)",labelEn:"- Melee: Lacks ordnance (-18% DMG)"}
},
sk_horizon_barrage:{
special:{weapons:["wp_longbow","wp_heavy_xbow","leg_wp_05"],dmgMult:1.16,spatial:{rangeDelta:65,radiusDelta:30},labelTh:"★ ธนูยาว/หน้าไม้หนัก/ปืนตำนาน: ยิงข้ามขอบฟ้า +65m รัศมี +30m (+16% DMG)",labelEn:"★ Longbow/Heavy Xbow/Legend Gun: +65m reach, +30m AoE (+16% DMG)"},
pos:{families:["wf_bows","wf_firearms_explosives"],dmgMult:1.10,labelTh:"+ ธนู/ปืน: +10% DMG",labelEn:"+ Bows/Firearms: +10% DMG"},
neg:{families:["wf_heavy_industrial","wf_shields"],dmgMult:0.82,labelTh:"- อาวุธหนัก/โล่: ระยะยิงตก (-18% DMG)",labelEn:"- Heavy/Shield: Range penalty (-18% DMG)"}
},
sk_corrosive_deluge:{
special:{weapons:["wp_alch_flask","wp_drone"],dmgMult:1.15,armorPierceBonus:0.15,spatial:{shape:"circle",origin:"target",range:255,radius:155},labelTh:"★ ขวดแปรธาตุ/โดรน: สาดกรดอิสระ 255m · เจาะเกราะ +15% (+15% DMG)",labelEn:"★ Flask/Drone: Free-place acid deluge 255m & +15% Pierce (+15% DMG)"},
pos:{families:["wf_catalysts_tech"],dmgMult:1.10,labelTh:"+ สื่ออาร์ตส์/แปรธาตุ: +10% DMG",labelEn:"+ Catalyst/Alchemy: +10% DMG"},
neg:{families:["wf_shields","wf_martial"],dmgMult:0.85,labelTh:"- โล่/สนับมือ: คุมกรดไม่ถนัด (-15% DMG)",labelEn:"- Shield/Martial: Poor acid dispersal (-15% DMG)"}
}
};
(function _applyTier3SignatureTuning(){
var keys=Object.keys(SKILL_DEFS);
for(var i=0;i<keys.length;i++){
var sk=SKILL_DEFS[keys[i]];
if(!sk||(sk.tier||1)<3)continue;
if(typeof sk.mult==="number"&&sk.mult>0){
sk.mult=+(sk.mult*1.22).toFixed(2);
}
if(sk.buff&&typeof sk.buff.atkMult==="number"&&sk.buff.atkMult>1){
sk.buff.atkMult=+(sk.buff.atkMult+0.08).toFixed(2);
}
if(sk.buff&&typeof sk.buff.defMult==="number"&&sk.buff.defMult>1){
sk.buff.defMult=+(sk.buff.defMult+0.08).toFixed(2);
}
if(sk.buff&&typeof sk.buff.artsBonus==="number"&&sk.buff.artsBonus>1){
sk.buff.artsBonus=+(sk.buff.artsBonus+0.08).toFixed(2);
}
}
})();
function _getEquippedWeaponIds(unit,playerRef){
var out=[];
var srcs=[playerRef,unit];
for(var i=0;i<srcs.length;i++){
var s=srcs[i];
if(!s)continue;
var w1=s._weapon&&s._weapon.id?s._weapon.id:(typeof s._weapon==="string"?s._weapon:(s.weapon&&s.weapon.main&&s.weapon.main.id?s.weapon.main.id:null));
var w2=s._weaponOffhand&&s._weaponOffhand.id?s._weaponOffhand.id:(typeof s._weaponOffhand==="string"?s._weaponOffhand:(s.weapon&&s.weapon.offhand&&s.weapon.offhand.id?s.weapon.offhand.id:null));
if(w1&&out.indexOf(w1)===-1)out.push(w1);
if(w2&&out.indexOf(w2)===-1)out.push(w2);
}
return out;
}
function resolveSkillWeaponSynergy(skillId,unit,playerRef){
var neutral={tier:"neutral",dmgMult:1.0,postureMult:1.0,armorPierceBonus:0,bonusHits:0,spatial:null,labelTh:"",labelEn:""};
if(!skillId)return neutral;
var baseId=String(skillId).replace(/_[αβγ]$/,"");
var sk=SKILL_DEFS[skillId]||SKILL_DEFS[baseId];
if(!sk)return neutral;
var eqIds=_getEquippedWeaponIds(unit,playerRef);
var fams=getPlayerLoadoutFamilies(playerRef||unit);
var activeFams=[];
if(fams&&fams.main)activeFams.push(fams.main);
if(fams&&fams.offhand&&activeFams.indexOf(fams.offhand)===-1)activeFams.push(fams.offhand);
var entry=SKILL_WEAPON_SYNERGY_ROSTER[skillId]||SKILL_WEAPON_SYNERGY_ROSTER[baseId]||null;
if(entry){
if(entry.special&&Array.isArray(entry.special.weapons)){
for(var i=0;i<eqIds.length;i++){
if(entry.special.weapons.indexOf(eqIds[i])!==-1){
return Object.assign({},neutral,entry.special,{tier:"special",matchedWeaponId:eqIds[i]});
}
}
}
if(entry.pos&&Array.isArray(entry.pos.families)){
for(var p=0;p<activeFams.length;p++){
if(entry.pos.families.indexOf(activeFams[p])!==-1){
return Object.assign({},neutral,entry.pos,{tier:"positive",matchedFamily:activeFams[p]});
}
}
}
if(entry.neg&&Array.isArray(entry.neg.families)){
for(var n=0;n<activeFams.length;n++){
if(entry.neg.families.indexOf(activeFams[n])!==-1){
return Object.assign({},neutral,entry.neg,{tier:"negative",matchedFamily:activeFams[n]});
}
}
}
return neutral;
}
if(!activeFams.length)return neutral;
var wf=Array.isArray(sk.weaponFamilies)?sk.weaponFamilies:[];
if(wf.length>0&&wf.length<7){
for(var k=0;k<activeFams.length;k++){
if(wf.indexOf(activeFams[k])!==-1){
return Object.assign({},neutral,{
tier:"positive",
dmgMult:1.08,
postureMult:1.08,
labelTh:"+ อาวุธตรงสายสกิล (+8% DMG · +8% Posture)",
labelEn:"+ Matched Weapon Affinity (+8% DMG & +8% Posture)"
});
}
}
var isRangedSkill=!!(sk.ranged||sk.channel==="ARTS_RES"||sk.isArtsOnly);
var hasHeavyMelee=activeFams.indexOf("wf_heavy_industrial")!==-1||activeFams.indexOf("wf_shields")!==-1||activeFams.indexOf("wf_martial")!==-1;
var hasPureRanged=activeFams.indexOf("wf_bows")!==-1||activeFams.indexOf("wf_firearms_explosives")!==-1;
if((isRangedSkill&&hasHeavyMelee)||(!isRangedSkill&&hasPureRanged&&wf.indexOf("wf_bows")===-1&&wf.indexOf("wf_firearms_explosives")===-1)){
return Object.assign({},neutral,{
tier:"negative",
dmgMult:0.88,
postureMult:0.90,
labelTh:"- อาวุธขัดธรรมชาติสกิล (-12% DMG · -10% Posture)",
labelEn:"- Weapon Style Clash (-12% DMG & -10% Posture)"
});
}
}
return neutral;
}
function validateSkillLoadout(P,skillIds){
var ids=Array.isArray(skillIds)?skillIds.slice():[];
var t3Count=0;
for(var t3i=0;t3i<ids.length;t3i++){
var t3Sk=SKILL_DEFS[ids[t3i]];
if(t3Sk&&(t3Sk.tier||1)>=3)t3Count++;
}
if(t3Count>1){
return{ok:false,reason:"tier3_limit_one",maxTier3:1};
}
var api=_getCombatTraitsApi();
var prof=_getActiveClassProfile(P);
if(!api||typeof api.getSkillSlotSpec!=="function"||!prof||!prof.baseClassId){
return{ok:ids.length<=MAX_EQUIPPED_SKILLS,slots:[],assignment:ids};
}
var slots=api.getSkillSlotSpec(P)||[];
if(ids.length>slots.length){
return{ok:false,reason:"equipped_full",max:slots.length,subclassLocked:!prof.subclassSlotUnlocked,slots:slots};
}
var used={};
var assignment=new Array(slots.length);
function backtrack(idx){
if(idx>=ids.length)return true;
var sk=SKILL_DEFS[ids[idx]];
if(!sk)return false;
for(var s=0;s<slots.length;s++){
if(used[s])continue;
if(canSkillFitSlot(P,sk,slots[s],prof)){
used[s]=true;
assignment[s]=ids[idx];
if(backtrack(idx+1))return true;
assignment[s]=undefined;
used[s]=false;
}
}
return false;
}
if(backtrack(0)){
return{ok:true,slots:slots,assignment:assignment};
}
return{ok:false,reason:"slot_incompatible",slots:slots,max:slots.length};
}
function getSkillSlotLayout(P){
ensurePlayerSkills(P);
var api=_getCombatTraitsApi();
var prof=_getActiveClassProfile(P);
var slots=(api&&typeof api.getSkillSlotSpec==="function"&&prof&&prof.baseClassId)
?api.getSkillSlotSpec(P)
:[
{index:0,type:"any",labelTh:"ช่องสกิล 1",labelEn:"Skill Slot 1",maxTier:3},
{index:1,type:"any",labelTh:"ช่องสกิล 2",labelEn:"Skill Slot 2",maxTier:3},
{index:2,type:"any",labelTh:"ช่องสกิล 3",labelEn:"Skill Slot 3",maxTier:3},
{index:3,type:"any",labelTh:"ช่องสกิล 4",labelEn:"Skill Slot 4",maxTier:3}
];
var res=validateSkillLoadout(P,P._equippedSkills);
var legacyOverflow=!!(prof&&prof.baseClassId&&!res.ok&&P._equippedSkills.length>0);
return{
slots:slots,
maxSlots:slots.length,
subclassSlotUnlocked:!!(prof&&prof.subclassSlotUnlocked),
assignment:res.ok?res.assignment:P._equippedSkills.slice(),
valid:res.ok,
legacyOverflow:legacyOverflow
};
}
function _evaluateBranchResonance(P,skill,compat){
if(!P||!skill||!compat||compat.tier!=="optimal"){
return{triggered:false,profile:null,subclassName:""};
}
var prof=_getActiveClassProfile(P);
if(!prof||!prof.subclassId||!prof.resonanceProfile){
return{triggered:false,profile:null,subclassName:""};
}
if(!skillMatchesSubclass(skill,prof)){
return{triggered:false,profile:null,subclassName:""};
}
return{
triggered:true,
profile:prof.resonanceProfile,
subclassId:prof.subclassId,
subclassName:(prof.subclassTrait&&prof.subclassTrait.nameEn)||prof.subclassId,
classKey:prof.classKey||""
};
}
function checkWeaponCompatibility(P,skill){
if(!skill){
return{weaponOk:false,ok:false,tier:"locked",dmgMult:0,postureMult:0,matchedHand:null,holsteredMatch:false,lockReason:"ไม่พบข้อมูลสกิล",lockReasonEn:"Skill unavailable.",reasonTh:"ไม่พบข้อมูลสกิล",reasonEn:"Skill unavailable."};
}
var isAbyssal=isAbyssalHunterPlayer(P);
if(skill.abyssalOnly&&!isAbyssal){
var abTh="ต้องเป็นนักล่าห้วงลึก (Abyssal Hunter) จึงจะใช้ท่านี้ได้";
var abEn="Requires Abyssal Hunter physiology to execute.";
return{weaponOk:false,ok:false,tier:"locked",dmgMult:0,postureMult:0,matchedHand:null,holsteredMatch:false,abyssalLocked:true,lockReason:abTh,lockReasonEn:abEn,reasonTh:abTh,reasonEn:abEn};
}
if(isAbyssal&&isSealedArtsSkill(skill)){
var slTh="สรีระนักล่าห้วงลึกปิดผนึกศาสตร์อาร์ตส์ออริจิเนียมโดยถาวร";
var slEn="Abyssal Hunter physiology permanently seals Originium Arts.";
return{weaponOk:false,ok:false,tier:"locked",dmgMult:0,postureMult:0,matchedHand:null,holsteredMatch:false,artsSealed:true,lockReason:slTh,lockReasonEn:slEn,reasonTh:slTh,reasonEn:slEn};
}
if(skill.isArtsOnly||!skill.weaponFamilies||skill.weaponFamilies.length===0){
return{weaponOk:true,ok:true,tier:"optimal",dmgMult:1.0,postureMult:1.0,matchedHand:"any",holsteredMatch:false,lockReason:"",lockReasonEn:"",reasonTh:"",reasonEn:""};
}
var fams=getPlayerLoadoutFamilies(P);
var mainFam=fams.main;
var offFam=fams.offhand;
var holsteredOffFam=fams.holsteredOffhand;
var racialPerk=_getRacialLoadoutPerkForEntity(P);
var degradedPenMult=(racialPerk&&typeof racialPerk.degradedPenaltyMult==="number")?racialPerk.degradedPenaltyMult:1.0;
var artsOffhandFree=!!(racialPerk&&racialPerk.artsOffhandNoDegrade);
var mainHit=!!(mainFam&&skill.weaponFamilies.indexOf(mainFam)!==-1);
var offHit=!!(offFam&&skill.weaponFamilies.indexOf(offFam)!==-1);
if(mainHit&&offHit){
return{weaponOk:true,ok:true,tier:"optimal",dmgMult:1.0,postureMult:1.0,matchedHand:"both",holsteredMatch:false,lockReason:"",lockReasonEn:"",reasonTh:"",reasonEn:""};
}
if(mainHit){
return{weaponOk:true,ok:true,tier:"optimal",dmgMult:1.0,postureMult:1.0,matchedHand:"main",holsteredMatch:false,lockReason:"",lockReasonEn:"",reasonTh:"",reasonEn:""};
}
if(offHit){
var offNative=(offFam==="wf_shields"||offFam==="wf_dual_daggers"||offFam==="wf_firearms_explosives"||(artsOffhandFree&&ARTS_WEAPON_FAMILIES.indexOf(offFam)!==-1));
if(offNative){
return{weaponOk:true,ok:true,tier:"optimal",dmgMult:1.0,postureMult:1.0,matchedHand:"offhand",holsteredMatch:false,lockReason:"",lockReasonEn:"",reasonTh:"",reasonEn:""};
}
var offMult=Math.round((1-0.15*degradedPenMult)*1000)/1000;
var offPosMult=Math.round((1-0.15*degradedPenMult)*1000)/1000;
var offTh="ใช้ผ่านมือรอง — ท่วงท่าไม่ถนัดเท่ามือหลัก";
var offEn="Executed off-hand — stance feels less balanced.";
return{weaponOk:true,ok:true,tier:"degraded",dmgMult:offMult,postureMult:offPosMult,matchedHand:"offhand",holsteredMatch:false,lockReason:offTh,lockReasonEn:offEn,reasonTh:offTh,reasonEn:offEn};
}
if(holsteredOffFam&&skill.weaponFamilies.indexOf(holsteredOffFam)!==-1){
var holTh="อาวุธมือรองถูกเก็บอยู่ (สลับมือหรือใช้ Quick Draw เพื่อชักออก)";
var holEn="Matching off-hand weapon is holstered (toggle Grip/Holster or use Quick Draw).";
return{weaponOk:false,ok:false,tier:"locked",dmgMult:0,postureMult:0,matchedHand:null,holsteredMatch:true,lockReason:holTh,lockReasonEn:holEn,reasonTh:holTh,reasonEn:holEn};
}
if(!mainFam&&!offFam){
if(skill.weaponFamilies.indexOf("wf_martial")!==-1){
return{weaponOk:true,ok:true,tier:"optimal",dmgMult:1.0,postureMult:1.0,matchedHand:"main",holsteredMatch:false,lockReason:"",lockReasonEn:"",reasonTh:"",reasonEn:""};
}
var reqLabelTh=skill.weaponFamilies.map(function(f){return getWeaponFamilyLabel(f,false);}).join(" / ");
var reqLabelEn=skill.weaponFamilies.map(function(f){return getWeaponFamilyLabel(f,true);}).join(" / ");
var rTh1="ต้องสวมใส่อาวุธสาย "+reqLabelTh+" จึงจะใช้ท่านี้ได้";
var rEn1="Requires "+reqLabelEn+" equipped to execute.";
return{weaponOk:false,ok:false,tier:"locked",dmgMult:0,postureMult:0,matchedHand:null,holsteredMatch:false,lockReason:rTh1,lockReasonEn:rEn1,reasonTh:rTh1,reasonEn:rEn1};
}
var heldList=[];
if(mainFam)heldList.push(mainFam);
if(offFam&&heldList.indexOf(offFam)===-1)heldList.push(offFam);
var hasHeldMelee=heldList.some(function(f){return MELEE_WEAPON_FAMILIES.indexOf(f)!==-1;});
var hasHeldRanged=heldList.some(function(f){return RANGED_WEAPON_FAMILIES.indexOf(f)!==-1;});
var hasHeldArts=heldList.some(function(f){return ARTS_WEAPON_FAMILIES.indexOf(f)!==-1;});
var skillAcceptsMelee=skill.weaponFamilies.some(function(f){return MELEE_WEAPON_FAMILIES.indexOf(f)!==-1;});
var skillAcceptsRanged=skill.weaponFamilies.some(function(f){return RANGED_WEAPON_FAMILIES.indexOf(f)!==-1;});
var skillAcceptsArts=skill.weaponFamilies.some(function(f){return ARTS_WEAPON_FAMILIES.indexOf(f)!==-1;});
if((hasHeldMelee&&skillAcceptsMelee)||(hasHeldRanged&&skillAcceptsRanged)||(hasHeldArts&&skillAcceptsArts)){
var degMult=Math.round((1-0.22*degradedPenMult)*1000)/1000;
var degPosMult=Math.round((1-0.28*degradedPenMult)*1000)/1000;
var reqDegTh=skill.weaponFamilies.map(function(f){return getWeaponFamilyLabel(f,false);}).join(" / ");
var reqDegEn=skill.weaponFamilies.map(function(f){return getWeaponFamilyLabel(f,true);}).join(" / ");
var dTh="ดัดแปลงท่วงท่าข้ามสาย (ถนัดสุดกับ "+reqDegTh+")";
var dEn="Adapted cross-weapon form (optimal with "+reqDegEn+").";
return{weaponOk:true,ok:true,tier:"degraded",dmgMult:degMult,postureMult:degPosMult,matchedHand:null,holsteredMatch:false,lockReason:dTh,lockReasonEn:dEn,reasonTh:dTh,reasonEn:dEn};
}
var reqTh=skill.weaponFamilies.map(function(f){return getWeaponFamilyLabel(f,false);}).join(" / ");
var reqEn=skill.weaponFamilies.map(function(f){return getWeaponFamilyLabel(f,true);}).join(" / ");
var rTh2="อาวุธที่ถืออยู่ไม่เข้ากับท่านี้ (ต้องการสาย "+reqTh+")";
var rEn2="Current weapon is incompatible (requires "+reqEn+").";
return{weaponOk:false,ok:false,tier:"locked",dmgMult:0,postureMult:0,matchedHand:null,holsteredMatch:false,lockReason:rTh2,lockReasonEn:rEn2,reasonTh:rTh2,reasonEn:rEn2};
}
function getEquippedSkills(P){
ensurePlayerSkills(P);
var lang=getLang();
var out=[];
for(var i=0;i<P._equippedSkills.length;i++){
var id=P._equippedSkills[i];
var def=getSkillDef(id);
if(!def)continue;
var compat=checkWeaponCompatibility(P,def);
var resInfo=_evaluateBranchResonance(P,def,compat);
var cdRem=(P._skillCooldowns&&P._skillCooldowns[id])||0;
def.weaponOk=compat.weaponOk;
def.compatTier=compat.tier||(compat.weaponOk?"optimal":"locked");
def.compatDmgMult=typeof compat.dmgMult==="number"?compat.dmgMult:(compat.weaponOk?1.0:0);
def.compatPostureMult=typeof compat.postureMult==="number"?compat.postureMult:(compat.weaponOk?1.0:0);
def.branchResonanceReady=!!(resInfo&&resInfo.triggered);
def.matchedHand=compat.matchedHand||null;
def.holsteredMatch=!!compat.holsteredMatch;
def.lockReason=_tr(compat.lockReason,compat.lockReasonEn);
def.lockReasonTh=compat.lockReason;
def.lockReasonEn=compat.lockReasonEn;
def.cooldown=cdRem;
out.push(def);
}
return out;
}
function learnSkill(P,skillId){
ensurePlayerSkills(P);
var def=getSkillDef(skillId);
if(!def)return{ok:false,reason:"invalid_skill"};
if(P._skillBook.indexOf(skillId)!==-1)return{ok:false,reason:"already_owned"};
if(P._skillBook.length>=MAX_SKILL_BOOK)return{ok:false,reason:"book_full",max:MAX_SKILL_BOOK};
P._skillBook.push(skillId);
if(P._learnedSkillHistory.indexOf(skillId)===-1){
P._learnedSkillHistory.push(skillId);
}
var maxSlots=getMaxEquippedSkills(P);
if(P._equippedSkills.length<maxSlots){
var eqTry=validateSkillLoadout(P,P._equippedSkills.concat([skillId]));
if(eqTry.ok)P._equippedSkills.push(skillId);
}
return{ok:true,skillId:skillId,skill:def};
}
function forgetSkill(P,skillId){
ensurePlayerSkills(P);
var idx=P._skillBook.indexOf(skillId);
if(idx===-1)return{ok:false,reason:"not_owned"};
P._skillBook.splice(idx,1);
var eIdx=P._equippedSkills.indexOf(skillId);
if(eIdx!==-1)P._equippedSkills.splice(eIdx,1);
if(P._learnedSkillHistory.indexOf(skillId)===-1){
P._learnedSkillHistory.push(skillId);
}
return{ok:true,skillId:skillId};
}
function equipSkill(P,skillId,opts){
ensurePlayerSkills(P);
if(P._skillBook.indexOf(skillId)===-1)return{ok:false,reason:"not_owned"};
if(P._equippedSkills.indexOf(skillId)!==-1)return{ok:false,reason:"already_equipped"};
var maxSlots=getMaxEquippedSkills(P);
if(P._equippedSkills.length>=maxSlots){
var prof=_getActiveClassProfile(P);
return{
ok:false,
reason:"equipped_full",
max:maxSlots,
subclassLocked:!!(prof&&prof.baseClassId&&!prof.subclassSlotUnlocked)
};
}
if(!(opts&&opts.force)){
var check=validateSkillLoadout(P,P._equippedSkills.concat([skillId]));
if(!check.ok){
var sk=SKILL_DEFS[skillId];
var isT3Wild=!!(sk&&(sk.tier||1)>=3);
var detailTh=isT3Wild
?"สกิล Tier 3 ต้องตรงสายคลาสหรือซับคลาสของคุณ (ช่องอิสระรับได้สูงสุด Tier 2)"
:"สกิลนี้ไม่ตรงเงื่อนไขช่องสกิลคลาสที่ว่างอยู่";
var detailEn=isT3Wild
?"Tier 3 skills must match your Class or Subclass (Wildcard slot is capped at Tier 2)."
:"This skill does not fit any available Class/Subclass slot.";
return{ok:false,reason:"slot_incompatible",detailTh:detailTh,detailEn:detailEn,detail:_tr(detailTh,detailEn)};
}
}
P._equippedSkills.push(skillId);
return{ok:true,skillId:skillId};
}
function unequipSkill(P,skillId){
ensurePlayerSkills(P);
var idx=P._equippedSkills.indexOf(skillId);
if(idx===-1)return{ok:false,reason:"not_equipped"};
P._equippedSkills.splice(idx,1);
return{ok:true,skillId:skillId};
}
function getRelearnableSkills(P){
ensurePlayerSkills(P);
var out=[];
for(var i=0;i<P._learnedSkillHistory.length;i++){
var id=P._learnedSkillHistory[i];
if(P._skillBook.indexOf(id)===-1){
var def=getSkillDef(id);
if(def)out.push(def);
}
}
return out;
}
function relearnSkill(P,skillId,costLmd){
ensurePlayerSkills(P);
if(P._learnedSkillHistory.indexOf(skillId)===-1)return{ok:false,reason:"not_in_history"};
if(P._skillBook.indexOf(skillId)!==-1)return{ok:false,reason:"already_owned"};
if(P._skillBook.length>=MAX_SKILL_BOOK)return{ok:false,reason:"book_full",max:MAX_SKILL_BOOK};
var fee=typeof costLmd==="number"?Math.max(0,costLmd):DEFAULT_RELEARN_COST;
var moneyKey=typeof P.lmd==="number"?"lmd":(typeof P.money==="number"?"money":null);
if(fee>0&&moneyKey){
if(P[moneyKey]<fee)return{ok:false,reason:"insufficient_lmd",required:fee,current:P[moneyKey]};
P[moneyKey]-=fee;
}
P._skillBook.push(skillId);
return{ok:true,skillId:skillId,costPaid:fee,skill:getSkillDef(skillId)};
}
function getTacticalStat(P,unit){
if(P&&P.ab&&typeof P.ab.acad==="number")return P.ab.acad;
if(P&&typeof P.tac==="number")return P.tac;
if(unit&&typeof unit.tac==="number")return unit.tac;
return 0;
}
function _getPlayerStatVal(P,key){
if(!P)return 0;
if(P.ab&&typeof P.ab[key]==="number")return P.ab[key];
if(P._stats&&typeof P._stats[key]==="number")return P._stats[key];
if(typeof P[key]==="number")return P[key];
return 0;
}
function _getPlayerMasteryLevel(P,fam){
if(!P)return 0;
var best=0;
var wm=P._weaponMastery||{};
var wpId=P._weapon&&P._weapon.id;
if(wpId&&typeof wm[wpId]==="number")best=Math.max(best,wm[wpId]);
if(fam&&typeof wm[fam]==="number")best=Math.max(best,wm[fam]);
var vals=Object.values?Object.values(wm):[];
for(var i=0;i<vals.length;i++){
if(typeof vals[i]==="number")best=Math.max(best,vals[i]*0.6);
}
return best;
}
function _findFusionPartnerInBook(ownedIds,candId){
if(!Array.isArray(ownedIds)||!ownedIds.length||!candId)return null;
var candBase=stripTierSuffix(candId).baseId;
var ownedBases=ownedIds.map(function(id){return stripTierSuffix(id).baseId;});
for(var pass=0;pass<2;pass++){
for(var i=0;i<FUSION_RECIPES.length;i++){
var r=FUSION_RECIPES[i];
if(!r||!r.inputs||r.inputs.length<2)continue;
if(ownedBases.indexOf(r.result)!==-1)continue;
var isFlex=_isFlexibleSlot(r.inputs[0])||_isFlexibleSlot(r.inputs[1]);
if((pass===0&&isFlex)||(pass===1&&!isFlex))continue;
var r0=r.inputs[0];
var r1=r.inputs[1];
if(_matchesRecipeSlot(candBase,r0)){
for(var j=0;j<ownedBases.length;j++){
if(isFlex&&ownedBases[j]===candBase)continue;
if(_matchesRecipeSlot(ownedBases[j],r1)){
return{partnerId:ownedBases[j],resultId:r.result,recipeId:r.id,isFlexible:isFlex};
}
}
}
if(_matchesRecipeSlot(candBase,r1)){
for(var k=0;k<ownedBases.length;k++){
if(isFlex&&ownedBases[k]===candBase)continue;
if(_matchesRecipeSlot(ownedBases[k],r0)){
return{partnerId:ownedBases[k],resultId:r.result,recipeId:r.id,isFlexible:isFlex};
}
}
}
}
}
return null;
}
function _computeCanonResonance(P,skill,fam,subs,schools,masteryLv){
var wfList=Array.isArray(skill.weaponFamilies)?skill.weaponFamilies:[];
var artsList=Array.isArray(skill.artsSchools)?skill.artsSchools:[];
var wfReq=wfList.length>0;
var artsReq=artsList.length>0;
var wfMatched=!wfReq||(fam&&wfList.indexOf(fam)!==-1);
var artsMatched=!artsReq||artsList.some(function(sc){return schools.indexOf(sc)!==-1;});
if(!wfMatched||!artsMatched)return 0;
var phys=_getPlayerStatVal(P,"phys");
var mob=_getPlayerStatVal(P,"mob");
var res=_getPlayerStatVal(P,"res");
var skillSt=_getPlayerStatVal(P,"skill");
var acad=getTacticalStat(P,null);
var arts=_getPlayerStatVal(P,"arts");
var ch=String(skill.channel||"PHYSICAL").toUpperCase();
var statScore=0;
if(ch==="ARTS_RES"||ch==="TRUE"||skill.isArtsOnly){
statScore=arts*0.65+Math.max(acad,skillSt)*0.35;
}else if(ch==="HYBRID"){
statScore=arts*0.40+Math.max(phys,mob)*0.35+skillSt*0.25;
}else if(wfList.indexOf("wf_bows")!==-1||wfList.indexOf("wf_firearms_explosives")!==-1||wfList.indexOf("wf_dual_daggers")!==-1){
statScore=mob*0.45+skillSt*0.40+phys*0.15;
}else if(wfList.indexOf("wf_shields")!==-1){
statScore=res*0.50+phys*0.30+acad*0.20;
}else{
statScore=phys*0.45+skillSt*0.35+Math.max(mob,res)*0.20;
}
if(statScore<66)return 0;
var resonance=35+Math.min(45,(statScore-60)*1.15);
if(wfReq&&wfMatched)resonance+=Math.min(14,masteryLv*5);
if(artsReq&&artsMatched){
var artsLv=Number((P&&(P._artsLevel||P._artsTier))||0);
resonance+=Math.min(12,artsLv*4);
}
if(P&&((P._lcState&&P._lcState.careerId)||(P._jobRank||0)>=4)){
resonance+=6;
}
if(skill.abyssalOnly&&isAbyssalHunterPlayer(P)){
var imp=detectAbyssalImprint(P);
if(skill.abyssalArchetype&&imp&&skill.abyssalArchetype===imp.id)resonance+=14;
}
return Math.max(0,Math.min(100,Math.round(resonance)));
}
function scoreDraftCandidate(P,skill,fam,subs,schools,ownedIds){
var score=10;
var isDirectSynergy=false;
var isCanonResonance=false;
var resonancePct=0;
var isAbyssal=isAbyssalHunterPlayer(P);
var masteryLv=_getPlayerMasteryLevel(P,fam);
var artsStat=_getPlayerStatVal(P,"arts");
var physStat=_getPlayerStatVal(P,"phys");
var mobStat=_getPlayerStatVal(P,"mob");
var skillStat=_getPlayerStatVal(P,"skill");
var tacStat=getTacticalStat(P,null);
if(skill.abyssalOnly){
if(!isAbyssal)return{eligible:false,score:0,isDirectSynergy:false};
var imprint=detectAbyssalImprint(P);
var matchImprint=!!(skill.abyssalArchetype&&imprint&&skill.abyssalArchetype===imprint.id);
if(skill.tier===3){
resonancePct=_computeCanonResonance(P,skill,fam,subs,schools,masteryLv);
if(resonancePct<65)return{eligible:false,score:0,isDirectSynergy:false};
return{eligible:true,score:Math.round((resonancePct-58)*1.4),isDirectSynergy:true,isCanonResonance:true,resonancePct:resonancePct};
}
if(skill.tier===2)return{eligible:true,score:matchImprint?135:100,isDirectSynergy:true};
return{eligible:true,score:matchImprint?95:65,isDirectSynergy:matchImprint};
}
if(isAbyssal&&isSealedArtsSkill(skill)){
return{eligible:false,score:0,isDirectSynergy:false};
}
if(skill.tier===2&&skill.synergyReq){
var wfMatch=!skill.synergyReq.weaponFamilies||(fam&&skill.synergyReq.weaponFamilies.indexOf(fam)!==-1);
var subMatch=Array.isArray(skill.synergyReq.subArts)&&skill.synergyReq.subArts.some(function(s){
return subs.indexOf(s)!==-1;
});
var schoolMatch=Array.isArray(skill.synergyReq.artsSchools)&&skill.synergyReq.artsSchools.some(function(sc){
return schools.indexOf(sc)!==-1;
});
if(skill.comboType==="weapon_weapon"){
if(wfMatch&&fam){
score+=((!schools||schools.length===0)?95:75)+Math.min(28,masteryLv*10);
isDirectSynergy=true;
}else{
return{eligible:false,score:0,isDirectSynergy:false};
}
}else if(skill.comboType==="arts_arts"){
if(subMatch||schoolMatch){
score+=(subMatch?95:70)+Math.min(24,Math.max(0,artsStat-40)*0.45);
isDirectSynergy=true;
}else{
return{eligible:false,score:0,isDirectSynergy:false};
}
}else if(wfMatch&&subMatch){
score+=95+Math.min(24,masteryLv*8);
isDirectSynergy=true;
}else if(wfMatch&&schoolMatch){
score+=68+Math.min(20,masteryLv*7);
isDirectSynergy=true;
}else{
return{eligible:false,score:0,isDirectSynergy:false};
}
}else if(skill.tier===1){
if(skill.nonOriginium){
score+=24;
if(!schools||schools.length===0)score+=14;
if(tacStat>=45)score+=Math.min(18,Math.round((tacStat-40)*0.35));
}else if(skill.isArtsOnly){
score+=22+Math.min(18,Math.max(0,artsStat-35)*0.35);
if(skill.artsSchools&&skill.artsSchools.some(function(sc){return schools.indexOf(sc)!==-1;})){
score+=26;
}
}else if(fam&&skill.weaponFamilies&&skill.weaponFamilies.indexOf(fam)!==-1){
score+=38+Math.min(28,masteryLv*10);
}else if(!fam){
score+=18;
}else{
score+=5;
}
if(skill.category==="medical"||skill.category==="tactical"){
score+=Math.min(16,Math.round(tacStat*0.18));
}else if(skill.weaponFamilies&&(skill.weaponFamilies.indexOf("wf_bows")!==-1||skill.weaponFamilies.indexOf("wf_firearms_explosives")!==-1)){
score+=Math.min(16,Math.round((mobStat+skillStat)*0.1));
}else if(!skill.isArtsOnly){
score+=Math.min(16,Math.round((physStat+skillStat)*0.1));
}
}else if(skill.tier===3){
resonancePct=_computeCanonResonance(P,skill,fam,subs,schools,masteryLv);
if(resonancePct<65){
return{eligible:false,score:0,isDirectSynergy:false};
}
score=Math.round((resonancePct-60)*1.45);
isCanonResonance=true;
}else{
return{eligible:false,score:0,isDirectSynergy:false};
}
var clsProf=_getActiveClassProfile(P);
if(clsProf&&clsProf.classKey){
if(skillMatchesClass(skill,clsProf.classKey)){
score+=24;
}
if(clsProf.subclassId&&skillMatchesSubclass(skill,clsProf)){
score+=28;
}
if(Array.isArray(skill.classTags)&&skill.classTags.indexOf("universal")!==-1){
score+=8;
}
}
var fusionMatch=_findFusionPartnerInBook(ownedIds,skill.id);
if(fusionMatch){
score+=46;
}
return{
eligible:true,
score:score,
isDirectSynergy:isDirectSynergy,
isCanonResonance:isCanonResonance,
resonancePct:resonancePct,
fusionMatch:fusionMatch
};
}
function getDraftCandidates(P,count){
ensurePlayerSkills(P);
var limit=typeof count==="number"&&count>0?count:3;
var fam=getPlayerWeaponFamily(P);
var subs=getPlayerSubArts(P);
var schools=getPlayerArtsSchools(P);
var owned=P._skillBook;
var pool=[];
var keys=Object.keys(SKILL_DEFS);
for(var i=0;i<keys.length;i++){
var id=keys[i];
if(owned.indexOf(id)!==-1)continue;
var def=SKILL_DEFS[id];
var evalRes=scoreDraftCandidate(P,def,fam,subs,schools,owned);
if(!evalRes.eligible||evalRes.score<=0)continue;
pool.push({
id:id,
score:evalRes.score,
weight:Math.max(1,Math.pow(evalRes.score/24,1.75)),
isDirectSynergy:!!evalRes.isDirectSynergy,
isCanonResonance:!!evalRes.isCanonResonance,
resonancePct:evalRes.resonancePct||0,
fusionMatch:evalRes.fusionMatch||null
});
}
var picked=[];
var avail=pool.slice();
while(picked.length<limit&&avail.length>0){
var totalW=0;
for(var k=0;k<avail.length;k++)totalW+=avail[k].weight;
var roll=Math.random()*totalW;
var chosenIdx=avail.length-1;
for(var m=0;m<avail.length;m++){
roll-=avail[m].weight;
if(roll<=0){chosenIdx=m;break;}
}
picked.push(avail.splice(chosenIdx,1)[0]);
}
var out=[];
for(var j=0;j<picked.length;j++){
var pItem=picked[j];
var sDef=getSkillDef(pItem.id);
sDef.isDirectSynergy=pItem.isDirectSynergy;
sDef.isCanonResonance=pItem.isCanonResonance;
sDef.resonancePct=pItem.resonancePct;
if(pItem.fusionMatch){
sDef.fusionPartnerId=pItem.fusionMatch.partnerId;
sDef.fusionResultId=pItem.fusionMatch.resultId;
}
out.push(sDef);
}
return out;
}
function checkAutoDraftTrigger(P,triggerType){
ensurePlayerSkills(P);
var candidates=getDraftCandidates(P,3);
if(candidates.length===0){
return{triggered:false,reason:"no_candidates",candidates:[]};
}
if(triggerType==="mastery_up"){
return{triggered:true,reason:"mastery_up",candidates:candidates};
}
if(triggerType==="epiphany"){
var age=typeof P.age==="number"?P.age:0;
var cdYears=typeof P._epiphanyCdYears==="number"?P._epiphanyCdYears:EPIPHANY_COOLDOWN_YEARS;
if(P._lastSkillEpiphanyAge!==null&&(age-P._lastSkillEpiphanyAge)<cdYears){
return{
triggered:false,
reason:"cooldown",
remainingYears:cdYears-(age-P._lastSkillEpiphanyAge),
candidates:[],
};
}
P._lastSkillEpiphanyAge=age;
return{
triggered:true,
reason:"epiphany",
candidates:candidates,
nextAvailableAge:age+cdYears,
};
}
return{triggered:false,reason:"unknown_trigger",candidates:[]};
}
function findNamedRecipe(idA,idB){
var baseA=stripTierSuffix(idA).baseId;
var baseB=stripTierSuffix(idB).baseId;
if(!baseA||!baseB)return null;
for(var i=0;i<FUSION_RECIPES.length;i++){
var r=FUSION_RECIPES[i];
if(!r||!r.inputs||r.inputs.length<2)continue;
var r0=r.inputs[0];
var r1=r.inputs[1];
if(_isFlexibleSlot(r0)||_isFlexibleSlot(r1))continue;
if((baseA===r0&&baseB===r1)||(baseA===r1&&baseB===r0)){
return r;
}
}
if(baseA===baseB)return null;
for(var j=0;j<FUSION_RECIPES.length;j++){
var rf=FUSION_RECIPES[j];
if(!rf||!rf.inputs||rf.inputs.length<2)continue;
var f0=rf.inputs[0];
var f1=rf.inputs[1];
if(!_isFlexibleSlot(f0)&&!_isFlexibleSlot(f1))continue;
if((_matchesRecipeSlot(baseA,f0)&&_matchesRecipeSlot(baseB,f1))||(_matchesRecipeSlot(baseA,f1)&&_matchesRecipeSlot(baseB,f0))){
return rf;
}
}
return null;
}
function previewFusion(idA,idB){
if(!idA||!idB)return null;
var defA=getSkillDef(idA);
var defB=getSkillDef(idB);
if(!defA||!defB)return null;
var recipe=findNamedRecipe(idA,idB);
if(recipe){
var resDef=getSkillDef(recipe.result);
return{
ok:true,
resultId:recipe.result,
skill:resDef,
isNamedRecipe:true,
isUpgrade:false,
isHybrid:false,
recipeId:recipe.id,
};
}
var pA=stripTierSuffix(idA);
var pB=stripTierSuffix(idB);
if(pA.baseId===pB.baseId&&SKILL_DEFS[pA.baseId]&&SKILL_DEFS[pA.baseId].tiers){
var nextRank=(pA.rank==="β"||pB.rank==="β")?"γ":"β";
if(pA.rank==="γ"&&pB.rank==="γ"){
return null;
}
var upId=pA.baseId+(nextRank==="β"?"__beta":"__gamma");
return{
ok:true,
resultId:upId,
skill:getSkillDef(upId),
isNamedRecipe:false,
isUpgrade:true,
isHybrid:false,
};
}
if(idA!==idB&&!defA.isHybrid&&!defB.isHybrid){
var hybridDef=buildHybridSkillDef(idA,idB);
if(hybridDef){
return{
ok:true,
resultId:hybridDef.id,
skill:hybridDef,
isNamedRecipe:false,
isUpgrade:false,
isHybrid:true,
};
}
}
return null;
}
function canFuseSkills(idA,idB){
return!!previewFusion(idA,idB);
}
function fuseSkills(P,idA,idB){
ensurePlayerSkills(P);
var prev=previewFusion(idA,idB);
if(!prev||!prev.ok)return{ok:false,reason:"incompatible_pair"};
var idxA=P._skillBook.indexOf(idA);
if(idxA===-1)return{ok:false,reason:"missing_input_a"};
var idxB=idA===idB?P._skillBook.indexOf(idB,idxA+1):P._skillBook.indexOf(idB);
if(idxB===-1)return{ok:false,reason:"missing_input_b"};
if(P._skillBook.indexOf(prev.resultId)!==-1){
return{ok:false,reason:"result_already_owned",resultId:prev.resultId};
}
var wasEquipped=P._equippedSkills.indexOf(idA)!==-1||P._equippedSkills.indexOf(idB)!==-1;
var high=Math.max(idxA,idxB);
var low=Math.min(idxA,idxB);
P._skillBook.splice(high,1);
P._skillBook.splice(low,1);
P._equippedSkills=P._equippedSkills.filter(function(id){
return id!==idA&&id!==idB;
});
P._skillBook.push(prev.resultId);
if(P._learnedSkillHistory.indexOf(prev.resultId)===-1){
P._learnedSkillHistory.push(prev.resultId);
}
if(wasEquipped&&P._equippedSkills.length<MAX_EQUIPPED_SKILLS){
P._equippedSkills.push(prev.resultId);
}
return{
ok:true,
resultId:prev.resultId,
skill:prev.skill,
consumed:[idA,idB],
isNamedRecipe:prev.isNamedRecipe,
isUpgrade:prev.isUpgrade,
isHybrid:prev.isHybrid,
};
}
function getActiveBuffSummary(unit,playerRef){
var buffs=(unit&&Array.isArray(unit._activeSkillBuffs))?unit._activeSkillBuffs:[];
var out={
atkMult:1,
defMult:1,
artsBonus:1,
healBonus:1,
resBonus:0,
bonusPosture:0,
armorPierce:0,
pierceRows:false,
infuseElement:null,
infuseAmount:0,
channelOverride:null,
lifestealPct:0,
evaBonus:0,
guardCutBonus:0,
antiCrit:false,
};
for(var i=0;i<buffs.length;i++){
var b=buffs[i];
if(!b||(typeof b.turns==="number"&&b.turns<=0))continue;
if(b.atkMult)out.atkMult*=b.atkMult;
if(b.defMult)out.defMult*=b.defMult;
if(b.artsBonus)out.artsBonus*=b.artsBonus;
if(b.healBonus)out.healBonus*=b.healBonus;
if(b.resBonus)out.resBonus+=b.resBonus;
if(b.bonusPosture)out.bonusPosture+=b.bonusPosture;
if(b.armorPierce)out.armorPierce=Math.min(0.85,out.armorPierce+b.armorPierce);
if(b.pierceRows)out.pierceRows=true;
if(b.infuseElement){
out.infuseElement=b.infuseElement;
out.infuseAmount=Math.max(out.infuseAmount,b.infuseAmount||25);
}
if(b.channel)out.channelOverride=b.channel;
}
if(unit&&typeof unit==="object"){
var m=unit._skillMech;
var eqIds=(Array.isArray(unit._equippedSkillIds)&&unit._equippedSkillIds.length)?unit._equippedSkillIds:_getUnitEquippedSkillIds(unit,playerRef);
for(var k=0;k<eqIds.length;k++){
var sk=_resolveBaseSkillDef(eqIds[k]);
if(!sk)continue;
if(sk.mechType==="passive"&&sk.passiveConfig){
if(sk.passiveConfig.defMult)out.defMult*=sk.passiveConfig.defMult;
if(sk.passiveConfig.evaBonus)out.evaBonus+=sk.passiveConfig.evaBonus;
if(sk.passiveConfig.guardCutBonus)out.guardCutBonus+=sk.passiveConfig.guardCutBonus;
if(sk.passiveConfig.antiCrit)out.antiCrit=true;
}else if(sk.mechType==="toggle"&&sk.toggleStance&&m&&m.toggles&&m.toggles[sk.id]){
var ts=sk.toggleStance;
if(ts.atkMult)out.atkMult*=ts.atkMult;
if(ts.defMult)out.defMult*=ts.defMult;
if(ts.artsBonus)out.artsBonus*=ts.artsBonus;
if(ts.armorPierce)out.armorPierce=Math.min(0.85,out.armorPierce+ts.armorPierce);
if(ts.lifestealPct)out.lifestealPct+=ts.lifestealPct;
}
}
}
var V2T=(root.AK_COMBAT_V2&&root.AK_COMBAT_V2.COMBAT_V2_TUNING)||{};
var atkCap=V2T.SKILL_ATK_BUFF_CAP||2.20;
var defCap=V2T.SKILL_DEF_BUFF_CAP||2.00;
out.atkMult=Math.min(atkCap,+out.atkMult.toFixed(4));
out.defMult=Math.min(defCap,+out.defMult.toFixed(4));
out.artsBonus=Math.min(atkCap,+out.artsBonus.toFixed(4));
return out;
}
function pushOrRefreshBuff(unit,buffTemplate,playerRef){
if(!unit||!buffTemplate)return null;
if(!Array.isArray(unit._activeSkillBuffs))unit._activeSkillBuffs=[];
var b=cloneObj(buffTemplate);
if(b.infuseAuto&&!b.infuseElement){
b.infuseElement=getPlayerPrimaryImpairment(playerRef||unit);
}
var baseBid=String(b.id||"").replace(/_[αβγ]$/,"");
var exGroup=b.exclusiveGroup||SKILL_EXCLUSIVE_GROUP_ROSTER[b.id]||SKILL_EXCLUSIVE_GROUP_ROSTER[baseBid]||null;
if(exGroup)b.exclusiveGroup=exGroup;
var srcRef=playerRef||unit;
if(root.AK_COMBAT_V2&&typeof root.AK_COMBAT_V2.getTacBuffPotencyMult==="function"){
var tacPot=root.AK_COMBAT_V2.getTacBuffPotencyMult(srcRef);
if(tacPot>1.0){
if(typeof b.atkMult==="number"&&b.atkMult>1)b.atkMult=+(1+(b.atkMult-1)*tacPot).toFixed(4);
if(typeof b.defMult==="number"&&b.defMult>1)b.defMult=+(1+(b.defMult-1)*tacPot).toFixed(4);
if(typeof b.artsBonus==="number"&&b.artsBonus>1)b.artsBonus=+(1+(b.artsBonus-1)*tacPot).toFixed(4);
}
}
if(exGroup){
for(var g=unit._activeSkillBuffs.length-1;g>=0;g--){
var cur=unit._activeSkillBuffs[g];
if(!cur)continue;
var curBase=String(cur.id||"").replace(/_[αβγ]$/,"");
var curGroup=cur.exclusiveGroup||SKILL_EXCLUSIVE_GROUP_ROSTER[cur.id]||SKILL_EXCLUSIVE_GROUP_ROSTER[curBase]||null;
if(curGroup===exGroup&&cur.id!==b.id){
b._replacedBuffId=cur.id;
unit._activeSkillBuffs.splice(g,1);
}
}
}
for(var i=0;i<unit._activeSkillBuffs.length;i++){
if(unit._activeSkillBuffs[i].id===b.id){
unit._activeSkillBuffs[i]=b;
return b;
}
}
unit._activeSkillBuffs.push(b);
return b;
}
function selectTargets(state,attacker,target,skill,buffSum){
var enemyList=(state&&(attacker.side==="enemy"?state.allies:state.enemies))||[];
var aliveEnemies=enemyList.filter(function(u){return u&&u.alive!==false&&(u.hp==null||u.hp>0);});
if(skill.aoe==="all_enemies"){
return aliveEnemies.length>0?aliveEnemies:(target?[target]:[]);
}
var primary=target||aliveEnemies[0]||null;
if(!primary)return[];
if(skill.pierceRows||buffSum.pierceRows){
var list=[primary];
var otherRow=primary.row==="front"?"back":"front";
for(var i=0;i<aliveEnemies.length;i++){
if(aliveEnemies[i].id!==primary.id&&aliveEnemies[i].row===otherRow){
list.push(aliveEnemies[i]);
break;
}
}
return list;
}
return[primary];
}
function applyDirectDamage(V2,state,attacker,defender,rawDamage,opts){
if(V2&&typeof V2.applyDamage==="function"){
return V2.applyDamage(state,attacker,defender,rawDamage,opts);
}
var def=Math.max(0,(defender.def||0)*(1-(opts.armorPierce||0)));
var res=Math.min(90,Math.max(0,defender.res||0));
var dmg=rawDamage;
if(opts.channel==="HYBRID"){
var pRatio=(opts.damageSplit&&typeof opts.damageSplit.physical==="number")?opts.damageSplit.physical:0.55;
var aRatio=(opts.damageSplit&&typeof opts.damageSplit.arts==="number")?opts.damageSplit.arts:(1-pRatio);
var pPart=Math.max(rawDamage*pRatio*0.08,rawDamage*pRatio-def*0.65*pRatio);
var aPart=rawDamage*aRatio*(1-res/100);
dmg=pPart+aPart;
}else if(opts.channel==="ARTS_RES"){
dmg=rawDamage*(1-res/100);
}else if(opts.channel==="PHYSICAL"){
dmg=Math.max(rawDamage*0.08,rawDamage-def*0.65);
}
dmg=Math.max(1,Math.round(dmg));
var nextHp=(defender.hp||0)-dmg;
if(nextHp<=0&&Array.isArray(defender._activeSkillBuffs)&&defender._activeSkillBuffs.some(function(b){return b&&b.undying&&(typeof b.turns!=="number"||b.turns>0);})){
defender.hp=1;
return{dealt:dmg,killed:false,intercepted:true,tpRefunded:0};
}
defender.hp=Math.max(0,nextHp);
var killed=defender.hp<=0;
var tpRefunded=0;
if(killed){
defender.alive=false;
if(defender.side==="enemy"&&opts.tpOnKill>0&&state&&typeof state.tp==="number"){
var tpMax=state.tpMax||10;
var beforeTp=state.tp;
state.tp=Math.min(tpMax,state.tp+opts.tpOnKill);
tpRefunded=state.tp-beforeTp;
}
}
return{dealt:dmg,killed:killed,tpRefunded:tpRefunded};
}
function _resolveSkillEnhanceCategory(skill){
if(!skill)return"sub_main_chain";
if(skill.enhanceCategory)return skill.enhanceCategory;
var id=String(skill.id||"");
if(
id==="sk_chixiao_unsheath"||id==="sk_truesilver_slash"||id==="sk_overloaded_burst"||
id==="sk_arts_blade_combo"||id==="sk_destreza"||id==="sk_sankta_overclock"||
id==="sk_astral_lance"||id==="sk_volcano"||id==="sk_waterless_moon"||
skill.weaponPerk||skill.artsPerk||skill.channel==="HYBRID"
){
return"weapon_arts";
}
if(
skill.ranged||skill.antiAir||skill.markTurns||skill.stunChance||
skill.armorPierce>=0.25||skill.duelLock||
/shatter|execute|pierce|snipe|ambush|breaker|crush|splitter|lance|assault/.test(id)
){
return"enemy_state";
}
if(
skill.actionType==="sub"||skill.teamBuff||skill.teamHealMult||skill.selfHealPct||
skill.selfRecoilPct||skill.barrierSpec||skill.shieldChargesSpec||skill.summonDummy||
skill.reviveHpPct||(skill.channelStance&&(skill.channelStance.mode==="support"||skill.channelStance.mode==="hybrid_calcify"))||
/ward|aegis|bulwark|blood|frenzy|twilight|heal|triage|chant|fortify/.test(id)
){
return"self_row";
}
return"sub_main_chain";
}
function checkSkillEnhancement(state,unit,target,skillId,P){
var none={enhanced:false,category:null,tagTh:"",tagEn:"",bonus:null};
if(!unit||!skillId)return none;
var skill=typeof skillId==="object"?skillId:getSkillDef(skillId);
if(!skill)return none;
var cat=_resolveSkillEnhanceCategory(skill);
var sb=unit.skillBuffs||{};
var activeBuff=getActiveBuffSummary(unit);
var hasInfuseOrChant=!!(
(sb.infuseTurns>0)||(sb.chantTurns>0)||
activeBuff.infuseElement||activeBuff.artsBonus>1.01
);
var usedSubThisTurn=!!(
unit.actions&&Array.isArray(unit.actions.usedBonusIds)&&unit.actions.usedBonusIds.length>0
);
if(cat==="sub_main_chain"){
if(skill.actionType!=="sub"&&usedSubThisTurn){
return{
enhanced:true,
category:"sub_main_chain",
tagTh:"คอมโบ Sub→Main (+25% DMG · +1 TP)",
tagEn:"Sub→Main Chain (+25% DMG · +1 TP)",
bonus:{dmgMult:1.25,postureBonus:15,tpRefund:1},
};
}
return none;
}
if(cat==="weapon_arts"){
var wpCompat=P?checkWeaponCompatibility(P,skill):null;
var matchedWp=!!(wpCompat&&wpCompat.ok&&Array.isArray(skill.weaponFamilies)&&skill.weaponFamilies.length>0&&(unit.weaponClass&&unit.weaponClass!=="unarmed"));
if(hasInfuseOrChant||matchedWp){
var isChiXiao=skill.id==="sk_chixiao_unsheath"||/chixiao|chi_xiao|blade|slash|strike/.test(skill.id);
if(hasInfuseOrChant){
return{
enhanced:true,
category:"weapon_arts",
tagTh:isChiXiao?"ประสานอาร์ตส์ (ฟันซ้ำ + ดูดเลือด)":"ประสานอาร์ตส์ (ทะลุแถว +22% DMG)",
tagEn:isChiXiao?"Arts Resonance (Follow-up + Lifesteal)":"Arts Resonance (Pierce Row +22% DMG)",
bonus:isChiXiao
?{dmgMult:1.20,extraHitMult:0.35,lifestealPct:0.12}
:{dmgMult:1.22,pierceRows:true,postureBonus:10},
};
}
return{
enhanced:true,
category:"weapon_arts",
tagTh:isChiXiao?"ตรงสายอาวุธ (ฟันซ้ำ + ดูดเลือด)":"ตรงสายอาวุธ (+18% DMG · เจาะเกราะ)",
tagEn:isChiXiao?"Weapon Mastery (Follow-up + Lifesteal)":"Weapon Mastery (+18% DMG · Armor Pierce)",
bonus:isChiXiao
?{dmgMult:1.16,extraHitMult:0.30,lifestealPct:0.10}
:{dmgMult:1.18,armorPierceBonus:0.20},
};
}
return none;
}
if(cat==="enemy_state"){
var tgt=target;
if(!tgt&&state&&Array.isArray(state.enemies)){
tgt=state.enemies.find(function(e){return e&&e.alive!==false&&e.hp>0;})||null;
}
if(!tgt||tgt.alive===false)return none;
var isFrozen=!!(
(tgt.discrete_statuses&&tgt.discrete_statuses.freeze>0)||
(tgt.impairment_gauge&&(tgt.impairment_gauge.burstType==="freeze"||(tgt.impairment_gauge.type==="freeze"&&tgt.impairment_gauge.value>=75)))
);
var isStaggered=!!(
(tgt.staggeredTurns>0)||
(tgt.discrete_statuses&&tgt.discrete_statuses.stun>0)
);
var isMarked=!!(tgt.markedTurns>0);
var isRangedSkill=!!(skill.ranged||skill.antiAir||skill.channel==="ARTS_RES");
if(isFrozen&&!isRangedSkill){
return{
enhanced:true,
category:"enemy_state",
tagTh:"ทำลายแช่แข็ง (Shatter True DMG)",
tagEn:"Frozen Shatter (+35% True DMG)",
bonus:{dmgMult:1.20,shatterTruePct:0.35},
};
}
if(isStaggered){
return{
enhanced:true,
category:"enemy_state",
tagTh:"ซ้ำศัตรูเสียหลัก (เจาะเกราะ 50% +25% DMG)",
tagEn:"Stagger Punish (50% Pierce +25% DMG)",
bonus:{dmgMult:1.25,armorPierceBonus:0.50},
};
}
if(isMarked&&isRangedSkill){
return{
enhanced:true,
category:"enemy_state",
tagTh:"ยิงเป้าหมายล็อกเป้า (คืน +1 TP +15% DMG)",
tagEn:"Marked Target (+1 TP Refund +15% DMG)",
bonus:{dmgMult:1.15,tpRefund:1},
};
}
if(isMarked){
return{
enhanced:true,
category:"enemy_state",
tagTh:"ซ้ำเป้าหมายล็อกเป้า (+20% DMG)",
tagEn:"Marked Punish (+20% DMG)",
bonus:{dmgMult:1.20,armorPierceBonus:0.25},
};
}
return none;
}
if(cat==="self_row"){
var hpPct=(typeof unit.hp==="number"&&typeof unit.maxHp==="number"&&unit.maxHp>0)?(unit.hp/unit.maxHp):1;
if(hpPct<0.40){
return{
enhanced:true,
category:"self_row",
tagTh:"เลือดเดือด HP<40% (+30% DMG + บาเรีย)",
tagEn:"Enmity HP<40% (+30% DMG + Barrier)",
bonus:{dmgMult:1.30,healMult:1.30,barrierPct:0.15},
};
}
var isBacklineSkill=!!(skill.ranged||skill.teamHealMult||skill.actionType==="sub"&&(skill.artsSchools&&skill.artsSchools.indexOf("arts_healing")!==-1));
if(!isBacklineSkill&&unit.row==="front"){
return{
enhanced:true,
category:"self_row",
tagTh:"แนวหน้าตั้งมั่น (+18% พลัง + บาเรีย)",
tagEn:"Frontline Anchor (+18% Power + Barrier)",
bonus:{dmgMult:1.18,healMult:1.15,barrierPct:0.10,postureBonus:12},
};
}
if(isBacklineSkill&&unit.row==="back"){
return{
enhanced:true,
category:"self_row",
tagTh:"แนวหลังได้เปรียบ (+20% ฮีล/พลัง)",
tagEn:"Backline Vantage (+20% Heal/Power)",
bonus:{dmgMult:1.20,healMult:1.20,armorPierceBonus:0.15},
};
}
return none;
}
return none;
}
function _grantBarrierSafe(V2,unit,amount){
var amt=Math.max(0,Math.round(amount||0));
if(!unit||amt<=0)return 0;
if(V2&&typeof V2.grantBarrier==="function"){
try{
var r=V2.grantBarrier(unit,amt);
if(typeof r==="number")return r;
if(r&&typeof r.granted==="number")return r.granted;
}catch(_){}
return amt;
}
unit.barrier=Math.max(0,Math.round((unit.barrier||0)+amt));
unit.barrierMax=Math.max(unit.barrierMax||0,unit.barrier);
return amt;
}
function _grantShieldChargesSafe(V2,unit,charges){
var ch=Math.max(0,Math.round(charges||0));
if(!unit||ch<=0)return 0;
if(V2&&typeof V2.grantShieldCharges==="function"){
try{
V2.grantShieldCharges(unit,ch);
}catch(_){}
return ch;
}
unit.shieldCharges=Math.min(5,Math.max(0,(unit.shieldCharges||0)+ch));
return ch;
}
function _applyDuelLockSafe(V2,state,attacker,target,spec){
if(!attacker||!target||target.alive===false)return{ok:false};
var turns=(spec&&spec.turns)||2;
if(V2&&typeof V2.applyDuelLock==="function"){
try{
return V2.applyDuelLock(state,attacker,target,turns)||{ok:true,turns:turns};
}catch(_){}
}
if(state&&state.isPvP&&spec&&spec.pvpMobCheck){
var aMob=(attacker.mob||attacker.spd||40);
var tMob=(target.mob||target.spd||40);
if(tMob>aMob+15){
return{ok:false,reason:"pvp_mob_resisted",turns:0};
}
}
attacker.duelLock={targetId:target.id,targetName:target.name||target.id,turns:turns};
target.duelLock={targetId:attacker.id,targetName:attacker.name||attacker.id,turns:turns};
return{ok:true,turns:turns,targetId:target.id};
}
function _summonDummySafe(V2,state,attacker,spec){
var count=Math.max(1,Math.min(2,(spec&&spec.count)||1));
var summoned=[];
for(var i=0;i<count;i++){
var dummyHp=Math.max(25,Math.round((attacker.maxHp||100)*((spec&&spec.hpPct)||0.25)));
var dummySpec={
name:((spec&&spec.name)||"Decoy Mine")+(count>1?" #"+(i+1):""),
hp:dummyHp,
maxHp:dummyHp,
row:(spec&&spec.row)||"front",
taunt:spec&&spec.taunt!==false,
explodeDmg:Math.max(15,Math.round((attacker.atk||40)*((spec&&spec.explodeDmgMult)||0.85))),
onDestroyBoom:{dmg:Math.max(15,Math.round((attacker.atk||40)*((spec&&spec.explodeDmgMult)||0.85))),channel:"ARTS_RES",aoe:true},
isDummy:true,
};
if(V2&&typeof V2.summonDummy==="function"){
try{
var res=V2.summonDummy(state,attacker,dummySpec);
if(res&&(res.dummy||res.unit||res.id))summoned.push(res.dummy||res.unit||res);
continue;
}catch(_){}
}
var list=state&&(attacker.side==="enemy"?state.enemies:state.allies);
if(Array.isArray(list)){
var du={
id:"dummy_"+Date.now().toString(36)+"_"+i+"_"+Math.floor(Math.random()*999),
name:dummySpec.name,
side:attacker.side||"ally",
role:"defender",
row:dummySpec.row,
hp:dummySpec.hp,
maxHp:dummySpec.maxHp,
atk:0,
def:Math.max(8,Math.round((attacker.def||15)*0.6)),
res:10,
spd:10,
posture:40,
postureMax:40,
maxPosture:40,
alive:true,
isDummy:true,
isCompanion:true,
taunt:dummySpec.taunt,
explodeDmg:dummySpec.explodeDmg,
};
list.push(du);
summoned.push(du);
}
}
return summoned;
}
function tickTransformBuffs(unit,player){
if(!unit||!unit._transformBuff||unit._transformBuff.turns<=0){
return{ok:false,expired:false};
}
var tb=unit._transformBuff;
tb.turns-=1;
if(tb.turns<=0){
var sid=tb.skillId;
var postCd=tb.postCd||5;
unit._transformBuff=null;
if(sid&&postCd>0){
if(!unit._skillCooldowns)unit._skillCooldowns={};
unit._skillCooldowns[sid]=Math.max(unit._skillCooldowns[sid]||0,postCd);
if(unit.skillCds)unit.skillCds[sid]=Math.max(unit.skillCds[sid]||0,postCd);
if(player){
if(!player._skillCooldowns)player._skillCooldowns={};
player._skillCooldowns[sid]=Math.max(player._skillCooldowns[sid]||0,postCd);
}
}
return{ok:true,expired:true,skillId:sid,postCdSet:postCd};
}
return{ok:true,expired:false,skillId:tb.skillId,remaining:tb.turns};
}
function executeSkill(state,attacker,target,skillId,opts){
opts=opts||{};
var V2=getV2Core();
var skill=getSkillDef(skillId);
if(!skill){
var invTh="ไม่พบสกิลที่เลือก",invEn="Selected skill not found.";
return{ok:false,reason:"invalid_skill",log:_tr(invTh,invEn),logTh:invTh,logEn:invEn};
}
if(!attacker||attacker.alive===false){
var incTh="ไม่สามารถออกคำสั่งได้",incEn="Unable to act right now.";
return{ok:false,reason:"attacker_incapacitated",log:_tr(incTh,incEn),logTh:incTh,logEn:incEn};
}
var checkEntity=opts.player||attacker;
var attackerIsAbyssal=isAbyssalHunterPlayer(checkEntity);
if(skill.abyssalOnly&&!attackerIsAbyssal){
var abOnlyTh="ต้องเป็นนักล่าห้วงลึกจึงจะใช้ทักษะนี้ได้",abOnlyEn="Requires Abyssal Hunter physiology to execute.";
return{ok:false,reason:"abyssal_only",log:_tr(abOnlyTh,abOnlyEn),logTh:abOnlyTh,logEn:abOnlyEn};
}
if(attackerIsAbyssal&&isSealedArtsSkill(skill)){
var sealTh="สรีระนักล่าห้วงลึกปิดผนึกศาสตร์อาร์ตส์ออริจิเนียมโดยถาวร",sealEn="Abyssal Hunter physiology permanently seals Originium Arts.";
return{ok:false,reason:"arts_sealed_abyssal",log:_tr(sealTh,sealEn),logTh:sealTh,logEn:sealEn};
}
var compat=checkWeaponCompatibility(checkEntity,skill);
if(!opts.ignoreWeaponCompat&&compat&&compat.tier==="locked"){
return{
ok:false,
reason:compat.holsteredMatch?"offhand_holstered":"weapon_incompatible",
compatTier:"locked",
log:_tr(compat.lockReason,compat.lockReasonEn),
logTh:compat.lockReason,
logEn:compat.lockReasonEn
};
}
if(!attacker._skillCooldowns||typeof attacker._skillCooldowns!=="object"){
attacker._skillCooldowns={};
}
skill=_resolveBaseSkillDef(skill.id)||skill;
var mech=_ensureSkillMech(attacker);
var mechState=getSkillMechanicState(attacker,skill.id,opts.player||null);
var overchargeTriggered=false;
var ammoShotInfo=null;
var defChargeConsumed=0;
if(skill.mechType==="passive"){
var pasTh=(skill.nameEn||skill.name)+" เป็นทักษะติดตัว (ทำงานอัตโนมัติตลอดการรบ)";
var pasEn=(skill.nameEn||skill.name)+" is a Pure Passive skill (always active).";
return{ok:false,reason:"passive_skill",log:_tr(pasTh,pasEn),logTh:pasTh,logEn:pasEn};
}
if(skill.mechType==="toggle"){
return toggleSkillStance(state,attacker,skill.id,opts.player||null);
}
if(skill.mechType==="def_auto"&&mechState&&mechState.isPrimed){
return _fireDefensiveAutoSkill(state,attacker,skill,opts.player||null,"manual_free");
}
var cdRem=attacker._skillCooldowns[skill.id]||0;
var isAmmoSubsequent=!!(skill.mechType==="ammo"&&mechState&&mechState.ammoActive);
if(skill.mechType==="multi_stock"&&mechState){
if(mechState.castsThisTurn>=(mechState.maxPerTurn||1)&&!opts.ignoreCooldown){
var capTh=(skill.nameEn||skill.name)+" ใช้ได้สูงสุด 1 ครั้งต่อเทิร์น";
var capEn=(skill.nameEn||skill.name)+" can only be cast once per turn.";
return{ok:false,reason:"multi_stock_turn_cap",log:_tr(capTh,capEn),logTh:capTh,logEn:capEn};
}
if(mechState.charges<=0&&!opts.ignoreCooldown){
var chgTh=(skill.nameEn||skill.name)+" ไม่มีชาร์จพร้อมใช้งาน (กำลังรีชาร์จอีก "+mechState.rechargeLeft+" เทิร์น)";
var chgEn=(skill.nameEn||skill.name)+" has no charges ready (recharging in "+mechState.rechargeLeft+"t).";
return{ok:false,reason:"no_charges",remaining:mechState.rechargeLeft,log:_tr(chgTh,chgEn),logTh:chgTh,logEn:chgEn};
}
}else if(!isAmmoSubsequent&&cdRem>0&&!opts.ignoreCooldown){
var cdTh=(skill.nameEn||skill.name)+" ยังอยู่ในช่วงพักฟื้น";
var cdEn=(skill.nameEn||skill.name)+" is still on cooldown.";
return{ok:false,reason:"on_cooldown",remaining:cdRem,log:_tr(cdTh,cdEn),logTh:cdTh,logEn:cdEn};
}
var tpCost=mechState?mechState.effectiveTpCost:(skill.tpCost||0);
var curAvailTp=(typeof attacker.tp==="number")?attacker.tp:(state&&typeof state.tp==="number"?state.tp:null);
if(curAvailTp!==null&&curAvailTp<tpCost&&!opts.ignoreTp){
var tpTh="แต้มยุทธวิธีไม่เพียงพอ",tpEn="Not enough Tactical Points (TP).";
return{ok:false,reason:"insufficient_tp",required:tpCost,current:curAvailTp,log:_tr(tpTh,tpEn),logTh:tpTh,logEn:tpEn};
}
var isSub=skill.actionType==="sub";
if(!isSub&&skill.mult>0&&!skill.aoe&&!skill.ranged){
var preBuff=getActiveBuffSummary(attacker,opts.player||null);
var preBypass=!!(skill.ignoreRowGuard||skill.ignoreFrontline||skill.spatial_phase||skill.pierceRows||preBuff.pierceRows);
if(!preBypass&&V2&&typeof V2.canTargetRow==="function"){
var preList=selectTargets(state,attacker,target,skill,preBuff);
var preDef=preList&&preList[0];
if(preDef&&preDef.alive!==false){
var preHit=V2.canTargetRow(state,attacker,preDef,{ranged:!!skill.ranged,antiAir:!!skill.antiAir,ignoreFrontline:false});
if(preHit===false||(preHit&&preHit.ok===false)){
var rowTh="ไม่สามารถโจมตีเป้าหมายแถวนี้ได้โดยตรง",rowEn="Cannot directly strike a target in this row (frontline is blocking).";
return{ok:false,reason:"cannot_target_row",log:_tr(rowTh,rowEn),logTh:rowTh,logEn:rowEn};
}
}
}
}
if(!opts.ignoreAction){
var noSubTh="ใช้ Sub Action รอบนี้ไปแล้ว",noSubEn="Sub Action already used this round.";
var noMainTh="ใช้ Main Action รอบนี้ไปแล้ว",noMainEn="Main Action already used this round.";
if(V2&&typeof V2.spendAction==="function"&&attacker.actions){
var spent=V2.spendAction(attacker,isSub?"bonus":"main",skill.id);
if(!spent||spent.ok===false){
return{ok:false,reason:isSub?"no_bonus_action":"no_main_action",log:isSub?_tr(noSubTh,noSubEn):_tr(noMainTh,noMainEn),logTh:isSub?noSubTh:noMainTh,logEn:isSub?noSubEn:noMainEn};
}
}else if(attacker.actions){
if(isSub){
if(attacker.actions.bonus<=0)return{ok:false,reason:"no_bonus_action",log:_tr(noSubTh,noSubEn),logTh:noSubTh,logEn:noSubEn};
attacker.actions.bonus-=1;
if(Array.isArray(attacker.actions.usedBonusIds))attacker.actions.usedBonusIds.push(skill.id);
}else{
if(attacker.actions.main<=0)return{ok:false,reason:"no_main_action",log:_tr(noMainTh,noMainEn),logTh:noMainTh,logEn:noMainEn};
attacker.actions.main-=1;
}
}
}
if(!opts.ignoreTp&&tpCost>0){
if(typeof attacker.tp==="number"){
if(V2&&typeof V2.spendUnitTp==="function")V2.spendUnitTp(state,attacker,tpCost);
else attacker.tp=Math.max(0,attacker.tp-tpCost);
}else if(state&&typeof state.tp==="number"){
state.tp=Math.max(0,state.tp-tpCost);
}
}
if(skill.tpGain){
if(typeof attacker.tp==="number"){
if(V2&&typeof V2.gainUnitTp==="function")V2.gainUnitTp(state,attacker,skill.tpGain,"skill_gain");
else attacker.tp=Math.min(attacker.tpMax||10,attacker.tp+skill.tpGain);
}else if(state&&typeof state.tp==="number"){
var tpMax=state.tpMax||10;
state.tp=Math.min(tpMax,state.tp+skill.tpGain);
}
}
var delayCd=!!(skill.delayCdUntilEnd||(skill.channelStance&&skill.channelStance.postCd>0)||(skill.transformBuff&&skill.transformBuff.postCd>0));
var effCdSet=0;
if(skill.mechType==="ammo"&&skill.ammo&&mechState){
var magMax=mechState.ammoMax||skill.ammo.maxAmmo||3;
var remainingAfterShot=isAmmoSubsequent?Math.max(0,mechState.ammoLoaded-1):Math.max(0,magMax-1);
mech.ammo[skill.id]=remainingAfterShot;
ammoShotInfo={loaded:remainingAfterShot,max:magMax,initialLoad:!isAmmoSubsequent};
if(remainingAfterShot<=0){
delayCd=false;
effCdSet=mechState.effectiveCd||skill.ammo.postCd||skill.cd||3;
attacker._skillCooldowns[skill.id]=effCdSet;
if(opts.player&&opts.player._skillCooldowns)opts.player._skillCooldowns[skill.id]=effCdSet;
}else{
delayCd=true;
}
}else if(skill.mechType==="multi_stock"&&mech&&mech.charges[skill.id]){
mech.charges[skill.id].current=Math.max(0,mech.charges[skill.id].current-1);
mech.castsThisTurn[skill.id]=(mech.castsThisTurn[skill.id]||0)+1;
delayCd=true;
}else{
if(skill.mechType==="overcharge"&&mechState){
if(mechState.isOvercharged)overchargeTriggered=true;
mech.overcharge[skill.id]=0;
}
if(skill.mechType==="def_charge"&&mech){
defChargeConsumed=mech.defCharge[skill.id]||0;
mech.defCharge[skill.id]=0;
}
if(skill.cd>0&&!delayCd){
effCdSet=skill.cd;
attacker._skillCooldowns[skill.id]=effCdSet;
if(opts.player&&opts.player._skillCooldowns){
opts.player._skillCooldowns[skill.id]=effCdSet;
}
}
}
var enhInfo=checkSkillEnhancement(state,attacker,target,skill,opts.player||null);
var enhBonus=(enhInfo&&enhInfo.enhanced&&enhInfo.bonus)?Object.assign({},enhInfo.bonus):null;
var spatialProfile=getSkillSpatialProfile(skill.id,attacker,opts.player||null);
var loreRes=(spatialProfile&&spatialProfile.loreResonance&&spatialProfile.loreResonance.active)?spatialProfile.loreResonance:null;
if(loreRes){
if(!enhBonus)enhBonus={};
enhBonus.dmgMult=(enhBonus.dmgMult||1.0)*1.18;
enhBonus.armorPierceBonus=(enhBonus.armorPierceBonus||0)+0.10;
if(spatialProfile.boomerang)enhBonus.extraHitMult=(enhBonus.extraHitMult||0)+0.45;
if(spatialProfile.stripStealth&&state&&Array.isArray(state.enemies)){
for(var si=0;si<state.enemies.length;si++){
var se=state.enemies[si];
if(!se||se.alive===false)continue;
if(se.discrete_statuses){se.discrete_statuses.stealth=0;se.discrete_statuses.camouflage=0;}
se.stealthSuppressedTurns=Math.max(se.stealthSuppressedTurns||0,2);
}
}
if(spatialProfile.groundHazardTurns>0&&state){
state.hazards=state.hazards||{ally:[],enemy:[]};
state.hazards.enemy.push({
id:skill.id+"_hazard_"+(state.round||1),
type:skill.id,
turns:spatialProfile.groundHazardTurns,
shape:spatialProfile.shape,
length:spatialProfile.length||0,
halfWidth:spatialProfile.halfWidth||0,
radius:spatialProfile.radius||0,
ownerId:attacker.id
});
}
}
var buffApplied=null;
var categorizedBuffsApplied=[];
var tpRegenApplied=null;
var revivedResult=null;
var tpRefundedTotal=0;
var healedTotal=0;
var cleansedTotal=0;
var totalDmg=0;
var totalHits=0;
var bursted=false;
var targetsHit=[];
var barrierGranted=0;
var shieldChargesGranted=0;
var duelLockResult=null;
var summonedDummies=[];
var transformBuffApplied=null;
var quickDrawResult=null;
var iaijutsuTriggered=false;
var throwAction=null;
if(skill.throwMechanic==="shield_throw"){
if((attacker.offhandThrownTurns||0)>0||(attacker.mainThrownTurns||0)>0){
return{
ok:false,
reason:"weapon_already_thrown",
logTh:"🛡️ โล่ยังไม่อยู่ในมือ — รอโล่บินกลับมาก่อน",
logEn:"🛡️ Shield is currently mid-flight — wait for it to return."
};
}
var curL=attacker.loadout||(V2&&typeof V2.resolveLoadoutProfile==="function"?V2.resolveLoadoutProfile(attacker):null);
var tblW=(V2&&V2.WEAPON_HANDING_TABLE)||{};
var mSpec=curL&&curL.mainId?tblW[curL.mainId]:null;
var oSpec=curL&&curL.offhandId?tblW[curL.offhandId]:null;
if(mSpec&&mSpec.handing==="paired_builtin"){
return{
ok:false,
reason:"builtin_shield_cannot_throw",
logTh:"🛡️ โล่ติดปืนใหญ่แบบติดตั้งถาวรไม่สามารถขว้างออกได้",
logEn:"🛡️ Integrated Fortress Shield-Cannon cannot be thrown."
};
}
if(oSpec&&oSpec.isShield){
attacker.offhandThrownTurns=2;
attacker.offhandThrownLabel="Shield";
if(mSpec&&mSpec.handing==="versatile"){
attacker._auto2hOnThrow=true;
attacker.gripMode="2h";
attacker._iaijutsuReady=true;
}
}else if(mSpec&&mSpec.isShield){
attacker.mainThrownTurns=2;
attacker.mainThrownLabel="Shield";
}
if(V2&&typeof V2.resolveLoadoutProfile==="function"){
attacker.loadout=V2.resolveLoadoutProfile(attacker);
}
throwAction="shield_throw";
}else if(skill.throwMechanic==="harpoon_pull"){
if(target&&typeof target.posture==="number"){
target.posture=Math.max(0,target.posture-14);
}
attacker.critBonusNext=Math.max(attacker.critBonusNext||0,0.10);
throwAction="harpoon_pull";
}else if(skill.throwMechanic==="anchor_drop"){
attacker.row="front";
throwAction="anchor_drop";
}
if(skill.id==="sk_quick_draw"||skill.id.indexOf("sk_quick_draw")===0){
var qLoadout=attacker.loadout||(V2&&typeof V2.resolveLoadoutProfile==="function"?V2.resolveLoadoutProfile(checkEntity):null);
if(qLoadout){
var qMainId=qLoadout.mainId||_extractWeaponId(attacker._weapon)||attacker.weaponId||null;
var qMainSpec=(V2&&V2.WEAPON_HANDING_TABLE&&qMainId)?V2.WEAPON_HANDING_TABLE[qMainId]:null;
var isKatanaWeapon=!!(qMainSpec&&qMainSpec.isKatana)||qMainId==="wp_katana"||qMainId==="leg_wp_01"||qMainId==="leg_wp_10";
if(qLoadout.offhandHolstered&&V2&&typeof V2.toggleGripOrHolster==="function"){
var drawRes=V2.toggleGripOrHolster(attacker,{free:true});
if(drawRes&&drawRes.ok){
quickDrawResult={action:"unsheath_offhand",mode:drawRes.mode};
}
}else if(isKatanaWeapon){
if(qLoadout.canToggleGrip&&qLoadout.mode!=="versatile_2h"&&V2&&typeof V2.toggleGripOrHolster==="function"){
V2.toggleGripOrHolster(attacker,{free:true});
}
attacker._iaijutsuReady=true;
quickDrawResult={action:"iaijutsu_draw",mode:(attacker.loadout&&attacker.loadout.mode)||qLoadout.mode};
}
}
}
if(skill.transformBuff){
var tb=skill.transformBuff;
attacker._transformBuff={
id:tb.id||skill.id,
skillId:skill.id,
turns:tb.turns||3,
postCd:tb.postCd||skill.cd||5,
ranged:!!tb.ranged,
atkMult:tb.atkMult||1.35,
impairment:tb.impairment||null,
label:tb.labelEn||tb.label||skill.nameEn||skill.name,
};
transformBuffApplied=attacker._transformBuff;
}
if(skill.summonDummy){
summonedDummies=_summonDummySafe(V2,state,attacker,skill.summonDummy);
}
if(skill.barrierSpec){
var bSpec=skill.barrierSpec;
var bTargets=bSpec.target==="team"?((state&&(attacker.side==="enemy"?state.enemies:state.allies))||[attacker]).filter(function(u){return u&&u.alive!==false&&!u.downed;}):[attacker];
for(var bi=0;bi<bTargets.length;bi++){
var bAmt=Math.round(((bTargets[bi].maxHp||100)*(bSpec.hpPct||0))+(bSpec.flat||0));
if(enhBonus&&enhBonus.healMult>1)bAmt=Math.round(bAmt*enhBonus.healMult);
barrierGranted+=_grantBarrierSafe(V2,bTargets[bi],bAmt);
}
}
if(skill.shieldChargesSpec){
var scSpec=skill.shieldChargesSpec;
var scTargets=scSpec.target==="team"?((state&&(attacker.side==="enemy"?state.enemies:state.allies))||[attacker]).filter(function(u){return u&&u.alive!==false&&!u.downed;}):[attacker];
for(var sci=0;sci<scTargets.length;sci++){
shieldChargesGranted+=_grantShieldChargesSafe(V2,scTargets[sci],scSpec.charges||1);
}
}
if(enhBonus){
if(enhBonus.barrierPct>0){
barrierGranted+=_grantBarrierSafe(V2,attacker,Math.round((attacker.maxHp||100)*enhBonus.barrierPct));
}
if(enhBonus.tpRefund>0&&state&&typeof state.tp==="number"){
var tpMaxEnh=state.tpMax||10;
var prevTpEnh=state.tp;
state.tp=Math.min(tpMaxEnh,state.tp+enhBonus.tpRefund);
tpRefundedTotal+=(state.tp-prevTpEnh);
}
}
if(skill.tpRegenBuffTurns>0&&state){
state.tpRegenBuffTurns=Math.max(state.tpRegenBuffTurns||0,skill.tpRegenBuffTurns);
state.tpRegenBuffAmt=Math.max(state.tpRegenBuffAmt||0,skill.tpRegenBuffAmt||1);
tpRegenApplied={turns:state.tpRegenBuffTurns,amt:state.tpRegenBuffAmt};
}
var alliesList=(state&&(attacker.side==="enemy"?state.enemies:state.allies))||[attacker];
var aliveAllies=alliesList.filter(function(u){return u&&u.alive!==false&&!u.downed;});
if(Array.isArray(skill.categorizedBuffs)&&skill.categorizedBuffs.length>0){
var catTargets=skill.teamBuff?aliveAllies:[attacker];
for(var cti=0;cti<catTargets.length;cti++){
var ctUnit=catTargets[cti];
for(var cbi=0;cbi<skill.categorizedBuffs.length;cbi++){
var cb=skill.categorizedBuffs[cbi];
if(V2&&typeof V2.applyCategorizedBuff==="function"){
var cbRes=V2.applyCategorizedBuff(ctUnit,cb.kind||"buff",cb.category,cb.value,cb.turns);
categorizedBuffsApplied.push({unitId:ctUnit.id,category:cb.category,res:cbRes});
}else{
var bucket=cb.kind==="debuff"?(ctUnit.debuffs||(ctUnit.debuffs={})):(ctUnit.buffs||(ctUnit.buffs={}));
var catKey=String(cb.category||"").toUpperCase();
var prevCat=bucket[catKey];
bucket[catKey]=prevCat&&prevCat.turns>0
?{value:Math.max(prevCat.value,cb.value),turns:Math.max(prevCat.turns,cb.turns)}
:{value:cb.value,turns:cb.turns};
categorizedBuffsApplied.push({unitId:ctUnit.id,category:catKey,res:{ok:true,entry:bucket[catKey]}});
}
}
}
}
if(skill.reviveHpPct){
var reviveTarget=null;
if(target&&target.side===attacker.side){
reviveTarget=target;
}else{
reviveTarget=alliesList.find(function(u){return u&&u.downed&&!u.permanentlyDead;})||attacker;
}
if(reviveTarget&&reviveTarget.downed&&!reviveTarget.permanentlyDead){
if(V2&&typeof V2.reviveUnit==="function"){
revivedResult=V2.reviveUnit(state,reviveTarget,{hpPct:skill.reviveHpPct});
}else{
reviveTarget.downed=false;
reviveTarget.koCountdown=0;
reviveTarget.alive=true;
reviveTarget.hp=Math.max(1,Math.round((reviveTarget.maxHp||100)*skill.reviveHpPct));
revivedResult={ok:true,id:reviveTarget.id,hp:reviveTarget.hp};
}
if(revivedResult&&revivedResult.ok){
healedTotal+=revivedResult.hp||0;
}
}else if(reviveTarget&&reviveTarget.alive!==false&&typeof reviveTarget.hp==="number"&&typeof reviveTarget.maxHp==="number"&&reviveTarget.maxHp>0){
var fbBuff=getActiveBuffSummary(attacker);
var fbTacVal=getTacticalStat(opts.player,attacker);
var fbTacBonus=(skill.nonOriginium&&fbTacVal>0)?(1+Math.min(0.25,fbTacVal/400)):1;
var fbHealAmt=Math.max(1,Math.round(reviveTarget.maxHp*(skill.fallbackHealMult||0.14)*fbBuff.healBonus*fbTacBonus));
var fbBefore=reviveTarget.hp;
reviveTarget.hp=Math.min(reviveTarget.maxHp,reviveTarget.hp+fbHealAmt);
healedTotal+=(reviveTarget.hp-fbBefore);
}
}
if(skill.buff){
var buffTargets=skill.teamBuff?aliveAllies:[attacker];
for(var bi=0;bi<buffTargets.length;bi++){
buffApplied=pushOrRefreshBuff(buffTargets[bi],skill.buff,opts.player);
}
}
if(skill.postureRestore){
var pTargets=skill.teamBuff?aliveAllies:[attacker];
for(var pi=0;pi<pTargets.length;pi++){
var pu=pTargets[pi];
if(typeof pu.posture==="number"&&typeof pu.postureMax==="number"){
pu.posture=Math.min(pu.postureMax,pu.posture+skill.postureRestore);
}
}
}
if(skill.enemyPostureDmg||(Array.isArray(skill.enemyDebuffs)&&skill.enemyDebuffs.length>0)){
var eTargets=selectTargets(state,attacker,target,skill,getActiveBuffSummary(attacker));
for(var ei=0;ei<eTargets.length;ei++){
var eu=eTargets[ei];
if(!eu||eu.alive===false)continue;
if(skill.enemyPostureDmg&&typeof eu.posture==="number"){
eu.posture=Math.max(0,eu.posture-skill.enemyPostureDmg);
if(eu.posture===0&&typeof eu.staggeredTurns==="number"){
eu.staggeredTurns=Math.max(eu.staggeredTurns,1);
}
}
if(Array.isArray(skill.enemyDebuffs)){
for(var edi=0;edi<skill.enemyDebuffs.length;edi++){
var ed=skill.enemyDebuffs[edi];
if(V2&&typeof V2.applyCategorizedBuff==="function"){
V2.applyCategorizedBuff(eu,"debuff",ed.category,ed.value,ed.turns);
}else{
var db=eu.debuffs||(eu.debuffs={});
var dk=String(ed.category||"").toUpperCase();
var prevDb=db[dk];
db[dk]=prevDb&&prevDb.turns>0
?{value:Math.max(prevDb.value,ed.value),turns:Math.max(prevDb.turns,ed.turns)}
:{value:ed.value,turns:ed.turns};
}
}
}
}
}
if(skill.healMult||skill.teamHealMult||skill.lowHpHealMult){
var hBuff=getActiveBuffSummary(attacker);
var hTargets=skill.teamHealMult?aliveAllies:[attacker];
var baseRatio=skill.teamHealMult||skill.healMult||0;
var tacVal=getTacticalStat(opts.player,attacker);
var tacBonus=(skill.nonOriginium&&tacVal>0)?(1+Math.min(0.25,tacVal/400)):1;
for(var hi=0;hi<hTargets.length;hi++){
var hu=hTargets[hi];
if(typeof hu.hp==="number"&&typeof hu.maxHp==="number"&&hu.maxHp>0){
var isLowHp=(hu.hp/hu.maxHp)<0.4;
var hRatio=(skill.lowHpHealMult&&isLowHp)?skill.lowHpHealMult:baseRatio;
if(hRatio>0){
var healAmt=Math.max(1,Math.round(hu.maxHp*hRatio*hBuff.healBonus*tacBonus));
var beforeHp=hu.hp;
hu.hp=Math.min(hu.maxHp,hu.hp+healAmt);
healedTotal+=(hu.hp-beforeHp);
}
}
}
}
if(skill.cleanse){
var cTargets=skill.teamBuff?aliveAllies:[(skill.reviveHpPct&&target&&target.side===attacker.side)?target:attacker];
for(var ci=0;ci<cTargets.length;ci++){
var cu=cTargets[ci];
if(!cu)continue;
if(V2&&typeof V2.cleanseImpairment==="function"){
V2.cleanseImpairment(cu,skill.cleanse);
}else if(cu.impairment_gauge&&typeof cu.impairment_gauge.value==="number"){
cu.impairment_gauge.value=Math.max(0,cu.impairment_gauge.value-skill.cleanse);
}
cleansedTotal+=skill.cleanse;
}
}
var selfRecoilDealt=0;
if(skill.selfRecoilPct&&typeof attacker.hp==="number"&&typeof attacker.maxHp==="number"&&attacker.hp>1){
var recoilAmt=Math.max(1,Math.round(attacker.maxHp*skill.selfRecoilPct));
var nextHp=Math.max(1,attacker.hp-recoilAmt);
selfRecoilDealt=attacker.hp-nextHp;
attacker.hp=nextHp;
}
var rowBonusApplied=false;
var rowShifted=[];
var weaponPerkTriggered=false;
var artsPerkTriggered=false;
var stunnedTargets=[];
var channelStarted=false;
var applyUnitDebuff=function(u,cat,val,turns){
if(!u||!cat||!val||!turns)return;
if(V2&&typeof V2.applyCategorizedBuff==="function"){
V2.applyCategorizedBuff(u,"debuff",cat,val,turns);
}else{
var db=u.debuffs||(u.debuffs={});
var dk=String(cat).toUpperCase();
var prevDb=db[dk];
db[dk]=prevDb&&prevDb.turns>0
?{value:Math.max(prevDb.value,val),turns:Math.max(prevDb.turns,turns)}
:{value:val,turns:turns};
}
};
if(skill.channelStance&&skill.channelStance.mode==="support"){
var scs=skill.channelStance;
if((scs.turns||2)>1){
attacker.activeChannel={
skillId:skill.id,
name:skill.name,
nameEn:skill.nameEn||skill.name,
mode:"support",
turns:(scs.turns||2)-1,
lockMainAction:!!scs.lockMainAction,
teamHealPct:scs.teamHealPct||0.16,
cleanse:scs.cleanse||30,
postureRestore:scs.postureRestore||20,
};
channelStarted=true;
}
}else if(skill.channelTurns>1&&skill.channelingNoAttack&&!skill.channelStance){
attacker.activeChannel={
skillId:skill.id,
name:skill.name,
nameEn:skill.nameEn||skill.name,
mode:"support",
turns:skill.channelTurns-1,
lockMainAction:true,
teamHealPct:skill.teamHealMult?Math.min(0.30,skill.teamHealMult*0.18):0.16,
cleanse:skill.cleanse||25,
postureRestore:skill.postureRestore||15,
};
channelStarted=true;
}
if((!isSub||skill.subAttack)&&(skill.mult>0||(skill.channelStance&&skill.channelStance.mode!=="support"))){
var activeBuff=getActiveBuffSummary(attacker);
var perkOwner=opts.player||attacker;
var activeFams=getPlayerLoadoutFamilies(perkOwner);
var playerFam=activeFams.main;
var offhandFam=activeFams.offhand;
var wp=skill.weaponPerk||null;
if(wp&&(playerFam||offhandFam)){
var wpMatchFam=function(f){
if(!f)return false;
return(Array.isArray(wp.family)&&wp.family.indexOf(f)!==-1)||wp.family===f;
};
if(wpMatchFam(playerFam)||wpMatchFam(offhandFam)){
weaponPerkTriggered=true;
}
}
var ap=skill.artsBonusPerk||null;
if(ap&&!isAbyssalHunterPlayer(perkOwner)){
var pSubs=getPlayerSubArts(perkOwner);
var pSchools=getPlayerArtsSchools(perkOwner);
var apSubHit=Array.isArray(ap.subArts)&&ap.subArts.some(function(s){return pSubs.indexOf(s)!==-1;});
var apSchHit=Array.isArray(ap.artsSchools)&&ap.artsSchools.some(function(sc){return pSchools.indexOf(sc)!==-1;});
if(apSubHit||apSchHit)artsPerkTriggered=true;
}
var effHits=(skill.hits||1)+(weaponPerkTriggered&&wp.bonusHits?wp.bonusHits:0)+(artsPerkTriggered&&ap.bonusHits?ap.bonusHits:0);
var bonusArtsPct=(artsPerkTriggered&&ap.bonusArtsPct)?ap.bonusArtsPct:0;
var isArtsWeapon=playerFam==="wf_catalysts_tech"||playerFam==="wf_instruments"||offhandFam==="wf_catalysts_tech"||offhandFam==="wf_instruments"||(attacker&&attacker.weaponClass==="arts_unit");
var adaptiveChannel=(skill.weaponScaledRange&&isArtsWeapon&&!isAbyssalHunterPlayer(perkOwner))?"ARTS_RES":skill.channel;
var channel=(skill.channel==="TRUE"||skill.channel==="HYBRID")?skill.channel:(activeBuff.channelOverride||adaptiveChannel||"PHYSICAL");
var baseAtk=(attacker.atk||50)*activeBuff.atkMult;
var postureScale=1.0;
var weaponSynergy=resolveSkillWeaponSynergy(skill.id,attacker,checkEntity);
if(weaponSynergy&&weaponSynergy.bonusHits){
effHits+=weaponSynergy.bonusHits;
}
if(compat&&compat.tier==="degraded"){
if(typeof compat.dmgMult==="number"&&compat.dmgMult>0&&compat.dmgMult<1)baseAtk*=compat.dmgMult;
if(typeof compat.postureMult==="number"&&compat.postureMult>0&&compat.postureMult<1)postureScale*=compat.postureMult;
}
if(weaponSynergy&&weaponSynergy.tier!=="neutral"){
if(typeof weaponSynergy.dmgMult==="number"&&weaponSynergy.dmgMult>0&&weaponSynergy.dmgMult!==1)baseAtk*=weaponSynergy.dmgMult;
if(typeof weaponSynergy.postureMult==="number"&&weaponSynergy.postureMult>0&&weaponSynergy.postureMult!==1)postureScale*=weaponSynergy.postureMult;
}
var branchResonance=_evaluateBranchResonance(checkEntity,skill,compat);
if(branchResonance&&branchResonance.triggered&&branchResonance.profile){
var rp=branchResonance.profile;
if(typeof rp.dmgMult==="number"&&rp.dmgMult>1)baseAtk*=rp.dmgMult;
if(typeof rp.postureMult==="number"&&rp.postureMult>1)postureScale*=rp.postureMult;
}
if(channel==="ARTS_RES")baseAtk*=activeBuff.artsBonus;
else if(channel==="HYBRID")baseAtk*=(1+(activeBuff.artsBonus-1)*0.5);
var armorPierce=Math.min(0.85,(skill.armorPierce||0)+activeBuff.armorPierce+(weaponPerkTriggered&&wp.armorPierceBonus?wp.armorPierceBonus:0)+(weaponSynergy&&weaponSynergy.armorPierceBonus?weaponSynergy.armorPierceBonus:0));
if(branchResonance&&branchResonance.triggered&&branchResonance.profile&&branchResonance.profile.armorPierceBonus>0){
armorPierce=Math.min(0.95,armorPierce+branchResonance.profile.armorPierceBonus);
}
if(attacker._iaijutsuReady&&skill.throwMechanic!=="shield_throw"){
attacker._iaijutsuReady=false;
iaijutsuTriggered=true;
baseAtk*=1.12;
armorPierce=Math.min(0.95,armorPierce+0.15);
}
if(overchargeTriggered&&skill.overcharge){
baseAtk*=(skill.overcharge.dmgMult||1.45);
if(skill.overcharge.pierceBonus>0)armorPierce=Math.min(0.95,armorPierce+skill.overcharge.pierceBonus);
activeBuff.bonusPosture=(activeBuff.bonusPosture||0)+(skill.overcharge.postureBonus||18);
}
if(defChargeConsumed>0&&skill.defensiveCharge){
baseAtk*=(1+defChargeConsumed*(skill.defensiveCharge.dmgPerCharge||0.14));
if(skill.defensiveCharge.piercePerCharge>0)armorPierce=Math.min(0.95,armorPierce+defChargeConsumed*skill.defensiveCharge.piercePerCharge);
}
var rbMult=(skill.rowBonus&&attacker&&attacker.row===skill.rowBonus.row)?(skill.rowBonus.dmgMult||1.0):1.0;
if(rbMult>1.0)rowBonusApplied=true;
if(skill.lowHpBonusMult>0&&attacker&&typeof attacker.hp==="number"&&attacker.maxHp>0){
var missingHpRatio=Math.max(0,Math.min(1,1-(attacker.hp/attacker.maxHp)));
baseAtk*=(1+skill.lowHpBonusMult*missingHpRatio);
}
var effStunChance=Math.max(skill.stunChance||0,(weaponPerkTriggered&&wp.stunChance)||0);
var effMarkTurns=Math.max(skill.markTurns||0,(weaponPerkTriggered&&wp.markTurns)||0);
var effExecute=(weaponPerkTriggered&&wp.execute)||skill.execute||null;
var effLifesteal=(skill.lifesteal||0)+(weaponPerkTriggered&&wp.lifesteal?wp.lifesteal:0)+((branchResonance&&branchResonance.triggered&&branchResonance.profile&&branchResonance.profile.lifestealBonus)?branchResonance.profile.lifestealBonus:0);
var effSelfHealPct=(skill.selfHealPct||0)+(weaponPerkTriggered&&wp.selfHealPct?wp.selfHealPct:0);
var effPostureBonus=activeBuff.bonusPosture+(weaponPerkTriggered&&wp.postureBonus?wp.postureBonus:0);
if(enhBonus){
if(enhBonus.dmgMult>1)baseAtk*=enhBonus.dmgMult;
if(enhBonus.armorPierceBonus>0)armorPierce=Math.min(0.95,armorPierce+enhBonus.armorPierceBonus);
if(enhBonus.postureBonus>0)effPostureBonus+=enhBonus.postureBonus;
if(enhBonus.lifestealPct>0)effLifesteal+=enhBonus.lifestealPct;
}
if(skill.selfDefDebuff){
applyUnitDebuff(attacker,"DEF",skill.selfDefDebuff.value||0.30,skill.selfDefDebuff.turns||2);
}
var breakStaRefunded=false;
var applyOnHitEffects=function(defUnit,postureAmt,impSpec,allowRowShift){
if(!defUnit)return;
if(allowRowShift&&skill.rowShift&&defUnit.alive!==false&&typeof defUnit.hp==="number"&&defUnit.hp>0&&defUnit.row!==skill.rowShift){
defUnit.row=skill.rowShift;
rowShifted.push({id:defUnit.id,name:defUnit.name,toRow:skill.rowShift});
}
if(postureAmt>0&&typeof defUnit.posture==="number"&&defUnit.alive!==false){
var prevPos=defUnit.posture;
defUnit.posture=Math.max(0,defUnit.posture-postureAmt);
if(defUnit.posture===0&&typeof defUnit.staggeredTurns==="number"){
defUnit.staggeredTurns=Math.max(defUnit.staggeredTurns,1);
if(prevPos>0&&skill.onBreakStaRefund>0&&!breakStaRefunded&&attacker&&typeof attacker.sta==="number"){
attacker.sta=Math.min(attacker.maxSta||100,attacker.sta+skill.onBreakStaRefund);
breakStaRefunded=true;
}
}
}
if(effMarkTurns>0&&defUnit.alive!==false){
defUnit.markedTurns=Math.max(defUnit.markedTurns||0,effMarkTurns);
}
if(skill.armorShred&&defUnit.alive!==false){
applyUnitDebuff(defUnit,"DEF",skill.armorShred.value||0.15,skill.armorShred.turns||2);
}
if(effStunChance>0&&defUnit.alive!==false&&Math.random()<effStunChance){
defUnit.staggeredTurns=Math.max(defUnit.staggeredTurns||0,1);
if(stunnedTargets.indexOf(defUnit.id||defUnit.name)===-1){
stunnedTargets.push(defUnit.id||defUnit.name);
}
}
if(skill.bindChance>0&&defUnit.alive!==false&&Math.random()<skill.bindChance){
defUnit.discrete_statuses=defUnit.discrete_statuses||{};
defUnit.discrete_statuses.bind=Math.max(defUnit.discrete_statuses.bind||0,skill.bindTurns||1);
}
if(skill.artsDot&&defUnit.alive!==false){
defUnit._artsDots=Array.isArray(defUnit._artsDots)?defUnit._artsDots:[];
var dotDmg=Math.max(4,Math.round(baseAtk*(skill.artsDot.ratio||0.22)));
defUnit._artsDots.push({id:skill.id,dmg:dotDmg,turns:skill.artsDot.turns||2,sourceId:attacker.id});
}
var impType=(impSpec&&impSpec.type)||activeBuff.infuseElement;
var impAmt=(impSpec&&impSpec.amount)||activeBuff.infuseAmount||0;
if(impType&&impAmt>0&&defUnit.alive!==false){
if(V2&&typeof V2.applyImpairment==="function"){
var impRes=V2.applyImpairment(state,attacker,defUnit,impType,impAmt);
if(impRes&&impRes.bursted)bursted=true;
}else if(defUnit.impairment_gauge){
defUnit.impairment_gauge.type=impType;
defUnit.impairment_gauge.value=(defUnit.impairment_gauge.value||0)+impAmt;
if(defUnit.impairment_gauge.value>=100){
defUnit.impairment_gauge.value=0;
bursted=true;
}
}
}
};
var enemyListAll=(state&&(attacker.side==="enemy"?state.allies:state.enemies))||[];
var getAlivePool=function(){
var alive=enemyListAll.filter(function(u){return u&&u.alive!==false&&(u.hp==null||u.hp>0);});
if(alive.length===0&&target&&target.alive!==false&&(target.hp==null||target.hp>0))return[target];
return alive;
};
if(skill.channelStance&&skill.channelStance.mode==="hybrid_calcify"){
var hcs=skill.channelStance;
var hPool=getAlivePool();
for(var hi=0;hi<hPool.length;hi++){
var hUnit=hPool[hi];
var rawCalc=baseAtk*(hcs.mult||skill.mult||0.72)*rbMult*(enhBonus&&enhBonus.dmgMult?enhBonus.dmgMult:1);
var hcRes=applyDirectDamage(V2,state,attacker,hUnit,rawCalc,{
channel:channel,
armorPierce:armorPierce,
tpOnKill:skill.tpOnKill||0,
});
totalDmg+=(hcRes&&typeof hcRes.dealt==="number")?hcRes.dealt:0;
totalHits+=1;
var hId=hUnit.id||hUnit.name||("enemy_"+hi);
if(targetsHit.indexOf(hId)===-1)targetsHit.push(hId);
applyOnHitEffects(hUnit,(hcs.postureDmg||16),hcs.impairment||skill.impairment,false);
if(hcs.enemyDebuff&&hUnit.alive!==false){
if(V2&&typeof V2.applyCategorizedBuff==="function"){
V2.applyCategorizedBuff(hUnit,"debuff",hcs.enemyDebuff.category||"RES",hcs.enemyDebuff.value||0.25,hcs.enemyDebuff.turns||2);
}else{
hUnit.res=Math.max(0,Math.round((hUnit.res||0)*(1-(hcs.enemyDebuff.value||0.25))));
}
}
}
if((hcs.turns||3)>1){
attacker.activeChannel={
skillId:skill.id,
name:skill.nameEn||skill.name,
nameEn:skill.nameEn||skill.name,
mode:"hybrid_calcify",
turns:(hcs.turns||3)-1,
lockMainAction:hcs.lockMainAction!==false,
postCd:hcs.postCd||skill.cd||5,
channel:channel,
mult:hcs.mult||0.72,
postureDmg:hcs.postureDmg||16,
teamHealPct:hcs.teamHealPct||0.16,
cleanse:hcs.cleanse||18,
impairment:hcs.impairment||skill.impairment||null,
enemyDebuff:hcs.enemyDebuff||null,
};
channelStarted=true;
}
}else if(skill.channelStance){
var cs=skill.channelStance;
var cMin=cs.hitsMin||3;
var cMax=cs.hitsMax||5;
var cHits=cMin+Math.floor(Math.random()*(cMax-cMin+1));
var cMult=cs.mult||skill.mult||0.58;
var cPosture=Math.max(1,Math.round(((cs.postureDmg||10)+Math.round(effPostureBonus*0.35))*postureScale));
for(var ch=0;ch<cHits;ch++){
var pool=getAlivePool();
if(pool.length===0)break;
var rUnit=pool[Math.floor(Math.random()*pool.length)];
var rawCh=baseAtk*cMult*rbMult;
var chRes=applyDirectDamage(V2,state,attacker,rUnit,rawCh,{
channel:channel,
damageSplit:skill.damageSplit||null,
armorPierce:armorPierce,
tpOnKill:skill.tpOnKill||0,
});
totalDmg+=(chRes&&typeof chRes.dealt==="number")?chRes.dealt:0;
if(chRes&&chRes.tpRefunded>0)tpRefundedTotal+=chRes.tpRefunded;
totalHits+=1;
var rId=rUnit.id||rUnit.name||("enemy_"+ch);
if(targetsHit.indexOf(rId)===-1)targetsHit.push(rId);
applyOnHitEffects(rUnit,cPosture,cs.impairment||skill.impairment,false);
}
if((cs.turns||2)>1){
attacker.activeChannel={
skillId:skill.id,
name:skill.name,
nameEn:skill.nameEn||skill.name,
mode:"offense",
turns:(cs.turns||2)-1,
lockMainAction:!!cs.lockMainAction,
hitsMin:cMin,
hitsMax:cMax,
mult:cMult,
postureDmg:cs.postureDmg||10,
channel:channel,
damageSplit:skill.damageSplit?cloneObj(skill.damageSplit):null,
armorPierce:armorPierce,
markTurns:cs.markTurns||0,
armorShred:cs.armorShred?cloneObj(cs.armorShred):null,
enemyDebuff:cs.enemyDebuff?cloneObj(cs.enemyDebuff):null,
impairment:(cs.impairment||skill.impairment)?cloneObj(cs.impairment||skill.impairment):null,
};
channelStarted=true;
}
}else if(skill.randomTargets){
var perHitPosture=Math.max(3,Math.round((((skill.postureDmg||12)+effPostureBonus)/Math.max(1,effHits))*postureScale));
for(var rh=0;rh<effHits;rh++){
var rPool=getAlivePool();
if(rPool.length===0)break;
var rtUnit=rPool[Math.floor(Math.random()*rPool.length)];
var execMultR=(effExecute&&typeof rtUnit.hp==="number"&&typeof rtUnit.maxHp==="number"&&rtUnit.maxHp>0&&(rtUnit.hp/rtUnit.maxHp)<=effExecute.threshold)?(effExecute.dmgMult||1.25):1.0;
var rawR=baseAtk*skill.mult*rbMult*execMultR;
var rRes=applyDirectDamage(V2,state,attacker,rtUnit,rawR,{
channel:channel,
damageSplit:skill.damageSplit||null,
armorPierce:armorPierce,
tpOnKill:skill.tpOnKill||0,
});
totalDmg+=(rRes&&typeof rRes.dealt==="number")?rRes.dealt:0;
if(bonusArtsPct>0&&rtUnit.alive!==false&&(rtUnit.hp==null||rtUnit.hp>0)){
var aBonusR=applyDirectDamage(V2,state,attacker,rtUnit,rawR*bonusArtsPct,{channel:"ARTS_RES"});
totalDmg+=(aBonusR&&typeof aBonusR.dealt==="number")?aBonusR.dealt:0;
}
if(rRes&&rRes.tpRefunded>0)tpRefundedTotal+=rRes.tpRefunded;
totalHits+=1;
var rtId=rtUnit.id||rtUnit.name||("enemy_"+rh);
if(targetsHit.indexOf(rtId)===-1)targetsHit.push(rtId);
applyOnHitEffects(rtUnit,perHitPosture,skill.impairment,false);
}
}else{
var tList=selectTargets(state,attacker,target,skill,activeBuff);
for(var ti=0;ti<tList.length;ti++){
var defUnit=tList[ti];
if(!defUnit||defUnit.alive===false)continue;
var skillBypassFront=!!(skill.ignoreRowGuard||skill.ignoreFrontline||skill.spatial_phase||skill.pierceRows||activeBuff.pierceRows);
if(ti===0&&!skill.aoe&&!skillBypassFront&&!skill.ranged){
if(V2&&typeof V2.canTargetRow==="function"){
var canHit=V2.canTargetRow(state,attacker,defUnit,{ranged:!!skill.ranged,antiAir:!!skill.antiAir,ignoreFrontline:skillBypassFront});
if(canHit===false||(canHit&&canHit.ok===false)){
var rowTh2="ไม่สามารถโจมตีเป้าหมายแถวนี้ได้โดยตรง",rowEn2="Cannot directly strike a target in this row (frontline is blocking).";
return{ok:false,reason:"cannot_target_row",log:_tr(rowTh2,rowEn2),logTh:rowTh2,logEn:rowEn2};
}
}
}
var isExposed=!!(V2&&typeof V2.isUnitExposed==="function"&&V2.isUnitExposed(state,defUnit,{
ranged:!!skill.ranged,
ignoreFrontline:skillBypassFront
}));
var execMult=(effExecute&&typeof defUnit.hp==="number"&&typeof defUnit.maxHp==="number"&&defUnit.maxHp>0&&(defUnit.hp/defUnit.maxHp)<=effExecute.threshold)?(effExecute.dmgMult||1.25):1.0;
var targetDmg=0;
for(var h=0;h<effHits;h++){
var rawDmg=baseAtk*skill.mult*rbMult*execMult*(isExposed?1.15:1.0);
var dmgRes=applyDirectDamage(V2,state,attacker,defUnit,rawDmg,{
channel:channel,
damageSplit:skill.damageSplit||null,
armorPierce:armorPierce,
tpOnKill:skill.tpOnKill||0,
});
targetDmg+=(dmgRes&&typeof dmgRes.dealt==="number")?dmgRes.dealt:0;
if(bonusArtsPct>0&&defUnit.alive!==false&&(defUnit.hp==null||defUnit.hp>0)){
var aBonus=applyDirectDamage(V2,state,attacker,defUnit,rawDmg*bonusArtsPct,{channel:"ARTS_RES"});
targetDmg+=(aBonus&&typeof aBonus.dealt==="number")?aBonus.dealt:0;
}
if(dmgRes&&dmgRes.tpRefunded>0)tpRefundedTotal+=dmgRes.tpRefunded;
totalHits+=1;
}
totalDmg+=targetDmg;
targetsHit.push(defUnit.id||("enemy_"+ti));
var postureHit=(skill.postureDmg||0)+effPostureBonus;
if(postureHit>0&&postureScale!==1.0)postureHit=Math.max(1,Math.round(postureHit*postureScale));
if(isExposed&&postureHit>0)postureHit=Math.round(postureHit*1.25);
if(defUnit.markedTurns>0&&postureHit>0&&attacker.side!==defUnit.side)postureHit=Math.round(postureHit*1.25);
applyOnHitEffects(defUnit,postureHit,skill.impairment,true);
}
}
if(effLifesteal>0&&totalDmg>0&&typeof attacker.hp==="number"&&typeof attacker.maxHp==="number"){
var drain=Math.max(1,Math.round(totalDmg*effLifesteal));
var prevHp=attacker.hp;
attacker.hp=Math.min(attacker.maxHp,attacker.hp+drain);
healedTotal+=(attacker.hp-prevHp);
}
if(enhBonus&&target&&target.alive!==false&&(target.hp==null||target.hp>0)){
if(enhBonus.shatterTruePct>0&&totalDmg>0){
var shRes=applyDirectDamage(V2,state,attacker,target,Math.max(4,Math.round(totalDmg*enhBonus.shatterTruePct)),{channel:"TRUE"});
totalDmg+=(shRes&&typeof shRes.dealt==="number")?shRes.dealt:0;
}
if(enhBonus.extraHitMult>0&&target.alive!==false&&(target.hp==null||target.hp>0)){
var exRes=applyDirectDamage(V2,state,attacker,target,baseAtk*enhBonus.extraHitMult,{channel:channel,armorPierce:armorPierce});
totalDmg+=(exRes&&typeof exRes.dealt==="number")?exRes.dealt:0;
totalHits+=1;
}
}
if(skill.duelLock&&target&&target.alive!==false&&(target.hp==null||target.hp>0)){
duelLockResult=_applyDuelLockSafe(V2,state,attacker,target,skill.duelLock);
}
if(activeBuff.lifestealPct>0&&totalDmg>0&&typeof attacker.hp==="number"&&attacker.maxHp>0){
var lsAmt=Math.max(1,Math.round(totalDmg*activeBuff.lifestealPct));
var prevLs=attacker.hp;
attacker.hp=Math.min(attacker.maxHp,attacker.hp+lsAmt);
healedTotal+=(attacker.hp-prevLs);
}
if(effSelfHealPct>0&&typeof attacker.hp==="number"&&typeof attacker.maxHp==="number"&&attacker.maxHp>0){
var shAmt=Math.max(1,Math.round(attacker.maxHp*effSelfHealPct));
var prevSh=attacker.hp;
attacker.hp=Math.min(attacker.maxHp,attacker.hp+shAmt);
healedTotal+=(attacker.hp-prevSh);
}
}
var skDispName=skill.nameEn||skill.name;
var logTh;
var logEn;
if(revivedResult&&revivedResult.ok){
logTh=(attacker.name||"ผู้ปฏิบัติการ")+" ใช้ ["+skDispName+"] กู้ชีพเพื่อนร่วมทีมกลับสู่สนามรบ (HP "+revivedResult.hp+")";
logEn=(attacker.name||"Operator")+" used ["+skDispName+"] to revive a downed ally (HP "+revivedResult.hp+").";
}else if(skill.reviveHpPct){
logTh=(attacker.name||"ผู้ปฏิบัติการ")+" ใช้ ["+skDispName+"] ปฐมพยาบาลฉุกเฉิน (ฟื้นฟู "+healedTotal+" HP)";
logEn=(attacker.name||"Operator")+" used ["+skDispName+"] for emergency stabilization (+"+healedTotal+" HP).";
}else if(isSub){
logTh=(attacker.name||"ผู้ปฏิบัติการ")+" เปิดใช้ ["+skDispName+"] (Sub Action)";
logEn=(attacker.name||"Operator")+" activated ["+skDispName+"] (Sub Action).";
}else{
var shiftTh=rowShifted.length>0?(skill.rowShift==="back"?" (ซัดกระเด็นไปแนวหลัง)":" (ดึงมาแนวหน้า)"):"";
var shiftEn=rowShifted.length>0?(skill.rowShift==="back"?" (Knocked to Backline)":" (Pulled to Frontline)"):"";
var perkTh=weaponPerkTriggered?" [โบนัสตรงสายอาวุธ]":"";
var perkEn=weaponPerkTriggered?" [Weapon Synergy]":"";
var aPerkTh=artsPerkTriggered?" [เสริมอาร์ตส์]":"";
var aPerkEn=artsPerkTriggered?" [Arts Catalyst]":"";
var stunTh=stunnedTargets.length>0?" (มึนงง!)":"";
var stunEn=stunnedTargets.length>0?" (Stunned!)":"";
var chTh=channelStarted?" (เข้าสู่ท่าร่ายต่อเนื่อง)":"";
var chEn=channelStarted?" (Channeling Stance)":"";
var healTh=healedTotal>0?" (ฟื้นฟู +"+healedTotal+" HP)":"";
var healEn=healedTotal>0?" (+"+healedTotal+" HP)":"";
if(skill.channelStance&&skill.channelStance.mode==="support"){
logTh=(attacker.name||"ผู้ปฏิบัติการ")+" เปิดการบรรเลง ["+skDispName+"] ฟื้นฟูและเสริมพลังทั้งทีม"+healTh+chTh;
logEn=(attacker.name||"Operator")+" began ["+skDispName+"], restoring and empowering the entire squad"+healEn+chEn+".";
}else{
logTh=(attacker.name||"ผู้ปฏิบัติการ")+" ใช้ท่า ["+skDispName+"]"+perkTh+aPerkTh+" โจมตี "+totalHits+" ครั้งใส่ "+targetsHit.length+" เป้าหมาย สร้างความเสียหาย "+totalDmg+(rowBonusApplied?" (โบนัสแนวรบ)":"")+shiftTh+stunTh+healTh+chTh+(tpRefundedTotal>0?" (คืน +"+tpRefundedTotal+" TP)":"")+(bursted?" (Elemental Burst!)":"");
logEn=(attacker.name||"Operator")+" executed ["+skDispName+"]"+perkEn+aPerkEn+", landing "+totalHits+" hit(s) on "+targetsHit.length+" target(s) for "+totalDmg+" damage"+(rowBonusApplied?" (Row Bonus)":"")+shiftEn+stunEn+healEn+chEn+(tpRefundedTotal>0?" (+"+tpRefundedTotal+" TP)":"")+(bursted?" (Elemental Burst!)":".");
}
}
var finalBranchRes=_evaluateBranchResonance(checkEntity,skill,compat);
if(compat&&compat.tier==="degraded"){
logTh+=" — ท่วงท่าดูฝืนมือเล็กน้อยกับอาวุธที่ถืออยู่";
logEn+=" — the strike feels slightly awkward with the current weapon";
}else if(finalBranchRes&&finalBranchRes.triggered){
logTh+=" — จังหวะของสาย "+finalBranchRes.subclassName+" สอดประสานกับอาวุธอย่างสมบูรณ์!";
logEn+=" — "+finalBranchRes.subclassName+" form resonates seamlessly with the weapon!";
}
if(quickDrawResult){
if(quickDrawResult.action==="unsheath_offhand"){
logTh+=" [⚡ Quick Draw: ชักมือรอง]";
logEn+=" [⚡ Quick Draw: Off-Hand Drawn]";
}else if(quickDrawResult.action==="iaijutsu_draw"){
logTh+=" [⚡ Iaijutsu Ready]";
logEn+=" [⚡ Iaijutsu Ready]";
}
}
if(iaijutsuTriggered){
logTh+=" [⚡ Iaijutsu +12% DMG / +15% Pierce]";
logEn+=" [⚡ Iaijutsu +12% DMG / +15% Pierce]";
}
if(throwAction==="shield_throw"){
logTh+=" [🛡️ ปาโล่ 2 เทิร์น → ปลดล็อกจับสองมือ & Iaijutsu!]";
logEn+=" [🛡️ Shield Thrown (2t) → 2H Grip & Iaijutsu Unlocked!]";
}else if(throwAction==="harpoon_pull"){
logTh+=" [⚓ กระชากฉมวก & ตรึงเกราะ -15% DEF]";
logEn+=" [⚓ Harpoon Tether: Pulled & -15% DEF]";
}else if(throwAction==="anchor_drop"){
logTh+=" [⚓ ทิ้งสมอห้วงลึก: พุ่งชนแนวหน้า + บาเรีย]";
logEn+=" [⚓ Anchor Recall: Frontline Slam + Barrier]";
}
if(enhInfo&&enhInfo.enhanced){
logTh+=" [✦ ENHANCED: "+enhInfo.tagTh+"]";
logEn+=" [✦ ENHANCED: "+enhInfo.tagEn+"]";
}
if(duelLockResult&&duelLockResult.ok){
logTh+=" [⚔️ DUEL LOCK "+duelLockResult.turns+"t]";
logEn+=" [⚔️ DUEL LOCK "+duelLockResult.turns+"t]";
}
if(barrierGranted>0){
logTh+=" [🛡️ บาเรีย +"+barrierGranted+"]";
logEn+=" [🛡️ Barrier +"+barrierGranted+"]";
}
if(shieldChargesGranted>0){
logTh+=" [🛡️×"+shieldChargesGranted+"]";
logEn+=" [🛡️×"+shieldChargesGranted+"]";
}
if(summonedDummies.length>0){
logTh+=" [💣 วางหุ่นล่อ ×"+summonedDummies.length+"]";
logEn+=" [💣 Deployed Decoy ×"+summonedDummies.length+"]";
}
if(overchargeTriggered){
logTh+=" [★ OVERCHARGED]";
logEn+=" [★ OVERCHARGED]";
}
if(ammoShotInfo){
logTh+=" [🔫 กระสุน "+ammoShotInfo.loaded+"/"+ammoShotInfo.max+"]";
logEn+=" [🔫 Ammo "+ammoShotInfo.loaded+"/"+ammoShotInfo.max+"]";
}
if(defChargeConsumed>0){
logTh+=" [⚡ ปลดปล่อยชาร์จรับแรง ×"+defChargeConsumed+"]";
logEn+=" [⚡ Released Defensive Charge ×"+defChargeConsumed+"]";
}
if(loreRes){
logTh+=" [✦ "+loreRes.labelEn+"]";
logEn+=" [✦ "+loreRes.labelEn+"]";
}
if(state&&Array.isArray(state.log)){
state.log.push(_tr(logTh,logEn));
}
return{
ok:true,
skillId:skill.id,
isSub:isSub,
loreResonance:loreRes,
spatialProfile:spatialProfile,
compatTier:compat?compat.tier:"optimal",
compatDmgMult:compat?compat.dmgMult:1.0,
compatPostureMult:compat?compat.postureMult:1.0,
branchResonanceTriggered:!!(finalBranchRes&&finalBranchRes.triggered),
branchResonanceName:(finalBranchRes&&finalBranchRes.triggered)?finalBranchRes.subclassName:"",
matchedHand:compat?compat.matchedHand:null,
quickDrawResult:quickDrawResult,
iaijutsuTriggered:iaijutsuTriggered,
throwAction:throwAction,
dmg:totalDmg,
hits:totalHits,
targetsHit:targetsHit,
rowBonusApplied:rowBonusApplied,
rowShifted:rowShifted,
weaponPerkTriggered:weaponPerkTriggered,
artsPerkTriggered:artsPerkTriggered,
stunnedTargets:stunnedTargets,
channelStarted:channelStarted,
buffApplied:buffApplied,
categorizedBuffsApplied:categorizedBuffsApplied,
tpRegenApplied:tpRegenApplied,
revived:revivedResult,
tpRefunded:tpRefundedTotal,
healed:healedTotal,
cleansed:cleansedTotal,
recoil:selfRecoilDealt,
bursted:bursted,
tpSpent:tpCost,
cdSet:delayCd?0:(effCdSet||skill.cd||0),
delayCd:delayCd,
overchargeTriggered:overchargeTriggered,
ammoShotInfo:ammoShotInfo,
defChargeConsumed:defChargeConsumed,
enhanced:!!(enhInfo&&enhInfo.enhanced),
enhanceCategory:enhInfo?enhInfo.category:null,
enhanceTagTh:enhInfo?enhInfo.tagTh:"",
enhanceTagEn:enhInfo?enhInfo.tagEn:"",
barrierGranted:barrierGranted,
shieldChargesGranted:shieldChargesGranted,
duelLock:duelLockResult,
summonedDummies:summonedDummies,
transformBuffApplied:transformBuffApplied,
log:_tr(logTh,logEn),
logTh:logTh,
logEn:logEn,
};
}
function tickChannelStance(state,attacker){
if(!attacker||!attacker.activeChannel||attacker.activeChannel.turns<=0||attacker.alive===false||(typeof attacker.hp==="number"&&attacker.hp<=0)){
return{ok:false,reason:"no_active_channel"};
}
var V2=getV2Core();
var ch=attacker.activeChannel;
var activeBuff=getActiveBuffSummary(attacker);
if(ch.mode==="hybrid_calcify"){
var hcAllies=(state&&(attacker.side==="enemy"?state.enemies:state.allies))||[attacker];
var hcAliveAllies=hcAllies.filter(function(u){return u&&u.alive!==false&&!u.downed;});
var hcHealed=0;
for(var hai=0;hai<hcAliveAllies.length;hai++){
var hau=hcAliveAllies[hai];
if(ch.teamHealPct>0&&typeof hau.hp==="number"&&typeof hau.maxHp==="number"&&hau.maxHp>0){
var hhAmt=Math.max(1,Math.round(hau.maxHp*ch.teamHealPct*activeBuff.healBonus));
var hpPrev=hau.hp;
hau.hp=Math.min(hau.maxHp,hau.hp+hhAmt);
hcHealed+=(hau.hp-hpPrev);
}
if(ch.cleanse>0){
if(V2&&typeof V2.cleanseImpairment==="function")V2.cleanseImpairment(hau,ch.cleanse);
else if(hau.impairment_gauge&&typeof hau.impairment_gauge.value==="number")hau.impairment_gauge.value=Math.max(0,hau.impairment_gauge.value-ch.cleanse);
}
}
var hcEnemies=((state&&(attacker.side==="enemy"?state.allies:state.enemies))||[]).filter(function(u){return u&&u.alive!==false&&(u.hp==null||u.hp>0);});
var hcBaseAtk=(attacker.atk||50)*activeBuff.atkMult*activeBuff.artsBonus;
var hcDmg=0;
var hcHitIds=[];
var hcBursted=false;
for(var hei=0;hei<hcEnemies.length;hei++){
var heu=hcEnemies[hei];
var hdRes=applyDirectDamage(V2,state,attacker,heu,hcBaseAtk*(ch.mult||0.72),{channel:ch.channel||"ARTS_RES"});
hcDmg+=(hdRes&&typeof hdRes.dealt==="number")?hdRes.dealt:0;
hcHitIds.push(heu.id||heu.name||("enemy_"+hei));
if(ch.postureDmg>0&&typeof heu.posture==="number"&&heu.alive!==false){
heu.posture=Math.max(0,heu.posture-ch.postureDmg);
if(heu.posture===0&&typeof heu.staggeredTurns==="number")heu.staggeredTurns=Math.max(heu.staggeredTurns,1);
}
if(ch.impairment&&ch.impairment.type&&ch.impairment.amount>0&&heu.alive!==false){
if(V2&&typeof V2.applyImpairment==="function"){
var hcImp=V2.applyImpairment(state,attacker,heu,ch.impairment.type,ch.impairment.amount);
if(hcImp&&hcImp.bursted)hcBursted=true;
}
}
if(ch.enemyDebuff&&heu.alive!==false){
if(V2&&typeof V2.applyCategorizedBuff==="function"){
V2.applyCategorizedBuff(heu,"debuff",ch.enemyDebuff.category||"RES",ch.enemyDebuff.value||0.25,ch.enemyDebuff.turns||2);
}else{
heu.res=Math.max(0,Math.round((heu.res||0)*(1-(ch.enemyDebuff.value||0.25))));
}
}
}
ch.turns-=1;
var hcRem=Math.max(0,ch.turns);
var hcPostCd=0;
if(hcRem<=0){
attacker.activeChannel=null;
if(ch.postCd>0&&ch.skillId){
if(!attacker._skillCooldowns)attacker._skillCooldowns={};
attacker._skillCooldowns[ch.skillId]=Math.max(attacker._skillCooldowns[ch.skillId]||0,ch.postCd);
hcPostCd=ch.postCd;
}
}
return{
ok:true,
mode:"hybrid_calcify",
skillId:ch.skillId,
name:ch.name,
nameEn:ch.nameEn||ch.name,
hits:hcHitIds.length,
dmg:hcDmg,
healed:hcHealed,
alliesHealed:hcAliveAllies.map(function(u){return u.id;}),
targetsHit:hcHitIds,
remaining:hcRem,
postCdSet:hcPostCd,
bursted:hcBursted,
};
}
if(ch.mode==="support"){
var alliesList=(state&&(attacker.side==="enemy"?state.enemies:state.allies))||[attacker];
var aliveAllies=alliesList.filter(function(u){return u&&u.alive!==false&&!u.downed;});
var totalHealed=0;
for(var ai=0;ai<aliveAllies.length;ai++){
var au=aliveAllies[ai];
if(ch.teamHealPct>0&&typeof au.hp==="number"&&typeof au.maxHp==="number"&&au.maxHp>0){
var hAmt=Math.max(1,Math.round(au.maxHp*ch.teamHealPct*activeBuff.healBonus));
var pHp=au.hp;
au.hp=Math.min(au.maxHp,au.hp+hAmt);
totalHealed+=(au.hp-pHp);
}
if(ch.postureRestore>0&&typeof au.posture==="number"&&typeof au.postureMax==="number"){
au.posture=Math.min(au.postureMax,au.posture+ch.postureRestore);
}
if(ch.cleanse>0){
if(V2&&typeof V2.cleanseImpairment==="function")V2.cleanseImpairment(au,ch.cleanse);
else if(au.impairment_gauge&&typeof au.impairment_gauge.value==="number")au.impairment_gauge.value=Math.max(0,au.impairment_gauge.value-ch.cleanse);
}
}
ch.turns-=1;
var supRem=Math.max(0,ch.turns);
if(supRem<=0)attacker.activeChannel=null;
return{
ok:true,
mode:"support",
skillId:ch.skillId,
name:ch.name,
nameEn:ch.nameEn||ch.name,
hits:aliveAllies.length,
dmg:0,
healed:totalHealed,
targetsHit:aliveAllies.map(function(u){return u.id;}),
remaining:supRem,
bursted:false,
};
}
var baseAtk=(attacker.atk||50)*activeBuff.atkMult;
if(ch.channel==="ARTS_RES")baseAtk*=activeBuff.artsBonus;
else if(ch.channel==="HYBRID")baseAtk*=(1+(activeBuff.artsBonus-1)*0.5);
var enemyList=(state&&(attacker.side==="enemy"?state.allies:state.enemies))||[];
var cMin=ch.hitsMin||3;
var cMax=ch.hitsMax||5;
var hitsToFire=cMin+Math.floor(Math.random()*(cMax-cMin+1));
var totalDmg=0;
var hitsFired=0;
var targetsHit=[];
var bursted=false;
for(var i=0;i<hitsToFire;i++){
var alive=enemyList.filter(function(u){return u&&u.alive!==false&&(u.hp==null||u.hp>0);});
if(alive.length===0)break;
var defUnit=alive[Math.floor(Math.random()*alive.length)];
var rawDmg=baseAtk*(ch.mult||0.58);
var dmgRes=applyDirectDamage(V2,state,attacker,defUnit,rawDmg,{
channel:ch.channel||"ARTS_RES",
damageSplit:ch.damageSplit||null,
armorPierce:ch.armorPierce||0,
});
totalDmg+=(dmgRes&&typeof dmgRes.dealt==="number")?dmgRes.dealt:0;
hitsFired+=1;
var tId=defUnit.id||defUnit.name||("enemy_"+i);
if(targetsHit.indexOf(tId)===-1)targetsHit.push(tId);
if(ch.postureDmg>0&&typeof defUnit.posture==="number"&&defUnit.alive!==false){
defUnit.posture=Math.max(0,defUnit.posture-ch.postureDmg);
if(defUnit.posture===0&&typeof defUnit.staggeredTurns==="number"){
defUnit.staggeredTurns=Math.max(defUnit.staggeredTurns,1);
}
}
if(ch.markTurns>0&&defUnit.alive!==false){
defUnit.markedTurns=Math.max(defUnit.markedTurns||0,ch.markTurns);
}
if(ch.armorShred&&defUnit.alive!==false&&V2&&typeof V2.applyCategorizedBuff==="function"){
V2.applyCategorizedBuff(defUnit,"debuff","DEF",ch.armorShred.value||0.15,ch.armorShred.turns||2);
}
if(ch.enemyDebuff&&defUnit.alive!==false&&V2&&typeof V2.applyCategorizedBuff==="function"){
V2.applyCategorizedBuff(defUnit,"debuff",ch.enemyDebuff.category||"ATK",ch.enemyDebuff.value||0.25,ch.enemyDebuff.turns||2);
}
if(ch.impairment&&ch.impairment.type&&ch.impairment.amount>0&&defUnit.alive!==false){
if(V2&&typeof V2.applyImpairment==="function"){
var impRes=V2.applyImpairment(state,attacker,defUnit,ch.impairment.type,ch.impairment.amount);
if(impRes&&impRes.bursted)bursted=true;
}else if(defUnit.impairment_gauge){
defUnit.impairment_gauge.type=ch.impairment.type;
defUnit.impairment_gauge.value=(defUnit.impairment_gauge.value||0)+ch.impairment.amount;
if(defUnit.impairment_gauge.value>=100){
defUnit.impairment_gauge.value=0;
bursted=true;
}
}
}
}
ch.turns-=1;
var remaining=Math.max(0,ch.turns);
if(remaining<=0){
attacker.activeChannel=null;
}
return{
ok:true,
mode:"offense",
skillId:ch.skillId,
name:ch.name,
nameEn:ch.nameEn||ch.name,
hits:hitsFired,
dmg:totalDmg,
targetsHit:targetsHit,
remaining:remaining,
bursted:bursted,
};
}
function tickSkillCooldowns(unitOrP,steps,opts){
if(!unitOrP||typeof unitOrP!=="object")return{};
var n=typeof steps==="number"&&steps>0?steps:1;
opts=opts||{};
if(!unitOrP._skillCooldowns||typeof unitOrP._skillCooldowns!=="object"){
unitOrP._skillCooldowns={};
}
var cds=unitOrP._skillCooldowns;
var keys=Object.keys(cds);
for(var i=0;i<keys.length;i++){
var id=keys[i];
var def=getSkillDef(id);
if(opts.resetBase&&def&&(def.tier||1)<3){
delete cds[id];
continue;
}
if(opts.outOfCombat){
if(def&&(def.tier||1)<3){
delete cds[id];
continue;
}
}
cds[id]=Math.max(0,(cds[id]||0)-n);
if(cds[id]<=0)delete cds[id];
}
if(Array.isArray(unitOrP._activeSkillBuffs)){
if(opts.outOfCombat){
unitOrP._activeSkillBuffs=[];
}else{
var V2=getV2Core();
var nextBuffs=[];
for(var j=0;j<unitOrP._activeSkillBuffs.length;j++){
var b=unitOrP._activeSkillBuffs[j];
if(!b)continue;
if((typeof b.turns!=="number"||b.turns>0)&&unitOrP.alive!==false&&typeof unitOrP.hp==="number"&&unitOrP.hp>0&&typeof unitOrP.maxHp==="number"&&unitOrP.maxHp>0){
if(b.regenPct&&b.regenPct>0){
var rAmt=Math.max(1,Math.round(unitOrP.maxHp*b.regenPct*n));
unitOrP.hp=Math.min(unitOrP.maxHp,unitOrP.hp+rAmt);
}
if(b.regenCleanse&&b.regenCleanse>0){
if(V2&&typeof V2.cleanseImpairment==="function"){
V2.cleanseImpairment(unitOrP,b.regenCleanse*n);
}else if(unitOrP.impairment_gauge&&typeof unitOrP.impairment_gauge.value==="number"){
unitOrP.impairment_gauge.value=Math.max(0,unitOrP.impairment_gauge.value-b.regenCleanse*n);
}
}
}
if(typeof b.turns==="number"){
b.turns-=n;
if(b.turns>0)nextBuffs.push(b);
}else{
nextBuffs.push(b);
}
}
unitOrP._activeSkillBuffs=nextBuffs;
}
}
if(unitOrP._skillMech&&typeof unitOrP._skillMech==="object"){
var m=unitOrP._skillMech;
if(opts.outOfCombat){
unitOrP._skillMech=null;
}else{
m.castsThisTurn={};
m.autoFiredThisEnemyTurn=false;
m.braceReducedThisTurn=false;
m.passiveTurn=(m.passiveTurn||0)+n;
var eqIds=(Array.isArray(unitOrP._equippedSkillIds)&&unitOrP._equippedSkillIds.length)?unitOrP._equippedSkillIds:_getUnitEquippedSkillIds(unitOrP,opts.player||null);
var isCC=_isUnitCCd(unitOrP);
var V2Tick=getV2Core();
for(var q=0;q<eqIds.length;q++){
var sid=eqIds[q];
var sk=_resolveBaseSkillDef(sid);
if(!sk||!sk.mechType)continue;
if(sk.mechType==="multi_stock"&&sk.multiStock){
var ms=m.charges[sid];
if(!ms){
ms={current:sk.multiStock.startCharges||1,max:sk.multiStock.maxCharges||2,rechargeLeft:sk.multiStock.rechargeTurns||2,rechargeTurns:sk.multiStock.rechargeTurns||2};
m.charges[sid]=ms;
}
if(ms.current<ms.max){
ms.rechargeLeft-=n;
while(ms.rechargeLeft<=0&&ms.current<ms.max){
ms.current+=1;
ms.rechargeLeft+=(ms.rechargeTurns||2);
}
if(ms.current>=ms.max)ms.rechargeLeft=ms.rechargeTurns||2;
}
}else if(sk.mechType==="overcharge"&&sk.overcharge){
var cdNow=cds[sid]||0;
if(cdNow<=0&&!isCC){
var msOc=getSkillMechanicState(unitOrP,sid,opts.player||null);
var reqH=(msOc&&msOc.holdReq)||sk.overcharge.holdTurns||2;
m.overcharge[sid]=Math.min(reqH,(m.overcharge[sid]||0)+n);
}
}else if(sk.mechType==="passive"&&sk.passiveConfig&&unitOrP.alive!==false&&typeof unitOrP.hp==="number"&&unitOrP.hp>0&&unitOrP.maxHp>0){
var pc=sk.passiveConfig;
if(pc.regenPct>0){
unitOrP.hp=Math.min(unitOrP.maxHp,unitOrP.hp+Math.max(1,Math.round(unitOrP.maxHp*pc.regenPct*n)));
}
if(pc.cleanse>0){
if(V2Tick&&typeof V2Tick.cleanseImpairment==="function")V2Tick.cleanseImpairment(unitOrP,pc.cleanse*n);
else if(unitOrP.impairment_gauge&&typeof unitOrP.impairment_gauge.value==="number")unitOrP.impairment_gauge.value=Math.max(0,unitOrP.impairment_gauge.value-pc.cleanse*n);
}
if(pc.barrierInterval>0&&pc.barrierRatio>0&&(m.passiveTurn%pc.barrierInterval===0)){
var bVal=Math.max(8,Math.round(unitOrP.maxHp*pc.barrierRatio));
unitOrP.barrier=Math.max(unitOrP.barrier||0,bVal);
}
if(pc.autoRevealIntent&&opts.state&&Array.isArray(opts.state.enemies)){
for(var ei=0;ei<opts.state.enemies.length;ei++){
if(opts.state.enemies[ei])opts.state.enemies[ei].intentRevealed=true;
}
}
}else if(sk.mechType==="toggle"&&sk.toggleStance&&m.toggles[sid]&&unitOrP.alive!==false&&typeof unitOrP.hp==="number"&&unitOrP.hp>0&&unitOrP.maxHp>0){
var tc=sk.toggleStance;
if(tc.selfHealPct>0){
unitOrP.hp=Math.min(unitOrP.maxHp,unitOrP.hp+Math.max(1,Math.round(unitOrP.maxHp*tc.selfHealPct*n)));
}
if(tc.hpDrainPct>0){
var drainAmt=Math.max(1,Math.round(unitOrP.maxHp*tc.hpDrainPct*n));
unitOrP.hp=Math.max(1,unitOrP.hp-drainAmt);
}
}
}
}
}
return cds;
}
function grantAbyssalStarterSkills(P){
if(!P||typeof P!=="object")return{ok:false,granted:[],unequippedSealed:[],imprint:ABYSSAL_IMPRINTS.pure};
ensurePlayerSkills(P);
var imprint=detectAbyssalImprint(P);
P._abyssalImprint=imprint.id;
var unequippedSealed=[];
P._equippedSkills=P._equippedSkills.filter(function(id){
var def=getSkillDef(id);
if(def&&isSealedArtsSkill(def)){
unequippedSealed.push(id);
return false;
}
return true;
});
var starters=imprint.starters.slice();
var granted=[];
for(var i=0;i<starters.length;i++){
var sid=starters[i];
if(P._skillBook.indexOf(sid)===-1){
if(P._skillBook.length>=MAX_SKILL_BOOK){
var dropIdx=P._skillBook.findIndex(function(id){
var d=getSkillDef(id);
return d&&isSealedArtsSkill(d);
});
if(dropIdx===-1){
dropIdx=P._skillBook.findIndex(function(id){
var d=getSkillDef(id);
return!d||!d.abyssalOnly;
});
}
if(dropIdx!==-1){
var droppedId=P._skillBook.splice(dropIdx,1)[0];
var eqIdx=P._equippedSkills.indexOf(droppedId);
if(eqIdx!==-1)P._equippedSkills.splice(eqIdx,1);
}
}
if(P._skillBook.length<MAX_SKILL_BOOK){
P._skillBook.push(sid);
if(P._learnedSkillHistory.indexOf(sid)===-1){
P._learnedSkillHistory.push(sid);
}
granted.push(sid);
}
}
if(P._skillBook.indexOf(sid)!==-1&&P._equippedSkills.indexOf(sid)===-1){
if(P._equippedSkills.length<MAX_EQUIPPED_SKILLS){
P._equippedSkills.push(sid);
}else{
P._equippedSkills[MAX_EQUIPPED_SKILLS-1]=sid;
}
}
}
return{ok:true,granted:granted,unequippedSealed:unequippedSealed,imprint:imprint};
}
var LORE_8020_NAME_OVERRIDES={
sk_laevatain:"Sarkaz Ashen Greatsword",
sk_truesilver_slash:"Kjerag Silver-Gale Cleave",
sk_chixiao_unsheath:"Lungmen Sword-Draw: Twin Flash",
sk_bloodline_desecration:"Sarkaz Crimson Hemomancy",
sk_frost_nova_echo:"Tundra Cryo-Resonance",
sk_power_strike:"Heavy Cleave",
sk_swift_strike:"Rapid Flurry",
sk_def_up:"Brace Formation",
sk_healing_up:"Field Mend",
sk_tactical_chant:"Focused Invocation",
sk_arts_infuse:"Originium Edge",
sk_mental_focus:"Clear-Mind Attunement",
sk_quick_draw:"Quick Draw",
sk_assault_order:"Assault Order",
sk_tactical_banner:"Rally Banner",
sk_field_triage:"Field Triage",
sk_combat_stim:"Combat Stimulant",
sk_bulwark_taunt:"Bulwark Taunt",
sk_rousing_cadence:"Rousing Cadence",
sk_guard_counter:"Guard Counter",
sk_pinning_shot:"Pinning Shot",
sk_heavy_smash:"Heavy Smash",
sk_herbal_balm:"Herbal Balm",
sk_med_drone_pulse:"Med-Drone Pulse",
sk_vanguard_charge:"Vanguard Charge",
sk_field_resuscitation:"Field Resuscitation",
sk_blast_shells:"Concussive Shells",
sk_piercing_arrow:"Weakpoint Arrow",
sk_gravity_well:"Gravity Well",
sk_abyssal_surge:"Abyssal Pressure Surge",
sk_abyssal_regen:"Abyssal Bio-Regen",
sk_abyssal_resonance:"Hunter's Blood Resonance",
sk_abyssal_vortex:"Abyssal Maelstrom Lance",
sk_abyssal_undertow:"Abyssal Undertow",
sk_abyssal_undying:"Undying Abyssal Vessel",
sk_abyssal_harpoon:"Abyssal Ink Harpoon"
};
var CHANNELING_AURA_IDS={
sk_tactical_banner:true,
sk_calcification:true,
sk_rousing_cadence:true,
sk_cathedral_chorale:true
};
(function hydrateCombatV2Skills(){
var keys=Object.keys(SKILL_DEFS);
for(var i=0;i<keys.length;i++){
var id=keys[i];
var sk=SKILL_DEFS[id];
if(!sk)continue;
if(LORE_8020_NAME_OVERRIDES[id]){
sk.name=LORE_8020_NAME_OVERRIDES[id];
sk.nameEn=LORE_8020_NAME_OVERRIDES[id];
}
if(typeof sk.apCost!=="number"){
if(sk.actionType==="sub"){
sk.apCost=0;
if(typeof sk.bonusActionCost!=="number")sk.bonusActionCost=1;
}else{
var isHeavyMain=(sk.tier>=3)||(sk.aoe==="all_enemies")||((sk.mult||0)>=1.80);
sk.apCost=isHeavyMain?2:1;
}
}
if(typeof sk.staCost!=="number"){
var isPureArts=!!sk.isArtsOnly||(Array.isArray(sk.artsSchools)&&sk.artsSchools.length>0&&(!sk.weaponFamilies||!sk.weaponFamilies.length));
var isOrderCat=sk.category==="tactical"||sk.category==="medical";
if(isOrderCat){
sk.staCost=sk.actionType==="sub"?4:8;
}else if(isPureArts){
sk.staCost=sk.tier>=3?16:(sk.tier===2?10:5);
}else if(sk.actionType==="sub"){
sk.staCost=8;
}else if(sk.apCost>=2){
var isHeavyFam=Array.isArray(sk.weaponFamilies)&&sk.weaponFamilies.indexOf("wf_heavy_industrial")!==-1;
sk.staCost=isHeavyFam?36:28;
}else{
var isHeavyFam1=Array.isArray(sk.weaponFamilies)&&sk.weaponFamilies.indexOf("wf_heavy_industrial")!==-1;
sk.staCost=isHeavyFam1?22:15;
}
}
if(typeof sk.channelingNoAttack!=="boolean"){
sk.channelingNoAttack=!!(CHANNELING_AURA_IDS[id]||sk.channelTurns||sk.channelStance);
}
if(typeof sk.orderSlotEligible!=="boolean"){
var isSupport=sk.category==="tactical"||sk.category==="medical"||sk.target==="all_allies"||!!sk.teamBuff||(!!sk.buff&&!sk.mult);
sk.orderSlotEligible=isSupport;
}
if(sk.orderSlotEligible&&!sk.orderTier){
sk.orderTier=(sk.actionType==="sub"&&!sk.channelingNoAttack)?"quick":"command";
}
var cTags=Array.isArray(sk.classTags)?sk.classTags.slice():[];
var bTags=Array.isArray(sk.branchTags)?sk.branchTags.slice():[];
var addC=function(t){if(t&&cTags.indexOf(t)===-1)cTags.push(t);};
var addB=function(t){if(t&&bTags.indexOf(t)===-1)bTags.push(t);};
var wf=Array.isArray(sk.weaponFamilies)?sk.weaponFamilies:[];
var sc=Array.isArray(sk.artsSchools)?sk.artsSchools:[];
var hasWf=function(f){return wf.indexOf(f)!==-1;};
var hasSc=function(s){return sc.indexOf(s)!==-1;};
var isHealSk=!!(sk.healMult>0||sk.teamHealMult>0||sk.reviveHpPct>0||sk.category==="medical"||hasSc("arts_healing"));
var isPureArtsSk=!!(sk.isArtsOnly||(sc.length>0&&wf.length===0));
var isAoeSk=!!(sk.aoe==="all_enemies"||sk.aoe==="row"||sk.aoe==="adjacent"||sk.randomTargets);
var UNIVERSAL_IDS={
sk_power_strike:1,sk_swift_strike:1,sk_def_up:1,sk_quick_draw:1,
sk_mental_focus:1,sk_tactical_chant:1,sk_combat_stim:1,sk_herbal_balm:1,
sk_assault_order:1,sk_arts_infuse:1,sk_guard_counter:1,sk_vanguard_charge:1,
sk_abyssal_surge:1,sk_abyssal_regen:1,sk_abyssal_resonance:1
};
if(UNIVERSAL_IDS[id])addC("universal");
if(hasWf("wf_polearms")){addC("vanguard");addC("guard");addC("defender");}
if(hasWf("wf_blades")){addC("guard");addC("vanguard");}
if(hasWf("wf_heavy_industrial")){addC("guard");addC("defender");}
if(hasWf("wf_martial")){addC("guard");addC("specialist");}
if(hasWf("wf_shields")){addC("defender");}
if(hasWf("wf_dual_daggers")){addC("specialist");addC("vanguard");addC("guard");}
if(hasWf("wf_bows")||hasWf("wf_firearms_explosives")){addC("sniper");}
if(hasWf("wf_firearms_explosives")&&hasWf("wf_blades")){addC("specialist");addC("guard");}
if(hasWf("wf_catalysts_tech")){addC("caster");addC("supporter");if(isHealSk)addC("medic");}
if(hasWf("wf_instruments")){addC("supporter");if(sk.mult>0)addC("caster");}
if(isHealSk){addC("medic");if(hasWf("wf_shields")||sk.teamBuff)addC("defender");if(hasWf("wf_instruments"))addC("supporter");}
if(sk.category==="tactical"){addC("vanguard");addC("supporter");if(sk.taunt||sk.buff)addC("defender");}
if(isPureArtsSk){
if(isHealSk)addC("medic");
if(sk.mult>0||hasSc("arts_elemental")||hasSc("arts_witchcraft"))addC("caster");
if(hasSc("arts_empathic")||hasSc("arts_acoustic")||hasSc("arts_gravity")||hasSc("arts_spatial")||hasSc("arts_chrono")||sk.enemyDebuff||sk.teamBuff)addC("supporter");
if(hasSc("arts_spatial")||hasSc("arts_shadow")||hasSc("arts_chrono")||sk.rowShift)addC("specialist");
}
if(sk.abyssalOnly){addC("guard");addC("specialist");addC("defender");addC("vanguard");}
if(sk.category==="duelist"){addC("guard");addC("defender");}
if(sk.rowShift){addC("specialist");}
if(cTags.length===0){addC("guard");addC("universal");}
if(isAoeSk){addB("aoe");if(hasWf("wf_blades")||hasWf("wf_heavy_industrial")||hasWf("wf_polearms")||hasWf("wf_martial"))addB("cleave");}
if((sk.postureDmg||0)>=20||hasWf("wf_heavy_industrial")){addB("heavy_posture");}
if(hasWf("wf_heavy_industrial")){addB("heavy_2h");addB("centurion");addB("crusher");addB("earthshaker");}
if((sk.hits||1)>=2||sk.randomTargets){addB("multi_hit");}
if(sk.execute||(sk.mult||0)>=2.1){addB("execute");if(!isAoeSk)addB("single_target");if(sk.tier>=2)addB("burst");}
if((sk.armorPierce||0)>0||sk.pierceRows||sk.ignoreFrontline){addB("pierce");}
if((sk.lifesteal||0)>0||(sk.selfHealPct||0)>0){addB("lifesteal");}
if((sk.lowHpBonusMult||0)>0){addB("low_hp");addB("soloblade");}
if(sk.antiAir||hasWf("wf_bows")){addB("anti_air");}
if(sk.ranged&&(hasWf("wf_blades")||hasWf("wf_polearms")||hasWf("wf_dual_daggers"))){addB("ranged_melee");addB("lord");}
if(sk.ranged&&hasWf("wf_shields")){addB("ranged_def");addB("sentry");addB("fortress");}
if(id==="sk_guard_counter"||id==="sk_phalanx_impale"||id==="sk_glass_aegis"||id==="sk_pinning_shot"||id==="sk_bayonet_breach"||id==="sk_blast_shells"){
addB("ranged_def");addB("sentry");
}
if((sk.channel==="ARTS_RES"||sk.channel==="HYBRID")&&(hasWf("wf_blades")||hasWf("wf_polearms")||hasWf("wf_heavy_industrial")||hasWf("wf_shields")||hasWf("wf_martial"))){
addB("arts_melee");addB("arts_fighter");addB("arts_protector");
}
if(sk.channel==="ARTS_RES"||isPureArtsSk){
if(isAoeSk)addB("arts_aoe");else addB("arts_st");
}
if(hasSc("arts_elemental")){addB("elemental");}
if(sk.impairment||hasSc("arts_witchcraft")||hasSc("arts_transmute")){addB("impairment");addB("primal");}
if(sk.healMult>0||sk.reviveHpPct>0||hasSc("arts_healing")||sk.category==="medical"){addB("heal");}
if(sk.teamHealMult>0){addB("team_heal");addB("heal");}
if(sk.cleanse||sk.category==="medical"){addB("cleanse");}
if(sk.barrier||sk.shieldCharges||hasWf("wf_shields")||(sk.buff&&(sk.buff.defMult>1||sk.buff.damageReduction>0))){addB("barrier");}
if(sk.taunt||id==="sk_bulwark_taunt"||id==="sk_def_up"||id==="sk_iron_bastion"||id==="sk_monolith_bastion"){addB("taunt");addB("frontline");}
if(sk.teamBuff||sk.target==="all_allies"||id==="sk_assault_order"||id==="sk_tactical_banner"){addB("team_buff");addB("support_melee");}
if(sk.channelStance||sk.channelingNoAttack){addB("channel");}
if((sk.tpGain||0)>0||sk.tpRegen||id==="sk_tactical_banner"||id==="sk_vanguard_charge"||id==="sk_quick_draw"){addB("tp_gen");}
if((sk.tpOnKill||0)>0||id==="sk_vanguard_charge"||id==="sk_swift_strike"){addB("tp_kill");}
if(sk.rowShift){addB("row_shift");addB("control");}
if((sk.stunChance||0)>0||sk.bind||hasSc("arts_gravity")||hasSc("arts_chrono")||hasSc("arts_spatial")){addB("control");addB("slow");addB("bind");}
if(sk.enemyDebuff||sk.armorShred||sk.resShred||hasSc("arts_witchcraft")){addB("debuff");addB("shred");if(sk.channel==="ARTS_RES"||isPureArtsSk||hasSc("arts_witchcraft"))addB("res_shred");}
if((sk.markTurns||0)>0||sk.category==="tactical"){addB("mark");addB("tactical");}
if(hasWf("wf_martial")){addB("martial");addB("fighter");}
if(hasWf("wf_dual_daggers")||hasSc("arts_shadow")||sk.spatial_phase){addB("stealth");addB("crit");}
if(hasWf("wf_bows")||hasWf("wf_blades")||(sk.critBonus||0)>0){addB("crit");}
if(hasWf("wf_firearms_explosives")){addB("ammo");addB("ranged");}
if(hasWf("wf_bows")){addB("ranged");}
if(sk.duelLock||sk.category==="duelist"){addB("duelist");addB("single_target");}
if(sk.summon||sk.decoy||id==="sk_med_drone_pulse"||id==="sk_tactical_banner"||id==="sk_assault_order"||id==="sk_combat_stim"){addB("summon");addB("device");}
if((sk.tpCost||0)>=4&&sk.tier>=2){addB("tp_burn");}
if(hasWf("wf_instruments")){addB("bard");addB("team_buff");}
if(bTags.length===0)addB("single_target");
sk.classTags=cTags;
sk.branchTags=bTags;
}
})();
function getSkillCombatV2Costs(skillId){
var sk=SKILL_DEFS[skillId];
if(!sk)return null;
return{
id:sk.id,
apCost:sk.apCost||0,
bonusActionCost:sk.bonusActionCost||0,
staCost:sk.staCost||0,
tpCost:sk.tpCost||0,
orderSlotEligible:!!sk.orderSlotEligible,
orderTier:sk.orderTier||null,
channelingNoAttack:!!sk.channelingNoAttack
};
}
function getTacticalOrderPool(P){
var learned=(P&&Array.isArray(P._skillBook))?P._skillBook
:(P&&P._skills&&Array.isArray(P._skills.learned))?P._skills.learned
:Object.keys(SKILL_DEFS);
var quick=[];
var command=[];
var seen={};
for(var i=0;i<learned.length;i++){
var sk=SKILL_DEFS[learned[i]];
if(!sk||!sk.orderSlotEligible||seen[sk.id])continue;
seen[sk.id]=true;
if(sk.orderTier==="quick")quick.push(sk);
else command.push(sk);
}
var acqPassives=(P&&P.passivesV3&&Array.isArray(P.passivesV3.acquired))?P.passivesV3.acquired:[];
var ordKeys=Object.keys(PASSIVE_TACTICAL_ORDERS);
for(var j=0;j<ordKeys.length;j++){
var ord=PASSIVE_TACTICAL_ORDERS[ordKeys[j]];
if(!ord||seen[ord.id])continue;
if(!P||!ord.passiveUnlockedBy||acqPassives.indexOf(ord.passiveUnlockedBy)!==-1){
seen[ord.id]=true;
if(ord.orderTier==="quick")quick.push(ord);
else command.push(ord);
}
}
return{quick:quick,command:command,all:quick.concat(command)};
}
var SPATIAL_DEFAULTS={
shape:"single",
range:145,
radius:0,
length:0,
halfAngle:0,
halfWidth:0,
origin:"target",
projType:"melee",
leap:false,
leapRange:0,
ignoreBodyBlock:false
};
function makeSpatial(spec){
return{
shape:spec.shape||SPATIAL_DEFAULTS.shape,
range:typeof spec.range==="number"?spec.range:SPATIAL_DEFAULTS.range,
radius:typeof spec.radius==="number"?spec.radius:0,
length:typeof spec.length==="number"?spec.length:0,
halfAngle:typeof spec.halfAngle==="number"?spec.halfAngle:0,
halfWidth:typeof spec.halfWidth==="number"?spec.halfWidth:0,
origin:spec.origin||(spec.shape==="cone"||spec.shape==="rect"||spec.shape==="self_aura"?"caster":"target"),
projType:spec.projType||"melee",
leap:!!spec.leap,
leapRange:typeof spec.leapRange==="number"?spec.leapRange:(spec.leap?(spec.range||195):0),
ignoreBodyBlock:typeof spec.ignoreBodyBlock==="boolean"
?spec.ignoreBodyBlock
:(spec.projType==="arts_indirect"||spec.projType==="lobbed"||spec.projType==="pierce")
};
}
var SKILL_SPATIAL_ROSTER={
sk_power_strike:{shape:"cone",range:145,length:175,halfAngle:0.52,origin:"caster",projType:"melee"},
sk_tactical_chant:{shape:"single",range:265,origin:"target",projType:"arts_indirect"},
sk_swift_strike:{shape:"single",range:140,origin:"target",projType:"melee"},
sk_def_up:{shape:"self_aura",range:0,radius:120,origin:"caster",projType:"none"},
sk_healing_up:{shape:"single",range:265,origin:"target",projType:"arts_indirect"},
sk_arts_infuse:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_quick_draw:{shape:"single",range:160,origin:"target",projType:"melee"},
sk_assault_order:{shape:"self_aura",range:0,radius:150,origin:"caster",projType:"none"},
sk_guard_counter:{shape:"cone",range:145,length:165,halfAngle:0.52,origin:"caster",projType:"melee"},
sk_pinning_shot:{shape:"single",range:285,origin:"target",projType:"direct"},
sk_mental_focus:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_heavy_smash:{shape:"circle",range:145,radius:90,origin:"target",projType:"melee"},
sk_herbal_balm:{shape:"single",range:250,origin:"target",projType:"arts_indirect"},
sk_field_triage:{shape:"single",range:265,origin:"target",projType:"arts_indirect"},
sk_med_drone_pulse:{shape:"circle",range:260,radius:115,origin:"target",projType:"lobbed"},
sk_combat_stim:{shape:"single",range:245,origin:"target",projType:"arts_indirect"},
sk_vanguard_charge:{shape:"single",range:190,origin:"target",projType:"melee",leap:true,leapRange:190},
sk_tactical_banner:{shape:"self_aura",range:0,radius:140,origin:"caster",projType:"none"},
sk_field_resuscitation:{shape:"single",range:185,origin:"target",projType:"arts_indirect"},
sk_bulwark_taunt:{shape:"self_aura",range:0,radius:140,origin:"caster",projType:"none"},
sk_rousing_cadence:{shape:"self_aura",range:0,radius:160,origin:"caster",projType:"none"},
sk_blast_shells:{shape:"circle",range:285,radius:90,origin:"target",projType:"lobbed"},
sk_piercing_arrow:{shape:"rect",range:310,length:310,halfWidth:16,origin:"caster",projType:"pierce"},
sk_gravity_well:{shape:"circle",range:265,radius:125,origin:"target",projType:"arts_indirect"},
sk_crag_splitter:{shape:"self_aura",range:0,radius:125,origin:"caster",projType:"melee"},
sk_calcification:{shape:"self_aura",range:0,radius:145,origin:"caster",projType:"arts_indirect"},
sk_destreza:{shape:"single",range:235,origin:"target",projType:"direct"},
sk_volcano:{shape:"self_aura",range:0,radius:145,origin:"caster",projType:"arts_indirect"},
sk_overloading_mode:{shape:"single",range:295,origin:"target",projType:"direct"},
sk_chixiao_unsheath:{shape:"cone",range:185,length:195,halfAngle:0.54,origin:"caster",projType:"melee"},
sk_phase_ambush:{shape:"single",range:220,origin:"target",projType:"melee",leap:true,leapRange:220},
sk_glass_aegis:{shape:"self_aura",range:0,radius:140,origin:"caster",projType:"none"},
sk_rail_lance:{shape:"rect",range:245,length:245,halfWidth:26,origin:"caster",projType:"pierce"},
sk_frost_nova_echo:{shape:"circle",range:270,radius:140,origin:"target",projType:"arts_indirect"},
sk_neural_static:{shape:"circle",range:270,radius:135,origin:"target",projType:"arts_indirect"},
sk_radiant_lance:{shape:"rect",range:250,length:250,halfWidth:28,origin:"caster",projType:"pierce"},
sk_gale_volley:{shape:"cone",range:290,length:240,halfAngle:0.56,origin:"caster",projType:"lobbed"},
sk_synaptic_palm:{shape:"single",range:135,origin:"target",projType:"melee"},
sk_bio_flame_ward:{shape:"circle",range:260,radius:125,origin:"target",projType:"arts_indirect"},
sk_sanguine_reap:{shape:"cone",range:180,length:190,halfAngle:0.56,origin:"caster",projType:"melee"},
sk_boreal_snare:{shape:"circle",range:290,radius:105,origin:"target",projType:"lobbed"},
sk_phantom_chorus:{shape:"self_aura",range:0,radius:165,origin:"caster",projType:"arts_indirect"},
sk_gravity_collapse:{shape:"circle",range:265,radius:140,origin:"target",projType:"arts_indirect"},
sk_pyro_detonator:{shape:"circle",range:275,radius:125,origin:"target",projType:"lobbed"},
sk_chrono_stillness:{shape:"single",range:245,origin:"target",projType:"arts_indirect"},
sk_hydro_jet:{shape:"rect",range:320,length:320,halfWidth:34,origin:"caster",projType:"pierce"},
sk_kinetic_rebound:{shape:"self_aura",range:0,radius:135,origin:"caster",projType:"melee"},
sk_prescient_gaze:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_banshee_curse:{shape:"single",range:275,origin:"target",projType:"arts_indirect"},
sk_gargoyle_bulwark:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_djall_nightmare:{shape:"single",range:250,origin:"target",projType:"arts_indirect"},
sk_shadow_fang:{shape:"single",range:210,origin:"target",projType:"melee",leap:true,leapRange:195},
sk_return_to_silence:{shape:"cone",range:185,length:200,halfAngle:0.58,origin:"caster",projType:"melee"},
sk_fortress_breaker:{shape:"cone",range:160,length:185,halfAngle:0.54,origin:"caster",projType:"melee"},
sk_skirmisher_volley:{shape:"cone",range:240,length:225,halfAngle:0.54,origin:"caster",projType:"direct"},
sk_twin_fang_flurry:{shape:"single",range:140,origin:"target",projType:"melee"},
sk_bayonet_breach:{shape:"cone",range:215,length:215,halfAngle:0.52,origin:"caster",projType:"direct"},
sk_phalanx_impale:{shape:"rect",range:215,length:215,halfWidth:24,origin:"caster",projType:"pierce"},
sk_pyro_cyclone:{shape:"circle",range:270,radius:135,origin:"target",projType:"arts_indirect"},
sk_cryo_arc:{shape:"cone",range:265,length:235,halfAngle:0.56,origin:"caster",projType:"arts_indirect"},
sk_event_horizon:{shape:"circle",range:275,radius:145,origin:"target",projType:"arts_indirect"},
sk_sanguine_hex:{shape:"circle",range:270,radius:135,origin:"target",projType:"arts_indirect"},
sk_laevatain:{shape:"cone",range:265,length:265,halfAngle:0.66,origin:"caster",projType:"arts_indirect"},
sk_molten_giant:{shape:"self_aura",range:0,radius:145,origin:"caster",projType:"none"},
sk_truesilver_slash:{shape:"cone",range:285,length:285,halfAngle:0.68,origin:"caster",projType:"pierce"},
sk_bloodline_desecration:{shape:"circle",range:275,radius:150,origin:"target",projType:"arts_indirect"},
sk_wolf_pack:{shape:"self_aura",range:215,radius:145,origin:"caster",projType:"melee",leap:true,leapRange:215},
sk_banshee_elegy:{shape:"circle",range:285,radius:170,origin:"target",projType:"arts_indirect"},
sk_twilight_flame:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_abyssal_tide:{shape:"cone",range:260,length:260,halfAngle:0.64,origin:"caster",projType:"pierce"},
sk_celestial_aegis:{shape:"self_aura",range:0,radius:180,origin:"caster",projType:"none"},
sk_glacial_execution:{shape:"circle",range:280,radius:150,origin:"target",projType:"arts_indirect"},
sk_storm_railgun:{shape:"rect",range:350,length:350,halfWidth:38,origin:"caster",projType:"pierce"},
sk_crimson_waltz:{shape:"single",range:215,origin:"target",projType:"melee",leap:true,leapRange:215},
sk_ashen_judgement:{shape:"circle",range:200,radius:130,origin:"target",projType:"melee",leap:true,leapRange:200},
sk_solar_cataclysm:{shape:"circle",range:285,radius:170,origin:"target",projType:"arts_indirect"},
sk_corrosive_deluge:{shape:"circle",range:280,radius:150,origin:"target",projType:"lobbed"},
sk_chrono_sever:{shape:"single",range:225,origin:"target",projType:"melee",leap:true,leapRange:225},
sk_iron_bastion:{shape:"self_aura",range:0,radius:145,origin:"caster",projType:"melee"},
sk_dragon_cleave:{shape:"cone",range:245,length:245,halfAngle:0.62,origin:"caster",projType:"melee",leap:true,leapRange:195},
sk_horizon_barrage:{shape:"circle",range:340,radius:160,origin:"target",projType:"lobbed"},
sk_cataclysm_salvo:{shape:"circle",range:325,radius:155,origin:"target",projType:"lobbed"},
sk_spire_symphony:{shape:"self_aura",range:0,radius:195,origin:"caster",projType:"arts_indirect"},
sk_singularity_crush:{shape:"circle",range:285,radius:160,origin:"target",projType:"arts_indirect"},
sk_eclipse_requiem:{shape:"single",range:240,origin:"target",projType:"melee",leap:true,leapRange:240},
sk_mountain_shatter:{shape:"rect",range:215,length:215,halfWidth:32,origin:"caster",projType:"pierce"},
sk_maelstrom_deluge:{shape:"circle",range:295,radius:160,origin:"target",projType:"lobbed"},
sk_monolith_bastion:{shape:"self_aura",range:0,radius:155,origin:"caster",projType:"none"},
sk_abyssal_surge:{shape:"single",range:165,origin:"target",projType:"melee"},
sk_abyssal_regen:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_abyssal_resonance:{shape:"self_aura",range:0,radius:165,origin:"caster",projType:"none"},
sk_abyssal_vortex:{shape:"rect",range:235,length:235,halfWidth:28,origin:"caster",projType:"pierce"},
sk_abyssal_undertow:{shape:"circle",range:215,radius:110,origin:"target",projType:"arts_indirect"},
sk_abyssal_undying:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_abyssal_harpoon:{shape:"single",range:235,origin:"target",projType:"direct"},
sk_hoshiguma_shield_throw:{shape:"rect",range:230,length:230,halfWidth:28,origin:"caster",projType:"pierce"},
sk_abyssal_anchor_drop:{shape:"circle",range:220,radius:115,origin:"target",projType:"lobbed"},
sk_abyssal_blood_frenzy:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_abyssal_hydro_crush:{shape:"circle",range:225,radius:145,origin:"target",projType:"arts_indirect"},
sk_abyssal_tidal_elegy:{shape:"cone",range:285,length:285,halfAngle:0.68,origin:"caster",projType:"pierce"},
sk_abyssal_leviathan_hunt:{shape:"single",range:225,origin:"target",projType:"melee",leap:true,leapRange:225},
sk_blazing_sun_duel:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_wave_leaping_strike:{shape:"circle",range:230,radius:110,origin:"target",projType:"melee",leap:true,leapRange:230},
sk_decoy_mine:{shape:"circle",range:245,radius:95,origin:"target",projType:"lobbed"},
sk_tempest_barrage:{shape:"cone",range:280,length:220,halfAngle:0.52,origin:"caster",projType:"direct"},
sk_saintly_benediction:{shape:"self_aura",range:0,radius:195,origin:"caster",projType:"arts_indirect"},
sk_overclocked_triage:{shape:"circle",range:275,radius:165,origin:"target",projType:"arts_indirect"},
sk_vanguard_clarion:{shape:"self_aura",range:0,radius:185,origin:"caster",projType:"none"},
sk_fortress_command:{shape:"self_aura",range:0,radius:190,origin:"caster",projType:"none"},
sk_deadeye_requiem:{shape:"single",range:360,origin:"target",projType:"direct",ignoreBodyBlock:true},
sk_ballistic_annihilation:{shape:"cone",range:315,length:280,halfAngle:0.60,origin:"caster",projType:"direct"},
sk_crescendo_finale:{shape:"circle",range:285,radius:155,origin:"target",projType:"arts_indirect"},
sk_iron_body_brace:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_yanese_palm_break:{shape:"cone",range:155,length:175,halfAngle:0.52,origin:"caster",projType:"melee"},
sk_mountain_breaker_combo:{shape:"cone",range:175,length:195,halfAngle:0.56,origin:"caster",projType:"melee"},
sk_spire_overture:{shape:"self_aura",range:0,radius:170,origin:"caster",projType:"arts_indirect"},
sk_dissonant_requiem:{shape:"circle",range:270,radius:135,origin:"target",projType:"arts_indirect"},
sk_cathedral_chorale:{shape:"self_aura",range:0,radius:195,origin:"caster",projType:"arts_indirect"},
sk_hydraulic_push:{shape:"cone",range:185,length:195,halfAngle:0.58,origin:"caster",projType:"melee"},
sk_winch_hook:{shape:"rect",range:235,length:235,halfWidth:24,origin:"caster",projType:"direct"},
sk_vanguard_decoy_drop:{shape:"circle",range:220,radius:110,origin:"target",projType:"lobbed",leap:true,leapRange:220},
sk_umbral_snare_whip:{shape:"cone",range:215,length:220,halfAngle:0.58,origin:"caster",projType:"melee"},
sk_chimera_true_flux:{shape:"single",range:285,origin:"target",projType:"arts_indirect"},
sk_unstable_plasma:{shape:"single",range:265,origin:"target",projType:"arts_indirect"},
sk_thermite_breach:{shape:"single",range:175,origin:"target",projType:"melee"},
sk_hannya_thorns:{shape:"self_aura",range:0,radius:0,origin:"caster",projType:"none"},
sk_crescent_moon_arc:{shape:"cone",range:205,length:215,halfAngle:0.58,origin:"caster",projType:"pierce"},
sk_karlan_deterrent:{shape:"circle",range:270,radius:125,origin:"target",projType:"arts_indirect"},
sk_rhine_thermal_lane:{shape:"rect",range:310,length:310,halfWidth:42,origin:"caster",projType:"pierce"},
sk_anura_venom_volley:{shape:"single",range:295,origin:"target",projType:"direct"}
};
(function hydrateSkillSpatialProfiles(){
var ids=Object.keys(SKILL_DEFS);
for(var i=0;i<ids.length;i++){
var id=ids[i];
var def=SKILL_DEFS[id];
if(!def)continue;
var spec=SKILL_SPATIAL_ROSTER[id];
def.spatial=makeSpatial(spec||{
shape:def.aoe==="all_enemies"?"circle":"single",
range:def.category==="arts"||def.category==="medical"?265:145,
radius:def.aoe==="all_enemies"?130:0,
projType:def.category==="arts"||def.category==="medical"?"arts_indirect":"melee"
});
}
})();
var WEAPON_SPATIAL_BY_ID={
wp_stiletto:{meleeDelta:-25,angleDelta:-0.04,leapDelta:15},
wp_gauntlet:{meleeDelta:-25,angleDelta:-0.04,leapDelta:15},
wp_buckler:{meleeDelta:-20,angleDelta:-0.02,leapDelta:10},
wp_twin_blades:{meleeDelta:-18,angleDelta:-0.02,leapDelta:15},
wp_blade:{meleeDelta:0},
wp_katana:{meleeDelta:5},
wp_shield:{meleeDelta:0},
wp_tactical_shield:{meleeDelta:0},
wp_lance:{meleeDelta:30,angleDelta:-0.02,leapDelta:-10},
wp_scythe:{meleeDelta:25,angleDelta:0.06,leapDelta:-10},
wp_greataxe:{meleeDelta:25,angleDelta:0.06,leapDelta:-15},
wp_chainsaw:{meleeDelta:20,angleDelta:0.04,leapDelta:-15},
wp_piledriver:{meleeDelta:20,angleDelta:0.04,leapDelta:-15},
wp_aegir_alloy:{meleeDelta:28,angleDelta:0.05,leapDelta:-10},
wp_whip:{meleeDelta:35,angleDelta:0.04},
wp_tactical_gun:{rangedDelta:-30,leapDelta:10},
wp_patron_gun:{rangedDelta:-25,leapDelta:10},
wp_alch_flask:{rangedDelta:-30},
wp_explosive:{rangedDelta:-25},
wp_xbow:{rangedDelta:0},
wp_longbow:{rangedDelta:35},
wp_heavy_xbow:{rangedDelta:30,leapDelta:-10},
wp_apostolic_gun:{rangedDelta:40,leapDelta:-10},
wp_tech_cannon:{rangedDelta:45,leapDelta:-15},
wp_shield_cannon:{rangedDelta:25,leapDelta:-15},
wp_staff:{artsDelta:15},
wp_drone:{artsDelta:15},
wp_instrument:{auraDelta:15}
};
var WEAPON_SPATIAL_BY_FAMILY={
wf_dual_daggers:{meleeDelta:-22,angleDelta:-0.03,leapDelta:15},
wf_martial:{meleeDelta:-22,angleDelta:-0.04,leapDelta:15},
wf_blades:{meleeDelta:0},
wf_shields:{meleeDelta:0},
wf_polearms:{meleeDelta:25,angleDelta:0.03,leapDelta:-10},
wf_heavy_industrial:{meleeDelta:22,angleDelta:0.05,leapDelta:-15},
wf_bows:{rangedDelta:15},
wf_firearms_explosives:{rangedDelta:10},
wf_catalysts_tech:{artsDelta:15},
wf_instruments:{auraDelta:15}
};
function getWeaponSpatialMod(unit,playerRef){
var wid=(unit&&unit.weaponId)||(playerRef&&playerRef.weaponId)||"";
if(wid&&WEAPON_SPATIAL_BY_ID[wid])return WEAPON_SPATIAL_BY_ID[wid];
var wf=(unit&&unit.weaponFamily)||(playerRef?getPlayerWeaponFamily(playerRef):"");
if(wf&&WEAPON_SPATIAL_BY_FAMILY[wf])return WEAPON_SPATIAL_BY_FAMILY[wf];
return{meleeDelta:0,rangedDelta:0,artsDelta:0,auraDelta:0,angleDelta:0,leapDelta:0};
}
function getUnitBodySizeProfile(unit,playerRef){
var u=unit||{};
var p=playerRef||{};
var scale=1.0;
if(typeof u.sizeScale==="number"&&!isNaN(u.sizeScale)){
scale=u.sizeScale;
}else if(u.sizeOverride&&u.sizeOverride!=="auto"&&!isNaN(parseFloat(u.sizeOverride))){
scale=parseFloat(u.sizeOverride);
}else{
var race=String(u.race||p.race||"").toLowerCase();
var age=typeof u.age==="number"?u.age:(typeof p.age==="number"?p.age:20);
var shape=String(u.shape||"").toLowerCase();
if(race==="wendigo"||u.model==="patriot")scale=1.40;
else if(race==="ursus"||race==="forte"||race==="vouivre"||race==="oni"||shape==="tank"||u.model==="heavy_defender")scale=1.15;
else if(race==="durin"||age<14||u.model==="hound")scale=0.85;
}
if(scale<=0.90){
return{tier:"small",scale:scale,meleeDelta:-15,blockWidthMult:0.82,leapDelta:15,smallSilhouette:true};
}
if(scale>=1.26){
return{tier:"colossal",scale:scale,meleeDelta:30,blockWidthMult:1.35,leapDelta:-25,smallSilhouette:false};
}
if(scale>=1.09){
return{tier:"large",scale:scale,meleeDelta:15,blockWidthMult:1.18,leapDelta:-15,smallSilhouette:false};
}
return{tier:"standard",scale:scale,meleeDelta:0,blockWidthMult:1.0,leapDelta:0,smallSilhouette:false};
}
function _unitHasCompanion(unit,playerRef,keyword){
var kw=String(keyword||"").toLowerCase();
var checkList=[];
if(unit&&unit.companions&&Array.isArray(unit.companions))checkList=checkList.concat(unit.companions);
if(playerRef&&playerRef.companions&&Array.isArray(playerRef.companions))checkList=checkList.concat(playerRef.companions);
if(unit&&unit.bondedCompanion)checkList.push(unit.bondedCompanion);
if(playerRef&&playerRef.bondedCompanion)checkList.push(playerRef.bondedCompanion);
if(unit&&unit["has"+kw.charAt(0).toUpperCase()+kw.slice(1)])return true;
for(var i=0;i<checkList.length;i++){
var item=checkList[i];
var txt=typeof item==="string"?item:((item&&(item.id||item.name||item.type))||"");
if(String(txt).toLowerCase().indexOf(kw)!==-1)return true;
}
return false;
}
function _unitCtx(unit,playerRef){
var u=unit||{};
var p=playerRef||{};
return{
race:String(u.race||p.race||"").toLowerCase(),
nat:String(u.nat||u.birthNat||p.nat||p.birthNat||"").toLowerCase(),
faction:String(u.faction||p.faction||"").toLowerCase(),
oripathy:Number(u.oripathyStage!=null?u.oripathyStage:(p.oripathyStage||p.oripathy||0)),
phys:Number(u.phys!=null?u.phys:(p.phys||35)),
wf:String(u.weaponFamily||(playerRef?getPlayerWeaponFamily(playerRef):"")||"").toLowerCase(),
skills:(u.skills&&Array.isArray(u.skills))?u.skills:(playerRef?getEquippedSkills(playerRef):[]),
isAbyssal:isAbyssalHunterPlayer(playerRef||unit)
};
}
var SKILL_LORE_RESONANCE={
sk_volcano:{
labelEn:"Dolly's Pyro-Conduit",
check:function(u,p){return _unitHasCompanion(u,p,"dolly");},
applySpatial:function(sp){sp.shape="circle";sp.origin="target";sp.range=270;sp.radius=145;}
},
sk_truesilver_slash:{
labelEn:"Tenzin's Truesilver Eye",
check:function(u,p){var c=_unitCtx(u,p);return _unitHasCompanion(u,p,"tenzin")||c.nat==="kjerag"||c.faction.indexOf("karlan")!==-1;},
applySpatial:function(sp){sp.range=320;sp.length=320;sp.stripStealth=true;}
},
sk_wolf_pack:{
labelEn:"Signori dei Lupi",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="lupo"||c.nat==="siracusa";},
applySpatial:function(sp){sp.leapRange=250;sp.range=250;sp.radius=165;}
},
sk_karlan_deterrent:{
labelEn:"Karlan Sacred Bell",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="kjerag"||c.faction.indexOf("karlan")!==-1;},
applySpatial:function(sp){sp.radius=155;}
},
sk_molten_giant:{
labelEn:"Laevatain Awakening",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.skills.indexOf("sk_laevatain")!==-1;},
applySpatial:function(sp){sp.radius=175;}
},
sk_laevatain:{
labelEn:"Sarkaz Ashen Dominion",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.oripathy>=2;},
applySpatial:function(sp){sp.range=300;sp.length=300;}
},
sk_banshee_curse:{
labelEn:"Banshee Bone-Script",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.nat==="kazdel";},
applySpatial:function(sp){sp.shape="circle";sp.radius=85;}
},
sk_banshee_elegy:{
labelEn:"Banshee Court Chorus",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.nat==="kazdel";},
applySpatial:function(sp){sp.radius=185;sp.stripStealth=true;}
},
sk_djall_nightmare:{
labelEn:"Djall Dream-Weave",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.nat==="kazdel";},
applySpatial:function(sp){sp.shape="circle";sp.radius=100;}
},
sk_bloodline_desecration:{
labelEn:"Sanguinarch Bloodline",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.nat==="kazdel";},
applySpatial:function(sp){sp.radius+=20;}
},
sk_sanguine_hex:{
labelEn:"Sanguinarch Bloodline",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.nat==="kazdel";},
applySpatial:function(sp){sp.radius+=20;}
},
sk_gargoyle_bulwark:{
labelEn:"Gargoyle Living Stone",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sarkaz"||c.nat==="kazdel";},
applySpatial:function(sp){sp.guardWidthBonus=0.15;}
},
sk_chimera_true_flux:{
labelEn:"Lord of Fiends Resonance",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="cautus"||c.oripathy>=2;},
applySpatial:function(sp){sp.range=315;sp.ignoreBodyBlock=true;}
},
sk_abyssal_tidal_elegy:{
labelEn:"Abyssal Hunter Resonance",
check:function(u,p){return _unitCtx(u,p).isAbyssal;},
applySpatial:function(sp){sp.range=315;sp.length=315;}
},
sk_abyssal_leviathan_hunt:{
labelEn:"Abyssal Hunter Resonance",
check:function(u,p){return _unitCtx(u,p).isAbyssal;},
applySpatial:function(sp){sp.range=260;sp.leapRange=260;}
},
sk_hoshiguma_shield_throw:{
labelEn:"Oni Hannya Boomerang",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="oni"||c.wf==="wf_shields";},
applySpatial:function(sp){sp.halfWidth=36;sp.boomerang=true;}
},
sk_radiant_lance:{
labelEn:"Kazimierz Radiant Knight",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="kuranta"||c.nat==="kazimierz";},
applySpatial:function(sp){sp.range=285;sp.length=285;sp.halfWidth=36;}
},
sk_solar_cataclysm:{
labelEn:"Blazing Sun Descent",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="kuranta"||c.nat==="kazimierz";},
applySpatial:function(sp){sp.leap=true;sp.leapRange=240;}
},
sk_chixiao_unsheath:{
labelEn:"Chi Xiao Dragon-Draw",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="lung"||c.nat==="yan"||c.nat==="lungmen";},
applySpatial:function(sp){sp.range=230;sp.length=230;sp.projType="pierce";sp.ignoreBodyBlock=true;}
},
sk_mountain_shatter:{
labelEn:"Yan Martial Qi-Wave",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="yan"||c.phys>=65;},
applySpatial:function(sp){sp.range=260;sp.length=260;}
},
sk_dragon_cleave:{
labelEn:"Yan Dragon Leap",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="yan"||c.phys>=65;},
applySpatial:function(sp){sp.leapRange=230;}
},
sk_rhine_thermal_lane:{
labelEn:"Rhine Pyroclastic Core",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="columbia"||c.faction.indexOf("rhine")!==-1||c.oripathy>=1;},
applySpatial:function(sp){sp.range=350;sp.length=350;sp.halfWidth=44;sp.groundHazardTurns=2;}
},
sk_spire_symphony:{
labelEn:"Leithanien Spire Acoustics",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="leithanien"||c.wf==="wf_instruments";},
applySpatial:function(sp){sp.radius+=25;}
},
sk_cathedral_chorale:{
labelEn:"Leithanien Spire Acoustics",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="leithanien"||c.wf==="wf_instruments";},
applySpatial:function(sp){sp.radius+=25;}
},
sk_crescendo_finale:{
labelEn:"Leithanien Spire Acoustics",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="leithanien"||c.wf==="wf_instruments";},
applySpatial:function(sp){sp.radius+=25;}
},
sk_overloading_mode:{
labelEn:"Laterano Patron Resonance",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sankta"||c.nat==="laterano";},
applySpatial:function(sp){sp.range+=25;sp.ammoBonus=1;}
},
sk_ballistic_annihilation:{
labelEn:"Laterano Patron Resonance",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="sankta"||c.nat==="laterano";},
applySpatial:function(sp){sp.halfAngle=Number((sp.halfAngle+0.06).toFixed(2));}
},
sk_calcification:{
labelEn:"Vouivre Calcified Domain",
check:function(u,p){var c=_unitCtx(u,p);return c.race==="vouivre"||c.faction.indexOf("rhine")!==-1;},
applySpatial:function(sp){sp.radius=175;sp.zocSlowMult=2.0;}
},
sk_frost_nova_echo:{
labelEn:"Yeti Tundra Chill",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="ursus"||c.nat==="sami"||c.race==="cautus";},
applySpatial:function(sp){sp.radius+=20;}
},
sk_glacial_execution:{
labelEn:"Yeti Tundra Chill",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="ursus"||c.nat==="sami"||c.race==="cautus";},
applySpatial:function(sp){sp.radius+=20;}
},
sk_destreza:{
labelEn:"Iberian Destreza Reach",
check:function(u,p){var c=_unitCtx(u,p);return c.nat==="iberia"||c.race==="aegir";},
applySpatial:function(sp){sp.range=270;}
}
};
function checkSkillLoreResonance(skillId,unit,playerRef){
var entry=SKILL_LORE_RESONANCE[skillId];
if(!entry||typeof entry.check!=="function")return{active:false,labelEn:""};
var ok=!!entry.check(unit,playerRef);
return{active:ok,labelEn:ok?entry.labelEn:""};
}
function getSkillSpatialProfile(skillId,unit,playerRef){
var def=SKILL_DEFS[skillId];
var base=(def&&def.spatial)?def.spatial:makeSpatial(SPATIAL_DEFAULTS);
var out={
shape:base.shape,
range:base.range,
radius:base.radius,
length:base.length,
halfAngle:base.halfAngle,
halfWidth:base.halfWidth,
origin:base.origin,
projType:base.projType,
leap:base.leap,
leapRange:base.leapRange,
ignoreBodyBlock:base.ignoreBodyBlock,
loreResonance:null
};
var loreEntry=SKILL_LORE_RESONANCE[skillId];
if(loreEntry&&unit&&loreEntry.check(unit,playerRef)){
loreEntry.applySpatial(out);
out.loreResonance={active:true,labelEn:loreEntry.labelEn};
}
var wpMod=unit?getWeaponSpatialMod(unit,playerRef):null;
if(wpMod){
if(out.projType==="melee"&&wpMod.meleeDelta){
if(out.range>0)out.range=Math.max(95,out.range+wpMod.meleeDelta);
if(out.length>0)out.length=Math.max(110,out.length+wpMod.meleeDelta);
}
if((out.projType==="direct"||out.projType==="pierce"||out.projType==="lobbed")&&wpMod.rangedDelta){
if(out.range>0)out.range=Math.max(140,out.range+wpMod.rangedDelta);
if(out.shape==="rect"&&out.length>0)out.length=Math.max(160,out.length+wpMod.rangedDelta);
}
if(out.projType==="arts_indirect"&&wpMod.artsDelta&&out.range>0){
out.range+=wpMod.artsDelta;
}
if(out.shape==="self_aura"&&out.radius>0&&wpMod.auraDelta){
out.radius+=wpMod.auraDelta;
}
if(out.shape==="cone"&&out.halfAngle>0&&wpMod.angleDelta){
out.halfAngle=Number(Math.max(0.42,Math.min(0.78,out.halfAngle+wpMod.angleDelta)).toFixed(2));
}
if(out.leap&&wpMod.leapDelta){
out.leapRange=Math.max(130,out.leapRange+wpMod.leapDelta);
}
}
var wSyn=unit?resolveSkillWeaponSynergy(skillId,unit,playerRef):null;
if(wSyn&&wSyn.tier!=="neutral"){
if(wSyn.spatial){
var spOv=wSyn.spatial;
if(spOv.shape)out.shape=spOv.shape;
if(spOv.origin)out.origin=spOv.origin;
if(typeof spOv.range==="number")out.range=spOv.range;
if(typeof spOv.radius==="number")out.radius=spOv.radius;
if(typeof spOv.length==="number")out.length=spOv.length;
if(typeof spOv.halfAngle==="number")out.halfAngle=spOv.halfAngle;
if(typeof spOv.rangeDelta==="number"&&out.range>0)out.range=Math.max(85,out.range+spOv.rangeDelta);
if(typeof spOv.radiusDelta==="number"&&out.radius>0)out.radius=Math.max(60,out.radius+spOv.radiusDelta);
if(typeof spOv.lengthDelta==="number"&&out.length>0)out.length=Math.max(95,out.length+spOv.lengthDelta);
}
out.weaponSynergy={
tier:wSyn.tier,
labelTh:wSyn.labelTh||"",
labelEn:wSyn.labelEn||"",
freePlaceAoe:!!(wSyn.spatial&&wSyn.spatial.origin==="target")
};
}
var body=unit?getUnitBodySizeProfile(unit,playerRef):null;
if(body){
if(out.projType==="melee"&&body.meleeDelta){
if(out.range>0)out.range=Math.max(90,out.range+body.meleeDelta);
if(out.length>0)out.length=Math.max(105,out.length+body.meleeDelta);
if(out.shape==="self_aura"&&out.radius>0)out.radius=Math.max(95,out.radius+body.meleeDelta);
}
if(out.leap&&body.leapDelta){
out.leapRange=Math.max(125,out.leapRange+body.leapDelta);
}
out.bodySizeTier=body.tier;
}
var onHG=!!(unit&&(unit.onHighGround||unit.isOnHighGround||(typeof unit.wz==="number"&&unit.wz>0)));
var isRangedProj=(out.projType==="direct"||out.projType==="pierce"||out.projType==="arts_indirect"||out.projType==="lobbed");
if(onHG&&isRangedProj&&out.range>=180){
out.range+=35;
if(out.shape==="rect"&&out.length>0)out.length+=35;
out.ignoreBodyBlock=true;
}
return out;
}
function getUnitGuardBlockWidthMult(unit,playerRef){
if(!unit)return 1.0;
var body=getUnitBodySizeProfile(unit,playerRef);
var isGuarding=!!(unit.isGuarding||unit.guarding||unit.wallActive||unit.stance==="guard");
if(!isGuarding)return Number(body.blockWidthMult.toFixed(2));
var mult=1.40*body.blockWidthMult;
var equipped=(unit.skills&&Array.isArray(unit.skills))
?unit.skills
:(playerRef?getEquippedSkills(playerRef):[]);
if(equipped.indexOf("sk_iron_body_brace")!==-1)mult+=0.15;
if(equipped.indexOf("sk_gargoyle_bulwark")!==-1){
mult+=0.15;
if(checkSkillLoreResonance("sk_gargoyle_bulwark",unit,playerRef).active)mult+=0.15;
}
if(equipped.indexOf("sk_monolith_bastion")!==-1||equipped.indexOf("sk_iron_bastion")!==-1)mult+=0.15;
if(typeof unit.guardWidthCommandBonus==="number"&&unit.guardWidthCommandBonus>0){
mult+=unit.guardWidthCommandBonus;
}
if(mult>2.10)mult=2.10;
return Number(mult.toFixed(2));
}
function calcPushPullDistance(baseDist,targetUnit){
var d=Math.max(0,Number(baseDist||120));
if(!targetUnit)return d;
if((targetUnit.anchoredTurns||0)>0)return 0;
var w=Math.max(1,Math.round(targetUnit.weight||2));
if(w<=2)return Math.round(d*1.0);
if(w===3)return Math.round(d*0.65);
if(w===4)return Math.round(d*0.35);
return Math.round(d*0.22);
}
function canSkillHitTargetAltitude(skillId,unit,targetUnit,playerRef){
if(!targetUnit||targetUnit.altitude!=="air")return true;
var def=SKILL_DEFS[skillId];
if(def&&def.antiAir)return true;
var sp=getSkillSpatialProfile(skillId,unit,playerRef);
if(sp.leap)return true;
return(sp.projType==="direct"||sp.projType==="pierce"||sp.projType==="lobbed"||sp.projType==="arts_indirect");
}
return{
VERSION:"2.0.0-combat-v2-class-slots",
MAX_SKILL_BOOK:MAX_SKILL_BOOK,
MAX_EQUIPPED_SKILLS:MAX_EQUIPPED_SKILLS,
SKILL_DEFS:SKILL_DEFS,
PASSIVE_TACTICAL_ORDERS:PASSIVE_TACTICAL_ORDERS,
FUSION_POOLS:FUSION_POOLS,
FUSION_RECIPES:FUSION_RECIPES,
formatFusionSlot:formatFusionSlot,
ABYSSAL_IMPRINTS:ABYSSAL_IMPRINTS,
detectAbyssalImprint:detectAbyssalImprint,
isAbyssalHunterPlayer:isAbyssalHunterPlayer,
grantAbyssalStarterSkills:grantAbyssalStarterSkills,
getPlayerWeaponFamily:getPlayerWeaponFamily,
getPlayerOffhandWeaponFamily:getPlayerOffhandWeaponFamily,
getPlayerLoadoutFamilies:getPlayerLoadoutFamilies,
getMaxEquippedSkills:getMaxEquippedSkills,
skillMatchesClass:skillMatchesClass,
skillMatchesSubclass:skillMatchesSubclass,
validateSkillLoadout:validateSkillLoadout,
getSkillSlotLayout:getSkillSlotLayout,
checkWeaponCompatibility:checkWeaponCompatibility,
getSkillDef:getSkillDef,
getSkillCombatV2Costs:getSkillCombatV2Costs,
getTacticalOrderPool:getTacticalOrderPool,
ensurePlayerSkills:ensurePlayerSkills,
getEquippedSkills:getEquippedSkills,
getDraftCandidates:getDraftCandidates,
learnSkill:learnSkill,
forgetSkill:forgetSkill,
equipSkill:equipSkill,
unequipSkill:unequipSkill,
getRelearnableSkills:getRelearnableSkills,
relearnSkill:relearnSkill,
canFuseSkills:canFuseSkills,
previewFusion:previewFusion,
fuseSkills:fuseSkills,
checkAutoDraftTrigger:checkAutoDraftTrigger,
checkSkillEnhancement:checkSkillEnhancement,
tickTransformBuffs:tickTransformBuffs,
executeSkill:executeSkill,
tickChannelStance:tickChannelStance,
tickSkillCooldowns:tickSkillCooldowns,
SKILL_MECHANIC_ROSTER:SKILL_MECHANIC_ROSTER,
SKILL_INIT_CD_ROSTER:SKILL_INIT_CD_ROSTER,
SKILL_EXCLUSIVE_GROUP_ROSTER:SKILL_EXCLUSIVE_GROUP_ROSTER,
SKILL_WEAPON_SYNERGY_ROSTER:SKILL_WEAPON_SYNERGY_ROSTER,
resolveSkillWeaponSynergy:resolveSkillWeaponSynergy,
getSkillInitCd:getSkillInitCd,
initBattleSkillMechanics:initBattleSkillMechanics,
getSkillMechanicState:getSkillMechanicState,
unloadSkillAmmo:unloadSkillAmmo,
toggleSkillStance:toggleSkillStance,
addDefensiveCharge:addDefensiveCharge,
triggerPrimedAutoSkills:triggerPrimedAutoSkills,
onUnitDamaged:onUnitDamaged,
getActiveBuffSummary:getActiveBuffSummary,
SKILL_SPATIAL_ROSTER:SKILL_SPATIAL_ROSTER,
SKILL_LORE_RESONANCE:SKILL_LORE_RESONANCE,
getWeaponSpatialMod:getWeaponSpatialMod,
getUnitBodySizeProfile:getUnitBodySizeProfile,
checkSkillLoreResonance:checkSkillLoreResonance,
getSkillSpatialProfile:getSkillSpatialProfile,
getUnitGuardBlockWidthMult:getUnitGuardBlockWidthMult,
calcPushPullDistance:calcPushPullDistance,
canSkillHitTargetAltitude:canSkillHitTargetAltitude,
getSkillIconPath:function(skillId){
if(!skillId||!SKILL_DEFS[skillId])return null;
return"assets/skill_icons/"+skillId+".png";
},
};
});
