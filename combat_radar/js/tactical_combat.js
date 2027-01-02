(function(){
"use strict";
const STORAGE_KEY="terra_chibi_maker_v900_tabs";
const WORLD_HALF_X=340;
const WORLD_HALF_Y=230;
const DEFAULT_YAW=-0.58;
function _isThaiLang(){
try{
const l=(typeof state!=="undefined"&&state.lang)
||(window.parent&&window.parent!==window&&window.parent.AK_I18N&&typeof window.parent.AK_I18N.getLang==="function"&&window.parent.AK_I18N.getLang())
||new URLSearchParams(window.location.search).get("lang")
||"en";
return String(l).toLowerCase()==="th";
}catch(_){return false;}
}
const _tl=(th,en)=>(_isThaiLang()?th:en);
const PIXEL_ICONS={
ally_vanguard:`
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 1h1v2H3zM8 1h1v2H8z" fill="#7dd3fc"/>
        <path d="M4 2h4v3H4z" fill="#38bdf8"/>
        <path d="M5 3h1v1H5zM7 3h1v1H7z" fill="#ffffff"/>
        <path d="M3 5h6v4H3z" fill="#0284c7"/>
        <path d="M4 5h4v3H4z" fill="#38bdf8"/>
        <path d="M9 3h1v5H9zM10 2h1v3h-1z" fill="#e0f2fe"/>
        <path d="M4 9h1v2H4zM7 9h1v2H7z" fill="#7dd3fc"/>
      </svg>`,
ally_defender:`
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 1h4v3H4z" fill="#38bdf8"/>
        <path d="M5 2h2v1H5z" fill="#ffffff"/>
        <path d="M2 4h8v5H2z" fill="#0284c7"/>
        <path d="M1 4h3v6H1z" fill="#7dd3fc"/>
        <path d="M2 5h1v4H2z" fill="#ffffff"/>
        <path d="M5 5h4v3H5z" fill="#38bdf8"/>
        <path d="M4 9h2v2H4zM7 9h2v2H7z" fill="#7dd3fc"/>
      </svg>`,
ally_caster:`
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 0h1v2H4zM7 0h1v2H7z" fill="#bae6fd"/>
        <path d="M4 2h4v3H4z" fill="#38bdf8"/>
        <path d="M5 3h2v1H5z" fill="#ffffff"/>
        <path d="M3 5h6v5H3z" fill="#0369a1"/>
        <path d="M4 6h4v3H4z" fill="#38bdf8"/>
        <path d="M10 2h1v8h-1z" fill="#7dd3fc"/>
        <path d="M9 1h3v2H9z" fill="#e879f9"/>
      </svg>`,
ally_sniper:`
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 0h4v1H4z" fill="#fde68a"/>
        <path d="M4 2h4v3H4z" fill="#38bdf8"/>
        <path d="M5 3h2v1H5z" fill="#ffffff"/>
        <path d="M3 5h5v4H3z" fill="#0284c7"/>
        <path d="M7 5h5v2H7z" fill="#e0f2fe"/>
        <path d="M11 4h1v1h-1z" fill="#38bdf8"/>
        <path d="M4 9h1v2H4zM7 9h1v2H7z" fill="#7dd3fc"/>
      </svg>`,
enemy_heavy:`
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 1h6v3H3z" fill="#f43f5e"/>
        <path d="M4 2h4v1H4z" fill="#fff1f2"/>
        <path d="M1 4h10v5H1z" fill="#9f1239"/>
        <path d="M2 4h8v4H2z" fill="#f43f5e"/>
        <path d="M1 5h2v5H1z" fill="#fda4af"/>
        <path d="M3 9h2v2H3zM7 9h2v2H7z" fill="#fb7185"/>
      </svg>`,
enemy_fast:`
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <path d="M2 3h3v2H2zM7 2h2v3H7z" fill="#fda4af"/>
        <path d="M3 4h6v3H3z" fill="#f43f5e"/>
        <path d="M4 5h1v1H4z" fill="#ffffff"/>
        <path d="M2 7h8v2H2z" fill="#be123c"/>
        <path d="M2 9h2v2H2zM8 9h2v2H8z" fill="#fb7185"/>
      </svg>`,
enemy_caster:`
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 1h4v1H4zM3 2h6v3H3z" fill="#be123c"/>
        <path d="M4 3h1v1H4zM7 3h1v1H7z" fill="#f0abfc"/>
        <path d="M3 5h6v5H3z" fill="#f43f5e"/>
        <path d="M1 2h1v7H1z" fill="#fda4af"/>
        <path d="M0 1h3v2H0z" fill="#c084fc"/>
      </svg>`,
enemy_boss:`
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 1h2v3H3zM11 1h2v3h-2zM2 0h2v2H2zM12 0h2v2h-2z" fill="#fde68a"/>
        <path d="M5 2h6v4H5z" fill="#f59e0b"/>
        <path d="M6 4h4v1H6z" fill="#ffffff"/>
        <path d="M2 6h12v5H2z" fill="#b45309"/>
        <path d="M3 6h10v4H3z" fill="#f59e0b"/>
        <path d="M5 7h6v2H5z" fill="#fef3c7"/>
        <path d="M1 5h2v7H1zM13 5h2v7h-2z" fill="#fbbf24"/>
        <path d="M4 11h3v4H4zM9 11h3v4H9z" fill="#f59e0b"/>
      </svg>`,
};
const ENEMY_PORTRAITS={
heavy_defender:"assets/portraits/official/enemy_1006_shield.webp",
guerrilla_hound:"assets/portraits/official/enemy_1077_sotihd.webp",
patriot:"assets/portraits/official/enemy_1506_patrt.webp",
sarkaz_blade:"assets/portraits/official/enemy_1010_demon.webp",
sarkaz_caster:"assets/portraits/official/enemy_1022_dmage.webp",
armorless:"assets/portraits/official/enemy_1182_flasrt.webp",
blood_knight:"assets/portraits/official/enemy_1524_bldkgt.webp",
kazimierz_kgt:"assets/portraits/official/enemy_1181_napkgt.webp",
frostnova:"assets/portraits/official/enemy_1505_frstar.webp",
degenbrecher:"assets/portraits/official/enemy_1525_blkswb.webp",
};
const PRTS_ICON_NAMES=[
"strike","leap","rail","orbital","guard","heal",
"target","warning","highground","burn","freeze",
"nervous","necrosis","corrosion","sfx_on","sfx_off","customize","end_turn",
"orders_tab","items_tab","stride","analyze","overwatch","obelisk","allout","med_injector","flash_grenade",
"mark","relay","triage","evac","sync","strip","flare","recon_sweep","switch","disrupt","aegis","spectral_cage","spotter","summon","mine","air_drone",
];
const PRTS_CANVAS_ICONS={};
PRTS_ICON_NAMES.forEach((n)=>{
const im=new Image();
im.src=`assets/icons/prts/${n}.webp`;
PRTS_CANVAS_ICONS[n]=im;
});
const prtsIcoHtml=(name,cls="xs")=>`<img class="prts-ico ${cls}" src="assets/icons/prts/${name}.webp" alt="">`;
const stripLeadingSym=(s)=>String(s||"").replace(/^[^\w+\d\u0E00-\u0E7F]+/,"").trim();
const CMD_SPECS={
strike:{ap:1,ba:0,sta:6,staGain:0,hpGain:0,label:"Strike",icon:"strike",cls:"",aoe:null},
leap:{ap:2,ba:0,sta:12,staGain:0,hpGain:0,label:"Vault Leap",icon:"leap",cls:"aoe",aoe:{shape:"leap",radius:85,castRange:300}},
rect_aoe:{ap:2,ba:0,sta:15,staGain:0,hpGain:0,label:"Rail Shot",icon:"rail",cls:"aoe",aoe:{shape:"rect",length:340,halfWidth:34,blockedByFront:true}},
circle_aoe:{ap:2,ba:0,sta:16,staGain:0,hpGain:0,label:"Orbital Arts",icon:"orbital",cls:"aoe",aoe:{shape:"circle",radius:155}},
guard:{ap:1,ba:0,sta:0,staGain:35,hpGain:0,label:"Guard / Wall",icon:"guard",cls:"heal",aoe:null},
heal:{ap:0,ba:1,sta:8,staGain:0,hpGain:360,label:"First Aid",icon:"heal",cls:"heal",aoe:null},
obelisk:{ap:0,ba:1,sta:0,staGain:0,hpGain:0,label:"Stone Obelisk",icon:"obelisk",cls:"aoe",aoe:{shape:"circle",radius:36,castRange:280}},
flashbang:{ap:1,ba:0,sta:0,staGain:0,hpGain:0,label:"Flashbang",icon:"flash_grenade",cls:"aoe",aoe:{shape:"circle",radius:125,castRange:260}},
};
const ORDER_SPECS={
stride:{ap:0,ba:0,tp:2,label:"Stride"},
analyze:{ap:0,ba:1,tp:2,label:"Analyze"},
mark:{ap:0,ba:1,tp:2,label:"Mark"},
overwatch:{ap:1,ba:0,tp:2,label:"Overwatch"},
obelisk:{ap:0,ba:1,tp:2,label:"Obelisk"},
allout:{ap:1,ba:0,tp:2,label:"All-Out Attack",allAlliesTp:true},
};
const ITEM_SPECS={
med_injector:{ap:0,ba:1,stock:2,label:"Med Kit",costTag:"1 BA"},
ration:{ap:0,ba:0,stock:2,label:"Ration",costTag:"FREE"},
aegis_cap:{ap:0,ba:1,stock:1,label:"Aegis Cap",costTag:"1 BA"},
flashbang:{ap:1,ba:0,stock:1,label:"Flashbang",costTag:"1 AP"},
cleanse:{ap:0,ba:0,stock:2,label:"Cleanse",costTag:"FREE"},
};
const CMD_AP_COST={strike:1,leap:2,rect_aoe:2,circle_aoe:2,guard:1,heal:1};
const ALLY_ROSTER=[
{
id:"a0",code:"NO.01 // PL-TX",name:"Texas",role:"Vanguard",faction:"Penguin Logistics · Vanguard",
portrait:"assets/portraits/official/char_102_texas.webp",pixel:"ally_vanguard",
race:"lupo",job:"rhodes_op",shape:"female_pyr",sizeOverride:"auto",weight:"light",apMax:3,staMax:100,tpStart:3,tpMax:12,isTank:false,
moves:["strike","leap","rect_aoe","guard"],
weaponArt:{name:"Twin Slash",sub:"2AP · Dual Blade",cmd:"leap"},
skillIds:{strike:"sk_swift_strike",leap:"sk_phase_ambush",rect_aoe:"sk_rail_lance",guard:"sk_guard_counter"},
wx:-200,wy:20,movMax:240,range:175,
maxHp:1650,hp:1220,maxShield:500,shield:140,atk:420,atkRank:"A",def:260,defRank:"B",res:20,resRank:"C",
tags:[{text:"3 AP · 100 STA"},{text:"▲ 4-FACE PYRAMID"}],
isPrimary:true,
},
{
id:"a1",code:"NO.02 // RL-SR",name:"Saria",role:"Defender",faction:"Rhine Lab · Healing Defender",
portrait:"assets/portraits/official/char_202_demkni.webp",pixel:"ally_defender",
race:"vouivre",job:"knight",shape:"tank",sizeOverride:"auto",weight:"heavy",apMax:2,staMax:110,tpStart:2,tpMax:8,isTank:true,
moves:["strike","guard","heal","leap"],
weaponArt:{name:"Shield Bash",sub:"2AP · Heavy Push",cmd:"leap"},
skillIds:{strike:"sk_heavy_smash",guard:"sk_iron_bastion",heal:"sk_field_triage",leap:"sk_vanguard_charge"},
wx:-145,wy:-105,movMax:180,range:145,
maxHp:2150,hp:2150,maxShield:650,shield:320,atk:330,atkRank:"B",def:480,defRank:"S",res:30,resRank:"B",
tags:[{text:"2 AP · 110 STA"},{text:"TANK BLOCK ZoC"}],
isPrimary:false,
},
{
id:"a2",code:"NO.03 // RI-AM",name:"Amiya",role:"Caster",faction:"Rhodes Island · Leader",
portrait:"assets/portraits/official/char_002_amiya.webp",pixel:"ally_caster",
race:"cautus",job:"caster",shape:"female_cone",sizeOverride:"auto",weight:"light",apMax:3,staMax:95,tpStart:3,tpMax:10,isTank:false,
moves:["strike","rect_aoe","circle_aoe","heal"],
weaponArt:{name:"Arts Lance",sub:"2AP · Pierce Ray",cmd:"rect_aoe"},
skillIds:{strike:"sk_tactical_chant",rect_aoe:"sk_rhine_thermal_lane",circle_aoe:"sk_volcano",heal:"sk_healing_up"},
wx:-255,wy:115,movMax:190,range:265,
maxHp:1320,hp:1320,maxShield:400,shield:100,atk:450,atkRank:"S",def:170,defRank:"C",res:45,resRank:"A",
tags:[{text:"3 AP · 95 STA"},{text:"△ CONE · CAUTUS"}],
isPrimary:false,
},
{
id:"a3",code:"NO.04 // PL-EX",name:"Exusiai",role:"Sniper",faction:"Penguin Logistics · Marksman",
portrait:"assets/portraits/official/char_103_angel.webp",pixel:"ally_sniper",
race:"sankta",job:"laterano_executor",shape:"female_cone",sizeOverride:"auto",weight:"light",apMax:3,staMax:100,tpStart:2,tpMax:8,isTank:false,
moves:["strike","rect_aoe","circle_aoe","guard"],
weaponArt:{name:"Burst Volley",sub:"2AP · Suppressive",cmd:"rect_aoe"},
skillIds:{strike:"sk_overloading_mode",rect_aoe:"sk_storm_railgun",circle_aoe:"sk_horizon_barrage",guard:"sk_blazing_sun_duel"},
wx:-285,wy:-55,movMax:210,range:290,
maxHp:1280,hp:1280,maxShield:350,shield:90,atk:460,atkRank:"S",def:160,defRank:"C",res:15,resRank:"D",
tags:[{text:"3 AP · 100 STA"},{text:"SNIPER 290m"}],
isPrimary:false,
},
];
const STAGES={
lungmen:{
code:"CH-07-EX",name:"LUNGMEN OUTER RING",bannerTitle:"DECK DEFENSE",
subtitle:"Tactical Radar (Q/E or Right-Drag to Orbit) · Click Inside Cyan Ring to Move",
threat:"HIGH",bg:"assets/stages/lungmen.webp",
buildings:[
{wx:-30,wy:-145,w:72,d:64,h:64,label:"TOWER A"},
{wx:20,wy:135,w:84,d:58,h:48,label:"DECK B"},
{wx:-250,wy:-165,w:68,d:54,h:80,label:"RELAY"},
{wx:255,wy:-160,w:76,d:62,h:74,label:"SPIRE"},
],
highGrounds:[
{wx:-220,wy:125,w:108,d:86,h:26,label:"HIGH GROUND +15%"},
{wx:160,wy:-150,w:96,d:78,h:26,label:"HIGH GROUND +15%"},
],
deployables:[
{id:"dep_dolly",type:"spotter",label:"DOLLY",wx:-120,wy:115,radius:115,ownerId:"a2",turnsLeft:99},
{id:"dep_mine",type:"mine",label:"MINE",wx:35,wy:-18,radius:95,ownerId:"a0",turnsLeft:4},
{id:"dep_cage",type:"spectral_cage",label:"SPECTRAL CAGE",wx:-165,wy:-15,radius:68,ownerId:"a1",turnsLeft:3},
],
hazards:[],
enemies:[
{
id:"e0",code:"RS-H04",tier:"NORMAL",icon:"heavy_defender",pixel:"enemy_heavy",
model:"heavy_defender",sizeOverride:"1.12",weightVal:4,isTank:true,
name:"Heavy Defender",faction:"Reunion Movement · Phalanx",
wx:105,wy:-100,movMax:125,range:140,
maxHp:1250,hp:1250,maxShield:320,shield:200,
atk:230,atkRank:"B",def:540,defRank:"A",res:10,resRank:"D",
tags:[{text:"WEAK: ARTS",weak:true},{text:"TANK BLOCK ZoC"}],
intents:[
{type:"buff",label:"🛡️ +180",desc:"🛡️ Fortify Phalanx — Advance & Gain +180 Shield",dmg:0,shield:180},
{type:"phys",label:"⚔️ 240",desc:"⚔️ Riot Shield Bash — Advance & Deal 240 PHYS",dmg:240,shield:0},
],
},
{
id:"e3",code:"RS-D09",tier:"NORMAL",icon:"sarkaz_caster",pixel:"enemy_caster",
model:"air_drone",altitude:"air",weightVal:1,isTank:false,
name:"Arts Drone",faction:"Reunion Aerial Recon · Flying",
wx:195,wy:-135,movMax:180,range:240,
maxHp:680,hp:680,maxShield:120,shield:120,
atk:210,atkRank:"B",def:120,defRank:"D",res:35,resRank:"B",
tags:[{text:"AIRBORNE",icon:"air_drone",weak:true},{text:"MELEE IMMUNE"}],
intents:[
{type:"arts",label:"⚡ 210",desc:"⚡ Aerial Arts Beam — Fires Over Ground Cover",dmg:210,shield:0},
],
},
{
id:"e1",code:"PT-B01",tier:"BOSS",icon:"patriot",pixel:"enemy_boss",
model:"patriot",sizeOverride:"1.45",isTank:false,
name:"Patriot",faction:"Infected Vanguard · Wendigo Legend",
wx:215,wy:10,movMax:145,range:205,
maxHp:2100,hp:2100,maxShield:450,shield:250,
atk:340,atkRank:"S",def:460,defRank:"A",res:30,resRank:"B",
tags:[{text:"BOSS UNIT",weak:true},{text:"WEAK: COMBO",weak:true},{text:"SPEAR THROW"}],
intents:[
{type:"boss",label:"⚔️ 340",desc:"⚔️ Marching Halberd — Advance & Deal 340 Heavy PHYS",dmg:340,shield:0},
{type:"arts",label:"⚡ 290",desc:"⚡ Originium Rupture — Deal 290 ARTS Damage",dmg:290,shield:0},
{type:"buff",label:"🛡️ +240",desc:"🛡️ Iron Bulwark — Gain +240 Shield",dmg:0,shield:240},
],
},
{
id:"e2",code:"GH-E07",tier:"ELITE",icon:"guerrilla_hound",pixel:"enemy_fast",
model:"hound",sizeOverride:"0.92",isTank:false,
name:"Guerrilla Hound",faction:"Infected Vanguard · Fast Flanker",
wx:155,wy:135,movMax:210,range:150,
maxHp:980,hp:980,maxShield:180,shield:100,
atk:270,atkRank:"A",def:220,defRank:"C",res:25,resRank:"C",
tags:[{text:"CYBER HOUND"},{text:"WEAK: PHYS",weak:true}],
intents:[{type:"phys",label:"⚔️ 260",desc:"⚔️ Flank Dash — Rush & Deal 260 PHYS",dmg:260,shield:0}],
},
],
},
kazdel:{
code:"KZ-09-H",name:"KAZDEL RUINED SPIRE",bannerTitle:"SPIRE ASSAULT",
subtitle:"Tactical Radar (Q/E or Right-Drag to Orbit) · Sarkaz Spire Pillars",
threat:"EXTREME",bg:"assets/stages/kazdel.webp",
buildings:[
{wx:0,wy:0,w:64,d:64,h:86,label:"OBELISK"},
{wx:-120,wy:150,w:60,d:52,h:52,label:"RUIN A"},
{wx:140,wy:-155,w:66,d:56,h:68,label:"RUIN B"},
],
enemies:[
{
id:"e0",code:"SK-B02",tier:"ELITE",icon:"sarkaz_blade",pixel:"enemy_fast",
name:"Sarkaz Greatswordsman",faction:"Kazdel Mercenary · Vanguard",
wx:100,wy:-95,movMax:165,range:145,
maxHp:1350,hp:1350,maxShield:150,shield:0,
atk:330,atkRank:"A",def:280,defRank:"B",res:25,resRank:"C",
tags:[{text:"HIGH ATK"},{text:"WEAK: ARTS",weak:true}],
intents:[{type:"phys",label:"⚔️ 320",desc:"⚔️ Crimson Greatsword — Advance & Deal 320 PHYS",dmg:320,shield:0}],
},
{
id:"e1",code:"PT-B09",tier:"BOSS",icon:"patriot",pixel:"enemy_boss",
name:"Patriot (Ruined)",faction:"Kazdel · Ancient Wendigo",
wx:220,wy:15,movMax:145,range:220,
maxHp:2300,hp:2300,maxShield:500,shield:300,
atk:360,atkRank:"S",def:480,defRank:"A",res:45,resRank:"A",
tags:[{text:"BOSS UNIT",weak:true},{text:"WEAK: APEX",weak:true}],
intents:[
{type:"boss",label:"⚡ 350",desc:"⚡ Ruin Spear Throw — Deal 350 Heavy Damage",dmg:350,shield:0},
{type:"buff",label:"🛡️ +280",desc:"🛡️ Wendigo Bastion — Gain +280 Shield",dmg:0,shield:280},
],
},
{
id:"e2",code:"SK-C11",tier:"ELITE",icon:"sarkaz_caster",pixel:"enemy_caster",
name:"Sarkaz Caster",faction:"Kazdel Mercenary · Arts Unit",
wx:185,wy:145,movMax:120,range:280,
maxHp:960,hp:960,maxShield:200,shield:140,
atk:295,atkRank:"A",def:170,defRank:"C",res:60,resRank:"S",
tags:[{text:"LONG RANGE 280m"},{text:"WEAK: PHYS",weak:true}],
intents:[{type:"arts",label:"⚡ 280",desc:"⚡ Binding Hex — Long-Range 280 ARTS",dmg:280,shield:0}],
},
],
},
kazimierz:{
code:"KM-05-A",name:"KAZIMIERZ GRAND ARENA",bannerTitle:"ARENA DUEL",
subtitle:"Tactical Radar (Q/E or Right-Drag to Orbit) · Grand Arena Barriers",
threat:"HIGH",bg:"assets/stages/kazimierz.webp",
buildings:[
{wx:-30,wy:-165,w:96,d:40,h:42,label:"GATE N"},
{wx:-30,wy:165,w:96,d:40,h:42,label:"GATE S"},
],
enemies:[
{
id:"e0",code:"AU-S03",tier:"ELITE",icon:"armorless",pixel:"enemy_caster",
name:"Armorless Third Squad",faction:"Armorless Union · Sweep",
wx:145,wy:-125,movMax:165,range:270,
maxHp:1180,hp:1180,maxShield:280,shield:180,
atk:265,atkRank:"B",def:340,defRank:"B",res:25,resRank:"C",
tags:[{text:"SNIPER 270m"},{text:"WEAK: ARTS",weak:true}],
intents:[{type:"phys",label:"⚔️ 265",desc:"⚔️ Shadow Volley — Long-Range PHYS",dmg:265,shield:0}],
},
{
id:"e1",code:"KM-B01",tier:"BOSS",icon:"blood_knight",pixel:"enemy_boss",
name:"The Blood Knight",faction:"Kazimierz Major · Champion",
wx:215,wy:10,movMax:170,range:190,
maxHp:2150,hp:2150,maxShield:400,shield:220,
atk:350,atkRank:"S",def:440,defRank:"A",res:30,resRank:"B",
tags:[{text:"BOSS UNIT",weak:true},{text:"WEAK: COMBO",weak:true}],
intents:[
{type:"boss",label:"⚔️ 350",desc:"⚔️ Crimson Arena Cleave — Advance & Deal 350 PHYS",dmg:350,shield:0},
{type:"buff",label:"🛡️ +220",desc:"🛡️ Bloodblade Aegis — Gain +220 Shield",dmg:0,shield:220},
],
},
{
id:"e2",code:"KM-L08",tier:"ELITE",icon:"kazimierz_kgt",pixel:"enemy_fast",
name:"Kazimierz Knight",faction:"Campaign Knight · Striker",
wx:105,wy:120,movMax:210,range:145,
maxHp:1120,hp:1120,maxShield:160,shield:100,
atk:315,atkRank:"A",def:260,defRank:"B",res:20,resRank:"C",
tags:[{text:"FAST CHARGE"},{text:"WEAK: ARTS",weak:true}],
intents:[{type:"phys",label:"⚔️ 295",desc:"⚔️ Lance Charge — Rush & Deal 295 PHYS",dmg:295,shield:0}],
},
],
},
kjerag:{
code:"KJ-04-S",name:"KJERAG FROZEN PASS",bannerTitle:"FROST INTERCEPT",
subtitle:"Tactical Radar (Q/E or Right-Drag to Orbit) · Karlan Glacial Crags",
threat:"EXTREME",bg:"assets/stages/kjerag.webp",
buildings:[
{wx:-70,wy:-120,w:68,d:68,h:72,label:"CRAG A"},
{wx:55,wy:115,w:74,d:62,h:64,label:"CRAG B"},
],
enemies:[
{
id:"e0",code:"KJ-G02",tier:"NORMAL",icon:"heavy_defender",pixel:"enemy_heavy",
name:"Karlan Frostguard",faction:"Tri-Clan Militia · Shield",
wx:105,wy:-105,movMax:115,range:135,
maxHp:1200,hp:1200,maxShield:300,shield:180,
atk:215,atkRank:"B",def:510,defRank:"A",res:20,resRank:"C",
tags:[{text:"WEAK: ARTS",weak:true},{text:"HIGH DEF"}],
intents:[
{type:"buff",label:"🛡️ +180",desc:"🛡️ Glacial Wall — Gain +180 Shield",dmg:0,shield:180},
{type:"phys",label:"⚔️ 225",desc:"⚔️ Frost Halberd — Deal 225 PHYS",dmg:225,shield:0},
],
},
{
id:"e1",code:"FN-B04",tier:"BOSS",icon:"frostnova",pixel:"enemy_boss",
name:"FrostNova",faction:"Yeti Squadron · Ice Arts Master",
wx:215,wy:5,movMax:150,range:280,
maxHp:1980,hp:1980,maxShield:420,shield:260,
atk:335,atkRank:"S",def:320,defRank:"B",res:65,resRank:"S",
tags:[{text:"BOSS UNIT",weak:true},{text:"ARTS 280m"},{text:"WEAK: PHYS",weak:true}],
intents:[
{type:"arts",label:"⚡ 320",desc:"⚡ Black Ice Nova — Range 280m ARTS 320",dmg:320,shield:0},
{type:"boss",label:"⚡ 345",desc:"⚡ Absolute Zero — Heavy ARTS 345",dmg:345,shield:0},
],
},
{
id:"e2",code:"DG-E05",tier:"ELITE",icon:"degenbrecher",pixel:"enemy_fast",
name:"Degenbrecher",faction:"Karlan Trade · Black Knight",
wx:155,wy:145,movMax:225,range:155,
maxHp:1450,hp:1450,maxShield:240,shield:140,
atk:350,atkRank:"S",def:340,defRank:"B",res:30,resRank:"B",
tags:[{text:"BLITZ 225m"},{text:"WEAK: ARTS",weak:true}],
intents:[{type:"phys",label:"⚔️ 330",desc:"⚔️ Twin-Blade Sever — Blitz & Deal 330 PHYS",dmg:330,shield:0}],
},
],
},
};
const state={
stageId:"lungmen",
mode:"icon",
turn:1,
phase:"player",
busy:false,
sfxEnabled:true,
allies:[],
enemies:[],
buildings:[],
highGrounds:[],
deployables:[],
hazards:[],
loreFlash:null,
selectedAllyId:"a0",
lockedTargetId:"e1",
hoveredUnitId:null,
hoveredCmd:null,
aimingAoe:null,
stagedAoe:null,
pendingMove:null,
moveMode:false,
dragMove:null,
_suppressNextClickUntil:0,
stageSnapshot:null,
settings:{
confirmMove:localStorage.getItem("prts_confirm_move")!=="false",
confirmAction:localStorage.getItem("prts_confirm_action")!=="false",
},
actionQueue:[],
mouse:{sx:0,sy:0,inside:false},
cam:{
yaw:DEFAULT_YAW,
targetYaw:DEFAULT_YAW,
zoom:1.0,
targetZoom:1.0,
tilt:0.56,
scale:1.0,
dragging:false,
dragStartX:0,
dragStartYaw:DEFAULT_YAW,
},
hitStopUntil:0,
radarTime:0,
};
const els={
viewport:document.getElementById("battle-viewport"),
stageBg:document.getElementById("stage-bg"),
radarCanvas:document.getElementById("radar-canvas"),
vfxCanvas:document.getElementById("vfx-canvas"),
unitsLayer:document.getElementById("radar-units-layer"),
ghostUnit:document.getElementById("radar-ghost-unit"),
ghostTag:document.getElementById("ghost-tag"),
ghostPixelWrap:document.getElementById("ghost-pixel-wrap"),
hdrStageCode:document.getElementById("hdr-stage-code"),
hdrStageSub:document.getElementById("hdr-stage-sub"),
selStage:document.getElementById("sel-stage"),
btnRotLeft:document.getElementById("btn-rot-left"),
btnRotRight:document.getElementById("btn-rot-right"),
btnRotReset:document.getElementById("btn-rot-reset"),
btnModeToggle:document.getElementById("btn-mode-toggle"),
lblMode:document.getElementById("lbl-mode"),
btnReplayIntro:document.getElementById("btn-replay-intro"),
btnResetBattle:document.getElementById("btn-reset-battle"),
btnSfx:document.getElementById("btn-sfx"),
turnBadge:document.getElementById("turn-badge"),
phaseLabel:document.getElementById("phase-label"),
turnNum:document.getElementById("turn-num"),
battleLog:document.getElementById("battle-log"),
squadBar:document.getElementById("squad-hotkey-bar"),
selUnitImg:document.getElementById("sel-unit-img"),
selUnitName:document.getElementById("sel-unit-name"),
selUnitMeta:document.getElementById("sel-unit-meta"),
selMoveFill:document.getElementById("sel-move-fill"),
holoComms:document.getElementById("holo-comms"),
holoCommsImg:document.getElementById("holo-comms-img"),
holoCommsCaption:document.getElementById("holo-comms-caption"),
intelCard:document.getElementById("intel-card"),
intelTopTitle:document.getElementById("intel-top-title"),
intelLockStatus:document.getElementById("intel-lock-status"),
intelEmblem:document.getElementById("intel-emblem"),
intelCode:document.getElementById("intel-code"),
intelTier:document.getElementById("intel-tier"),
intelName:document.getElementById("intel-name"),
intelFaction:document.getElementById("intel-faction"),
intelHpVal:document.getElementById("intel-hp-val"),
intelShdVal:document.getElementById("intel-shd-val"),
intelHpBar:document.getElementById("intel-hp-bar"),
intelHpGain:document.getElementById("intel-hp-gain"),
intelShdBar:document.getElementById("intel-shd-bar"),
intelStaWrap:document.getElementById("intel-sta-wrap"),
intelStaVal:document.getElementById("intel-sta-val"),
intelStaDelta:document.getElementById("intel-sta-delta"),
intelStaBar:document.getElementById("intel-sta-bar"),
intelStaCost:document.getElementById("intel-sta-cost"),
intelStaGain:document.getElementById("intel-sta-gain"),
comboQueueBar:document.getElementById("combo-queue-bar"),
queueChips:document.getElementById("queue-chips"),
queueCostSummary:document.getElementById("queue-cost-summary"),
btnExecCombo:document.getElementById("btn-exec-combo"),
btnUndoQueue:document.getElementById("btn-undo-queue"),
btnClearQueue:document.getElementById("btn-clear-queue"),
intelAtk:document.getElementById("intel-atk"),
intelAtkRank:document.getElementById("intel-atk-rank"),
intelDef:document.getElementById("intel-def"),
intelDefRank:document.getElementById("intel-def-rank"),
intelRes:document.getElementById("intel-res"),
intelResRank:document.getElementById("intel-res-rank"),
intelMov:document.getElementById("intel-mov"),
intelTags:document.getElementById("intel-tags"),
intelIntentLbl:document.getElementById("intel-intent-lbl"),
intelIntentDesc:document.getElementById("intel-intent-desc"),
intelComposerBox:document.getElementById("intel-composer-box"),
selCompRace:document.getElementById("sel-comp-race"),
selCompJob:document.getElementById("sel-comp-job"),
selCompShape:document.getElementById("sel-comp-shape"),
selCompSize:document.getElementById("sel-comp-size"),
selCompStatus:document.getElementById("sel-comp-status"),
compPartsReadout:document.getElementById("comp-parts-readout"),
introOverlay:document.getElementById("intro-overlay"),
introTitle:document.getElementById("intro-title"),
introMeta:document.getElementById("intro-meta"),
btnEndTurn:document.getElementById("btn-end-turn"),
resultModal:document.getElementById("result-modal"),
resultBox:document.getElementById("result-box"),
resultTitle:document.getElementById("result-title"),
resultSub:document.getElementById("result-sub"),
btnModalRestart:document.getElementById("btn-modal-restart"),
};
const worldDist=(a,b)=>Math.hypot(a.wx-b.wx,a.wy-b.wy);
const sleep=(ms)=>new Promise((r)=>setTimeout(r,ms));
function getCameraCenter(){
const r=els.viewport.getBoundingClientRect();
const usableW=Math.max(600,r.width-80);
const scale=Math.min(1.18,Math.max(0.76,usableW/1060))*state.cam.zoom;
state.cam.scale=scale;
return{cx:r.width*0.50,cy:r.height*0.51,scale};
}
function scheduleHideIntelCard(){
clearTimeout(state.intelHideTimer);
state.intelHideTimer=setTimeout(()=>{
if(!state.hoveredUnitId&&!state.hoveringIntelCard){
els.intelCard.classList.remove("visible");
}
},140);
}
function worldToScreen(wx,wy,wz=0){
const{cx,cy,scale}=getCameraCenter();
const c=Math.cos(state.cam.yaw);
const s=Math.sin(state.cam.yaw);
const rx=wx*c-wy*s;
const ry=wx*s+wy*c;
return{
x:cx+rx*scale,
y:cy+ry*state.cam.tilt*scale-wz*scale,
depth:ry,
};
}
function screenToGround(sx,sy){
const{cx,cy,scale}=getCameraCenter();
const rx=(sx-cx)/scale;
const ry=(sy-cy)/(state.cam.tilt*scale);
const c=Math.cos(-state.cam.yaw);
const s=Math.sin(-state.cam.yaw);
return{
wx:rx*c-ry*s,
wy:rx*s+ry*c,
};
}
function isInsideBuilding(wx,wy,pad=26){
for(const b of state.buildings){
if(Math.abs(wx-b.wx)<b.w*0.5+pad&&Math.abs(wy-b.wy)<b.d*0.5+pad){
return b;
}
}
return null;
}
function clampMoveTargetWorld(unit,twx,twy){
let wx=Math.max(-WORLD_HALF_X+24,Math.min(WORLD_HALF_X-24,twx));
let wy=Math.max(-WORLD_HALF_Y+24,Math.min(WORLD_HALF_Y-24,twy));
const dx=wx-unit.wx,dy=wy-unit.wy;
const d=Math.hypot(dx,dy);
if(d>unit.movLeft){
const ratio=unit.movLeft/d;
wx=unit.wx+dx*ratio;
wy=unit.wy+dy*ratio;
}
const hit=isInsideBuilding(wx,wy,26);
if(hit){
const px=wx-hit.wx,py=wy-hit.wy;
const ox=hit.w*0.5+28-Math.abs(px);
const oy=hit.d*0.5+28-Math.abs(py);
if(ox<oy)wx=hit.wx+Math.sign(px||1)*(hit.w*0.5+28);
else wy=hit.wy+Math.sign(py||1)*(hit.d*0.5+28);
}
return{wx,wy};
}
let chibiEngine=null;
async function initChibiRig(){
try{
const manifest=await fetch("assets/manifest.json?t="+Date.now()).then((r)=>r.json());
const off=document.createElement("canvas");
off.width=400;off.height=400;
chibiEngine=new window.ChibiRigEngine(off,manifest);
try{
const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
if(saved&&typeof chibiEngine.applyState==="function")chibiEngine.applyState(saved);
}catch(_){}
chibiEngine.state.pose="combat";
if(!chibiEngine.state.weapon_hand||chibiEngine.state.weapon_hand==="none")chibiEngine.state.weapon_hand="weapon_sword_v7";
chibiEngine.state.compareRef="none";
chibiEngine.refImg=null;
await chibiEngine.syncAssets();
}catch(e){}
}
function renderLiveChibiFrame(dt){
if(!chibiEngine||state.mode!=="chibi")return;
const canvas=document.getElementById("primary-chibi-canvas");
if(!canvas)return;
chibiEngine.t+=dt;
if(chibiEngine.action){
chibiEngine.action.elapsed+=dt;
if(chibiEngine.action.elapsed>=chibiEngine.action.duration)chibiEngine.action=null;
}
const ctx=canvas.getContext("2d");
ctx.clearRect(0,0,canvas.width,canvas.height);
const meta=chibiEngine.loaded.outfit||{};
const scale=(315/Math.max(460,(meta.footY||877)-(meta.crownY||198)))*0.78;
chibiEngine.drawCharacter(ctx,canvas.width*0.5,canvas.height-24,scale,true);
}
let commsTimer=null;
function flashHoloComms(imgUrl,caption,hostile=false,durationMs=1350){
if(!els.holoComms)return;
if(els.holoCommsImg&&imgUrl)els.holoCommsImg.src=imgUrl;
if(els.holoCommsCaption)els.holoCommsCaption.textContent=caption;
els.holoComms.classList.toggle("hostile",!!hostile);
els.holoComms.classList.add("show");
clearTimeout(commsTimer);
commsTimer=setTimeout(()=>els.holoComms.classList.remove("show"),Math.max(900,Number(durationMs)||1350));
}
const radarCtx=els.radarCanvas.getContext("2d");
const vfxCtx=els.vfxCanvas.getContext("2d");
const vfx={slashes:[],beams:[],rings:[],particles:[],popups:[],trails:[],dust:[],flashAlpha:0,flashColor:"#38bdf8"};
function resizeCanvases(){
const r=els.viewport.getBoundingClientRect();
els.radarCanvas.width=r.width;
els.radarCanvas.height=r.height;
els.vfxCanvas.width=r.width;
els.vfxCanvas.height=r.height;
if(vfx.dust.length===0){
for(let i=0;i<28;i++){
vfx.dust.push({
x:Math.random()*r.width,y:Math.random()*r.height,
r:1+Math.random()*2,vx:-8-Math.random()*12,vy:-3-Math.random()*7,
a:0.14+Math.random()*0.3,gold:Math.random()<0.3,
});
}
}
}
function traceWorldCircle(ctx,wx,wy,radius,steps=48){
ctx.beginPath();
for(let i=0;i<=steps;i++){
const a=(i/steps)*Math.PI*2;
const p=worldToScreen(wx+Math.cos(a)*radius,wy+Math.sin(a)*radius,0);
if(i===0)ctx.moveTo(p.x,p.y);
else ctx.lineTo(p.x,p.y);
}
ctx.closePath();
}
function draw3DHighGround(ctx,hg){
const hw=hg.w*0.5,hd=hg.d*0.5;
const base=[
worldToScreen(hg.wx-hw,hg.wy-hd,0),worldToScreen(hg.wx+hw,hg.wy-hd,0),
worldToScreen(hg.wx+hw,hg.wy+hd,0),worldToScreen(hg.wx-hw,hg.wy+hd,0),
];
const top=[
worldToScreen(hg.wx-hw,hg.wy-hd,hg.h),worldToScreen(hg.wx+hw,hg.wy-hd,hg.h),
worldToScreen(hg.wx+hw,hg.wy+hd,hg.h),worldToScreen(hg.wx-hw,hg.wy+hd,hg.h),
];
const cDepth=worldToScreen(hg.wx,hg.wy,0).depth;
const walls=[
{idx:[0,1],shade:"rgba(14, 74, 110, 0.55)"},{idx:[1,2],shade:"rgba(18, 92, 136, 0.62)"},
{idx:[2,3],shade:"rgba(12, 66, 98, 0.55)"},{idx:[3,0],shade:"rgba(16, 84, 124, 0.62)"},
].map((w)=>({...w,depth:(base[w.idx[0]].depth+base[w.idx[1]].depth)*0.5}))
.filter((w)=>w.depth>cDepth-2).sort((a,b)=>a.depth-b.depth);
for(const w of walls){
const[i0,i1]=w.idx;
ctx.beginPath();
ctx.moveTo(base[i0].x,base[i0].y);ctx.lineTo(base[i1].x,base[i1].y);
ctx.lineTo(top[i1].x,top[i1].y);ctx.lineTo(top[i0].x,top[i0].y);
ctx.closePath();
ctx.fillStyle=w.shade;ctx.fill();
ctx.strokeStyle="rgba(56, 189, 248, 0.65)";ctx.lineWidth=1.2;ctx.stroke();
}
ctx.beginPath();
ctx.moveTo(top[0].x,top[0].y);ctx.lineTo(top[1].x,top[1].y);
ctx.lineTo(top[2].x,top[2].y);ctx.lineTo(top[3].x,top[3].y);
ctx.closePath();
ctx.fillStyle="rgba(56, 189, 248, 0.22)";ctx.fill();
ctx.strokeStyle="#7dd3fc";ctx.lineWidth=1.6;ctx.stroke();
for(let s=1;s<=3;s++){
const f=s/4;
const rx=hg.wx-hw+hg.w*f;
const pTop=worldToScreen(rx,hg.wy+hd,hg.h);
const pBot=worldToScreen(rx,hg.wy+hd,0);
ctx.strokeStyle="rgba(186, 230, 253, 0.55)";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(pTop.x,pTop.y);ctx.lineTo(pBot.x,pBot.y);ctx.stroke();
}
const tc=worldToScreen(hg.wx,hg.wy,hg.h);
ctx.fillStyle="#bae6fd";
ctx.font="800 8.5px ui-monospace, monospace";
ctx.textAlign="center";
ctx.fillText("HIGH GROUND",tc.x,tc.y+3);
}
function draw3DPawn(ctx,u,opts={}){
const isGhost=!!opts.isGhost;
const wx=opts.wx!==undefined?opts.wx:u.wx;
const wy=opts.wy!==undefined?opts.wy:u.wy;
const isAir=u.altitude==="air";
const airElev=isAir?64:0;
const baseZ=getGroundZ(wx,wy)+airElev;
const sc=getUnitSizeScale(u);
const scalePx=state.cam.scale*sc;
if(isAir&&u.hp>0){
const gZ=getGroundZ(wx,wy);
const gP=worldToScreen(wx,wy,gZ);
const aP=worldToScreen(wx,wy,baseZ);
ctx.save();
traceWorldCircle(ctx,wx,wy,20*sc,24);
ctx.fillStyle="rgba(4, 9, 18, 0.58)";ctx.fill();
ctx.strokeStyle="rgba(250, 204, 21, 0.45)";ctx.lineWidth=1.2;ctx.stroke();
ctx.strokeStyle="rgba(250, 204, 21, 0.35)";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(gP.x,gP.y);ctx.lineTo(aP.x,aP.y);ctx.stroke();
ctx.restore();
}
const pal=u.tier==="BOSS"
?{main:"#f59e0b",light:"#fde68a",dark:"rgba(180,83,9,0.62)",fill:"rgba(245,158,11,0.36)",glow:"#f59e0b"}
:u.isEnemy
?{main:"#f43f5e",light:"#fda4af",dark:"rgba(159,18,57,0.62)",fill:"rgba(244,63,94,0.36)",glow:"#f43f5e"}
:{main:"#38bdf8",light:"#e0f2fe",dark:"rgba(2,132,199,0.58)",fill:"rgba(56,189,248,0.32)",glow:"#38bdf8"};
const hpRatio=u.hp/(u.maxHp||1);
const isCrit=!isGhost&&hpRatio<0.3&&u.hp>0;
const imp=!isGhost?(u.impairment||"none"):"none";
const isFrozen=imp==="freeze";
const spinSpeed=isFrozen?0:isCrit?0.45:(u.id===state.selectedAllyId&&state.hoveredCmd)?2.5:u.isTank?0.85:1.45;
const spin=isFrozen?(u.spinPhase||0.4):(state.radarTime*spinSpeed+(u.spinPhase||0));
const bob=(u.hp>0&&!isFrozen)?Math.sin(state.radarTime*2.4+(u.spinPhase||0))*3.0+(u.leapZ||0):(u.leapZ||0);
const shockJitX=imp==="nervous"?(Math.sin(state.radarTime*58+(u.spinPhase||0))*2.2):0;
const glitch=(isCrit||imp==="necrosis")&&Math.sin(state.radarTime*28)>0.72?0.45:1;
ctx.save();
ctx.globalAlpha=(isGhost?0.48:u.hp<=0?0.16:1)*glitch;
if(!isGhost&&u.isTank&&u.hp>0){
const zRad=getTankZocRadius(u);
traceWorldCircle(ctx,wx,wy,zRad,48);
ctx.fillStyle=u.isEnemy?"rgba(244, 63, 94, 0.08)":(u.wallActive?"rgba(16, 185, 129, 0.14)":"rgba(16, 185, 129, 0.07)");
ctx.fill();
ctx.strokeStyle=u.isEnemy?"rgba(244, 63, 94, 0.55)":(u.wallActive?"#34d399":"rgba(16, 185, 129, 0.55)");
ctx.lineWidth=u.wallActive?2.4:1.4;
ctx.stroke();
if(u.wallActive){
const wallDir=u.isEnemy?-1:1;
const wOffX=wallDir*30;
const halfW=62;
const wPts=[
worldToScreen(wx+wOffX,wy-halfW,baseZ+2),
worldToScreen(wx+wOffX,wy+halfW,baseZ+2),
worldToScreen(wx+wOffX,wy+halfW,baseZ+48),
worldToScreen(wx+wOffX,wy-halfW,baseZ+48),
];
ctx.beginPath();
ctx.moveTo(wPts[0].x,wPts[0].y);wPts.forEach((p)=>ctx.lineTo(p.x,p.y));ctx.closePath();
ctx.fillStyle=u.isEnemy?"rgba(244, 63, 94, 0.24)":"rgba(16, 185, 129, 0.26)";
ctx.fill();
ctx.strokeStyle=u.isEnemy?"#fda4af":"#6ee7b7";
ctx.lineWidth=2.0;
ctx.stroke();
const wFront=worldToScreen(wx+wOffX+wallDir*14,wy+22,baseZ+4);
const gIco=PRTS_CANVAS_ICONS.guard;
if(gIco&&gIco.complete&&gIco.naturalWidth){
ctx.drawImage(gIco,wFront.x-38,wFront.y-9,11,11);
}
ctx.fillStyle=u.isEnemy?"#fda4af":"#6ee7b7";
ctx.font="800 8px ui-monospace, monospace";ctx.textAlign="left";
ctx.fillText("GUARD WALL",wFront.x-24,wFront.y);
}
}
traceWorldCircle(ctx,wx,wy,(u.tier==="BOSS"?34:24)*sc,32);
ctx.fillStyle=pal.fill;ctx.fill();
ctx.strokeStyle=(u.id===state.selectedAllyId&&!isGhost)?"#ffffff":pal.main;
ctx.lineWidth=(u.id===state.selectedAllyId&&!isGhost)?2.4:1.8;
ctx.stroke();
const pt=(lx,ly,lz,ang=spin)=>{
const ca=Math.cos(ang),sa=Math.sin(ang);
return worldToScreen(wx+(lx*ca-ly*sa)*sc,wy+(lx*sa+ly*ca)*sc,baseZ+(lz+bob)*sc);
};
const drawFrustum=(zBot,zTop,rBot,rTop,nSides,fillCol,strokeCol,ang=spin)=>{
const botPts=[],topPts=[];
for(let i=0;i<nSides;i++){
const a=(i/nSides)*Math.PI*2;
botPts.push(pt(Math.cos(a)*rBot,Math.sin(a)*rBot,zBot,ang));
topPts.push(pt(Math.cos(a)*rTop,Math.sin(a)*rTop,zTop,ang));
}
const faces=[];
for(let i=0;i<nSides;i++){
const ni=(i+1)%nSides;
faces.push({i,ni,d:(botPts[i].depth+botPts[ni].depth+topPts[i].depth+topPts[ni].depth)*0.25});
}
faces.sort((a,b)=>a.d-b.d);
for(const f of faces){
ctx.beginPath();
ctx.moveTo(botPts[f.i].x,botPts[f.i].y);ctx.lineTo(botPts[f.ni].x,botPts[f.ni].y);
ctx.lineTo(topPts[f.ni].x,topPts[f.ni].y);ctx.lineTo(topPts[f.i].x,topPts[f.i].y);
ctx.closePath();
ctx.fillStyle=fillCol;ctx.fill();
ctx.strokeStyle=strokeCol;ctx.lineWidth=1.15;ctx.stroke();
}
};
const drawSmoothConeVessel=(zBot,zTop,rBot,rTop,fillRatio)=>{
const cBot=worldToScreen(wx,wy,baseZ+(zBot+bob)*sc);
const cTop=worldToScreen(wx,wy,baseZ+(zTop+bob)*sc);
const rxBot=rBot*scalePx;
const ryBot=rBot*state.cam.tilt*scalePx;
const rxTop=rTop*scalePx;
const ryTop=rTop*state.cam.tilt*scalePx;
ctx.beginPath();
ctx.moveTo(cBot.x-rxBot,cBot.y);
ctx.lineTo(cTop.x-rxTop,cTop.y);
ctx.ellipse(cTop.x,cTop.y,Math.max(0.5,rxTop),Math.max(0.3,ryTop),0,Math.PI,0,false);
ctx.lineTo(cBot.x+rxBot,cBot.y);
ctx.ellipse(cBot.x,cBot.y,Math.max(0.5,rxBot),Math.max(0.3,ryBot),0,0,Math.PI,false);
ctx.closePath();
ctx.fillStyle="rgba(15, 23, 42, 0.22)";
ctx.fill();
ctx.strokeStyle=pal.light;
ctx.lineWidth=1.4;
ctx.stroke();
const ratio=Math.max(0,Math.min(1,fillRatio));
if(ratio>0.02){
const zMid=zBot+(zTop-zBot)*ratio;
const rMid=rBot+(rTop-rBot)*ratio;
const cMid=worldToScreen(wx,wy,baseZ+(zMid+bob)*sc);
const rxMid=rMid*scalePx;
const ryMid=rMid*state.cam.tilt*scalePx;
const liqGrad=ctx.createLinearGradient(cBot.x-rxBot,cBot.y,cBot.x+rxBot,cMid.y);
liqGrad.addColorStop(0,pal.dark);
liqGrad.addColorStop(0.5,pal.main);
liqGrad.addColorStop(1,pal.light);
ctx.beginPath();
ctx.moveTo(cBot.x-rxBot,cBot.y);
ctx.lineTo(cMid.x-rxMid,cMid.y);
ctx.ellipse(cMid.x,cMid.y,Math.max(0.5,rxMid),Math.max(0.3,ryMid),0,Math.PI,0,false);
ctx.lineTo(cBot.x+rxBot,cBot.y);
ctx.ellipse(cBot.x,cBot.y,Math.max(0.5,rxBot),Math.max(0.3,ryBot),0,0,Math.PI,false);
ctx.closePath();
ctx.fillStyle=liqGrad;
ctx.globalAlpha=(isGhost?0.35:0.78)*glitch;
ctx.fill();
if(ratio<0.98){
ctx.beginPath();
ctx.ellipse(cMid.x,cMid.y,Math.max(1,rxMid),Math.max(0.6,ryMid),0,0,Math.PI*2);
ctx.fillStyle=pal.light;
ctx.globalAlpha=0.65*glitch;
ctx.fill();
ctx.strokeStyle="#ffffff";
ctx.lineWidth=1.3;
ctx.globalAlpha=0.92*glitch;
ctx.stroke();
}
ctx.globalAlpha=(isGhost?0.48:u.hp<=0?0.16:1)*glitch;
}
for(let k=0;k<2;k++){
const a=spin+k*Math.PI;
if(Math.sin(a)<-0.1)continue;
const pb=pt(Math.cos(a)*rBot,Math.sin(a)*rBot,zBot,0);
const ptTop=pt(Math.cos(a)*rTop,Math.sin(a)*rTop,zTop,0);
ctx.strokeStyle="rgba(255,255,255,0.42)";
ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(pb.x,pb.y);ctx.lineTo(ptTop.x,ptTop.y);ctx.stroke();
}
if(rxTop>2){
ctx.beginPath();ctx.ellipse(cTop.x,cTop.y,rxTop,ryTop,0,0,Math.PI*2);
ctx.strokeStyle=pal.light;ctx.lineWidth=1.2;ctx.stroke();
}
};
const drawFacetedVessel=(zBot,zTop,rBot,rTop,nSides,fillRatio,ang=spin)=>{
drawFrustum(zBot,zTop,rBot,rTop,nSides,"rgba(15, 23, 42, 0.22)",pal.light,ang);
const ratio=Math.max(0,Math.min(1,fillRatio));
if(ratio>0.02){
const zMid=zBot+(zTop-zBot)*ratio;
const rMid=rBot+(rTop-rBot)*ratio;
drawFrustum(zBot,zMid,rBot*0.96,rMid*0.96,nSides,pal.fill,pal.main,ang);
if(ratio<0.98){
ctx.beginPath();
for(let i=0;i<=nSides;i++){
const a=((i%nSides)/nSides)*Math.PI*2;
const p=pt(Math.cos(a)*rMid,Math.sin(a)*rMid,zMid,ang);
if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
}
ctx.strokeStyle="#ffffff";
ctx.lineWidth=1.5;
ctx.stroke();
}
}
};
if(u.isEnemy){
const uNameLow=String(u.name||"").toLowerCase();
const model=u.model||u.icon||"heavy_defender";
const isPatriotModel=model==="patriot"||/patriot|wendigo/.test(uNameLow);
const isPursuerModel=model==="emperor_blade"||/emperor.*blade|pursuer|collapsal|dominion/.test(uNameLow);
if(isPatriotModel){
drawFacetedVessel(5,42,14,15,6,hpRatio,spin*0.45);
const spBot=pt(22,4,4,0.2),spTop=pt(22,4,62,0.2),spTip=pt(25,4,52,0.2);
ctx.strokeStyle="#fde68a";ctx.lineWidth=2.6*scalePx;
ctx.beginPath();ctx.moveTo(spBot.x,spBot.y);ctx.lineTo(spTop.x,spTop.y);ctx.lineTo(spTip.x,spTip.y);ctx.stroke();
const sh=[pt(-20,-10,12,0.2),pt(-20,10,12,0.2),pt(-20,10,38,0.2),pt(-20,-10,38,0.2)];
ctx.beginPath();ctx.moveTo(sh[0].x,sh[0].y);sh.forEach((p)=>ctx.lineTo(p.x,p.y));ctx.closePath();
ctx.fillStyle="rgba(245,158,11,0.42)";ctx.fill();ctx.strokeStyle="#fde68a";ctx.lineWidth=1.6;ctx.stroke();
const hc=worldToScreen(wx,wy,baseZ+(49+bob)*sc);
const hr=9.5*scalePx;
ctx.beginPath();ctx.arc(hc.x,hc.y,hr,0,Math.PI*2);
ctx.fillStyle=pal.main;ctx.shadowColor=pal.glow;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle="#ffffff";ctx.fillRect(hc.x-hr*0.55,hc.y-hr*0.12,hr*1.1,hr*0.25);
ctx.strokeStyle="#fde68a";ctx.lineWidth=2.6*scalePx;
ctx.beginPath();
ctx.moveTo(hc.x-hr*0.6,hc.y-hr*0.6);ctx.quadraticCurveTo(hc.x-hr*1.8,hc.y-hr*1.2,hc.x-hr*1.4,hc.y-hr*2.1);
ctx.moveTo(hc.x+hr*0.6,hc.y-hr*0.6);ctx.quadraticCurveTo(hc.x+hr*1.8,hc.y-hr*1.2,hc.x+hr*1.4,hc.y-hr*2.1);
ctx.stroke();
}else if(isPursuerModel){
drawFacetedVessel(4,44,15,11,5,hpRatio,spin*0.35);
const bBot=pt(20,-6,6,0.25),bTop=pt(24,8,56,0.25),bEdge=pt(16,4,46,0.25);
ctx.strokeStyle="#f43f5e";ctx.lineWidth=2.8*scalePx;
ctx.beginPath();ctx.moveTo(bBot.x,bBot.y);ctx.lineTo(bTop.x,bTop.y);ctx.lineTo(bEdge.x,bEdge.y);ctx.stroke();
const hc=worldToScreen(wx,wy,baseZ+(48+bob)*sc);
const hr=9*scalePx;
ctx.beginPath();ctx.arc(hc.x,hc.y,hr,0,Math.PI*2);
ctx.fillStyle="#18181b";ctx.shadowColor="#a855f7";ctx.shadowBlur=16;ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle="#f43f5e";ctx.fillRect(hc.x-hr*0.6,hc.y-hr*0.14,hr*1.2,hr*0.24);
}else if(model==="troupe_phantom"||/lucian|blood diamond|mouthpiece|playwright|wandering puppet|crimson shadow/.test(uNameLow)){
drawFacetedVessel(4,42,13,10,5,hpRatio,spin*0.45);
const hc=worldToScreen(wx,wy,baseZ+(48+bob)*sc);
const hr=9*scalePx;
ctx.beginPath();ctx.ellipse(hc.x,hc.y,hr*0.85,hr*1.15,0,0,Math.PI*2);
ctx.fillStyle="#fef2f2";ctx.shadowColor="#f43f5e";ctx.shadowBlur=14;ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle="#9f1239";ctx.fillRect(hc.x-hr*0.45,hc.y-hr*0.2,hr*0.3,hr*0.22);ctx.fillRect(hc.x+hr*0.15,hc.y-hr*0.2,hr*0.3,hr*0.22);
ctx.strokeStyle="#fb7185";ctx.lineWidth=1.8*scalePx;
ctx.beginPath();ctx.ellipse(hc.x,hc.y+hr*1.3,hr*1.7,hr*0.45,Math.sin(spin)*0.3,0,Math.PI*2);ctx.stroke();
}else if(model==="frost_caster"||/frostnova|frost buck|snow doe|snowpriest|yeti frost/.test(uNameLow)){
drawFacetedVessel(6,40,12,11,5,hpRatio,spin*0.55);
const stB=pt(18,0,6,0.2),stT=pt(18,0,54,0.2);
ctx.strokeStyle="#7dd3fc";ctx.lineWidth=2.2*scalePx;
ctx.beginPath();ctx.moveTo(stB.x,stB.y);ctx.lineTo(stT.x,stT.y);ctx.stroke();
ctx.fillStyle="#e0f2fe";ctx.beginPath();ctx.arc(stT.x,stT.y,4.5*scalePx,0,Math.PI*2);ctx.fill();
const hc=worldToScreen(wx,wy,baseZ+(46+bob)*sc);
ctx.strokeStyle="#38bdf8";ctx.lineWidth=1.6*scalePx;
ctx.beginPath();ctx.ellipse(hc.x,hc.y+4*scalePx,16*scalePx,5.5*scalePx,spin*0.3,0,Math.PI*2);ctx.stroke();
}else if(model==="flame_draco"||/talulah|mandragora|dublinn flame/.test(uNameLow)){
drawFacetedVessel(5,42,13,12,5,hpRatio,spin*0.45);
const wL=pt(-26,-8,44,0.2),wC=pt(0,0,28,0.2),wR=pt(26,8,44,0.2);
ctx.strokeStyle="#fb923c";ctx.lineWidth=2.8*scalePx;
ctx.beginPath();ctx.moveTo(wL.x,wL.y);ctx.lineTo(wC.x,wC.y);ctx.lineTo(wR.x,wR.y);ctx.stroke();
const swB=pt(18,6,8,0.2),swT=pt(26,12,56,0.2);
ctx.strokeStyle="#fde047";ctx.lineWidth=2.6*scalePx;
ctx.beginPath();ctx.moveTo(swB.x,swB.y);ctx.lineTo(swT.x,swT.y);ctx.stroke();
}else if(model==="steam_knight"||/steam knight|steam-armor|lost colossus|big sad lock|powered exosuit|gopnik/.test(uNameLow)){
drawFacetedVessel(6,44,17,17,6,hpRatio,spin*0.28);
const p1B=pt(-12,-8,36,0),p1T=pt(-14,-8,56,0),p2B=pt(12,-8,36,0),p2T=pt(14,-8,56,0);
ctx.strokeStyle="#fbbf24";ctx.lineWidth=3.2*scalePx;
ctx.beginPath();ctx.moveTo(p1B.x,p1B.y);ctx.lineTo(p1T.x,p1T.y);ctx.moveTo(p2B.x,p2B.y);ctx.lineTo(p2T.x,p2T.y);ctx.stroke();
const hc=worldToScreen(wx,wy,baseZ+(46+bob)*sc);
ctx.fillStyle="#f59e0b";ctx.fillRect(hc.x-8*scalePx,hc.y-3*scalePx,16*scalePx,5*scalePx);
}else if(model==="knight_lancer"||/blood knight|corrupted arena|forsaken one|shadow knight/.test(uNameLow)){
drawFacetedVessel(5,40,13,13,5,hpRatio,spin*0.45);
const lB=pt(18,-10,8,0.25),lT=pt(28,12,62,0.25);
ctx.strokeStyle="#f87171";ctx.lineWidth=3.0*scalePx;
ctx.beginPath();ctx.moveTo(lB.x,lB.y);ctx.lineTo(lT.x,lT.y);ctx.stroke();
const hc=worldToScreen(wx,wy,baseZ+(47+bob)*sc);
ctx.fillStyle="#fef08a";ctx.beginPath();ctx.moveTo(hc.x,hc.y-12*scalePx);ctx.lineTo(hc.x-7*scalePx,hc.y+4*scalePx);ctx.lineTo(hc.x+7*scalePx,hc.y+4*scalePx);ctx.closePath();ctx.fill();
}else if(model==="seaborn_horror"||/ishar|seaborn|nethersea|sea crawler|abyssal husk/.test(uNameLow)){
drawFacetedVessel(7,38,15,11,5,hpRatio,spin*0.55);
const hc=worldToScreen(wx,wy,baseZ+(38+bob)*sc);
ctx.strokeStyle="#22d3ee";ctx.lineWidth=2.0*scalePx;
for(let ti=-2;ti<=2;ti++){
const tip=pt(ti*10,Math.sin(spin+ti)*8,54+(ti%2)*6,0);
ctx.beginPath();ctx.moveTo(hc.x,hc.y);ctx.quadraticCurveTo(hc.x+ti*8*scalePx,hc.y-12*scalePx,tip.x,tip.y);ctx.stroke();
}
ctx.fillStyle="#67e8f9";ctx.beginPath();ctx.arc(hc.x,hc.y,6.5*scalePx,0,Math.PI*2);ctx.fill();
}else if(model==="sanguinarch_lord"||/sanguinarch|theresis|manfred|sarkaz royal/.test(uNameLow)){
drawFacetedVessel(4,44,14,12,5,hpRatio,spin*0.35);
const hc=worldToScreen(wx,wy,baseZ+(50+bob)*sc);
ctx.strokeStyle="#dc2626";ctx.lineWidth=2.2*scalePx;
ctx.beginPath();ctx.arc(hc.x,hc.y,13*scalePx,0,Math.PI*2);ctx.stroke();
ctx.fillStyle="#ef4444";ctx.beginPath();ctx.moveTo(hc.x,hc.y-11*scalePx);ctx.lineTo(hc.x+7*scalePx,hc.y);ctx.lineTo(hc.x,hc.y+11*scalePx);ctx.lineTo(hc.x-7*scalePx,hc.y);ctx.closePath();ctx.fill();
}else if(model==="sui_construct"||/sui-xiang|sui-ink|tianshi/.test(uNameLow)){
drawFacetedVessel(4,44,13,13,6,hpRatio,spin*0.4);
const hc=worldToScreen(wx,wy,baseZ+(46+bob)*sc);
ctx.strokeStyle="#eab308";ctx.lineWidth=2.0*scalePx;
ctx.beginPath();ctx.ellipse(hc.x,hc.y,17*scalePx,6*scalePx,-0.45,0,Math.PI*2);ctx.stroke();
ctx.beginPath();ctx.ellipse(hc.x,hc.y,17*scalePx,6*scalePx,0.45,0,Math.PI*2);ctx.stroke();
}else if(u.tier==="BOSS"||u.isBoss){
drawFacetedVessel(5,40,14,13,6,hpRatio,spin*0.5);
const hc=worldToScreen(wx,wy,baseZ+(46+bob)*sc);
const hr=8.5*scalePx;
ctx.beginPath();ctx.arc(hc.x,hc.y,hr,0,Math.PI*2);
ctx.fillStyle=pal.main;ctx.shadowColor=pal.glow;ctx.shadowBlur=12;ctx.fill();ctx.shadowBlur=0;
ctx.fillStyle="#ffffff";ctx.fillRect(hc.x-hr*0.5,hc.y-hr*0.1,hr,hr*0.2);
}else if(model==="air_drone"||u.altitude==="air"){
const c=worldToScreen(wx,wy,baseZ+(14+bob)*sc);
const wL=pt(-22,-6,16,spin*0.25),wR=pt(22,6,16,spin*0.25);
const nose=pt(-12,10,12,spin*0.25),tail=pt(12,-10,18,spin*0.25);
ctx.beginPath();
ctx.moveTo(wL.x,wL.y);ctx.lineTo(nose.x,nose.y);ctx.lineTo(wR.x,wR.y);ctx.lineTo(tail.x,tail.y);ctx.closePath();
ctx.fillStyle=`rgba(244, 63, 94, ${0.22+hpRatio*0.45})`;ctx.fill();
ctx.strokeStyle="#fde047";ctx.lineWidth=1.8;ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(c.x,c.y,4.5*scalePx,0,Math.PI*2);ctx.fill();
const aIco=PRTS_CANVAS_ICONS.air_drone;
if(aIco&&aIco.complete&&aIco.naturalWidth){
ctx.drawImage(aIco,c.x-9,c.y-28*scalePx,18,18);
}
}else if(model==="hound"||model==="guerrilla_hound"){
const bL=pt(-18,0,12,0),bR=pt(16,0,14,0),bT=pt(-4,0,22,0),bB=pt(-4,0,7,0);
ctx.beginPath();ctx.moveTo(bL.x,bL.y);ctx.lineTo(bT.x,bT.y);ctx.lineTo(bR.x,bR.y);ctx.lineTo(bB.x,bB.y);ctx.closePath();
ctx.fillStyle=`rgba(244, 63, 94, ${0.12+hpRatio*0.48})`;ctx.fill();ctx.strokeStyle=pal.light;ctx.lineWidth=1.6;ctx.stroke();
const leg1=pt(-12,6,0,0),leg2=pt(10,6,0,0),tur=pt(-16,0,25,0);
ctx.strokeStyle=pal.main;ctx.lineWidth=2.2*scalePx;
ctx.beginPath();ctx.moveTo(bL.x,bL.y);ctx.lineTo(leg1.x,leg1.y);ctx.moveTo(bR.x,bR.y);ctx.lineTo(leg2.x,leg2.y);
ctx.moveTo(bT.x,bT.y);ctx.lineTo(tur.x,tur.y);ctx.stroke();
const eye=pt(-14,0,14,0);
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(eye.x,eye.y,2.8*scalePx,0,Math.PI*2);ctx.fill();
}else{
drawFacetedVessel(5,34,15,14,6,hpRatio,spin*0.5);
const sh=[pt(-18,-11,6,0),pt(-18,11,6,0),pt(-18,11,34,0),pt(-18,-11,34,0)];
ctx.beginPath();ctx.moveTo(sh[0].x,sh[0].y);sh.forEach((p)=>ctx.lineTo(p.x,p.y));ctx.closePath();
ctx.fillStyle="rgba(244,63,94,0.42)";ctx.fill();ctx.strokeStyle="#fda4af";ctx.lineWidth=1.8;ctx.stroke();
const hc=worldToScreen(wx,wy,baseZ+(41+bob)*sc);
const hr=8.5*scalePx;
ctx.beginPath();ctx.arc(hc.x,hc.y,hr,0,Math.PI*2);ctx.fillStyle=pal.main;ctx.fill();
ctx.fillStyle="#ffffff";ctx.fillRect(hc.x-hr*0.55,hc.y-hr*0.14,hr*1.1,hr*0.24);
}
if(!isGhost&&u.shield>0&&u.hp>0){
drawFrustum(4,(u.tier==="BOSS"?58:48),22,22,6,"rgba(16,185,129,0.05)","rgba(52,211,153,0.52)",-spin*0.6);
}
ctx.restore();
return;
}
const shape=u.shape||"female_cone";
if(shape==="female_cone"){
drawSmoothConeVessel(6,36,15.5,1.5,hpRatio);
}else if(shape==="female_pyr"){
drawFacetedVessel(6,36,16,1.5,4,hpRatio);
}else if(shape==="male_cone"){
drawSmoothConeVessel(6,36,1.5,15.5,hpRatio);
}else if(shape==="male_pyr"){
drawFacetedVessel(6,36,1.5,16,4,hpRatio);
}else if(shape==="neutral"){
drawSmoothConeVessel(6,36,10.5,10.5,hpRatio);
}else if(shape==="tank"){
drawFacetedVessel(5,38,16,15,6,hpRatio);
drawFrustum(14,30,19,19,6,"rgba(56,189,248,0.08)",pal.main);
}
const headCenter=worldToScreen(wx,wy,baseZ+(44+bob)*sc);
const headR=9.0*scalePx;
const hgGrad=ctx.createRadialGradient(headCenter.x-headR*0.3,headCenter.y-headR*0.3,headR*0.15,headCenter.x,headCenter.y,headR);
hgGrad.addColorStop(0,"#ffffff");hgGrad.addColorStop(0.55,pal.light);hgGrad.addColorStop(1,pal.main);
ctx.beginPath();ctx.arc(headCenter.x,headCenter.y,headR,0,Math.PI*2);
ctx.fillStyle=hgGrad;ctx.shadowColor=pal.glow;ctx.shadowBlur=10;ctx.fill();ctx.shadowBlur=0;
const raceParts=(window.TerraChibiAdapter&&u.race)?window.TerraChibiAdapter.mapRace(u.race):{};
const earId=raceParts.races_ears||"none";
const hornId=raceParts.races_horns||"none";
const haloId=raceParts.races_halos||"none";
ctx.fillStyle=pal.light;
if(earId.includes("cautus")){
ctx.beginPath();
ctx.ellipse(headCenter.x-headR*0.48,headCenter.y-headR*1.45,headR*0.24,headR*0.78,-0.14,0,Math.PI*2);
ctx.ellipse(headCenter.x+headR*0.48,headCenter.y-headR*1.45,headR*0.24,headR*0.78,0.14,0,Math.PI*2);
ctx.fill();
}else if(earId.includes("ursus")){
ctx.beginPath();
ctx.arc(headCenter.x-headR*0.72,headCenter.y-headR*0.72,headR*0.34,0,Math.PI*2);
ctx.arc(headCenter.x+headR*0.72,headCenter.y-headR*0.72,headR*0.34,0,Math.PI*2);
ctx.fill();
}else if(earId.includes("elf")){
ctx.beginPath();
ctx.moveTo(headCenter.x-headR*0.9,headCenter.y);ctx.lineTo(headCenter.x-headR*1.65,headCenter.y-headR*0.3);ctx.lineTo(headCenter.x-headR*0.85,headCenter.y+headR*0.25);
ctx.moveTo(headCenter.x+headR*0.9,headCenter.y);ctx.lineTo(headCenter.x+headR*1.65,headCenter.y-headR*0.3);ctx.lineTo(headCenter.x+headR*0.85,headCenter.y+headR*0.25);
ctx.fill();
}else if(earId!=="none"){
ctx.beginPath();
ctx.moveTo(headCenter.x-headR*0.85,headCenter.y-headR*0.35);ctx.lineTo(headCenter.x-headR*0.6,headCenter.y-headR*1.45);ctx.lineTo(headCenter.x-headR*0.15,headCenter.y-headR*0.75);
ctx.moveTo(headCenter.x+headR*0.85,headCenter.y-headR*0.35);ctx.lineTo(headCenter.x+headR*0.6,headCenter.y-headR*1.45);ctx.lineTo(headCenter.x+headR*0.15,headCenter.y-headR*0.75);
ctx.fill();
}
if(hornId!=="none"){
ctx.strokeStyle=pal.light;ctx.lineWidth=2.2*scalePx;
ctx.beginPath();
ctx.moveTo(headCenter.x-headR*0.6,headCenter.y-headR*0.7);ctx.quadraticCurveTo(headCenter.x-headR*1.5,headCenter.y-headR*1.1,headCenter.x-headR*1.2,headCenter.y-headR*1.85);
ctx.moveTo(headCenter.x+headR*0.6,headCenter.y-headR*0.7);ctx.quadraticCurveTo(headCenter.x+headR*1.5,headCenter.y-headR*1.1,headCenter.x+headR*1.2,headCenter.y-headR*1.85);
ctx.stroke();
}
if(haloId!=="none"){
ctx.strokeStyle="#fde68a";ctx.lineWidth=2.0*scalePx;
ctx.shadowColor="#f59e0b";ctx.shadowBlur=8;
ctx.beginPath();ctx.ellipse(headCenter.x,headCenter.y-headR*1.55,headR*1.05,headR*0.32,0,0,Math.PI*2);ctx.stroke();
ctx.shadowBlur=0;
}
if(!isGhost&&u.shield>0&&u.hp>0){
drawFrustum(4,54,21,21,6,"rgba(16, 185, 129, 0.05)","rgba(52, 211, 153, 0.56)",-spin*0.65);
}
if(!isGhost&&imp!=="none"&&u.hp>0){
drawImpairmentOverlay(ctx,wx+shockJitX,wy,baseZ,sc,scalePx,imp,pt,drawFrustum);
}
ctx.restore();
}
function drawImpairmentOverlay(ctx,wx,wy,baseZ,sc,scalePx,imp,pt,drawFrustum){
const t=state.radarTime;
const cMid=worldToScreen(wx,wy,baseZ+28*sc);
if(imp==="freeze"){
drawFrustum(2,58,22,14,6,"rgba(125, 211, 252, 0.24)","#e0f2fe",0.35);
const topTip=worldToScreen(wx,wy,baseZ+66*sc);
ctx.strokeStyle="#e0f2fe";ctx.lineWidth=1.6;
for(let i=0;i<6;i++){
const a=(i/6)*Math.PI*2+0.35;
const p=pt(Math.cos(a)*14,Math.sin(a)*14,58,0.35);
ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(topTip.x,topTip.y);ctx.stroke();
}
}else if(imp==="burn"){
for(let i=0;i<6;i++){
const phase=(t*1.4+i*0.17)%1;
const ang=i*1.1+t*1.6;
const r=(10+Math.sin(phase*Math.PI)*7)*sc;
const ep=worldToScreen(wx+Math.cos(ang)*r,wy+Math.sin(ang)*r,baseZ+(8+phase*48)*sc);
ctx.fillStyle=phase<0.4?"#fde047":"#f97316";
ctx.globalAlpha=1-phase;
ctx.fillRect(ep.x-2,ep.y-2,4,4);
}
}else if(imp==="nervous"){
ctx.strokeStyle="#facc15";ctx.lineWidth=1.8;
for(let b=0;b<2;b++){
const baseA=t*5+b*Math.PI;
ctx.beginPath();
for(let s=0;s<=4;s++){
const z=8+s*11;
const jit=(s===0||s===4)?0:Math.sin(t*42+s*7+b)*6;
const p=worldToScreen(wx+Math.cos(baseA)*(16+jit)*sc,wy+Math.sin(baseA)*(16+jit)*sc,baseZ+z*sc);
if(s===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
}
ctx.stroke();
}
}else if(imp==="necrosis"){
ctx.strokeStyle="#a855f7";ctx.lineWidth=1.8;
for(let i=0;i<3;i++){
const ph=(t*0.9+i*0.33)%1;
const p=worldToScreen(wx,wy,baseZ+(10+ph*44)*sc);
ctx.globalAlpha=(1-ph)*0.8;
ctx.beginPath();ctx.ellipse(p.x,p.y,18*scalePx,7*scalePx,0,0,Math.PI*2);ctx.stroke();
}
}else if(imp==="corrosion"){
for(let i=0;i<6;i++){
const ph=(t*1.1+i*0.19)%1;
const ang=i*1.05;
const ep=worldToScreen(wx+Math.cos(ang)*15*sc,wy+Math.sin(ang)*15*sc,baseZ+(6+ph*42)*sc);
ctx.strokeStyle="#4ade80";ctx.fillStyle="rgba(74, 222, 128, 0.35)";
ctx.globalAlpha=1-ph;
ctx.beginPath();ctx.arc(ep.x,ep.y,(2.2+(1-ph)*2.5)*scalePx,0,Math.PI*2);ctx.fill();ctx.stroke();
}
}
ctx.globalAlpha=1;
const icoTxt={burn:"BURN",freeze:"FROZEN",nervous:"SHOCK",necrosis:"NECROSIS",corrosion:"CORRODE"}[imp];
if(icoTxt){
const sImg=PRTS_CANVAS_ICONS[imp];
const ty=cMid.y-34*scalePx;
if(sImg&&sImg.complete&&sImg.naturalWidth){
ctx.drawImage(sImg,cMid.x-28,ty-10,12,12);
}
ctx.font="800 8.5px ui-monospace, monospace";
ctx.fillStyle="#fff";ctx.textAlign="left";
ctx.fillText(icoTxt,cMid.x-13,ty);
}
}
function draw3DHazard(ctx,hz){
ctx.save();
const pulse=0.72+Math.sin(state.radarTime*3.8)*0.22;
if(hz.type==="burn_lane"){
const fx=Math.cos(hz.angle),fy=Math.sin(hz.angle);
const px=-fy*hz.halfWidth,py=fx*hz.halfWidth;
const ex=hz.wx+fx*hz.length,ey=hz.wy+fy*hz.length;
const pts=[
worldToScreen(hz.wx+px,hz.wy+py,1),worldToScreen(ex+px,ey+py,1),
worldToScreen(ex-px,ey-py,1),worldToScreen(hz.wx-px,hz.wy-py,1),
];
ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);pts.forEach((p)=>ctx.lineTo(p.x,p.y));ctx.closePath();
ctx.fillStyle=`rgba(249, 115, 22, ${0.22*pulse})`;ctx.fill();
ctx.strokeStyle="#fb923c";ctx.lineWidth=1.8;ctx.stroke();
for(let i=0;i<6;i++){
const frac=((state.radarTime*0.35+i/6)%1);
const lx=hz.wx+fx*hz.length*frac,ly=hz.wy+fy*hz.length*frac;
const ep=worldToScreen(lx,ly,4+((state.radarTime*28+i*9)%24));
ctx.fillStyle=i%2===0?"#fde047":"#f97316";
ctx.fillRect(ep.x-2,ep.y-2,4,4);
}
const mid=worldToScreen(hz.wx+fx*hz.length*0.5,hz.wy+fy*hz.length*0.5,6);
ctx.fillStyle="#fed7aa";ctx.font="800 8px ui-monospace, monospace";ctx.textAlign="center";
ctx.fillText(`PYROCLASTIC (${hz.turnsLeft}T)`,mid.x,mid.y);
}else if(hz.type==="burn_zone"||hz.type==="frost_zone"||hz.type==="corrosion_zone"){
const isBurn=hz.type==="burn_zone",isFrost=hz.type==="frost_zone";
const fillCol=isBurn?`rgba(249, 115, 22, ${0.18*pulse})`:isFrost?`rgba(56, 189, 248, ${0.16*pulse})`:`rgba(74, 222, 128, ${0.16*pulse})`;
const strokeCol=isBurn?"#fb923c":isFrost?"#7dd3fc":"#4ade80";
const txtCol=isBurn?"#fed7aa":isFrost?"#e0f2fe":"#bbf7d0";
const r=hz.radius||56;
traceWorldCircle(ctx,hz.wx,hz.wy,r,44);
ctx.fillStyle=fillCol;ctx.fill();
ctx.strokeStyle=strokeCol;ctx.lineWidth=1.6;ctx.stroke();
traceWorldCircle(ctx,hz.wx,hz.wy,r*(0.4+((state.radarTime*0.42)%0.6)),32);
ctx.strokeStyle=strokeCol;ctx.globalAlpha=0.4;ctx.lineWidth=1.1;ctx.stroke();
ctx.globalAlpha=1;
const c=worldToScreen(hz.wx,hz.wy,4);
ctx.fillStyle=txtCol;ctx.font="800 8px ui-monospace, monospace";ctx.textAlign="center";
ctx.fillText((hz.label||hz.type).toUpperCase(),c.x,c.y+3);
}else if(hz.type==="slow_zone"){
traceWorldCircle(ctx,hz.wx,hz.wy,hz.radius,48);
ctx.fillStyle=`rgba(168, 85, 247, ${0.15*pulse})`;ctx.fill();
ctx.strokeStyle="rgba(192, 132, 252, 0.72)";ctx.lineWidth=1.8;ctx.stroke();
traceWorldCircle(ctx,hz.wx,hz.wy,hz.radius*(0.45+((state.radarTime*0.45)%0.55)),36);
ctx.strokeStyle="rgba(233, 213, 255, 0.4)";ctx.lineWidth=1.2;ctx.stroke();
const c=worldToScreen(hz.wx,hz.wy,4);
ctx.fillStyle="#e9d5ff";ctx.font="800 8px ui-monospace, monospace";ctx.textAlign="center";
ctx.fillText(`${hz.label||"GRAVITY WELL"} (${hz.turnsLeft}T)`,c.x,c.y);
}
ctx.restore();
}
function draw3DDeployable(ctx,dep){
const gz=getGroundZ(dep.wx,dep.wy);
const sc=state.cam.scale;
const t=state.radarTime;
ctx.save();
if(dep.type==="spotter"||dep.type==="partner"||dep.type==="summon"){
const isSum=dep.type==="summon";
const col=isSum?"#f97316":"#38bdf8";
if(dep.type==="spotter"&&dep.radius){
traceWorldCircle(ctx,dep.wx,dep.wy,dep.radius,44);
ctx.fillStyle="rgba(56, 189, 248, 0.05)";ctx.fill();
ctx.strokeStyle="rgba(125, 211, 252, 0.42)";ctx.lineWidth=1.2;ctx.stroke();
const sweepR=dep.radius*((t*0.48)%1);
traceWorldCircle(ctx,dep.wx,dep.wy,sweepR,36);
ctx.strokeStyle=`rgba(125, 211, 252, ${0.55*(1-sweepR/dep.radius)})`;ctx.lineWidth=1.5;ctx.stroke();
}
const pBot=worldToScreen(dep.wx,dep.wy,gz+4);
const pTop=worldToScreen(dep.wx,dep.wy,gz+(isSum?34:26)+Math.sin(t*3.1)*2.5);
traceWorldCircle(ctx,dep.wx,dep.wy,isSum?18:13,24);
ctx.fillStyle=isSum?"rgba(249,115,22,0.28)":"rgba(56,189,248,0.26)";ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.stroke();
ctx.beginPath();
ctx.moveTo(pBot.x-10*sc,pBot.y);ctx.lineTo(pTop.x,pTop.y);ctx.lineTo(pBot.x+10*sc,pBot.y);ctx.closePath();
ctx.fillStyle=isSum?"rgba(249,115,22,0.52)":"rgba(56,189,248,0.48)";ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;ctx.stroke();
const ico=PRTS_CANVAS_ICONS[isSum?"summon":"spotter"];
if(ico&&ico.complete&&ico.naturalWidth)ctx.drawImage(ico,pTop.x-8,pTop.y-20,16,16);
ctx.fillStyle=isSum?"#fed7aa":"#bae6fd";ctx.font="800 8px ui-monospace, monospace";ctx.textAlign="center";
ctx.fillText(dep.label||dep.type.toUpperCase(),pBot.x,pBot.y+12);
}else if(dep.type==="mine"){
traceWorldCircle(ctx,dep.wx,dep.wy,dep.radius||95,40);
ctx.fillStyle="rgba(244, 63, 94, 0.05)";ctx.fill();
ctx.strokeStyle="rgba(244, 63, 94, 0.45)";ctx.lineWidth=1.3;ctx.stroke();
const c=worldToScreen(dep.wx,dep.wy,gz+3);
traceWorldCircle(ctx,dep.wx,dep.wy,11,20);
ctx.fillStyle="rgba(244, 63, 94, 0.65)";ctx.fill();
ctx.strokeStyle="#fda4af";ctx.lineWidth=1.4;ctx.stroke();
const mIco=PRTS_CANVAS_ICONS.mine;
if(mIco&&mIco.complete&&mIco.naturalWidth)ctx.drawImage(mIco,c.x-8,c.y-18,16,16);
}else if(dep.type==="spectral_cage"){
const r=dep.radius||68;
traceWorldCircle(ctx,dep.wx,dep.wy,r,36);
ctx.fillStyle="rgba(168, 85, 247, 0.14)";ctx.fill();
ctx.strokeStyle="rgba(192, 132, 252, 0.72)";ctx.lineWidth=1.6;ctx.stroke();
const c=worldToScreen(dep.wx,dep.wy,gz);
const top=worldToScreen(dep.wx,dep.wy,gz+44);
ctx.beginPath();ctx.ellipse(c.x,c.y,r*sc*0.72,44*sc,0,Math.PI,0,false);
ctx.fillStyle="rgba(168, 85, 247, 0.11)";ctx.fill();
ctx.strokeStyle="rgba(216, 180, 254, 0.65)";ctx.lineWidth=1.4;ctx.stroke();
const cIco=PRTS_CANVAS_ICONS.spectral_cage;
if(cIco&&cIco.complete&&cIco.naturalWidth)ctx.drawImage(cIco,top.x-8,top.y-14,16,16);
}else if(dep.type==="banner"){
traceWorldCircle(ctx,dep.wx,dep.wy,dep.radius||140,48);
ctx.fillStyle="rgba(245, 158, 11, 0.06)";ctx.fill();
ctx.strokeStyle="rgba(253, 230, 138, 0.55)";ctx.lineWidth=1.5;ctx.stroke();
const p0=worldToScreen(dep.wx,dep.wy,gz);
const p1=worldToScreen(dep.wx,dep.wy,gz+46);
ctx.strokeStyle="#fde68a";ctx.lineWidth=2.4;
ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.stroke();
const wave=Math.sin(t*5)*3;
ctx.beginPath();ctx.moveTo(p1.x,p1.y);ctx.lineTo(p1.x+20*sc,p1.y+6+wave);ctx.lineTo(p1.x,p1.y+16);ctx.closePath();
ctx.fillStyle="rgba(245, 158, 11, 0.72)";ctx.fill();ctx.strokeStyle="#fef3c7";ctx.lineWidth=1.2;ctx.stroke();
}else if(dep.type==="decoy"){
const p0=worldToScreen(dep.wx,dep.wy,gz);
const p1=worldToScreen(dep.wx,dep.wy,gz+32);
ctx.strokeStyle="#7dd3fc";ctx.lineWidth=2.2;
ctx.beginPath();ctx.moveTo(p0.x-12*sc,p0.y);ctx.lineTo(p1.x,p1.y);ctx.lineTo(p0.x+12*sc,p0.y);ctx.closePath();
ctx.fillStyle="rgba(56, 189, 248, 0.25)";ctx.fill();ctx.stroke();
}else{
const p0=worldToScreen(dep.wx,dep.wy,gz+2);
traceWorldCircle(ctx,dep.wx,dep.wy,16,24);
ctx.fillStyle="rgba(56, 189, 248, 0.24)";ctx.fill();
ctx.strokeStyle="#7dd3fc";ctx.lineWidth=1.6;ctx.stroke();
const fIco=PRTS_CANVAS_ICONS[dep.icon]||PRTS_CANVAS_ICONS.summon;
if(fIco&&fIco.complete&&fIco.naturalWidth)ctx.drawImage(fIco,p0.x-8,p0.y-16,16,16);
ctx.fillStyle="#bae6fd";ctx.font="800 8px ui-monospace, monospace";ctx.textAlign="center";
ctx.fillText(String(dep.label||dep.type||"TOKEN").toUpperCase(),p0.x,p0.y+12);
}
ctx.restore();
}
function draw3DBuilding(ctx,b){
const hw=b.w*0.5,hd=b.d*0.5;
const base=[
worldToScreen(b.wx-hw,b.wy-hd,0),
worldToScreen(b.wx+hw,b.wy-hd,0),
worldToScreen(b.wx+hw,b.wy+hd,0),
worldToScreen(b.wx-hw,b.wy+hd,0),
];
const top=[
worldToScreen(b.wx-hw,b.wy-hd,b.h),
worldToScreen(b.wx+hw,b.wy-hd,b.h),
worldToScreen(b.wx+hw,b.wy+hd,b.h),
worldToScreen(b.wx-hw,b.wy+hd,b.h),
];
const centerDepth=worldToScreen(b.wx,b.wy,0).depth;
const walls=[
{idx:[0,1],shade:"rgba(10, 22, 42, 0.84)"},
{idx:[1,2],shade:"rgba(14, 30, 56, 0.88)"},
{idx:[2,3],shade:"rgba(8, 18, 36, 0.84)"},
{idx:[3,0],shade:"rgba(12, 26, 48, 0.88)"},
].map((w)=>({
...w,
depth:(base[w.idx[0]].depth+base[w.idx[1]].depth)*0.5,
})).filter((w)=>w.depth>centerDepth-2);
walls.sort((a,c)=>a.depth-c.depth);
for(const w of walls){
const[i0,i1]=w.idx;
ctx.beginPath();
ctx.moveTo(base[i0].x,base[i0].y);
ctx.lineTo(base[i1].x,base[i1].y);
ctx.lineTo(top[i1].x,top[i1].y);
ctx.lineTo(top[i0].x,top[i0].y);
ctx.closePath();
ctx.fillStyle=w.shade;
ctx.fill();
ctx.strokeStyle="rgba(56, 189, 248, 0.42)";
ctx.lineWidth=1.2;
ctx.stroke();
}
ctx.beginPath();
ctx.moveTo(top[0].x,top[0].y);
ctx.lineTo(top[1].x,top[1].y);
ctx.lineTo(top[2].x,top[2].y);
ctx.lineTo(top[3].x,top[3].y);
ctx.closePath();
ctx.fillStyle="rgba(22, 44, 78, 0.86)";
ctx.fill();
ctx.strokeStyle="rgba(125, 211, 252, 0.72)";
ctx.lineWidth=1.4;
ctx.stroke();
if(b.label){
const tc=worldToScreen(b.wx,b.wy,b.h);
ctx.fillStyle=b.destructible?"#fde68a":"rgba(125, 211, 252, 0.65)";
ctx.font="700 8.5px ui-monospace, monospace";
ctx.textAlign="center";
ctx.fillText(b.destructible&&b.hp!=null?`${b.label} (${b.hp})`:b.label,tc.x,tc.y+3);
}
if(b.destructible&&b.hp!=null){
const maxHp=b.maxHp||b.hp||200;
const ratio=Math.max(0,Math.min(1,b.hp/maxHp));
const c=worldToScreen(b.wx,b.wy,2);
const rx=(b.w*0.65)*state.cam.scale;
const ry=rx*state.cam.tilt;
ctx.save();
ctx.beginPath();
ctx.ellipse(c.x,c.y,rx,ry,0,-Math.PI*0.5,-Math.PI*0.5+Math.PI*2*ratio);
ctx.strokeStyle=ratio>0.45?"#fbbf24":"#f43f5e";
ctx.lineWidth=2.2;
ctx.stroke();
ctx.restore();
}
}
function drawRadarLayer(){
const w=els.radarCanvas.width,h=els.radarCanvas.height;
radarCtx.clearRect(0,0,w,h);
const corners=[
worldToScreen(-WORLD_HALF_X,-WORLD_HALF_Y,0),
worldToScreen(WORLD_HALF_X,-WORLD_HALF_Y,0),
worldToScreen(WORLD_HALF_X,WORLD_HALF_Y,0),
worldToScreen(-WORLD_HALF_X,WORLD_HALF_Y,0),
];
radarCtx.save();
radarCtx.beginPath();
radarCtx.moveTo(corners[0].x,corners[0].y);
radarCtx.lineTo(corners[1].x,corners[1].y);
radarCtx.lineTo(corners[2].x,corners[2].y);
radarCtx.lineTo(corners[3].x,corners[3].y);
radarCtx.closePath();
radarCtx.fillStyle="rgba(8, 16, 30, 0.52)";
radarCtx.fill();
radarCtx.strokeStyle="rgba(56, 189, 248, 0.45)";
radarCtx.lineWidth=1.8;
radarCtx.stroke();
radarCtx.strokeStyle="rgba(56, 189, 248, 0.14)";
radarCtx.lineWidth=1;
for(let x=-WORLD_HALF_X+85;x<WORLD_HALF_X;x+=85){
const p1=worldToScreen(x,-WORLD_HALF_Y,0);
const p2=worldToScreen(x,WORLD_HALF_Y,0);
radarCtx.beginPath();radarCtx.moveTo(p1.x,p1.y);radarCtx.lineTo(p2.x,p2.y);radarCtx.stroke();
}
for(let y=-WORLD_HALF_Y+76;y<WORLD_HALF_Y;y+=76){
const p1=worldToScreen(-WORLD_HALF_X,y,0);
const p2=worldToScreen(WORLD_HALF_X,y,0);
radarCtx.beginPath();radarCtx.moveTo(p1.x,p1.y);radarCtx.lineTo(p2.x,p2.y);radarCtx.stroke();
}
const d1=worldToScreen(0,-WORLD_HALF_Y,0);
const d2=worldToScreen(0,WORLD_HALF_Y,0);
radarCtx.strokeStyle="rgba(249, 115, 22, 0.34)";
radarCtx.lineWidth=1.2;
radarCtx.beginPath();radarCtx.moveTo(d1.x,d1.y);radarCtx.lineTo(d2.x,d2.y);radarCtx.stroke();
radarCtx.strokeStyle="rgba(56, 189, 248, 0.18)";
radarCtx.lineWidth=1.2;
traceWorldCircle(radarCtx,0,0,210);
radarCtx.stroke();
const deg=Math.round((((state.cam.yaw*180)/Math.PI)%360+360)%360);
radarCtx.fillStyle="rgba(125, 211, 252, 0.42)";
radarCtx.font="700 9.5px ui-monospace, monospace";
radarCtx.textAlign="left";
radarCtx.fillText(`CAM ${deg}° · ${state.cam.zoom.toFixed(2)}×`,16,h-76);
radarCtx.restore();
if(state.actionQueue.length>0){
state.actionQueue.forEach((q,idx)=>{
if(!q.aoeAim)return;
const qCaster=state.allies.find((a)=>a.id===q.unitId);
if(!qCaster)return;
radarCtx.save();
let badgePos=null;
if(q.aoeAim.shape==="circle"||q.aoeAim.shape==="leap"){
const isLeap=q.aoeAim.shape==="leap";
traceWorldCircle(radarCtx,q.aoeAim.center.wx,q.aoeAim.center.wy,q.aoeAim.radius,48);
radarCtx.fillStyle=isLeap?"rgba(56, 189, 248, 0.16)":"rgba(245, 158, 11, 0.14)";radarCtx.fill();
radarCtx.strokeStyle=isLeap?"rgba(125, 211, 252, 0.82)":"rgba(253, 230, 138, 0.72)";radarCtx.lineWidth=1.8;radarCtx.stroke();
badgePos=worldToScreen(q.aoeAim.center.wx,q.aoeAim.center.wy,0);
}else if(q.aoeAim.shape==="rect"){
const blk=findProjectileBlocker(qCaster,q.aoeAim.angle,q.aoeAim.length,q.aoeAim.halfWidth);
const drawLen=blk.stopLen;
const fx=Math.cos(q.aoeAim.angle),fy=Math.sin(q.aoeAim.angle);
const px=-fy*q.aoeAim.halfWidth,py=fx*q.aoeAim.halfWidth;
const ex=qCaster.wx+fx*drawLen,ey=qCaster.wy+fy*drawLen;
const pts=[
worldToScreen(qCaster.wx+px,qCaster.wy+py,0),worldToScreen(ex+px,ey+py,0),
worldToScreen(ex-px,ey-py,0),worldToScreen(qCaster.wx-px,qCaster.wy-py,0),
];
radarCtx.beginPath();radarCtx.moveTo(pts[0].x,pts[0].y);pts.forEach((p)=>radarCtx.lineTo(p.x,p.y));radarCtx.closePath();
radarCtx.fillStyle="rgba(168, 85, 247, 0.16)";radarCtx.fill();
radarCtx.strokeStyle="rgba(233, 213, 255, 0.72)";radarCtx.lineWidth=1.8;radarCtx.stroke();
badgePos=worldToScreen(qCaster.wx+fx*drawLen*0.5,qCaster.wy+fy*drawLen*0.5,0);
}else if(q.aoeAim.shape==="cone"){
const o=worldToScreen(qCaster.wx,qCaster.wy,0);
radarCtx.beginPath();radarCtx.moveTo(o.x,o.y);
for(let i=0;i<=16;i++){
const a=q.aoeAim.angle-q.aoeAim.halfAngle+(i/16)*(q.aoeAim.halfAngle*2);
const p=worldToScreen(qCaster.wx+Math.cos(a)*q.aoeAim.length,qCaster.wy+Math.sin(a)*q.aoeAim.length,0);
radarCtx.lineTo(p.x,p.y);
}
radarCtx.closePath();
radarCtx.fillStyle="rgba(56, 189, 248, 0.16)";radarCtx.fill();
radarCtx.strokeStyle="rgba(186, 230, 253, 0.75)";radarCtx.lineWidth=1.8;radarCtx.stroke();
badgePos=worldToScreen(qCaster.wx+Math.cos(q.aoeAim.angle)*q.aoeAim.length*0.6,qCaster.wy+Math.sin(q.aoeAim.angle)*q.aoeAim.length*0.6,0);
}
if(badgePos){
radarCtx.fillStyle="#06101e";radarCtx.strokeStyle="#fde68a";radarCtx.lineWidth=1.5;
radarCtx.beginPath();radarCtx.arc(badgePos.x,badgePos.y,11,0,Math.PI*2);radarCtx.fill();radarCtx.stroke();
radarCtx.fillStyle="#fde68a";radarCtx.font="900 11px ui-monospace, monospace";radarCtx.textAlign="center";
radarCtx.fillText(String(idx+1),badgePos.x,badgePos.y+4);
}
radarCtx.restore();
});
}
for(const hg of state.highGrounds)draw3DHighGround(radarCtx,hg);
for(const hz of state.hazards)draw3DHazard(radarCtx,hz);
const drawList=[];
for(const b of state.buildings){
drawList.push({type:"building",obj:b,depth:worldToScreen(b.wx,b.wy,0).depth});
}
for(const dep of state.deployables){
drawList.push({type:"deployable",obj:dep,depth:worldToScreen(dep.wx,dep.wy,0).depth});
}
for(const u of[...state.allies,...state.enemies]){
if(state.mode==="chibi"&&u.isPrimary)continue;
drawList.push({type:"pawn",obj:u,depth:worldToScreen(u.wx,u.wy,0).depth});
}
drawList.sort((a,b)=>a.depth-b.depth);
for(const item of drawList){
if(item.type==="building")draw3DBuilding(radarCtx,item.obj);
else if(item.type==="deployable")draw3DDeployable(radarCtx,item.obj);
else draw3DPawn(radarCtx,item.obj);
}
if(state.phase!=="player")return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
if(sel){
if(!state.aimingAoe&&sel.movLeft>8){
radarCtx.save();
traceWorldCircle(radarCtx,sel.wx,sel.wy,sel.movLeft);
radarCtx.fillStyle="rgba(56, 189, 248, 0.08)";
radarCtx.fill();
radarCtx.strokeStyle="rgba(56, 189, 248, 0.72)";
radarCtx.lineWidth=1.8;
radarCtx.stroke();
radarCtx.restore();
}
if(state.aimingAoe||state.hoveredCmd){
const atkR=state.aimingAoe
?getSkillRange(sel,state.aimingAoe.cmd)
:getSkillRange(sel,state.hoveredCmd);
radarCtx.save();
traceWorldCircle(radarCtx,sel.wx,sel.wy,atkR);
radarCtx.strokeStyle=state.aimingAoe
?"rgba(245, 158, 11, 0.58)"
:state.hoveredCmd==="rect_aoe"
?"rgba(168, 85, 247, 0.68)"
:state.hoveredCmd==="circle_aoe"
?"rgba(245, 158, 11, 0.72)"
:"rgba(244, 63, 94, 0.62)";
radarCtx.lineWidth=1.8;
radarCtx.stroke();
radarCtx.restore();
}
let activeAoe=null;
if(state.stagedAoe&&!state.busy){
activeAoe=state.stagedAoe.aoeAim;
}else{
const aoeSpec=state.aimingAoe?CMD_SPECS[state.aimingAoe.cmd]:(state.hoveredCmd&&CMD_SPECS[state.hoveredCmd]&&CMD_SPECS[state.hoveredCmd].aoe?CMD_SPECS[state.hoveredCmd]:null);
if(aoeSpec&&aoeSpec.aoe&&!state.busy&&!state.cam.dragging){
const rawG=state.mouse.inside?screenToGround(state.mouse.sx,state.mouse.sy):(()=>{
const t=state.enemies.find((e)=>e.id===state.lockedTargetId&&e.hp>0)||state.enemies.find((e)=>e.hp>0);
return t?{wx:t.wx,wy:t.wy}:{wx:120,wy:0};
})();
const shape=aoeSpec.aoe.shape;
if(shape==="circle"){
const curCmd=state.aimingAoe?state.aimingAoe.cmd:state.hoveredCmd;
const castRange=aoeSpec.aoe.castRange||getSkillRange(sel,"circle_aoe");
const center=clampCastTargetWorld(sel,rawG.wx,rawG.wy,castRange);
const isOb=curCmd==="obelisk",isFl=curCmd==="flashbang";
activeAoe={
shape:"circle",center,radius:aoeSpec.aoe.radius,
color:isOb?"#38bdf8":isFl?"#facc15":"#f59e0b",
light:isOb?"#e0f2fe":isFl?"#fef08a":"#fde68a",
icon:aoeSpec.icon||"orbital",
label:isOb?"DROP OBELISK":isFl?"FLASHBANG":"ORBITAL ARTS",
};
}else if(shape==="leap"){
const castRange=getSkillRange(sel,"leap");
const center=clampCastTargetWorld(sel,rawG.wx,rawG.wy,castRange);
activeAoe={shape:"leap",center,radius:aoeSpec.aoe.radius,color:"#38bdf8",light:"#e0f2fe",icon:"leap",label:"VAULT LEAP"};
}else if(shape==="rect"){
const angle=Math.atan2(rawG.wy-sel.wy,rawG.wx-sel.wx);
const hgBypass=isOnHighGround(sel);
const blk=hgBypass?{blocker:null,stopLen:aoeSpec.aoe.length}:findProjectileBlocker(sel,angle,aoeSpec.aoe.length,aoeSpec.aoe.halfWidth);
activeAoe={
shape:"rect",angle,length:aoeSpec.aoe.length,stopLen:blk.stopLen,blocker:blk.blocker,
halfWidth:aoeSpec.aoe.halfWidth,color:blk.blocker?"#f43f5e":"#a855f7",
light:blk.blocker?"#fecdd3":"#e9d5ff",
icon:blk.blocker?"guard":(hgBypass?"highground":"rail"),
label:blk.blocker?`BLOCKED · ${blk.blocker.name}`:(hgBypass?"HIGH GROUND · OVERHEAD":"RAIL SHOT")
};
}
}
}
let aoeHitCount=0;
state.enemies.forEach((en)=>{
const inBlast=!!(activeAoe&&isEnemyInAoeShape(en,sel,activeAoe));
if(inBlast)aoeHitCount++;
const el=document.getElementById(`unit-${en.id}`);
if(el)el.classList.toggle("aoe-in-blast",inBlast);
});
if(activeAoe){
radarCtx.save();
let labelPos=null;
if(activeAoe.shape==="circle"||activeAoe.shape==="leap"){
const cp=worldToScreen(activeAoe.center.wx,activeAoe.center.wy,getGroundZ(activeAoe.center.wx,activeAoe.center.wy));
labelPos=cp;
traceWorldCircle(radarCtx,activeAoe.center.wx,activeAoe.center.wy,activeAoe.radius,56);
radarCtx.fillStyle=activeAoe.shape==="leap"?"rgba(56, 189, 248, 0.22)":(aoeHitCount>0?"rgba(245, 158, 11, 0.24)":"rgba(245, 158, 11, 0.11)");
radarCtx.fill();
radarCtx.strokeStyle=activeAoe.shape==="leap"?"#7dd3fc":(aoeHitCount>0?"#fde68a":"#f59e0b");
radarCtx.lineWidth=2.6;
radarCtx.stroke();
if(activeAoe.shape==="leap"){
draw3DPawn(radarCtx,sel,{isGhost:true,wx:activeAoe.center.wx,wy:activeAoe.center.wy});
}
}else if(activeAoe.shape==="rect"){
const fx=Math.cos(activeAoe.angle),fy=Math.sin(activeAoe.angle);
const px=-fy*activeAoe.halfWidth,py=fx*activeAoe.halfWidth;
const stopLen=activeAoe.stopLen||activeAoe.length;
const ex=sel.wx+fx*stopLen,ey=sel.wy+fy*stopLen;
const pts=[
worldToScreen(sel.wx+px,sel.wy+py,0),worldToScreen(ex+px,ey+py,0),
worldToScreen(ex-px,ey-py,0),worldToScreen(sel.wx-px,sel.wy-py,0),
];
labelPos=worldToScreen(ex,ey,28);
radarCtx.beginPath();
radarCtx.moveTo(pts[0].x,pts[0].y);pts.forEach((p)=>radarCtx.lineTo(p.x,p.y));radarCtx.closePath();
radarCtx.fillStyle=activeAoe.blocker?"rgba(244, 63, 94, 0.24)":"rgba(168, 85, 247, 0.18)";
radarCtx.fill();
radarCtx.strokeStyle=activeAoe.blocker?"#fb7185":"#c084fc";
radarCtx.lineWidth=2.4;
radarCtx.stroke();
if(activeAoe.blocker){
const b1=worldToScreen(ex+px*1.3,ey+py*1.3,18);
const b2=worldToScreen(ex-px*1.3,ey-py*1.3,18);
radarCtx.strokeStyle="#fde68a";radarCtx.lineWidth=3.2;
radarCtx.beginPath();radarCtx.moveTo(b1.x,b1.y);radarCtx.lineTo(b2.x,b2.y);radarCtx.stroke();
}
}
state.pendingAoeLabel=labelPos?{
x:labelPos.x,
y:labelPos.y-42,
icon:activeAoe.icon||"target",
text:`${activeAoe.label} · ${aoeHitCount} HIT`,
color:activeAoe.color,
light:activeAoe.light,
}:null;
radarCtx.restore();
}else{
state.pendingAoeLabel=null;
}
let showGhost=false;
const lockedEnForGhost=state.enemies.find((e)=>e.id===state.lockedTargetId&&e.hp>0);
if(!state.aimingAoe&&!state.busy&&state.hoveredCmd==="strike"&&lockedEnForGhost){
const plan=computeAutoApproach(sel,lockedEnForGhost,state.hoveredCmd);
if(plan.needsMove&&plan.reachable){
showGhost=true;
const pFrom=worldToScreen(sel.wx,sel.wy,0);
const pGhost=worldToScreen(plan.wx,plan.wy,0);
radarCtx.save();
radarCtx.strokeStyle="rgba(125, 211, 252, 0.95)";
radarCtx.lineWidth=2.6;
radarCtx.beginPath();
radarCtx.moveTo(pFrom.x,pFrom.y);
radarCtx.lineTo(pGhost.x,pGhost.y);
radarCtx.stroke();
traceWorldCircle(radarCtx,plan.wx,plan.wy,plan.effRange,48);
radarCtx.strokeStyle=state.hoveredCmd==="arts"?"rgba(168, 85, 247, 0.55)":"rgba(244, 63, 94, 0.55)";
radarCtx.lineWidth=1.6;
radarCtx.stroke();
radarCtx.restore();
draw3DPawn(radarCtx,sel,{isGhost:true,wx:plan.wx,wy:plan.wy});
if(els.ghostUnit){
els.ghostUnit.classList.add("show");
els.ghostUnit.style.left=`${pGhost.x}px`;
els.ghostUnit.style.top=`${pGhost.y}px`;
els.ghostTag.textContent=`MOVE ${Math.round(plan.moveDist)}m → ATK`;
}
}
}
if(!showGhost&&els.ghostUnit){
els.ghostUnit.classList.remove("show");
}
if(state.dragMove&&state.dragMove.dragging&&state.dragMove.unitId===sel.id&&!state.busy){
const dm=state.dragMove;
const p1=worldToScreen(sel.wx,sel.wy,getGroundZ(sel.wx,sel.wy));
const p2=worldToScreen(dm.wx,dm.wy,getGroundZ(dm.wx,dm.wy));
const isCancel=dm.rawDist<14;
const overBudget=dm.cost>sel.movLeft+2;
const col=isCancel?"#94a3b8":(overBudget||dm.inZoC)?"#f97316":"#38bdf8";
radarCtx.save();
radarCtx.strokeStyle=col;
radarCtx.lineWidth=3.2;
radarCtx.beginPath();radarCtx.moveTo(p1.x,p1.y);radarCtx.lineTo(p2.x,p2.y);radarCtx.stroke();
traceWorldCircle(radarCtx,dm.wx,dm.wy,22,28);
radarCtx.fillStyle=isCancel?"rgba(148,163,184,0.20)":(overBudget||dm.inZoC)?"rgba(249,115,22,0.28)":"rgba(56,189,248,0.34)";
radarCtx.fill();
radarCtx.strokeStyle="#e0f2fe";radarCtx.lineWidth=2.2;radarCtx.stroke();
if(!isCancel)draw3DPawn(radarCtx,sel,{isGhost:true,wx:dm.wx,wy:dm.wy});
const dLbl=isCancel
?_tl("ปล่อยเพื่อยกเลิก","DROP TO CANCEL")
:dm.inZoC
?`⚠️ ZoC ${Math.round(dm.cost)}m / ${Math.round(sel.movLeft)}m`
:`MOVE ${Math.round(dm.rawDist)}m / ${Math.round(sel.movLeft)}m`;
radarCtx.font="800 11px ui-monospace, monospace";
const tw=radarCtx.measureText(dLbl).width+14;
radarCtx.fillStyle="rgba(5, 9, 18, 0.94)";
radarCtx.fillRect(p2.x-tw/2,p2.y-34,tw,19);
radarCtx.strokeStyle=col;radarCtx.lineWidth=1.4;
radarCtx.strokeRect(p2.x-tw/2,p2.y-34,tw,19);
radarCtx.fillStyle="#f8fafc";radarCtx.textAlign="center";radarCtx.textBaseline="middle";
radarCtx.fillText(dLbl,p2.x,p2.y-24.5);
radarCtx.restore();
}
if(!state.dragMove&&state.pendingMove&&state.pendingMove.unitId===sel.id&&!state.aimingAoe&&!state.busy){
const pm=state.pendingMove;
const p1=worldToScreen(sel.wx,sel.wy,getGroundZ(sel.wx,sel.wy));
const p2=worldToScreen(pm.wx,pm.wy,getGroundZ(pm.wx,pm.wy));
radarCtx.save();
radarCtx.strokeStyle="#7dd3fc";
radarCtx.lineWidth=3.0;
radarCtx.beginPath();radarCtx.moveTo(p1.x,p1.y);radarCtx.lineTo(p2.x,p2.y);radarCtx.stroke();
traceWorldCircle(radarCtx,pm.wx,pm.wy,20,28);
radarCtx.fillStyle="rgba(56, 189, 248, 0.34)";radarCtx.fill();
radarCtx.strokeStyle="#e0f2fe";radarCtx.lineWidth=2.2;radarCtx.stroke();
draw3DPawn(radarCtx,sel,{isGhost:true,wx:pm.wx,wy:pm.wy});
radarCtx.restore();
}
if(!showGhost&&!state.dragMove&&!state.pendingMove&&!state.aimingAoe&&!state.busy&&!state.cam.dragging&&state.mouse.inside&&(state.moveMode||!state.hoveredUnitId)&&sel.movLeft>8){
const rawG=screenToGround(state.mouse.sx,state.mouse.sy);
const dest=clampMoveTargetWorld(sel,rawG.wx,rawG.wy);
const d=Math.round(worldDist(sel,dest));
if(d>14){
const isClamped=worldDist(sel,rawG)>sel.movLeft+3;
const p1=worldToScreen(sel.wx,sel.wy,0);
const p2=worldToScreen(dest.wx,dest.wy,0);
radarCtx.save();
radarCtx.strokeStyle=isClamped?"rgba(249, 115, 22, 0.92)":"rgba(125, 211, 252, 0.95)";
radarCtx.lineWidth=2.6;
radarCtx.beginPath();
radarCtx.moveTo(p1.x,p1.y);
radarCtx.lineTo(p2.x,p2.y);
radarCtx.stroke();
traceWorldCircle(radarCtx,dest.wx,dest.wy,18,28);
radarCtx.fillStyle=isClamped?"rgba(249, 115, 22, 0.26)":"rgba(56, 189, 248, 0.28)";
radarCtx.fill();
radarCtx.strokeStyle=isClamped?"#f97316":"#7dd3fc";
radarCtx.lineWidth=2;
radarCtx.stroke();
const zoc=calcMoveCostWithZoC(sel,dest.wx,dest.wy);
const label=zoc.inZoC
?`⚠️ BLOCK ZoC (${Math.round(zoc.cost)}m / ${Math.round(sel.movLeft)}m)`
:`${d}m / ${Math.round(sel.movLeft)}m`;
radarCtx.font="800 11px ui-monospace, monospace";
const tw=radarCtx.measureText(label).width+14;
radarCtx.fillStyle="rgba(5, 9, 18, 0.92)";
radarCtx.fillRect(p2.x-tw/2,p2.y-30,tw,18);
radarCtx.strokeStyle=(isClamped||zoc.inZoC)?"#f97316":"#38bdf8";
radarCtx.lineWidth=1.2;
radarCtx.strokeRect(p2.x-tw/2,p2.y-30,tw,18);
radarCtx.fillStyle=(isClamped||zoc.inZoC)?"#fed7aa":"#e0f2fe";
radarCtx.textAlign="center";
radarCtx.fillText(label,p2.x,p2.y-17);
radarCtx.restore();
}
}
}
}
const TANK_ZOC_RADIUS=86;
function getUnitSizeScale(u){
if(u.sizeOverride&&u.sizeOverride!=="auto")return parseFloat(u.sizeOverride)||1.0;
if(u.tier==="BOSS")return 1.45;
const r=String(u.race||"").toLowerCase();
if(r==="durin")return 0.72;
if(["vouivre","ursus","forte","lung","draco","oni","sarkaz_royal"].includes(r))return 1.15;
return 1.0;
}
function getHighGroundAt(wx,wy){
for(const hg of state.highGrounds){
if(Math.abs(wx-hg.wx)<=hg.w*0.5&&Math.abs(wy-hg.wy)<=hg.d*0.5)return hg;
}
return null;
}
function getGroundZ(wx,wy){const hg=getHighGroundAt(wx,wy);return hg?hg.h:0;}
function isOnHighGround(u){return!!getHighGroundAt(u.wx,u.wy);}
function segmentIntersectsRect(x1,y1,x2,y2,rx,ry,rw,rd){
const minX=rx-rw*0.5,maxX=rx+rw*0.5;
const minY=ry-rd*0.5,maxY=ry+rd*0.5;
let t0=0,t1=1;
const dx=x2-x1,dy=y2-y1;
for(const[p,q]of[[-dx,x1-minX],[dx,maxX-x1],[-dy,y1-minY],[dy,maxY-y1]]){
if(Math.abs(p)<1e-6){if(q<0)return false;}
else{
const r=q/p;
if(p<0){if(r>t1)return false;if(r>t0)t0=r;}
else{if(r<t0)return false;if(r<t1)t1=r;}
}
}
return t0<=t1;
}
function hasCoverBetween(attacker,target){
for(const b of state.buildings){
if(segmentIntersectsRect(attacker.wx,attacker.wy,target.wx,target.wy,b.wx,b.wy,b.w,b.d))return true;
}
return false;
}
const V2S=()=>window.AK_COMBAT_SKILLS||window.AK_COMBAT_V2_SKILLS||null;
function resolveGuardWidthMult(u){
const api=V2S();
if(api&&typeof api.getUnitGuardBlockWidthMult==="function"){
return api.getUnitGuardBlockWidthMult(u,state.playerRef||null);
}
return u&&u.wallActive?1.55:1.0;
}
function resolvePushPullDist(baseDist,target){
const api=V2S();
if(api&&typeof api.calcPushPullDistance==="function"){
return api.calcPushPullDistance(baseDist,target);
}
if(!target||(target.anchoredTurns||0)>0)return 0;
const w=target.weightVal||(target.tier==="BOSS"?5:target.isTank?4:2);
const mult=w>=5?0.22:w===4?0.45:w===3?0.72:1.0;
return Math.round(baseDist*mult);
}
function canHitTargetAltitude(cmd,caster,target){
if(!target||target.altitude!=="air")return true;
const api=V2S();
const skillId=caster&&caster.skillIds?caster.skillIds[cmd]:null;
if(api&&skillId&&typeof api.canSkillHitTargetAltitude==="function"){
return api.canSkillHitTargetAltitude(skillId,caster,target,state.playerRef||null);
}
if(cmd==="strike"&&caster&&caster.range<200)return false;
return true;
}
function getSkillSpatial(cmd,unit){
const api=V2S();
const skillId=unit&&unit.skillIds?unit.skillIds[cmd]:null;
if(api&&skillId&&typeof api.getSkillSpatialProfile==="function"){
return api.getSkillSpatialProfile(skillId,unit,state.playerRef||null);
}
const hasDolly=state.deployables.some((d)=>d.type==="spotter"&&d.label==="DOLLY");
if(cmd==="circle_aoe"&&unit&&unit.id==="a2"&&hasDolly){
return{shape:"circle",range:270,radius:155,loreResonance:{active:true,label:"VOLCANO + DOLLY"}};
}
return null;
}
function getDemoMechanicState(unit,cmd){
const api=V2S();
const skillId=unit&&unit.skillIds?unit.skillIds[cmd]:null;
if(api&&skillId&&typeof api.getSkillMechanicState==="function"){
return api.getSkillMechanicState(unit,skillId,state.playerRef||null);
}
if(!unit||!unit.demoMech)return null;
return unit.demoMech[cmd]||null;
}
function flashLoreResonance(text){
state.loreFlash={text,until:performance.now()+2100};
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
}
async function animatePushPull(target,angle,baseDist){
const dist=resolvePushPullDist(baseDist,target);
if(dist<=4)return 0;
const destWx=Math.max(-WORLD_HALF_X+24,Math.min(WORLD_HALF_X-24,target.wx+Math.cos(angle)*dist));
const destWy=Math.max(-WORLD_HALF_Y+24,Math.min(WORLD_HALF_Y-24,target.wy+Math.sin(angle)*dist));
if(isInsideBuilding(destWx,destWy,22))return 0;
await animateUnitMoveWorld(target,destWx,destWy,"#38bdf8");
return dist;
}
function getTankZocRadius(tk){
if(!tk)return TANK_ZOC_RADIUS;
return Math.round(TANK_ZOC_RADIUS*(tk.wallActive?resolveGuardWidthMult(tk):1.0));
}
function calcMoveCostWithZoC(mover,destWx,destWy){
const rawDist=Math.hypot(destWx-mover.wx,destWy-mover.wy);
const opposingTanks=(mover.isEnemy?state.allies:state.enemies).filter((u)=>u.hp>0&&u.isTank);
let inZoC=false;
for(const tk of opposingTanks){
const zRad=getTankZocRadius(tk);
for(let s=1;s<=5;s++){
const px=mover.wx+(destWx-mover.wx)*(s/5);
const py=mover.wy+(destWy-mover.wy)*(s/5);
if(Math.hypot(px-tk.wx,py-tk.wy)<=zRad){inZoC=true;break;}
}
if(inZoC)break;
}
return{rawDist,cost:inZoC?rawDist*2.0:rawDist,inZoC};
}
function findProjectileBlocker(caster,angle,maxLen,halfWidth){
const fx=Math.cos(angle),fy=Math.sin(angle);
let bestUnit=null,bestAlong=maxLen;
for(const en of state.enemies){
if(en.hp<=0)continue;
const dx=en.wx-caster.wx,dy=en.wy-caster.wy;
const along=dx*fx+dy*fy;
if(along<=10||along>maxLen)continue;
const perp=Math.abs(-dx*fy+dy*fx);
const interceptHalfW=en.isTank?Math.round(44*(en.wallActive?resolveGuardWidthMult(en):1.0)):halfWidth;
if(perp<=interceptHalfW&&along<bestAlong){
bestAlong=along;
bestUnit=en;
}
}
return{blocker:bestUnit,stopLen:bestUnit?Math.min(maxLen,bestAlong):maxLen};
}
function getSkillRange(unit,cmd){
let base=unit.range;
if(cmd==="rect_aoe")base+=150;
else if(cmd==="circle_aoe")base+=160;
else if(cmd==="leap")base=300;
if(isOnHighGround(unit))base=Math.round(base*1.15);
return base;
}
function isEnemyInAoeShape(en,caster,aoeAim){
if(!en||en.hp<=0||!aoeAim)return false;
if(aoeAim.shape==="circle"||aoeAim.shape==="leap"){
return worldDist(aoeAim.center,en)<=aoeAim.radius;
}
if(aoeAim.shape==="rect"){
if(isOnHighGround(caster)){
const fx=Math.cos(aoeAim.angle),fy=Math.sin(aoeAim.angle);
const dx=en.wx-caster.wx,dy=en.wy-caster.wy;
const along=dx*fx+dy*fy;
const perp=Math.abs(-dx*fy+dy*fx);
return along>=0&&along<=aoeAim.length&&perp<=aoeAim.halfWidth;
}
const blk=findProjectileBlocker(caster,aoeAim.angle,aoeAim.length,aoeAim.halfWidth);
if(blk.blocker)return en.id===blk.blocker.id;
return false;
}
return false;
}
function getQueuedTotals(unitId){
let ap=0,ba=0,sta=0,staGain=0,hpGain=0;
for(const q of state.actionQueue){
if(q.unitId!==unitId)continue;
const sp=CMD_SPECS[q.cmd];
if(!sp)continue;
ap+=sp.ap||0;ba+=sp.ba||0;sta+=sp.sta||0;staGain+=sp.staGain||0;hpGain+=sp.hpGain||0;
}
return{ap,ba,sta,staGain,hpGain};
}
function renderQueueBar(){
if(!els.comboQueueBar)return;
if(state.actionQueue.length===0){
els.comboQueueBar.classList.add("empty");
return;
}
els.comboQueueBar.classList.remove("empty");
els.queueChips.innerHTML=state.actionQueue.map((q,i)=>{
const sp=CMD_SPECS[q.cmd]||{label:q.cmd,icon:"strike",cls:""};
const u=state.allies.find((a)=>a.id===q.unitId);
const prefix=u?`${u.name.slice(0,3)}: `:"";
return`${i>0?'<span class="queue-arrow">→</span>':""}<span class="queue-chip ${sp.cls}">${sp.icon?prtsIcoHtml(sp.icon,"xs"):""} ${i+1}. ${prefix}${sp.label}</span>`;
}).join("");
let totAp=0,totSta=0;
state.actionQueue.forEach((q)=>{const sp=CMD_SPECS[q.cmd];if(sp){totAp+=sp.ap;totSta+=sp.sta;}});
els.queueCostSummary.textContent=`${totAp} AP · ${totSta} STA`;
}
function computeAutoApproach(unit,target,cmd){
const effRange=getSkillRange(unit,cmd);
const totalDist=worldDist(unit,target);
if(totalDist<=effRange){
return{needsMove:false,reachable:true,wx:unit.wx,wy:unit.wy,moveDist:0,effRange,totalDist};
}
const desiredStandDist=Math.max(44,effRange-10);
const neededMove=Math.max(0,totalDist-desiredStandDist);
if(neededMove>unit.movLeft+1){
return{needsMove:true,reachable:false,wx:unit.wx,wy:unit.wy,moveDist:neededMove,effRange,totalDist};
}
const ang=Math.atan2(target.wy-unit.wy,target.wx-unit.wx);
const rawWx=unit.wx+Math.cos(ang)*neededMove;
const rawWy=unit.wy+Math.sin(ang)*neededMove;
const clamped=clampMoveTargetWorld(unit,rawWx,rawWy);
const actualMove=worldDist(unit,clamped);
const afterDist=worldDist(clamped,target);
return{
needsMove:true,
reachable:afterDist<=effRange+4&&actualMove<=unit.movLeft+2,
wx:clamped.wx,
wy:clamped.wy,
moveDist:actualMove,
effRange,
totalDist,
};
}
function clampCastTargetWorld(caster,twx,twy,maxRange){
let wx=Math.max(-WORLD_HALF_X+20,Math.min(WORLD_HALF_X-20,twx));
let wy=Math.max(-WORLD_HALF_Y+20,Math.min(WORLD_HALF_Y-20,twy));
const dx=wx-caster.wx,dy=wy-caster.wy;
const d=Math.hypot(dx,dy);
if(d>maxRange){
const r=maxRange/d;
wx=caster.wx+dx*r;
wy=caster.wy+dy*r;
}
return{wx,wy};
}
function drawOverheadArcPoints(ctx,p1,p2,color,label="",isSkill=false){
const midX=(p1.x+p2.x)*0.5;
const distPx=Math.hypot(p2.x-p1.x,p2.y-p1.y);
const lift=Math.max(68,Math.min(155,distPx*0.34));
const midY=Math.min(p1.y,p2.y)-lift;
ctx.save();
ctx.strokeStyle=color;
ctx.lineWidth=isSkill?3.0:2.2;
ctx.shadowColor=color;
ctx.shadowBlur=isSkill?10:6;
ctx.beginPath();
ctx.moveTo(p1.x,p1.y);
ctx.quadraticCurveTo(midX,midY,p2.x,p2.y);
ctx.stroke();
ctx.shadowBlur=0;
const t=(state.radarTime*(isSkill?1.15:0.72))%1;
const it=1-t;
const bx=it*it*p1.x+2*it*t*midX+t*t*p2.x;
const by=it*it*p1.y+2*it*t*midY+t*t*p2.y;
ctx.fillStyle="#ffffff";
ctx.shadowColor=color;
ctx.shadowBlur=10;
ctx.beginPath();
ctx.arc(bx,by,isSkill?4.5:3.5,0,Math.PI*2);
ctx.fill();
ctx.shadowBlur=0;
ctx.fillStyle=color;
ctx.beginPath();
ctx.arc(p2.x,p2.y,isSkill?5:4,0,Math.PI*2);
ctx.fill();
if(label){
const ax=0.25*p1.x+0.5*midX+0.25*p2.x;
const ay=0.25*p1.y+0.5*midY+0.25*p2.y;
ctx.font="800 10px ui-monospace, monospace";
const tw=ctx.measureText(label).width+12;
ctx.fillStyle="rgba(5, 9, 18, 0.92)";
ctx.fillRect(ax-tw/2,ay-11,tw,17);
ctx.strokeStyle=color;
ctx.lineWidth=1.2;
ctx.strokeRect(ax-tw/2,ay-11,tw,17);
ctx.fillStyle="#fff";
ctx.textAlign="center";
ctx.fillText(label,ax,ay+1);
}
ctx.restore();
}
function drawOverheadArc(ctx,fromUnit,toUnit,color,label="",isSkill=false){
const zFrom=fromUnit.tier==="BOSS"?68:54;
const zTo=toUnit.tier==="BOSS"?68:54;
const p1=worldToScreen(fromUnit.wx,fromUnit.wy,zFrom);
const p2=worldToScreen(toUnit.wx,toUnit.wy,zTo);
drawOverheadArcPoints(ctx,p1,p2,color,label,isSkill);
}
function assignEnemyIntentTargets(){
for(const en of state.enemies){
if(en.hp<=0){en.intentTargetId=null;continue;}
const near=findNearestAlly(en);
en.intentTargetId=near?near.id:null;
}
}
function isFxEnabled(){
try{
if(window.TS&&window.TS.fx===false)return false;
if(window.parent&&window.parent!==window&&window.parent.TS&&window.parent.TS.fx===false)return false;
if(typeof localStorage!=="undefined"&&localStorage.getItem("ak_fx_mode")==="0")return false;
}catch(_){}
return true;
}
function spawnParticles(x,y,color,count=16,speed=260){
if(!isFxEnabled())return;
for(let i=0;i<count;i++){
const a=Math.random()*Math.PI*2;
const s=speed*(0.35+Math.random()*0.85);
vfx.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-22,size:2.5+Math.random()*4,color,life:0,maxLife:0.34+Math.random()*0.25});
}
}
function spawnSlash(x,y,angle,color="#38bdf8",scale=1.0){
if(!isFxEnabled())return;
vfx.slashes.push({x,y,angle,color,scale,life:0,maxLife:0.26});
spawnParticles(x,y,color,14,240);
}
function spawnBeam(x1,y1,x2,y2,color="#a855f7",width=10){
if(!isFxEnabled())return;
vfx.beams.push({x1,y1,x2,y2,color,width,life:0,maxLife:0.3});
vfx.rings.push({x:x2,y:y2,color,maxR:68,life:0,maxLife:0.36});
spawnParticles(x2,y2,color,18,260);
}
function spawnRing(x,y,color="#10b981",maxR=78){
if(!isFxEnabled())return;
vfx.rings.push({x,y,color,maxR,life:0,maxLife:0.42});
}
function spawnTrail(wx1,wy1,wx2,wy2,color="#38bdf8"){
if(!isFxEnabled())return;
vfx.trails.push({wx1,wy1,wx2,wy2,color,life:0,maxLife:0.55});
}
function spawnPopup(x,y,text,color="#fff",sub=""){
vfx.popups.push({x:x+(Math.random()-0.5)*18,y:y-34,text,sub,color,life:0,maxLife:0.9});
}
function triggerShake(color=null,alpha=0,hitStopMs=0){
if(!isFxEnabled())return;
els.viewport.classList.remove("screen-shake");
void els.viewport.offsetWidth;
els.viewport.classList.add("screen-shake");
if(color&&alpha>0){vfx.flashColor=color;vfx.flashAlpha=alpha;}
if(hitStopMs>0){
state.hitStopUntil=performance.now()+hitStopMs;
state.cam.zoom=Math.min(1.5,state.cam.zoom+0.045);
}
}
function syncUnitScreenPositions(){
for(const u of[...state.allies,...state.enemies]){
const el=document.getElementById(`unit-${u.id}`);
if(!el)continue;
const gz=getGroundZ(u.wx,u.wy)+(u.altitude==="air"?64:0);
const p=worldToScreen(u.wx,u.wy,gz);
el.style.left=`${p.x}px`;
el.style.top=`${p.y}px`;
el.style.zIndex=String(100+Math.round(p.depth));
}
}
let lastTs=performance.now();
function animationLoop(ts){
const rawDt=Math.min(0.05,(ts-lastTs)/1000);
lastTs=ts;
const dt=ts<state.hitStopUntil?rawDt*0.12:rawDt;
state.radarTime+=dt;
if(!state.cam.dragging){
const diff=state.cam.targetYaw-state.cam.yaw;
if(Math.abs(diff)>0.0005)state.cam.yaw+=diff*Math.min(1,rawDt*11);
else state.cam.yaw=state.cam.targetYaw;
}
const zDiff=state.cam.targetZoom-state.cam.zoom;
if(Math.abs(zDiff)>0.0005)state.cam.zoom+=zDiff*Math.min(1,rawDt*10);
else state.cam.zoom=state.cam.targetZoom;
syncUnitScreenPositions();
renderLiveChibiFrame(dt);
drawRadarLayer();
const w=els.vfxCanvas.width,h=els.vfxCanvas.height;
vfxCtx.clearRect(0,0,w,h);
if(state.phase==="player"&&!state.busy){
const all=[...state.allies,...state.enemies];
const inspected=all.find((u)=>u.id===(state.hoveredUnitId||state.selectedAllyId)&&u.hp>0);
if(inspected&&!inspected.isEnemy){
for(const en of state.enemies){
if(en.hp<=0||en.intentTargetId!==inspected.id)continue;
const intent=getEnemyIntent(en);
if(intent.type==="buff")continue;
const col=en.tier==="BOSS"?"#f59e0b":intent.type==="arts"?"#c084fc":"#f43f5e";
const cov=hasCoverBetween(en,inspected)?" · ⛨ COVER":"";
const showLbl=state.hoveredUnitId?`${en.name.split(" ")[0]} ${intent.label}${cov}`:"";
drawOverheadArc(vfxCtx,en,inspected,col,showLbl,false);
}
}else if(inspected&&inspected.isEnemy){
const intent=getEnemyIntent(inspected);
const tgt=state.allies.find((a)=>a.id===inspected.intentTargetId&&a.hp>0);
if(tgt&&intent.type!=="buff"){
const col=inspected.tier==="BOSS"?"#f59e0b":intent.type==="arts"?"#c084fc":"#f43f5e";
drawOverheadArc(vfxCtx,inspected,tgt,col,state.hoveredUnitId?intent.label:"",false);
}
}
if(state.loreFlash&&performance.now()<state.loreFlash.until){
const rem=Math.min(1,(state.loreFlash.until-performance.now())/400);
vfxCtx.save();
vfxCtx.globalAlpha=rem;
vfxCtx.font="900 12px ui-monospace, monospace";
const txt=`LORE RESONANCE // ${state.loreFlash.text}`;
const tw=vfxCtx.measureText(txt).width+28;
const bx=w*0.5-tw*0.5,by=62;
vfxCtx.fillStyle="rgba(18, 12, 4, 0.92)";
vfxCtx.fillRect(bx,by,tw,24);
vfxCtx.strokeStyle="#fde68a";vfxCtx.lineWidth=1.6;
vfxCtx.strokeRect(bx,by,tw,24);
vfxCtx.fillStyle="#fde68a";vfxCtx.textAlign="center";
vfxCtx.fillText(txt,w*0.5,by+16);
vfxCtx.restore();
}
if(state.pendingAoeLabel){
const lb=state.pendingAoeLabel;
vfxCtx.save();
vfxCtx.font="800 10.5px ui-monospace, monospace";
const cIco=PRTS_CANVAS_ICONS[lb.icon];
const hasIco=!!(cIco&&cIco.complete&&cIco.naturalWidth);
const tw=vfxCtx.measureText(lb.text).width+(hasIco?30:16);
vfxCtx.fillStyle="rgba(6, 11, 22, 0.95)";
vfxCtx.fillRect(lb.x-tw/2,lb.y-11,tw,20);
vfxCtx.strokeStyle=lb.color;
vfxCtx.lineWidth=1.4;
vfxCtx.strokeRect(lb.x-tw/2,lb.y-11,tw,20);
if(hasIco)vfxCtx.drawImage(cIco,lb.x-tw/2+6,lb.y-8,14,14);
vfxCtx.fillStyle=lb.light;
vfxCtx.textAlign="left";
vfxCtx.fillText(lb.text,lb.x-tw/2+(hasIco?24:8),lb.y+3);
vfxCtx.restore();
}
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
const lockedEn=state.enemies.find((e)=>e.id===state.lockedTargetId&&e.hp>0);
if(sel&&state.aimingAoe&&(state.aimingAoe.shape==="circle"||state.aimingAoe.shape==="leap")){
const isLeap=state.aimingAoe.shape==="leap";
const rawG=state.mouse.inside?screenToGround(state.mouse.sx,state.mouse.sy):(lockedEn?{wx:lockedEn.wx,wy:lockedEn.wy}:{wx:120,wy:0});
const center=clampCastTargetWorld(sel,rawG.wx,rawG.wy,getSkillRange(sel,state.aimingAoe.cmd));
const p1=worldToScreen(sel.wx,sel.wy,getGroundZ(sel.wx,sel.wy)+54);
const p2=worldToScreen(center.wx,center.wy,getGroundZ(center.wx,center.wy)+(isLeap?42:4));
drawOverheadArcPoints(vfxCtx,p1,p2,isLeap?"#38bdf8":"#f59e0b",isLeap?"⤴ VAULT LEAP (2 AP)":"◎ HIGH-ARC ARTS (2 AP)",true);
}else if(sel&&lockedEn&&state.hoveredCmd&&state.hoveredCmd==="strike"){
const plan=computeAutoApproach(sel,lockedEn,state.hoveredCmd);
const sCol=!plan.reachable?"#94a3b8":state.hoveredCmd==="arts"?"#c084fc":state.hoveredCmd==="apex"?"#f59e0b":"#38bdf8";
const sLbl=!plan.reachable
?`OUT OF REACH (${Math.round(plan.totalDist)}m)`
:plan.needsMove
?`MOVE ${Math.round(plan.moveDist)}m + ${state.hoveredCmd.toUpperCase()} (${CMD_AP_COST[state.hoveredCmd]} AP)`
:`${state.hoveredCmd.toUpperCase()} (${CMD_AP_COST[state.hoveredCmd]} AP)`;
const p1=worldToScreen(plan.needsMove&&plan.reachable?plan.wx:sel.wx,plan.needsMove&&plan.reachable?plan.wy:sel.wy,54);
const p2=worldToScreen(lockedEn.wx,lockedEn.wy,lockedEn.tier==="BOSS"?68:54);
drawOverheadArcPoints(vfxCtx,p1,p2,sCol,sLbl,true);
}
}
for(const d of vfx.dust){
if(state.stageId==="lungmen"){
d.x-=95*dt;d.y+=420*dt;
if(d.y>h+20){d.y=-20;d.x=Math.random()*(w+180);}
if(d.x<-20)d.x=w+20;
vfxCtx.strokeStyle=`rgba(125, 211, 252, ${d.a*0.7})`;
vfxCtx.lineWidth=1.1;
vfxCtx.beginPath();vfxCtx.moveTo(d.x,d.y);vfxCtx.lineTo(d.x-5,d.y+18);vfxCtx.stroke();
}else if(state.stageId==="kjerag"){
d.x-=48*dt;d.y+=65*dt;
if(d.y>h+10){d.y=-10;d.x=Math.random()*(w+100);}
if(d.x<-10)d.x=w+10;
vfxCtx.fillStyle=`rgba(224, 242, 254, ${d.a*1.15})`;
vfxCtx.beginPath();vfxCtx.arc(d.x,d.y,d.r*1.1,0,Math.PI*2);vfxCtx.fill();
}else if(state.stageId==="kazdel"){
d.x+=Math.sin(state.radarTime*1.8+d.r*5)*18*dt;d.y-=42*dt;
if(d.y<-10){d.y=h+10;d.x=Math.random()*w;}
vfxCtx.fillStyle=d.gold?`rgba(249,115,22,${d.a*1.4})`:`rgba(244,63,94,${d.a*1.3})`;
vfxCtx.fillRect(d.x,d.y,d.r*1.3,d.r*1.3);
}else{
d.x+=d.vx*dt;d.y+=d.vy*dt;
if(d.x<-10)d.x=w+10;
if(d.y<-10)d.y=h+10;
vfxCtx.fillStyle=`rgba(253, 230, 138, ${d.a*1.1})`;
vfxCtx.fillRect(d.x,d.y,d.r*1.2,d.r*1.2);
}
}
if(vfx.flashAlpha>0.005){
vfxCtx.fillStyle=vfx.flashColor;vfxCtx.globalAlpha=vfx.flashAlpha;
vfxCtx.fillRect(0,0,w,h);vfxCtx.globalAlpha=1;
vfx.flashAlpha*=Math.pow(0.04,dt);
}
for(let i=vfx.trails.length-1;i>=0;i--){
const tr=vfx.trails[i];tr.life+=dt;const p=tr.life/tr.maxLife;
if(p>=1){vfx.trails.splice(i,1);continue;}
const p1=worldToScreen(tr.wx1,tr.wy1,0);
const p2=worldToScreen(tr.wx2,tr.wy2,0);
vfxCtx.save();vfxCtx.strokeStyle=tr.color;vfxCtx.globalAlpha=(1-p)*0.85;
vfxCtx.lineWidth=4*(1-p)+1;
vfxCtx.beginPath();vfxCtx.moveTo(p1.x,p1.y);vfxCtx.lineTo(p2.x,p2.y);vfxCtx.stroke();vfxCtx.restore();
}
for(let i=vfx.rings.length-1;i>=0;i--){
const r=vfx.rings[i];r.life+=dt;const p=r.life/r.maxLife;
if(p>=1){vfx.rings.splice(i,1);continue;}
vfxCtx.save();vfxCtx.strokeStyle=r.color;vfxCtx.globalAlpha=(1-p)*0.9;
vfxCtx.lineWidth=3.5*(1-p)+1;
vfxCtx.beginPath();vfxCtx.arc(r.x,r.y,10+r.maxR*(1-Math.pow(1-p,3)),0,Math.PI*2);vfxCtx.stroke();vfxCtx.restore();
}
for(let i=vfx.beams.length-1;i>=0;i--){
const b=vfx.beams[i];b.life+=dt;const p=b.life/b.maxLife;
if(p>=1){vfx.beams.splice(i,1);continue;}
vfxCtx.save();vfxCtx.globalCompositeOperation="lighter";vfxCtx.globalAlpha=1-p;vfxCtx.lineCap="round";
vfxCtx.strokeStyle=b.color;vfxCtx.lineWidth=b.width*(1-p*0.6);
vfxCtx.beginPath();vfxCtx.moveTo(b.x1,b.y1);vfxCtx.lineTo(b.x2,b.y2);vfxCtx.stroke();
vfxCtx.strokeStyle="#fff";vfxCtx.lineWidth=Math.max(2,b.width*0.32*(1-p));
vfxCtx.beginPath();vfxCtx.moveTo(b.x1,b.y1);vfxCtx.lineTo(b.x2,b.y2);vfxCtx.stroke();
vfxCtx.restore();
}
for(let i=vfx.slashes.length-1;i>=0;i--){
const s=vfx.slashes[i];s.life+=dt;const p=s.life/s.maxLife;
if(p>=1){vfx.slashes.splice(i,1);continue;}
vfxCtx.save();vfxCtx.translate(s.x,s.y);vfxCtx.rotate(s.angle);
vfxCtx.scale(s.scale*(0.75+p*0.5),s.scale);
vfxCtx.globalCompositeOperation="lighter";vfxCtx.globalAlpha=1-p;
vfxCtx.fillStyle=s.color;
vfxCtx.beginPath();vfxCtx.moveTo(-68,0);vfxCtx.quadraticCurveTo(0,-22,68,0);vfxCtx.quadraticCurveTo(0,-5,-68,0);vfxCtx.fill();
vfxCtx.fillStyle="#fff";
vfxCtx.beginPath();vfxCtx.moveTo(-54,0);vfxCtx.quadraticCurveTo(0,-10,54,0);vfxCtx.quadraticCurveTo(0,-2,-54,0);vfxCtx.fill();
vfxCtx.restore();
}
for(let i=vfx.particles.length-1;i>=0;i--){
const pt=vfx.particles[i];pt.life+=dt;const p=pt.life/pt.maxLife;
if(p>=1){vfx.particles.splice(i,1);continue;}
pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vy+=400*dt;
vfxCtx.save();vfxCtx.globalAlpha=1-p;vfxCtx.fillStyle=pt.color;
vfxCtx.fillRect(pt.x,pt.y,pt.size,pt.size);vfxCtx.restore();
}
for(let i=vfx.popups.length-1;i>=0;i--){
const pop=vfx.popups[i];pop.life+=dt;const p=pop.life/pop.maxLife;
if(p>=1){vfx.popups.splice(i,1);continue;}
const yOff=-36*(1-Math.pow(1-p,2));
vfxCtx.save();vfxCtx.translate(pop.x,pop.y+yOff);
vfxCtx.globalAlpha=p>0.72?(1-p)/0.28:1;
vfxCtx.textAlign="center";
if(pop.sub){vfxCtx.font="800 10px ui-monospace, monospace";vfxCtx.fillStyle="#fde68a";vfxCtx.fillText(pop.sub,0,-22);}
vfxCtx.font="900 22px ui-monospace, monospace";vfxCtx.lineWidth=3.5;
vfxCtx.strokeStyle="rgba(4,7,15,0.92)";vfxCtx.strokeText(pop.text,0,0);
vfxCtx.fillStyle=pop.color;vfxCtx.fillText(pop.text,0,0);
vfxCtx.restore();
}
requestAnimationFrame(animationLoop);
}
function getEnemyIntent(en){
if(en&&en.hostIntentLabel){
return{label:en.hostIntentLabel,type:en.hostIntentType||(en.isRanged?"arts":"phys"),dmg:Math.max(20,Math.round(en.atk||60))};
}
if(!en||!Array.isArray(en.intents)||!en.intents.length){
return{label:"⚔️ STRIKE",type:en&&en.isRanged?"arts":"phys",dmg:Math.max(20,Math.round((en&&en.atk)||60))};
}
return en.intents[(state.turn-1)%en.intents.length];
}
function renderUnits(){
els.unitsLayer.innerHTML="";
let unitIdx=0;
for(const u of[...state.allies,...state.enemies]){
const div=document.createElement("div");
const tierCls=u.isEnemy?(u.tier==="BOSS"?"tier-boss":"tier-enemy"):(u.isPrimary?"ally-primary":"");
div.className=`radar-unit ${u.isEnemy?"enemy":"ally"} ${tierCls}`;
div.id=`unit-${u.id}`;
div.style.setProperty("--float-delay",`${(-unitIdx*0.43).toFixed(2)}s`);
unitIdx++;
const topText=u.isEnemy?getEnemyIntent(u).label:`[${state.allies.indexOf(u)+1}] ${u.name.toUpperCase()}`;
const chibiHtml=u.isPrimary?`<canvas id="primary-chibi-canvas" class="radar-chibi-canvas" width="320" height="320"></canvas>`:"";
div.innerHTML=`
        <div class="radar-top-tag">${topText}</div>
        <div class="radar-target-brackets">
          <span class="reticle-corner tl"></span><span class="reticle-corner tr"></span>
          <span class="reticle-corner bl"></span><span class="reticle-corner br"></span>
        </div>
        <div class="unit-radar-ring"></div>
        ${chibiHtml}
        <div class="pixel-icon-wrap"></div>
        <div class="radar-unit-hud">
          <div class="shield-bar-track"><div class="shield-fill" style="width:40%;"></div></div>
          <div class="bar-track"><div class="hp-fill" style="width:100%;"></div></div>
        </div>
      `;
div.addEventListener("mouseenter",()=>{
if(state.moveMode||(state.dragMove&&state.dragMove.dragging))return;
clearTimeout(state.intelHideTimer);
state.hoveredUnitId=u.id;
updateIntelPanel(u);
els.intelCard.classList.add("visible");
});
div.addEventListener("mouseleave",()=>{
if(state.hoveredUnitId===u.id)state.hoveredUnitId=null;
scheduleHideIntelCard();
});
if(!u.isEnemy){
div.addEventListener("pointerdown",(ev)=>{
if(ev.button&&ev.button!==0)return;
if(state.busy||state.phase!=="player"||state.aimingAoe||u.hp<=0||u.movLeft<=8)return;
ev.stopPropagation();
state.dragMove={
unitId:u.id,
pointerId:ev.pointerId,
startX:ev.clientX,
startY:ev.clientY,
dragging:false,
wx:u.wx,
wy:u.wy,
rawDist:0,
cost:0,
inZoC:false
};
});
}
div.addEventListener("click",(ev)=>{
if(performance.now()<(state._suppressNextClickUntil||0)){ev.stopPropagation();return;}
if(state.moveMode)return;
ev.stopPropagation();
if(u.isEnemy)onEnemyClick(u);
else onAllyClick(u);
});
els.unitsLayer.appendChild(div);
}
syncUnitScreenPositions();
refreshAllVisuals();
}
function refreshAllVisuals(){
for(const u of[...state.allies,...state.enemies]){
const el=document.getElementById(`unit-${u.id}`);
if(!el)continue;
el.classList.toggle("dead",u.hp<=0);
el.classList.toggle("selected",!u.isEnemy&&u.id===state.selectedAllyId);
el.classList.toggle("targeted",!!u.isEnemy&&u.id===state.lockedTargetId&&u.hp>0);
const isDone=!u.isEnemy&&u.ap<=0;
el.classList.toggle("acted",isDone);
const hpPct=u.maxHp>0?Math.max(0,Math.round((u.hp/u.maxHp)*100)):0;
const shdPct=u.maxShield>0?Math.max(0,Math.min(100,Math.round((u.shield/u.maxShield)*100))):0;
const hpFill=el.querySelector(".hp-fill");
if(hpFill)hpFill.style.width=`${hpPct}%`;
const shdTrack=el.querySelector(".shield-bar-track");
if(shdTrack)shdTrack.classList.toggle("empty",u.shield<=0);
const shdFill=el.querySelector(".shield-fill");
if(shdFill)shdFill.style.width=`${shdPct}%`;
const allyNum=!u.isEnemy?`[${state.allies.indexOf(u)+1}] `:"";
const tagEl=el.querySelector(".radar-top-tag");
const impBadge=(u.hp>0&&u.impairment&&u.impairment!=="none")
?` <span style="color:#fde047;margin-left:4px;font-weight:800;">${String(u.impairment).toUpperCase()}${u.impairmentVal>0?" "+u.impairmentVal+"%":""}</span>`
:"";
if(u.hp<=0){
tagEl.textContent="KO";
}else if(u.isEnemy){
const it=getEnemyIntent(u);
const icoName=it.type==="buff"?"guard":it.type==="arts"?"orbital":"strike";
tagEl.innerHTML=`${prtsIcoHtml(icoName,"xs")}<span>${stripLeadingSym(it.label)}</span>${impBadge}`;
}else{
const baseTxt=isDone?`${allyNum}${u.name.toUpperCase()} · 0 AP`:`${allyNum}${u.name.toUpperCase()} · ${u.ap}AP`;
tagEl.innerHTML=impBadge?`<span>${baseTxt}</span>${impBadge}`:baseTxt;
}
}
if(els.squadBar){
els.squadBar.innerHTML="";
state.allies.forEach((a,idx)=>{
const btn=document.createElement("button");
btn.type="button";
btn.className=`squad-slot-btn${a.id===state.selectedAllyId?" active":""}${a.ap<=0?" acted":""}${a.hp<=0?" dead":""}`;
btn.dataset.allyId=a.id;
let pipsHtml="";
for(let i=0;i<a.apMax;i++)pipsHtml+=`<span class="ap-pip${i<a.ap?" on":""}" title="Action Point (AP)"></span>`;
for(let j=0;j<(a.baMax||1);j++)pipsHtml+=`<span class="ba-pip${j<(a.ba||0)?" on":""}" title="Bonus Action (BA)"></span>`;
btn.innerHTML=`
          <span class="squad-key-num">${idx+1}</span>
          <img src="${a.portrait}" alt="${a.name}">
          <div class="squad-slot-info">
            <div class="squad-slot-name">${a.name}<span class="squad-tp-pill">${a.tp}TP</span></div>
            <div class="squad-slot-mov">${a.ap}/${a.apMax} AP · ${Math.round(a.movLeft)}m</div>
            <div class="squad-ap-pips">${pipsHtml}</div>
          </div>
        `;
btn.addEventListener("click",(ev)=>{ev.stopPropagation();selectAllyByIndex(idx);});
btn.addEventListener("mouseenter",()=>{
clearTimeout(state.intelHideTimer);
state.hoveredUnitId=a.id;
updateIntelPanel(a);
els.intelCard.classList.add("visible");
});
btn.addEventListener("mouseleave",()=>{
if(state.hoveredUnitId===a.id)state.hoveredUnitId=null;
scheduleHideIntelCard();
});
els.squadBar.appendChild(btn);
});
}
if(state.hostDriven){
if(state.hostDeck)renderHostDeck(state.hostDeck);
else clearPrototypeDeckForHost();
}
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0)||state.allies.find((a)=>a.hp>0);
if(sel){
if(els.selUnitImg)els.selUnitImg.src=sel.portrait;
if(els.selUnitName)els.selUnitName.textContent=`${sel.name} (${sel.role||sel.cls||"Operator"})`;
if(els.selUnitMeta)els.selUnitMeta.textContent=`AP: ${sel.ap}/${sel.apMax} · MOV: ${Math.round(sel.movLeft)}m · RNG: ${sel.range}m`;
if(els.selMoveFill)els.selMoveFill.style.width=`${Math.max(0,Math.round((sel.movLeft/Math.max(1,sel.movMax))*100))}%`;
if(state.hostDriven){
}else if(!state.busy&&state.phase==="player"){
const qTot=getQueuedTotals(sel.id);
const remAp=Math.max(0,sel.ap-qTot.ap);
const remBa=Math.max(0,(sel.ba||0)-(qTot.ba||0));
const remSta=Math.min(sel.staMax,Math.max(0,sel.sta-qTot.sta+qTot.staGain));
const activeMoves=sel.moves||["strike","leap","rect_aoe","guard"];
document.querySelectorAll(".cmd-btn[data-cmd]").forEach((b)=>{
const cmdKey=b.dataset.cmd;
const sp=CMD_SPECS[cmdKey]||{ap:1,ba:0,sta:0};
b.classList.toggle("slot-hidden",!activeMoves.includes(cmdKey));
const icoImg=b.querySelector(".cmd-ico");
const skId=sel.skillIds&&sel.skillIds[cmdKey];
if(icoImg&&skId){
const targetSrc=(state.stageSnapshot&&typeof state.stageSnapshot.getSkillIconPath==="function")
?state.stageSnapshot.getSkillIconPath(skId)
:`assets/skill_icons/${skId}.png`;
if(!icoImg.dataset.skId||icoImg.dataset.skId!==skId){
icoImg.dataset.skId=skId;
icoImg.onerror=()=>{icoImg.onerror=null;icoImg.src=`assets/icons/prts/${sp.icon||"strike"}.webp`;};
icoImg.src=targetSrc;
}
}
const mech=getDemoMechanicState(sel,cmdKey);
b.classList.remove("mech-golden");
const oldBadge=b.querySelector(".cmd-mech-badge");
if(oldBadge)oldBadge.remove();
let effAp=sp.ap||0;
let effBa=sp.ba||0;
let effSta=sp.sta||0;
let isDisabled=remAp<effAp||remBa<effBa||remSta<effSta;
if(mech){
const badge=document.createElement("span");
badge.className="cmd-mech-badge";
if(mech.isDegradedPenalty)badge.classList.add("degraded");
if(mech.mechType==="ammo"){
badge.innerHTML=`${mech.ammoLoaded}/${mech.ammoMax}${mech.canUnload?'<span class="cmd-unload-mini" data-unload="'+cmdKey+'">UNLOAD</span>':""}`;
}else if(mech.mechType==="multistock"){
badge.textContent=`${mech.charges}/${mech.maxCharges}${mech.castsThisTurn>=1?" (1/t)":""}`;
if(mech.charges<=0||mech.castsThisTurn>=1)isDisabled=true;
}else if(mech.mechType==="overcharge"){
if(mech.isOvercharged){
badge.textContent="OVERCHARGED";
badge.classList.add("overcharged");
b.classList.add("mech-golden");
}else{
badge.textContent=`CHG ${mech.holdTurns}/${mech.holdReq}`;
}
}else if(mech.mechType==="passive"){
badge.textContent="PASSIVE";
isDisabled=true;
}else if(mech.mechType==="toggle"){
effAp=0;effSta=0;isDisabled=false;
badge.textContent=mech.toggleActive?"ON · 0 AP":"OFF · 0 AP";
badge.classList.add(mech.toggleActive?"toggle-on":"toggle-off");
if(mech.toggleActive)b.classList.add("mech-golden");
}else if(mech.mechType==="def_auto"){
if(mech.isPrimed){
effAp=0;effSta=0;isDisabled=false;
badge.textContent="PRIMED FREE";
badge.classList.add("primed");
b.classList.add("mech-golden");
}else{
badge.textContent=`AUTO ${mech.defCharge}/${mech.maxDefCharge}`;
}
}
b.appendChild(badge);
}
b.disabled=isDisabled;
});
const wa=sel.weaponArt||{name:"Weapon Art",sub:"2AP · 14 STA",cmd:"rect_aoe"};
const lblWa=document.getElementById("lbl-weapon-special");
if(lblWa)lblWa.textContent=wa.name;
document.querySelectorAll(".qb-btn[data-basic]").forEach((b)=>{
const bk=b.dataset.basic;
if(bk==="normal")b.disabled=remAp<1||remSta<6;
else if(bk==="special")b.disabled=remAp<2||remSta<12;
else if(bk==="weapon_special")b.disabled=remAp<2||remSta<14;
else if(bk==="guard")b.disabled=remAp<1;
});
const qwer=["Q","W","E","R"];
document.querySelectorAll(".cmd-grid").forEach((grid)=>{
const visBtns=Array.from(grid.querySelectorAll(".cmd-btn:not(.slot-hidden)"));
visBtns.forEach((btn,idx)=>{
let cap=btn.querySelector(".slot-kbd-cap");
if(!cap){
cap=document.createElement("span");
cap.className="slot-kbd-cap";
btn.appendChild(cap);
}
cap.textContent=qwer[idx]||"";
});
});
const livingAllies=state.allies.filter((a)=>a.hp>0);
const shortAllies=livingAllies.filter((a)=>a.tp<2);
document.querySelectorAll(".cmd-btn[data-order]").forEach((b)=>{
const o=ORDER_SPECS[b.dataset.order];
if(!o)return;
if(o.allAlliesTp){
b.disabled=sel.ap<o.ap||shortAllies.length>0;
b.title=shortAllies.length>0
?_tl(`All-Out Locked — TP ไม่พอ: ${shortAllies.map((a)=>`${a.name} (${a.tp}/2 TP)`).join(", ")}`,`All-Out Locked — Insufficient TP: ${shortAllies.map((a)=>`${a.name} (${a.tp}/2 TP)`).join(", ")}`)
:_tl("Squad Finisher (1 AP · 2 TP ทุกตัว): รุมโจมตีประสานงานทั้งทีม!","Squad Finisher (1 AP · 2 TP each): Coordinated full-squad strike!");
}else{
b.disabled=sel.ap<(o.ap||0)||(sel.ba||0)<(o.ba||0)||sel.tp<o.tp;
}
});
document.querySelectorAll(".cmd-btn[data-item]").forEach((b)=>{
const id=b.dataset.item;
const it=ITEM_SPECS[id];
const qty=state.itemStock?(state.itemStock[id]||0):0;
const badge=document.getElementById(`stk-${id}`);
if(badge)badge.textContent=`${it?it.costTag+" · ":""}×${qty}`;
b.disabled=!it||qty<=0||sel.ap<(it.ap||0)||(sel.ba||0)<(it.ba||0);
});
}
}
renderQueueBar();
assignEnemyIntentTargets();
const focused=[...state.allies,...state.enemies].find((u)=>u.id===(state.hoveredUnitId||state.selectedAllyId));
if(focused)updateIntelPanel(focused);
}
function updateIntelPanel(u){
if(!u)return;
els.intelCard.classList.toggle("tier-ally",!u.isEnemy);
els.intelCard.classList.toggle("tier-boss",!!u.isEnemy&&u.tier==="BOSS");
els.intelTopTitle.textContent=u.isEnemy?"PRTS // HOSTILE INTEL":"PRTS // OPERATOR INTEL";
els.intelLockStatus.innerHTML=u.isEnemy
?(u.id===state.lockedTargetId?`${prtsIcoHtml("target","xs")} TARGET LOCKED`:"HOVER · CLICK TO LOCK")
:(u.id===state.selectedAllyId?"● ACTIVE UNIT":"ALLY · CLICK TO SELECT");
const portraitUrl=u.portrait||(u.isEnemy?(ENEMY_PORTRAITS[u.icon]||ENEMY_PORTRAITS.heavy_defender):"assets/portraits/official/char_102_texas.webp");
els.intelEmblem.innerHTML=`<img src="${portraitUrl}" alt="${u.name}">`;
els.intelCode.textContent=u.code;
els.intelTier.textContent=u.isEnemy?(u.tier||"HOSTILE"):String(u.role||u.cls||"OPERATOR").toUpperCase();
els.intelName.textContent=u.name;
els.intelFaction.textContent=u.faction;
els.intelHpVal.textContent=`${u.hp} / ${u.maxHp}`;
els.intelShdVal.textContent=String(u.shield);
const shdMeta=document.getElementById("intel-shd-meta");
const shdTrack=document.getElementById("intel-shd-track");
if(shdMeta)shdMeta.style.display=u.shield>0?"inline":"none";
if(shdTrack)shdTrack.classList.toggle("empty",u.shield<=0);
const hpPct=u.maxHp>0?Math.max(0,Math.round((u.hp/u.maxHp)*100)):0;
if(els.intelHpBar)els.intelHpBar.style.width=`${hpPct}%`;
const shdPct=u.maxShield>0?Math.max(0,Math.min(100,Math.round((u.shield/u.maxShield)*100))):0;
if(els.intelShdBar)els.intelShdBar.style.width=`${shdPct}%`;
if(!u.isEnemy&&els.intelStaWrap){
els.intelStaWrap.style.display="block";
const qTot=getQueuedTotals(u.id);
const hovSp=(u.id===state.selectedAllyId&&state.hoveredCmd)?CMD_SPECS[state.hoveredCmd]:null;
const projStaSpend=qTot.sta+(hovSp?hovSp.sta:0);
const projStaGain=qTot.staGain+(hovSp?hovSp.staGain:0);
const projHpGain=qTot.hpGain+(hovSp?hovSp.hpGain:0);
const staPct=Math.max(0,Math.min(100,(u.sta/u.staMax)*100));
els.intelStaVal.textContent=`${Math.round(u.sta)} / ${u.staMax}`;
els.intelStaBar.style.width=`${staPct}%`;
if(projStaSpend>projStaGain){
const net=projStaSpend-projStaGain;
const costPct=Math.min(staPct,(net/u.staMax)*100);
els.intelStaCost.style.display="block";
els.intelStaCost.style.left=`${Math.max(0,staPct-costPct)}%`;
els.intelStaCost.style.width=`${costPct}%`;
els.intelStaGain.style.display="none";
els.intelStaDelta.textContent=`-${net} STA`;
els.intelStaDelta.style.color="#fb7185";
}else if(projStaGain>projStaSpend){
const net=projStaGain-projStaSpend;
const gainPct=Math.min(100-staPct,(net/u.staMax)*100);
els.intelStaGain.style.display=gainPct>0.5?"block":"none";
els.intelStaGain.style.left=`${staPct}%`;
els.intelStaGain.style.width=`${gainPct}%`;
els.intelStaCost.style.display="none";
els.intelStaDelta.textContent=`+${net} STA`;
els.intelStaDelta.style.color="#34d399";
}else{
els.intelStaCost.style.display="none";
els.intelStaGain.style.display="none";
els.intelStaDelta.textContent="";
}
if(els.intelHpGain){
if(projHpGain>0&&u.hp<u.maxHp){
const gainPct=Math.min(100-hpPct,(projHpGain/u.maxHp)*100);
els.intelHpGain.style.display="block";
els.intelHpGain.style.left=`${hpPct}%`;
els.intelHpGain.style.width=`${gainPct}%`;
els.intelHpVal.textContent=`${u.hp} (+${Math.min(projHpGain,u.maxHp-u.hp)}) / ${u.maxHp}`;
}else{
els.intelHpGain.style.display="none";
}
}
}else if(els.intelStaWrap){
els.intelStaWrap.style.display="none";
if(els.intelHpGain)els.intelHpGain.style.display="none";
}
els.intelAtk.textContent=u.atk;els.intelAtkRank.textContent=u.atkRank||"A";
els.intelDef.textContent=u.def;els.intelDefRank.textContent=u.defRank||"B";
els.intelRes.textContent=u.res;els.intelResRank.textContent=u.resRank||"C";
const tpCell=document.getElementById("intel-tp-cell");
const tpVal=document.getElementById("intel-tp");
if(tpCell&&tpVal){
if(!u.isEnemy){tpCell.style.display="inline";tpVal.textContent=`${u.tp}/${u.tpMax}`;}
else tpCell.style.display="none";
}
els.intelMov.textContent=`${u.range}m`;
const liveTags=[...(u.tags||[])];
if(isOnHighGround(u))liveTags.unshift({text:"HIGH GROUND",icon:"highground",weak:false});
if(u.wallActive)liveTags.unshift({text:"GUARD WALL",icon:"guard",weak:false});
if(u.overwatchActive)liveTags.unshift({text:"OVERWATCH",icon:"overwatch",weak:false});
if(u.marked)liveTags.unshift({text:"MARKED",icon:"target",weak:true});
if(u.analyzed)liveTags.unshift({text:"ANALYZED",icon:"analyze",weak:true});
if(u.impairment&&u.impairment!=="none")liveTags.unshift({text:`${u.impairment.toUpperCase()}${u.impairmentVal>0?" "+u.impairmentVal+"%":""}`,icon:u.impairment,weak:true});
els.intelTags.innerHTML=liveTags.map((t)=>`<span class="intel-tag${t.weak?" weak":""}">${t.icon?prtsIcoHtml(t.icon,"xs"):""}${t.text}</span>`).join("");
if(u.isEnemy){
const tgt=state.allies.find((a)=>a.id===u.intentTargetId&&a.hp>0);
els.intelIntentLbl.textContent=tgt?`INTENT TARGET → ${tgt.name.toUpperCase()}`:"NEXT TURN INTENT";
if(u.hp>0){
const it=getEnemyIntent(u);
const icoName=it.type==="buff"?"guard":it.type==="arts"?"orbital":"strike";
els.intelIntentDesc.innerHTML=`${prtsIcoHtml(icoName,"sm")} ${stripLeadingSym(it.desc)}`;
}else{
els.intelIntentDesc.textContent="Signal Neutralized";
}
if(els.intelComposerBox)els.intelComposerBox.style.display="none";
}else{
const incoming=state.enemies.filter((e)=>e.hp>0&&e.intentTargetId===u.id&&getEnemyIntent(e).type!=="buff");
els.intelIntentLbl.innerHTML=`AP ${u.ap}/${u.apMax} · <span style="color:#fb923c;">BA ${u.ba||0}/${u.baMax||1}</span> · ${incoming.length>0?`${prtsIcoHtml("warning","xs")} TARGETED BY ${incoming.length}`:"SAFE"}`;
els.intelIntentDesc.textContent=incoming.length>0
?_tl(`ศัตรูเล็งโจมตี: ${incoming.map((e)=>`${e.name} (${stripLeadingSym(getEnemyIntent(e).label)})`).join(", ")}`,`Targeted by: ${incoming.map((e)=>`${e.name} (${stripLeadingSym(getEnemyIntent(e).label)})`).join(", ")}`)
:_tl(`เหลือ ${u.ap}/${u.apMax} AP · เดินได้อีก ${Math.round(u.movLeft)}m · ระยะยิง ${u.range}m`,`${u.ap}/${u.apMax} AP · ${Math.round(u.movLeft)}m MOV · ${u.range}m RNG`);
if(els.intelComposerBox){
els.intelComposerBox.style.display="block";
els.intelComposerBox.dataset.unitId=u.id;
if(els.selCompRace)els.selCompRace.value=u.race||"human";
if(els.selCompJob)els.selCompJob.value=u.job||"rhodes_op";
if(els.selCompShape)els.selCompShape.value=u.shape||"female_cone";
if(els.selCompSize)els.selCompSize.value=u.sizeOverride||"auto";
if(els.selCompStatus)els.selCompStatus.value=u.impairment||"none";
const hgTag=isOnHighGround(u)?" · ▲ HIGH GROUND (+15%)":"";
if(els.compPartsReadout){
els.compPartsReadout.textContent=`MODEL: ${(u.shape||"female_cone").toUpperCase()} · SCALE ${getUnitSizeScale(u).toFixed(2)}×${hgTag}`;
}
}
}
}
function setLog(msg){els.battleLog.textContent=stripLeadingSym(msg);}
function setButtonsDisabled(dis){document.querySelectorAll(".cmd-btn").forEach((b)=>{b.disabled=dis;});}
async function animateUnitMoveWorld(unit,destWx,destWy,color="#38bdf8"){
const startWx=unit.wx,startWy=unit.wy;
const duration=260;
const t0=performance.now();
spawnTrail(startWx,startWy,destWx,destWy,color);
if(window.PrtsSfx)window.PrtsSfx.play("dash",0.65);
return new Promise((resolve)=>{
function step(now){
const p=Math.min(1,(now-t0)/duration);
const ease=1-Math.pow(1-p,3);
unit.wx=startWx+(destWx-startWx)*ease;
unit.wy=startWy+(destWy-startWy)*ease;
if(p<1)requestAnimationFrame(step);
else{
const sp=worldToScreen(destWx,destWy,0);
spawnRing(sp.x,sp.y,color,46);
resolve();
}
}
requestAnimationFrame(step);
});
}
function onAllyClick(ally){
if(state.busy||state.phase!=="player"||ally.hp<=0)return;
state.selectedAllyId=ally.id;
if(state.hostDriven&&window.parent&&window.parent!==window){
try{window.parent.postMessage({type:"PRTS_RADAR_SELECT_ALLY",unitId:ally.sourceId||ally.id,allyIdx:state.allies.indexOf(ally)},"*");}catch(_){}
}
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
try{refreshAllVisuals();}catch(_){}
try{updateIntelPanel(ally);}catch(_){}
setLog(`${ally.name} — MOV ${Math.round(ally.movLeft)}m`);
}
function onEnemyClick(enemy){
if(state.busy||state.phase!=="player"||enemy.hp<=0)return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
if(state.hostDriven){
state.lockedTargetId=enemy.id;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
refreshAllVisuals();
updateIntelPanel(enemy);
if(window.parent&&window.parent!==window){
try{window.parent.postMessage({type:"PRTS_RADAR_SELECT_ENEMY",unitId:enemy.sourceId||enemy.id},"*");}catch(_){}
}
if(sel){
const d=Math.round(worldDist(sel,enemy));
setLog(`TARGET LOCKED: ${enemy.name} (${d}m)`);
}
return;
}
if(state.aimingAoe&&sel){
const sp=CMD_SPECS[state.aimingAoe.cmd];
let aoeAim=null;
if(sp.aoe.shape==="circle")aoeAim={shape:"circle",center:clampCastTargetWorld(sel,enemy.wx,enemy.wy,getSkillRange(sel,"circle_aoe")),radius:sp.aoe.radius,color:"#f59e0b"};
else if(sp.aoe.shape==="rect")aoeAim={shape:"rect",angle:Math.atan2(enemy.wy-sel.wy,enemy.wx-sel.wx),length:sp.aoe.length,halfWidth:sp.aoe.halfWidth,color:"#a855f7"};
else if(sp.aoe.shape==="cone")aoeAim={shape:"cone",angle:Math.atan2(enemy.wy-sel.wy,enemy.wx-sel.wx),length:sp.aoe.length,halfAngle:sp.aoe.halfAngle,color:"#38bdf8"};
queueAction(sel,state.aimingAoe.cmd,aoeAim);
return;
}
const wasLocked=state.lockedTargetId===enemy.id;
state.lockedTargetId=enemy.id;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
refreshAllVisuals();
updateIntelPanel(enemy);
if(wasLocked&&sel&&sel.ap>=1&&worldDist(sel,enemy)<=sel.movLeft+sel.range){
executeCommand(sel.role==="Caster"&&sel.ap>=2?"arts":"strike");
}else if(sel){
const d=Math.round(worldDist(sel,enemy));
setLog(_tl(`🎯 ล็อกเป้า ${enemy.name} · ระยะห่าง ${d}m (${d<=sel.range?"อยู่ในระยะโจมตี!":`เดินเข้าใกล้อีก ${d-sel.range}m`})`,`TARGET LOCKED: ${enemy.name} · ${d}m (${d<=sel.range?"In Range":`Move ${d-sel.range}m closer`})`));
}
}
function clearStagedAoe(){
state.stagedAoe=null;
const bar=document.getElementById("aoe-confirm-bar");
if(bar)bar.classList.remove("show");
}
function commitStagedAoe(){
const st=state.stagedAoe;
if(!st||state.busy||state.phase!=="player")return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
clearStagedAoe();
if(!sel)return;
if(st.cmd==="obelisk"){
cancelAoeAim();
sel.ba=Math.max(0,(sel.ba||0)-1);
sel.tp=Math.max(0,sel.tp-2);
state.buildings.push({wx:st.aoeAim.center.wx,wy:st.aoeAim.center.wy,w:54,d:54,h:72,label:"OBELISK",destructible:true,hp:240,maxHp:240,tempTurns:2});
const op=worldToScreen(st.aoeAim.center.wx,st.aoeAim.center.wy,12);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("strike","weapon_hammer_v7");
spawnRing(op.x,op.y,"#7dd3fc",68);
spawnPopup(op.x,op.y,"OBELISK","#7dd3fc","COVER");
refreshAllVisuals();
setLog(_tl(`${sel.name} เสก Stone Obelisk ลงสนาม (ขวางทางเดินและเป็นที่กำบัง 2 เทิร์น)`,`${sel.name} deployed Stone Obelisk (blocks path & provides cover for 2 turns)`));
return;
}
if(st.cmd==="flashbang"){
cancelAoeAim();
sel.ap=Math.max(0,sel.ap-1);
state.itemStock.flashbang=Math.max(0,(state.itemStock.flashbang||0)-1);
const pos=st.aoeAim.center;
const fp=worldToScreen(pos.wx,pos.wy,14);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("apex","weapon_rifle_v7");
triggerShake("#facc15",0.22,40);
spawnRing(fp.x,fp.y,"#facc15",125*state.cam.scale);
let shocked=0;
for(const en of state.enemies.filter((e)=>e.hp>0&&worldDist(pos,e)<=125)){
en.impairment="nervous";
const es=worldToScreen(en.wx,en.wy,20);
spawnPopup(es.x,es.y,"SHOCKED!","#facc15","FLASHBANG");
shocked++;
}
refreshAllVisuals();
setLog(_tl(`${sel.name} ขว้าง Flashbang โดนศัตรู ${shocked} ตัวติดสถานะ Nervous Shock!`,`${sel.name} threw Flashbang — ${shocked} hostiles afflicted with Nervous Shock!`));
return;
}
queueAction(sel,st.cmd,st.aoeAim);
}
function cancelAoeAim(){
clearStagedAoe();
state.aimingAoe=null;
document.querySelectorAll(".cmd-btn.aiming").forEach((b)=>b.classList.remove("aiming"));
document.querySelectorAll(".radar-unit.aoe-in-blast").forEach((el)=>el.classList.remove("aoe-in-blast"));
}
function setMoveMode(on,silent){
const next=!!on;
state.moveMode=next;
document.body.classList.toggle("move-mode-active",next);
const btn=document.getElementById("btn-move-mode");
if(btn)btn.classList.toggle("active",next);
if(next){
cancelAoeAim();
state.hoveredUnitId=null;
if(els.intelCard)els.intelCard.classList.remove("visible");
if(!silent){
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
setLog(_tl("โหมดเดินเฉพาะ [M] — คลิกพื้นในวงสีฟ้าเพื่อเดินโดยไม่ติด Hover · กด M หรือ Esc เพื่อออก","Move-Only Mode [M] — Click ground to move without unit hover · Press M or Esc to exit."));
}
}
}
function clearPendingMove(){
state.pendingMove=null;
const bar=document.getElementById("move-confirm-bar");
if(bar)bar.classList.remove("show");
}
async function commitPendingMove(){
const pm=state.pendingMove;
if(!pm||state.busy||state.phase!=="player")return;
const sel=state.allies.find((a)=>a.id===pm.unitId&&a.hp>0);
clearPendingMove();
if(state.moveMode)setMoveMode(false,true);
if(!sel)return;
state.busy=true;
await animateUnitMoveWorld(sel,pm.wx,pm.wy,"#38bdf8");
sel.movLeft=Math.max(0,sel.movLeft-pm.cost);
refreshAllVisuals();
if(state.hostDriven&&window.parent&&window.parent!==window){
try{
window.parent.postMessage({
type:"PRTS_RADAR_MOVE_ALLY",
unitId:sel.sourceId||sel.id,
wx:Math.round(sel.wx),
wy:Math.round(sel.wy),
wz:isOnHighGround(sel)?1:0,
movLeft:Math.round(sel.movLeft),
dist:Math.round(pm.rawDist),
highGround:isOnHighGround(sel)
},"*");
}catch(_){}
}
const hgNote=isOnHighGround(sel)?" · HIGH GROUND!":"";
const zocNote=pm.inZoC?" (ZoC 2×)":"";
setLog(`${sel.name} moved ${Math.round(pm.rawDist)}m${zocNote} (${Math.round(sel.movLeft)}m left)${hgNote}`);
state.busy=false;
}
function queueAction(unit,cmd,aoeAim=null){
clearPendingMove();
const sp=CMD_SPECS[cmd];
if(!sp||!unit)return;
const qTot=getQueuedTotals(unit.id);
if(unit.ap-qTot.ap<(sp.ap||0)){
setLog(_tl(`${unit.name} AP ไม่พอเพิ่มเข้าคิว (ต้องการ ${sp.ap} AP)`,`${unit.name} lacks AP to queue (requires ${sp.ap} AP)`));
return;
}
if((unit.ba||0)-(qTot.ba||0)<(sp.ba||0)){
setLog(_tl(`${unit.name} Bonus Action (BA) หมดแล้วในเทิร์นนี้!`,`${unit.name} has no Bonus Action (BA) left this turn!`));
return;
}
if(unit.sta-qTot.sta+qTot.staGain<sp.sta){
setLog(_tl(`${unit.name} Stamina ไม่พอ (ต้องการ ${sp.sta} STA)`,`${unit.name} lacks Stamina (requires ${sp.sta} STA)`));
return;
}
state.actionQueue.push({unitId:unit.id,cmd,targetId:state.lockedTargetId,aoeAim});
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
cancelAoeAim();
refreshAllVisuals();
if(!state.settings.confirmAction){
executeQueuedCombo();
return;
}
setLog(_tl(`เพิ่ม ${sp.label} เข้าคิวคอมโบ (${state.actionQueue.length} ท่า) — กด EXECUTE, Spacebar หรือ Enter เพื่อยืนยันออกท่า!`,`Queued ${sp.label} (${state.actionQueue.length}) — Press EXECUTE, Space, or Enter to confirm.`));
}
async function executeQueuedCombo(){
if(state.busy||state.phase!=="player"||state.actionQueue.length===0)return;
const queue=state.actionQueue.splice(0);
renderQueueBar();
state.busy=true;
setButtonsDisabled(true);
for(const item of queue){
const sel=state.allies.find((a)=>a.id===item.unitId&&a.hp>0);
const sp=CMD_SPECS[item.cmd];
if(!sel||!sp||sel.ap<(sp.ap||0)||(sel.ba||0)<(sp.ba||0))continue;
const selScreen=worldToScreen(sel.wx,sel.wy,getGroundZ(sel.wx,sel.wy)+16);
sel.ap=Math.max(0,sel.ap-(sp.ap||0));
sel.ba=Math.max(0,(sel.ba||0)-(sp.ba||0));
sel.sta=Math.min(sel.staMax,Math.max(0,sel.sta-sp.sta+sp.staGain));
if(item.cmd==="guard"){
if(window.PrtsSfx)window.PrtsSfx.playActionStart("guard");
sel.shield=Math.min(sel.maxShield,sel.shield+240);
if(sel.isTank)sel.wallActive=true;
spawnRing(selScreen.x,selScreen.y,"#10b981",sel.isTank?120:82);
spawnPopup(selScreen.x,selScreen.y,sel.isTank?"⛨ WIDE WALL!":"+240 SHD","#34d399",sel.isTank?"ZoC 138m · BLOCKS SHOTS":`+${sp.staGain} STA`);
}else if(item.cmd==="heal"){
if(window.PrtsSfx)window.PrtsSfx.play("emote_star",0.8);
const healed=Math.min(sp.hpGain,sel.maxHp-sel.hp);
sel.hp+=healed;
spawnRing(selScreen.x,selScreen.y,"#34d399",84);
spawnPopup(selScreen.x,selScreen.y,`+${healed} HP`,"#34d399","FIRST AID");
}else if(item.cmd==="strike"){
const target=state.enemies.find((e)=>e.id===item.targetId&&e.hp>0)||state.enemies.find((e)=>e.hp>0);
if(target){
const plan=computeAutoApproach(sel,target,"strike");
if(plan.needsMove&&plan.reachable){
await animateUnitMoveWorld(sel,plan.wx,plan.wy,"#38bdf8");
sel.movLeft=Math.max(0,sel.movLeft-plan.moveDist);
}
if(window.PrtsSfx)window.PrtsSfx.playActionStart("strike","weapon_sword_v7");
await sleep(100);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("strike","weapon_sword_v7");
const tScreen=worldToScreen(target.wx,target.wy,getGroundZ(target.wx,target.wy)+16);
const tEl=document.getElementById(`unit-${target.id}`);
spawnSlash(tScreen.x,tScreen.y,-0.55+Math.random()*0.4,"#38bdf8",1.15);
if(tEl){tEl.classList.remove("hit-recoil");void tEl.offsetWidth;tEl.classList.add("hit-recoil");}
triggerShake("#38bdf8",0.11);
const mult=isOnHighGround(sel)?1.15:1.0;
const res=applyDamage(target,Math.round((sel.atk+45)*mult),"phys");
spawnPopup(tScreen.x,tScreen.y,`-${res.hpDmg+res.shd}`,res.isWeak?"#fde68a":"#fff",res.isWeak?"WEAK!":"");
}
}else if(item.aoeAim&&item.aoeAim.shape==="leap"){
flashHoloComms(sel.portrait,`${sel.code} // VAULT LEAP`,false);
if(window.PrtsSfx)window.PrtsSfx.play("dash",0.85,1.15);
const startWx=sel.wx,startWy=sel.wy;
const destWx=item.aoeAim.center.wx,destWy=item.aoeAim.center.wy;
const dur=380,t0=performance.now();
await new Promise((res)=>{
function leapStep(now){
const p=Math.min(1,(now-t0)/dur);
sel.wx=startWx+(destWx-startWx)*p;
sel.wy=startWy+(destWy-startWy)*p;
sel.leapZ=Math.sin(p*Math.PI)*115;
if(p<1)requestAnimationFrame(leapStep);
else{sel.leapZ=0;res();}
}
requestAnimationFrame(leapStep);
});
const lp=worldToScreen(sel.wx,sel.wy,getGroundZ(sel.wx,sel.wy)+12);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("strike","weapon_hammer_v7");
triggerShake("#38bdf8",0.18,45);
spawnRing(lp.x,lp.y,"#38bdf8",item.aoeAim.radius*state.cam.scale);
const hits=state.enemies.filter((e)=>e.hp>0&&worldDist(sel,e)<=item.aoeAim.radius);
for(const en of hits){
const es=worldToScreen(en.wx,en.wy,getGroundZ(en.wx,en.wy)+16);
spawnSlash(es.x,es.y,-0.45,"#38bdf8",1.25);
const dmgRes=applyDamage(en,340,"phys");
spawnPopup(es.x,es.y,`-${dmgRes.hpDmg+dmgRes.shd}`,"#7dd3fc","VAULT SLAM!");
const pushAng=Math.atan2(en.wy-sel.wy,en.wx-sel.wx);
await animatePushPull(en,pushAng,65);
}
}else if(item.aoeAim){
const spProf=getSkillSpatial(item.cmd,sel);
if(spProf&&spProf.loreResonance&&spProf.loreResonance.active){
flashLoreResonance(spProf.loreResonance.label||"LORE RESONANCE");
}
flashHoloComms(sel.portrait,`${sel.code} // ${sp.label.toUpperCase()}`,false);
const isArts=item.cmd==="circle_aoe";
if(window.PrtsSfx)window.PrtsSfx.playActionStart(isArts?"apex":"shoot","weapon_rifle_v7");
triggerShake(item.aoeAim.color||"#f59e0b",0.20,55);
if(item.aoeAim.shape==="rect"){
const blk=isOnHighGround(sel)?{blocker:null,stopLen:item.aoeAim.length}:findProjectileBlocker(sel,item.aoeAim.angle,item.aoeAim.length,item.aoeAim.halfWidth);
const ex=sel.wx+Math.cos(item.aoeAim.angle)*blk.stopLen;
const ey=sel.wy+Math.sin(item.aoeAim.angle)*blk.stopLen;
const ep=worldToScreen(ex,ey,16);
spawnBeam(selScreen.x,selScreen.y,ep.x,ep.y,"#c084fc",16);
state.hazards.push({type:"burn_lane",wx:sel.wx,wy:sel.wy,angle:item.aoeAim.angle,length:blk.stopLen,halfWidth:item.aoeAim.halfWidth,turnsLeft:2});
}else if(item.aoeAim.shape==="circle"){
const cp=worldToScreen(item.aoeAim.center.wx,item.aoeAim.center.wy,12);
spawnRing(cp.x,cp.y,"#f59e0b",item.aoeAim.radius*state.cam.scale);
state.hazards.push({type:"slow_zone",label:spProf&&spProf.loreResonance?"VOLCANO FIELD":"GRAVITY WELL",wx:item.aoeAim.center.wx,wy:item.aoeAim.center.wy,radius:item.aoeAim.radius*0.72,turnsLeft:2});
}
await sleep(160);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact(isArts?"apex":"shoot","weapon_rifle_v7");
const hits=state.enemies.filter((e)=>isEnemyInAoeShape(e,sel,item.aoeAim));
for(const en of hits){
const es=worldToScreen(en.wx,en.wy,getGroundZ(en.wx,en.wy)+16);
const ee=document.getElementById(`unit-${en.id}`);
spawnSlash(es.x,es.y,-0.5,item.aoeAim.color||"#f59e0b",1.25);
if(ee){ee.classList.remove("hit-recoil");void ee.offsetWidth;ee.classList.add("hit-recoil");}
const res=applyDamage(en,460,isArts?"arts":"phys");
spawnPopup(es.x,es.y,`-${res.hpDmg+res.shd}`,"#fde68a",item.aoeAim.shape==="rect"?"⛨ INTERCEPTED!":sp.label);
}
}
refreshAllVisuals();
await sleep(240);
if(state.enemies.every((e)=>e.hp<=0)){showResult(true);return;}
}
state.busy=false;
setButtonsDisabled(false);
refreshAllVisuals();
setLog(_tl(`✅ ปล่อยคอมโบครบชุดเรียบร้อย!`,`Combo sequence executed.`));
}
async function onRadarMapClick(ev){
if(ev.button!==0||state.busy||state.phase!=="player")return;
if(ev.target.closest(".command-deck, .intel-card, .turn-badge, .combo-queue-bar, .move-confirm-bar, .settings-popover"))return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
if(!sel)return;
if(state.aimingAoe){
const r=els.viewport.getBoundingClientRect();
const rawG=screenToGround(ev.clientX-r.left,ev.clientY-r.top);
const sp=CMD_SPECS[state.aimingAoe.cmd];
if(state.aimingAoe.cmd==="obelisk"){
const pos=clampCastTargetWorld(sel,rawG.wx,rawG.wy,280);
cancelAoeAim();
sel.ba=Math.max(0,(sel.ba||0)-1);
sel.tp=Math.max(0,sel.tp-2);
state.buildings.push({wx:pos.wx,wy:pos.wy,w:54,d:54,h:72,label:"OBELISK",tempTurns:2});
const op=worldToScreen(pos.wx,pos.wy,12);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("strike","weapon_hammer_v7");
spawnRing(op.x,op.y,"#7dd3fc",68);
spawnPopup(op.x,op.y,"OBELISK","#7dd3fc","COVER");
refreshAllVisuals();
setLog(_tl(`${sel.name} เสก Stone Obelisk ลงสนาม (ขวางทางเดินและเป็นที่กำบัง 2 เทิร์น)`,`${sel.name} deployed Stone Obelisk (blocks path & provides cover for 2 turns)`));
return;
}
if(state.aimingAoe.cmd==="flashbang"){
const pos=clampCastTargetWorld(sel,rawG.wx,rawG.wy,260);
cancelAoeAim();
sel.ap=Math.max(0,sel.ap-1);
state.itemStock.flashbang=Math.max(0,(state.itemStock.flashbang||0)-1);
const fp=worldToScreen(pos.wx,pos.wy,14);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("apex","weapon_rifle_v7");
triggerShake("#facc15",0.22,40);
spawnRing(fp.x,fp.y,"#facc15",125*state.cam.scale);
let shocked=0;
for(const en of state.enemies.filter((e)=>e.hp>0&&worldDist(pos,e)<=125)){
en.impairment="nervous";
const es=worldToScreen(en.wx,en.wy,20);
spawnPopup(es.x,es.y,"SHOCKED!","#facc15","FLASHBANG");
shocked++;
}
refreshAllVisuals();
setLog(_tl(`${sel.name} ขว้าง Flashbang โดนศัตรู ${shocked} ตัวติดสถานะ Nervous Shock!`,`${sel.name} threw Flashbang — ${shocked} hostiles afflicted with Nervous Shock!`));
return;
}
let aoeAim=null;
if(sp.aoe.shape==="circle"||sp.aoe.shape==="leap"){
const center=clampCastTargetWorld(sel,rawG.wx,rawG.wy,sp.aoe.castRange||getSkillRange(sel,state.aimingAoe.cmd));
aoeAim={shape:sp.aoe.shape,center,radius:sp.aoe.radius,color:sp.aoe.shape==="leap"?"#38bdf8":"#f59e0b",light:"#fde68a",icon:sp.icon,label:sp.label.toUpperCase()};
}else if(sp.aoe.shape==="rect"){
const angle=Math.atan2(rawG.wy-sel.wy,rawG.wx-sel.wx);
const hgBypass=isOnHighGround(sel);
const blk=hgBypass?{blocker:null,stopLen:sp.aoe.length}:findProjectileBlocker(sel,angle,sp.aoe.length,sp.aoe.halfWidth);
aoeAim={shape:"rect",angle,length:sp.aoe.length,stopLen:blk.stopLen,blocker:blk.blocker,halfWidth:sp.aoe.halfWidth,color:blk.blocker?"#f43f5e":"#a855f7",light:"#e9d5ff",icon:blk.blocker?"guard":"rail",label:blk.blocker?`BLOCKED · ${blk.blocker.name}`:sp.label.toUpperCase()};
}
if(ev.pointerType==="touch"||state.settings.confirmMove){
if(state.stagedAoe&&state.stagedAoe.cmd===state.aimingAoe.cmd){
commitStagedAoe();
return;
}
const hitCount=state.enemies.filter((e)=>isEnemyInAoeShape(e,sel,aoeAim)).length;
state.stagedAoe={cmd:state.aimingAoe.cmd,aoeAim,hitCount};
const bar=document.getElementById("aoe-confirm-bar");
const txt=document.getElementById("aoe-confirm-text");
if(txt)txt.textContent=`${sp.label.toUpperCase()} · ${hitCount} HIT`;
if(bar)bar.classList.add("show");
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
setLog(_tl(`ล็อกพื้นที่เล็ง ${sp.label} (${hitCount} เป้าหมาย) — กด CONFIRM SKILL, Spacebar, Enter หรือแตะซ้ำเพื่อยิง!`,`AOE Locked: ${sp.label} (${hitCount} targets) — Press CONFIRM SKILL, Space, or Enter to fire.`));
return;
}
queueAction(sel,state.aimingAoe.cmd,aoeAim);
return;
}
if(performance.now()<(state._suppressNextClickUntil||0))return;
if(!state.moveMode&&ev.target.closest(".radar-unit"))return;
if(sel.movLeft<=8)return;
const r=els.viewport.getBoundingClientRect();
const rawG=screenToGround(ev.clientX-r.left,ev.clientY-r.top);
const dest=clampMoveTargetWorld(sel,rawG.wx,rawG.wy);
const movedDist=worldDist(sel,dest);
if(movedDist<12)return;
const zoc=calcMoveCostWithZoC(sel,dest.wx,dest.wy);
if(zoc.cost>sel.movLeft+2){
if(window.PrtsSfx)window.PrtsSfx.play("emote_alert",0.55);
setLog(_tl(`ติดระยะ Tank Block ZoC! เดินผ่านแทงก์เสียระยะ 2 เท่า (ต้องใช้ ${Math.round(zoc.cost)}m / เหลือ ${Math.round(sel.movLeft)}m)`,`Tank Block ZoC! Moving past a tank costs 2× distance (needs ${Math.round(zoc.cost)}m / ${Math.round(sel.movLeft)}m left)`));
return;
}
if(state.settings.confirmMove){
if(state.pendingMove&&state.pendingMove.unitId===sel.id&&Math.hypot(state.pendingMove.wx-dest.wx,state.pendingMove.wy-dest.wy)<28){
await commitPendingMove();
return;
}
state.pendingMove={unitId:sel.id,wx:dest.wx,wy:dest.wy,rawDist:zoc.rawDist,cost:zoc.cost,inZoC:zoc.inZoC};
const bar=document.getElementById("move-confirm-bar");
const txt=document.getElementById("move-confirm-text");
if(txt)txt.textContent=`${sel.name.toUpperCase()} · MOVE ${Math.round(zoc.rawDist)}m${zoc.inZoC?" (ZoC 2×)":""}`;
if(bar)bar.classList.add("show");
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
setLog(_tl(`ล็อกจุดหมาย ${Math.round(zoc.rawDist)}m — กด CONFIRM MOVE, Spacebar, Enter หรือคลิกซ้ำเพื่อยืนยันเดิน`,`Move locked (${Math.round(zoc.rawDist)}m) — Press CONFIRM MOVE, Space, Enter, or click again.`));
return;
}
state.pendingMove={unitId:sel.id,wx:dest.wx,wy:dest.wy,rawDist:zoc.rawDist,cost:zoc.cost,inZoC:zoc.inZoC};
await commitPendingMove();
}
function applyDamage(target,rawDmg,dmgType){
let eff=dmgType==="arts"
?Math.round(rawDmg*(1-target.res/100))
:Math.max(45,Math.round(rawDmg-target.def*0.35));
let isWeak=(dmgType==="arts"&&target.def>=450&&target.res<=25)||(dmgType==="phys"&&target.def<=240);
if(isWeak)eff=Math.round(eff*1.22);
let shd=0;
if(target.shield>0){shd=Math.min(target.shield,eff);target.shield-=shd;eff-=shd;}
target.hp=Math.max(0,target.hp-eff);
return{hpDmg:eff,shd,isWeak};
}
async function executeCommand(cmd){
if(state.busy||state.phase!=="player")return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
const sp=CMD_SPECS[cmd];
if(!sel||!sp)return;
if(sp.aoe){
if(state.aimingAoe&&state.aimingAoe.cmd===cmd){
cancelAoeAim();
setLog(_tl("ยกเลิกการเล็ง AOE","AOE aiming cancelled."));
}else{
cancelAoeAim();
state.aimingAoe={cmd,shape:sp.aoe.shape};
const btn=document.querySelector(`.cmd-btn[data-cmd="${cmd}"]`);
if(btn)btn.classList.add("aiming");
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
setLog(_tl(`🎯 เล็ง ${sp.label} (${sp.aoe.shape.toUpperCase()}) — ลากเมาส์บนสนามแล้วคลิกซ้ายเพื่อเข้าคิวคอมโบ!`,`Aiming ${sp.label} (${sp.aoe.shape.toUpperCase()}) — Drag over the field and click to queue.`));
}
return;
}
queueAction(sel,cmd,null);
}
function findNearestAlly(enemy){
let best=null,bestD=99999;
for(const a of state.allies){
if(a.hp<=0)continue;
const d=worldDist(enemy,a);
if(d<bestD){bestD=d;best=a;}
}
return best;
}
async function executeEnemyPhase(){
if(state.busy||state.phase!=="player")return;
state.busy=true;state.phase="enemy";
setButtonsDisabled(true);
els.turnBadge.classList.add("enemy-phase");
els.phaseLabel.textContent="HOSTILE PHASE";
setLog(_tl("⚠️ HOSTILE PHASE — ศัตรูกำลังเคลื่อนพลบนสนาม...","HOSTILE PHASE — Enemy units maneuvering..."));
for(const en of state.enemies.filter((e)=>e.hp>0)){
const targetAlly=findNearestAlly(en);
if(!targetAlly)break;
let aiDecision=null;
if(window.AK_COMBAT_V2_SPATIAL_AI&&typeof window.AK_COMBAT_V2_SPATIAL_AI.decideEnemyTurn==="function"){
try{
const aiAllies=state.allies.filter((a)=>a.hp>0).map((a)=>({
...a,side:"ally",alive:true,x:a.wx,y:a.wy,wz:isOnHighGround(a)?1:0,guarding:!!a.wallActive,moveDist:a.movMax||a.moveDist||160,
}));
const aiEnemies=state.enemies.filter((e)=>e.hp>0).map((e)=>({
...e,side:"enemy",alive:true,x:e.wx,y:e.wy,wz:isOnHighGround(e)?1:0,ranged:!!(e.isRanged||e.range>=150),moveDist:e.movMax||e.moveDist||160,
}));
const meAi=aiEnemies.find((e)=>e.id===en.id);
const aiState={
allies:aiAllies,enemies:aiEnemies,
arena:state.stageSnapshot?state.stageSnapshot.arena:{platforms:[],obstacles:[],hazards:[]},
};
aiDecision=window.AK_COMBAT_V2_SPATIAL_AI.decideEnemyTurn(aiState,meAi);
}catch(_){aiDecision=null;}
}
const chosenTarget=(aiDecision&&aiDecision.targetId&&state.allies.find((a)=>a.id===aiDecision.targetId&&a.hp>0))||targetAlly;
if(aiDecision&&aiDecision.moved&&aiDecision.moveTo){
await animateUnitMoveWorld(en,aiDecision.moveTo.x,aiDecision.moveTo.y,en.tier==="BOSS"?"#f59e0b":"#f43f5e");
}else{
const d=worldDist(en,chosenTarget);
if(d>en.range-10){
const moveAmt=Math.min(en.movMax,Math.max(0,d-(en.range-20)));
if(moveAmt>14){
const ang=Math.atan2(chosenTarget.wy-en.wy,chosenTarget.wx-en.wx);
const clamped=clampMoveTargetWorld({wx:en.wx,wy:en.wy,movLeft:moveAmt},en.wx+Math.cos(ang)*moveAmt,en.wy+Math.sin(ang)*moveAmt);
await animateUnitMoveWorld(en,clamped.wx,clamped.wy,en.tier==="BOSS"?"#f59e0b":"#f43f5e");
}
}
}
for(const ow of state.allies.filter((a)=>a.hp>0&&a.overwatchActive&&worldDist(a,en)<=a.range+40)){
ow.overwatchActive=false;
const owS=worldToScreen(ow.wx,ow.wy,20);
const enS=worldToScreen(en.wx,en.wy,20);
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("shoot","weapon_rifle_v7");
spawnBeam(owS.x,owS.y,enS.x,enS.y,"#f59e0b",12);
const res=applyDamage(en,Math.round(ow.atk*0.9),"phys");
spawnPopup(enS.x,enS.y,`-${res.hpDmg+res.shd}`,"#fde68a","OVERWATCH!");
refreshAllVisuals();
await sleep(220);
if(en.hp<=0)break;
}
if(en.hp<=0)continue;
const eS=worldToScreen(en.wx,en.wy,getGroundZ(en.wx,en.wy)+(en.altitude==="air"?72:18));
const aS=worldToScreen(chosenTarget.wx,chosenTarget.wy,getGroundZ(chosenTarget.wx,chosenTarget.wy)+18);
if(aiDecision&&aiDecision.intentTag){
const tagCol=aiDecision.intentTag==="LETHAL_BURST"?"#f43f5e":aiDecision.intentTag==="DEFENSIVE_GUARD"?"#34d399":"#fde68a";
const _b=window.AK_COMBAT_V2_BRIDGE||null;
const _locIntent=(_b&&typeof _b.getLocalizedIntent==="function")?_b.getLocalizedIntent(aiDecision,state.lang||"en"):null;
spawnPopup(eS.x,eS.y-18,(_locIntent&&_locIntent.badge)||aiDecision.intentTag,tagCol,"PRTS AI");
if(aiDecision.intentTag==="FLANK_SHOT"||aiDecision.intentTag==="HIGH_GROUND"){
spawnBeam(eS.x,eS.y,aS.x,aS.y,aiDecision.intentTag==="HIGH_GROUND"?"#f59e0b":"#f43f5e",4);
}
await sleep(160);
}
const intent=getEnemyIntent(en);
if(intent.type==="buff"||(aiDecision&&aiDecision.action==="guard")){
if(window.PrtsSfx)window.PrtsSfx.playActionStart("guard");
en.shield=Math.min(en.maxShield,en.shield+(intent.shield||180));
if(en.isTank)en.wallActive=true;
spawnRing(eS.x,eS.y,"#10b981",en.isTank?110:72);
spawnPopup(eS.x,eS.y,`+${intent.shield||180} SHD`,"#34d399",en.isTank?"GUARD WALL":"FORTIFY");
refreshAllVisuals();
await sleep(260);
}else if(worldDist(en,chosenTarget)<=en.range+(en.isRanged?25:15)){
if(en.tier==="BOSS")flashHoloComms(ENEMY_PORTRAITS[en.icon],`WARNING // ${en.name.toUpperCase()}`,true);
if(intent.type==="arts"){
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("arts");
spawnBeam(eS.x,eS.y,aS.x,aS.y,"#f43f5e",10);
}else{
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("hit");
spawnSlash(aS.x,aS.y,0.55,"#f43f5e",1.1);
}
const aEl=document.getElementById(`unit-${chosenTarget.id}`);
if(aEl){aEl.classList.remove("hit-recoil");void aEl.offsetWidth;aEl.classList.add("hit-recoil");}
triggerShake("#f43f5e",0.14);
const res=applyDamage(chosenTarget,intent.dmg,intent.type==="arts"?"arts":"phys");
spawnPopup(aS.x,aS.y,res.hpDmg===0?"BLOCKED":`-${res.hpDmg}`,res.hpDmg===0?"#34d399":"#fb7185",res.shd>0?`SHD -${res.shd}`:"");
refreshAllVisuals();
await sleep(320);
if(state.allies.every((a)=>a.hp<=0)){showResult(false);return;}
}
}
state.turn+=1;state.phase="player";state.busy=false;
state.actionQueue=[];
state.allies.forEach((a)=>{
a.movLeft=a.movMax;
a.ap=a.apMax;
a.ba=a.baMax||1;
a.sta=Math.min(a.staMax,a.sta+16);
a.tp=Math.min(a.tpMax,a.tp+1);
a.wallActive=false;
a.overwatchActive=false;
a.leapZ=0;
});
state.buildings=state.buildings.filter((b)=>{
if(b.tempTurns==null)return true;
b.tempTurns-=1;
return b.tempTurns>0;
});
const firstAlive=state.allies.find((a)=>a.hp>0);
if(firstAlive)state.selectedAllyId=firstAlive.id;
els.turnBadge.classList.remove("enemy-phase");
els.phaseLabel.textContent="PLAYER PHASE";
els.turnNum.textContent=`TURN ${String(state.turn).padStart(2,"0")}`;
setButtonsDisabled(false);
refreshAllVisuals();
setLog(_tl(`TURN ${String(state.turn).padStart(2,"0")} // PLAYER PHASE — รีเซ็ตระยะเดิน BG3 ครบแล้ว`,`TURN ${String(state.turn).padStart(2,"0")} // PLAYER PHASE — Movement & AP refreshed.`));
}
async function playStageIntro(){
state.busy=true;state.phase="intro";
document.body.classList.add("intro-playing");
setButtonsDisabled(true);
const arena=state.stageSnapshot&&state.stageSnapshot.arena;
const st=STAGES[state.stageId]||STAGES.lungmen;
els.introTitle.textContent=(STAGES[state.stageId]?st.bannerTitle:(arena&&arena.nameEn?arena.nameEn.toUpperCase():"TACTICAL ARENA"))||"DECK DEFENSE";
els.introMeta.textContent=STAGES[state.stageId]
?`${st.code} // ${st.name} // THREAT: ${st.threat}`
:`${(arena&&arena.id?arena.id.toUpperCase():"ARENA")} // 680m × 460m // PRTS V2`;
const unitEls=Array.from(els.unitsLayer.querySelectorAll(".radar-unit"));
unitEls.forEach((u)=>{u.classList.remove("intro-drop");u.classList.add("intro-hidden");});
els.introOverlay.classList.add("active");
if(window.PrtsSfx)window.PrtsSfx.play("emote_alert",0.55);
await sleep(140);
els.introOverlay.classList.add("show-banner");
await sleep(820);
els.introOverlay.classList.remove("show-banner");
await sleep(150);
els.introOverlay.classList.remove("active");
for(let i=0;i<unitEls.length;i++){
unitEls[i].classList.remove("intro-hidden");
unitEls[i].classList.add("intro-drop");
if(window.PrtsSfx)window.PrtsSfx.play(i<3?"dash":"jump_set",0.55,0.94+i*0.05);
await sleep(85);
}
await sleep(220);
unitEls.forEach((u)=>u.classList.remove("intro-drop"));
document.body.classList.remove("intro-playing");
state.phase="player";state.busy=false;
setButtonsDisabled(false);
refreshAllVisuals();
setLog(_tl(`OPERATION ${st.code} LIVE — กด Q/E หรือคลิกขวาค้างเพื่อหมุนสนาม · คลิกในวงสีฟ้าเพื่อเดิน`,`OPERATION ${st.code} LIVE — Press A/D or right-drag to orbit · Click inside cyan ring to move.`));
}
function showResult(victory){
state.phase="ended";state.busy=true;
els.resultBox.classList.toggle("defeat",!victory);
els.resultTitle.textContent=victory?"MISSION ACCOMPLISHED":"OPERATION FAILED";
els.resultSub.textContent=victory?_tl(`กำจัดเป้าหมายทั้งหมดใน ${state.turn} เทิร์น`,`All hostile targets neutralized in ${state.turn} turns.`):_tl("ยูนิตฝั่งพันธมิตรหมดสภาพต่อสู้ทั้งหมด","All allied units incapacitated.");
els.resultModal.classList.add("show");
if(window.parent&&window.parent!==window){
try{
window.parent.postMessage({
type:"PRTS_RADAR_RESULT",
victory:!!victory,
turn:state.turn,
allies:state.units.filter((u)=>u.team==="ally").map((u)=>({id:u.sourceId||u.id,hp:Math.max(0,Math.round(u.hp)),maxHp:Math.max(1,Math.round(u.maxHp)),tp:u.tp||0}))
},"*");
}catch(_){}
}
}
function loadStage(stageId,withIntro=true){
state.stageId=stageId;
const bridge=window.AK_COMBAT_V2_BRIDGE||null;
const isPreset=!!(bridge&&bridge.ARENA_PRESETS&&bridge.ARENA_PRESETS[stageId]);
const st=STAGES[stageId]||STAGES.lungmen;
state.turn=1;state.phase="player";state.busy=false;
clearPendingMove();
clearStagedAoe();
if(isPreset){
const snap=bridge.buildStageSnapshot({turn:1,arenaPreset:stageId},stageId);
state.stageSnapshot=snap;
const arena=snap.arena;
state.highGrounds=(arena.platforms||[]).map((p)=>({
wx:p.x,wy:p.y,w:p.w,d:p.h,h:(p.elevation||1)*26,label:"HIGH GROUND",
}));
state.buildings=(arena.obstacles||[]).map((o)=>({
wx:o.x,wy:o.y,w:(o.r||24)*2,d:(o.r||24)*2,h:(o.height||1)*38,
label:o.label||"COVER",blocksLoF:o.blocksLoF!==false,
destructible:!!o.destructible,hp:o.hp||null,maxHp:o.hp||null,
}));
state.hazards=(snap.hazards||[]).map((hz)=>({
...hz,wx:hz.x,wy:hz.y,turnsLeft:hz.turns||99,
}));
state.deployables=state.hostDriven?[]:(st.deployables||[]).map((d)=>({...d}));
const bgMap={
kjerag_ridge:"assets/stages/kjerag.webp",
enemy_high_ground:"assets/stages/kazdel.webp",
volcanic_caldera:"assets/stages/kazdel.webp",
open_steppe:"assets/stages/kazimierz.webp",
leithanian_spire:"assets/stages/kazimierz.webp",
};
els.stageBg.style.backgroundImage=`url('${bgMap[stageId]||"assets/stages/lungmen.webp"}')`;
els.hdrStageCode.textContent=`OP // ${arena.id.toUpperCase()} — ${arena.nameEn.toUpperCase()}`;
}else{
state.stageSnapshot=bridge?bridge.buildStageSnapshot({turn:1,arenaPreset:"narrow_bridge"},"narrow_bridge"):null;
state.buildings=(st.buildings||[]).map((b)=>({...b}));
state.highGrounds=(st.highGrounds||[]).map((hg)=>({...hg}));
state.deployables=state.hostDriven?[]:(st.deployables||[]).map((d)=>({...d}));
state.hazards=state.hostDriven?[]:(st.hazards||[]).map((hz)=>({...hz}));
els.stageBg.style.backgroundImage=`url('${st.bg}')`;
els.hdrStageCode.textContent=`OP // ${st.code} — ${st.name}`;
}
state.actionQueue=[];
state.itemStock={};
Object.keys(ITEM_SPECS).forEach((k)=>{state.itemStock[k]=ITEM_SPECS[k].stock;});
const aSpawns=(isPreset&&state.stageSnapshot.arena.allySpawns)||null;
const eSpawns=(isPreset&&state.stageSnapshot.arena.enemySpawns)||null;
if(state.hostDriven){
state.allies=[];
state.enemies=[];
state.units=[];
state.selectedAllyId=null;
state.lockedTargetId=null;
state.hoveredUnitId=null;
if(!state.hostDeck)clearPrototypeDeckForHost();
}else{
state.allies=ALLY_ROSTER.map((a,i)=>({
...a,isEnemy:false,
wx:aSpawns&&aSpawns[i]?aSpawns[i].x:a.wx,
wy:aSpawns&&aSpawns[i]?aSpawns[i].y:a.wy,
ap:a.apMax,ba:a.baMax||1,baMax:a.baMax||1,sta:a.staMax,tp:a.tpStart||2,tpMax:a.tpMax||10,
movLeft:a.movMax,wallActive:false,overwatchActive:false,leapZ:0,spinPhase:i*1.1,
demoMech:a.id==="a0"
?{strike:{mechType:"multistock",charges:1,maxCharges:2,castsThisTurn:0},rect_aoe:{mechType:"overcharge",holdTurns:2,holdReq:2,isOvercharged:true}}
:a.id==="a1"
?{guard:{mechType:"def_auto",defCharge:3,maxDefCharge:3,isPrimed:true}}
:a.id==="a2"
?{rect_aoe:{mechType:"ammo",ammoLoaded:3,ammoMax:4,canUnload:true}}
:{rect_aoe:{mechType:"ammo",ammoLoaded:4,ammoMax:5,canUnload:true},guard:{mechType:"toggle",toggleActive:true}},
}));
state.enemies=st.enemies.map((e,i)=>({
...e,isEnemy:true,
wx:eSpawns&&eSpawns[i]?eSpawns[i].x:e.wx,
wy:eSpawns&&eSpawns[i]?eSpawns[i].y:e.wy,
intentTargetId:null,wallActive:false,marked:false,analyzed:false,leapZ:0,spinPhase:(i+4)*1.3,
}));
assignEnemyIntentTargets();
state.selectedAllyId="a0";
state.lockedTargetId="e1";
state.hoveredUnitId=null;
}
els.hdrStageSub.textContent=st.subtitle;
els.turnBadge.classList.remove("enemy-phase");
els.phaseLabel.textContent="PLAYER PHASE";
els.turnNum.textContent="TURN 01";
els.resultModal.classList.remove("show");
renderUnits();
if(withIntro)playStageIntro();
}
function rotateCameraBy(rad){
state.cam.targetYaw+=rad;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
}
function selectAllyByIndex(idx){
const ally=state.allies[idx];
if(!ally||ally.hp<=0||state.busy||state.phase!=="player")return;
onAllyClick(ally);
const sp=worldToScreen(ally.wx,ally.wy,0);
spawnRing(sp.x,sp.y,"#38bdf8",52);
}
function bindEvents(){
if(window.TerraChibiAdapter&&els.selCompRace&&els.selCompJob){
els.selCompRace.innerHTML=window.TerraChibiAdapter.listRaces()
.map((r)=>`<option value="${r.id}">${r.label}</option>`).join("");
els.selCompJob.innerHTML=window.TerraChibiAdapter.listJobs()
.map((j)=>`<option value="${j.id}">${j.label}</option>`).join("");
const applyModularChange=()=>{
const uid=els.intelComposerBox.dataset.unitId||state.selectedAllyId;
const ally=state.allies.find((a)=>a.id===uid);
if(!ally||!window.PixelSpriteComposer)return;
ally.race=els.selCompRace.value;
ally.job=els.selCompJob.value;
if(els.selCompShape)ally.shape=els.selCompShape.value;
if(els.selCompSize)ally.sizeOverride=els.selCompSize.value;
if(els.selCompStatus)ally.impairment=els.selCompStatus.value;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
updateIntelPanel(ally);
setLog(_tl(`🧬 อัปเดตหมาก: ${ally.name} → ${ally.shape.toUpperCase()} · ${ally.race.toUpperCase()} · ${getUnitSizeScale(ally).toFixed(2)}×`,`Updated pawn: ${ally.name} → ${ally.shape.toUpperCase()} · ${ally.race.toUpperCase()} · ${getUnitSizeScale(ally).toFixed(2)}×`));
};
els.selCompRace.addEventListener("change",applyModularChange);
els.selCompJob.addEventListener("change",applyModularChange);
if(els.selCompShape)els.selCompShape.addEventListener("change",applyModularChange);
if(els.selCompSize)els.selCompSize.addEventListener("change",applyModularChange);
if(els.selCompStatus)els.selCompStatus.addEventListener("change",applyModularChange);
}
if(window.AK_COMBAT_V2_BRIDGE&&window.AK_COMBAT_V2_BRIDGE.ARENA_PRESETS&&els.selStage){
const presets=Object.values(window.AK_COMBAT_V2_BRIDGE.ARENA_PRESETS);
els.selStage.innerHTML=`<option value="lungmen">Lungmen (Demo)</option>`+presets
.map((p)=>`<option value="${p.id}">${p.nameEn}</option>`).join("");
}
els.selStage.addEventListener("change",()=>{
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
loadStage(els.selStage.value,true);
});
els.btnRotLeft.addEventListener("click",()=>rotateCameraBy(-Math.PI/4));
els.btnRotRight.addEventListener("click",()=>rotateCameraBy(Math.PI/4));
els.btnRotReset.addEventListener("click",()=>{
state.cam.targetYaw=DEFAULT_YAW;
state.cam.targetZoom=1.0;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
});
els.viewport.addEventListener("wheel",(ev)=>{
if(ev.target.closest(".intel-card, .command-deck"))return;
ev.preventDefault();
if(ev.ctrlKey){
const zoomFactor=Math.exp(-ev.deltaY*0.009);
state.cam.targetZoom=Math.max(0.55,Math.min(2.20,state.cam.targetZoom*zoomFactor));
}else if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)*1.15&&Math.abs(ev.deltaX)>2){
state.cam.targetYaw+=ev.deltaX*0.0045;
}else{
const delta=-ev.deltaY*0.0018;
state.cam.targetZoom=Math.max(0.55,Math.min(2.20,state.cam.targetZoom+delta));
}
},{passive:false});
let _touchState=null;
els.viewport.addEventListener("touchstart",(ev)=>{
if(ev.target.closest(".intel-card, .command-deck, button, select, .radar-unit.ally"))return;
if(ev.touches.length===2){
const t0=ev.touches[0],t1=ev.touches[1];
const dist=Math.hypot(t1.clientX-t0.clientX,t1.clientY-t0.clientY)||1;
const angle=Math.atan2(t1.clientY-t0.clientY,t1.clientX-t0.clientX);
const midX=(t0.clientX+t1.clientX)*0.5;
_touchState={mode:"pinch",dist,angle,midX,startZoom:state.cam.targetZoom,startYaw:state.cam.targetYaw};
}else if(ev.touches.length===1){
_touchState={mode:"drag",startX:ev.touches[0].clientX,startYaw:state.cam.yaw,moved:false};
}
},{passive:true});
els.viewport.addEventListener("touchmove",(ev)=>{
if(!_touchState)return;
if(_touchState.mode==="pinch"&&ev.touches.length===2){
ev.preventDefault();
const t0=ev.touches[0],t1=ev.touches[1];
const dist=Math.hypot(t1.clientX-t0.clientX,t1.clientY-t0.clientY)||1;
const angle=Math.atan2(t1.clientY-t0.clientY,t1.clientX-t0.clientX);
const midX=(t0.clientX+t1.clientX)*0.5;
const ratio=dist/_touchState.dist;
state.cam.targetZoom=Math.max(0.55,Math.min(2.20,_touchState.startZoom*ratio));
const dAngle=angle-_touchState.angle;
const dMidX=(midX-_touchState.midX)*0.0055;
state.cam.targetYaw=_touchState.startYaw+dAngle+dMidX;
}else if(_touchState.mode==="drag"&&ev.touches.length===1){
const dx=ev.touches[0].clientX-_touchState.startX;
if(Math.abs(dx)>12){
_touchState.moved=true;
ev.preventDefault();
state.cam.targetYaw=_touchState.startYaw+dx*0.0065;
}
}
},{passive:false});
els.viewport.addEventListener("touchend",()=>{_touchState=null;},{passive:true});
els.viewport.addEventListener("touchcancel",()=>{_touchState=null;},{passive:true});
window.addEventListener("keydown",(ev)=>{
if(ev.target&&/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName))return;
const k=ev.key.toLowerCase();
if(ev.key==="Escape"){
if(state.dragMove){state.dragMove=null;document.body.classList.remove("drag-moving");}
if(state.moveMode){setMoveMode(false,true);setLog(_tl("ออกจากโหมดเดิน","Exited Move Mode."));}
if(state.pendingMove){clearPendingMove();setLog(_tl("ยกเลิกการเดิน","Move cancelled."));}
if(state.aimingAoe){cancelAoeAim();setLog(_tl("ยกเลิกการเล็ง AOE","AOE aiming cancelled."));}
return;
}
if(k==="m"){
if(!state.busy&&state.phase==="player")setMoveMode(!state.moveMode);
return;
}
if(ev.key==="Enter"||ev.code==="Space"||ev.key===" "){
if(state.stagedAoe||state.pendingMove||state.actionQueue.length>0){
ev.preventDefault();
if(state.stagedAoe){commitStagedAoe();}
else if(state.pendingMove){commitPendingMove();}
else if(state.actionQueue.length>0){executeQueuedCombo();}
}
return;
}
if(k==="a"){rotateCameraBy(-Math.PI/4);return;}
if(k==="d"){rotateCameraBy(Math.PI/4);return;}
if(ev.key>="1"&&ev.key<="4"){
clearPendingMove();
cancelAoeAim();
selectAllyByIndex(parseInt(ev.key,10)-1);
return;
}
if(k==="t"||k==="y"||k==="u"){
const tabMap={t:"skills",y:"orders",u:"items"};
const tabBtn=document.querySelector(`.deck-tab[data-tab="${tabMap[k]}"]`);
if(tabBtn)tabBtn.click();
return;
}
const qwerIdx={q:0,w:1,e:2,r:3}[k];
if(qwerIdx!==undefined){
const activeGrid=document.querySelector(".cmd-grid.deck-pane.active");
if(activeGrid){
const visBtns=Array.from(activeGrid.querySelectorAll(".cmd-btn:not(.slot-hidden)"));
const targetBtn=visBtns[qwerIdx];
if(targetBtn&&!targetBtn.disabled)targetBtn.click();
}
return;
}
const zxcvMap={z:"normal",x:"special",c:"weapon_special",v:"guard"};
if(zxcvMap[k]){
const qb=document.querySelector(`.qb-btn[data-basic="${zxcvMap[k]}"]`);
if(qb&&!qb.disabled)qb.click();
}
});
const btnSettings=document.getElementById("btn-settings");
const popSettings=document.getElementById("settings-popover");
const chkMove=document.getElementById("chk-confirm-move");
const chkAction=document.getElementById("chk-confirm-action");
if(chkMove){
chkMove.checked=state.settings.confirmMove;
chkMove.addEventListener("change",()=>{
state.settings.confirmMove=chkMove.checked;
localStorage.setItem("prts_confirm_move",String(chkMove.checked));
if(!chkMove.checked)clearPendingMove();
});
}
if(chkAction){
chkAction.checked=state.settings.confirmAction;
chkAction.addEventListener("change",()=>{
state.settings.confirmAction=chkAction.checked;
localStorage.setItem("prts_confirm_action",String(chkAction.checked));
});
}
if(btnSettings&&popSettings){
btnSettings.addEventListener("click",(ev)=>{
ev.stopPropagation();
popSettings.classList.toggle("open");
btnSettings.classList.toggle("active",popSettings.classList.contains("open"));
});
document.addEventListener("click",(ev)=>{
if(!ev.target.closest(".settings-wrap")){
popSettings.classList.remove("open");
btnSettings.classList.remove("active");
}
});
}
const btnConfirmMove=document.getElementById("btn-confirm-move");
const btnCancelMove=document.getElementById("btn-cancel-move");
if(btnConfirmMove)btnConfirmMove.addEventListener("click",()=>commitPendingMove());
if(btnCancelMove)btnCancelMove.addEventListener("click",()=>{clearPendingMove();setLog(_tl("ยกเลิกการเดิน","Move cancelled."));});
const btnConfirmAoe=document.getElementById("btn-confirm-aoe");
const btnCancelAoe=document.getElementById("btn-cancel-aoe");
if(btnConfirmAoe)btnConfirmAoe.addEventListener("click",()=>commitStagedAoe());
if(btnCancelAoe)btnCancelAoe.addEventListener("click",()=>{cancelAoeAim();setLog(_tl("ยกเลิกการเล็งสกิล","Skill aiming cancelled."));});
if(els.btnExecCombo)els.btnExecCombo.addEventListener("click",executeQueuedCombo);
if(els.btnUndoQueue)els.btnUndoQueue.addEventListener("click",()=>{
if(state.actionQueue.length>0){state.actionQueue.pop();refreshAllVisuals();}
});
if(els.btnClearQueue)els.btnClearQueue.addEventListener("click",()=>{
state.actionQueue=[];refreshAllVisuals();
});
const btnMoveMode=document.getElementById("btn-move-mode");
if(btnMoveMode){
btnMoveMode.addEventListener("click",()=>{
if(!state.busy&&state.phase==="player")setMoveMode(!state.moveMode);
});
}
window.addEventListener("pointermove",(ev)=>{
const dm=state.dragMove;
if(!dm||(dm.pointerId!=null&&ev.pointerId!==dm.pointerId))return;
const u=state.allies.find((a)=>a.id===dm.unitId&&a.hp>0);
if(!u||state.busy||state.phase!=="player"){
state.dragMove=null;
document.body.classList.remove("drag-moving");
return;
}
if(!dm.dragging){
if(Math.hypot(ev.clientX-dm.startX,ev.clientY-dm.startY)<8)return;
dm.dragging=true;
if(state.selectedAllyId!==u.id)selectAlly(u.id);
clearPendingMove();
state.hoveredUnitId=null;
if(els.intelCard)els.intelCard.classList.remove("visible");
document.body.classList.add("drag-moving");
}
const r=els.viewport.getBoundingClientRect();
const rawG=screenToGround(ev.clientX-r.left,ev.clientY-r.top);
const dest=clampMoveTargetWorld(u,rawG.wx,rawG.wy);
const zoc=calcMoveCostWithZoC(u,dest.wx,dest.wy);
dm.wx=dest.wx;
dm.wy=dest.wy;
dm.rawDist=zoc.rawDist;
dm.cost=zoc.cost;
dm.inZoC=zoc.inZoC;
});
const finishDragMove=async(ev,cancelled)=>{
const dm=state.dragMove;
if(!dm||(dm.pointerId!=null&&ev.pointerId!==dm.pointerId))return;
state.dragMove=null;
document.body.classList.remove("drag-moving");
if(!dm.dragging||cancelled)return;
state._suppressNextClickUntil=performance.now()+200;
const u=state.allies.find((a)=>a.id===dm.unitId&&a.hp>0);
if(!u||dm.rawDist<14){
setLog(_tl("ยกเลิกการลากเดิน","Drag move cancelled."));
return;
}
if(dm.cost>u.movLeft+2){
if(window.PrtsSfx)window.PrtsSfx.play("emote_alert",0.55);
setLog(_tl(`ติดระยะ Tank Block ZoC! (ต้องใช้ ${Math.round(dm.cost)}m / เหลือ ${Math.round(u.movLeft)}m)`,`Tank Block ZoC! Needs ${Math.round(dm.cost)}m / ${Math.round(u.movLeft)}m left.`));
return;
}
state.pendingMove={unitId:u.id,wx:dm.wx,wy:dm.wy,rawDist:dm.rawDist,cost:dm.cost,inZoC:dm.inZoC};
await commitPendingMove();
};
window.addEventListener("pointerup",(ev)=>finishDragMove(ev,false));
window.addEventListener("pointercancel",(ev)=>finishDragMove(ev,true));
els.viewport.addEventListener("contextmenu",(ev)=>{
ev.preventDefault();
if(state.dragMove&&state.dragMove.dragging){
state.dragMove=null;
document.body.classList.remove("drag-moving");
setLog(_tl("ยกเลิกการลากเดิน","Drag move cancelled."));
}
});
els.viewport.addEventListener("mousedown",(ev)=>{
if(ev.button===2){
state.cam.dragging=true;
state.cam.dragStartX=ev.clientX;
state.cam.dragStartYaw=state.cam.yaw;
}
});
window.addEventListener("mouseup",()=>{
if(state.cam.dragging){
state.cam.dragging=false;
state.cam.targetYaw=state.cam.yaw;
}
});
els.btnModeToggle.addEventListener("click",()=>{
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
state.mode=state.mode==="icon"?"chibi":"icon";
const isChibi=state.mode==="chibi";
document.body.classList.toggle("mode-chibi",isChibi);
els.btnModeToggle.classList.toggle("chibi-on",isChibi);
els.lblMode.textContent=isChibi?"Chibi":"Radar";
});
els.btnReplayIntro.addEventListener("click",()=>{if(!state.busy)playStageIntro();});
els.btnResetBattle.addEventListener("click",()=>{loadStage(state.stageId,false);});
els.btnModalRestart.addEventListener("click",()=>{loadStage(state.stageId,true);});
els.btnSfx.addEventListener("click",()=>{
state.sfxEnabled=!state.sfxEnabled;
if(window.PrtsSfx)window.PrtsSfx.enabled=state.sfxEnabled;
els.btnSfx.classList.toggle("active",state.sfxEnabled);
els.btnSfx.innerHTML=prtsIcoHtml(state.sfxEnabled?"sfx_on":"sfx_off","sm");
});
document.querySelectorAll(".cmd-btn[data-cmd]").forEach((btn)=>{
btn.addEventListener("mouseenter",()=>{state.hoveredCmd=btn.dataset.cmd;refreshAllVisuals();});
btn.addEventListener("mouseleave",()=>{state.hoveredCmd=null;refreshAllVisuals();});
btn.addEventListener("click",(ev)=>{
const unloadBtn=ev.target.closest(".cmd-unload-mini");
if(unloadBtn){
ev.stopPropagation();
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
const m=getDemoMechanicState(sel,btn.dataset.cmd);
if(m&&m.mechType==="ammo"){
m.ammoLoaded=0;m.canUnload=false;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
refreshAllVisuals();
setLog(_tl(`${sel.name} Unload กระสุน (0 AP) — เริ่มคูลดาวน์แม็กกาซีน`,`${sel.name} unloaded magazine (0 AP) — reload cycle started.`));
}
return;
}
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
const m=getDemoMechanicState(sel,btn.dataset.cmd);
if(m&&m.mechType==="toggle"){
m.toggleActive=!m.toggleActive;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
refreshAllVisuals();
setLog(_tl(`${sel.name} สลับ Toggle Stance -> ${m.toggleActive?"ON (0 AP)":"OFF (0 AP)"}`,`${sel.name} toggled stance -> ${m.toggleActive?"ON (0 AP)":"OFF (0 AP)"}`));
return;
}
const lockedEn=state.enemies.find((e)=>e.id===state.lockedTargetId&&e.hp>0);
if(btn.dataset.cmd==="strike"&&lockedEn&&!canHitTargetAltitude("strike",sel,lockedEn)){
if(window.PrtsSfx)window.PrtsSfx.play("emote_alert",0.55);
setLog(_tl(`${lockedEn.name} ลอยอยู่กลางอากาศ (AIRBORNE) — ท่าประชิดตีไม่ถึง! ใช้สกิลยิงไกล เวท หรือ Leap แทน`,`${lockedEn.name} is AIRBORNE — melee cannot reach! Use ranged, Arts, or Leap.`));
return;
}
executeCommand(btn.dataset.cmd);
});
});
document.querySelectorAll(".qb-btn[data-basic]").forEach((btn)=>{
btn.addEventListener("mouseenter",()=>{
const bk=btn.dataset.basic;
state.hoveredCmd=bk==="normal"?"strike":bk==="special"?"leap":bk==="weapon_special"?((state.allies.find((a)=>a.id===state.selectedAllyId)?.weaponArt?.cmd)||"rect_aoe"):bk==="guard"?"guard":null;
refreshAllVisuals();
});
btn.addEventListener("mouseleave",()=>{state.hoveredCmd=null;refreshAllVisuals();});
btn.addEventListener("click",()=>{
if(state.busy||state.phase!=="player"||btn.disabled)return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
if(!sel)return;
const bk=btn.dataset.basic;
if(bk==="normal"){
const lockedEn=state.enemies.find((e)=>e.id===state.lockedTargetId&&e.hp>0);
if(lockedEn&&!canHitTargetAltitude("strike",sel,lockedEn)){
if(window.PrtsSfx)window.PrtsSfx.play("emote_alert",0.55);
setLog(_tl(`${lockedEn.name} ลอยอยู่กลางอากาศ (AIRBORNE) — ท่าโจมตีปกติประชิดตีไม่ถึง!`,`${lockedEn.name} is AIRBORNE — melee basic attack cannot reach!`));
return;
}
executeCommand("strike");
}else if(bk==="special"){
executeCommand("leap");
}else if(bk==="weapon_special"){
executeCommand((sel.weaponArt&&sel.weaponArt.cmd)||"rect_aoe");
}else if(bk==="guard"){
executeCommand("guard");
}
});
});
const switchDeckTab=(tabName)=>{
cancelAoeAim();
document.querySelectorAll(".deck-tab").forEach((t)=>t.classList.toggle("active",t.dataset.tab===tabName));
document.querySelectorAll(".deck-pane").forEach((p)=>p.classList.toggle("active",p.id===`deck-${tabName}`));
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
};
document.querySelectorAll(".deck-tab").forEach((tab)=>{
tab.addEventListener("click",()=>switchDeckTab(tab.dataset.tab));
});
document.querySelectorAll(".cmd-btn[data-order]").forEach((btn)=>{
btn.addEventListener("click",async()=>{
if(state.busy||state.phase!=="player")return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
const orderId=btn.dataset.order;
const o=ORDER_SPECS[orderId];
if(!sel||!o||btn.disabled)return;
const lockedEn=state.enemies.find((e)=>e.id===state.lockedTargetId&&e.hp>0)||state.enemies.find((e)=>e.hp>0);
const selS=worldToScreen(sel.wx,sel.wy,getGroundZ(sel.wx,sel.wy)+18);
if(orderId==="obelisk"){
executeCommand("obelisk");
return;
}
if(orderId==="stride"){
sel.tp=Math.max(0,sel.tp-o.tp);
sel.movLeft+=120;
if(window.PrtsSfx)window.PrtsSfx.play("dash",0.7);
spawnRing(selS.x,selS.y,"#38bdf8",76);
spawnPopup(selS.x,selS.y,"+120m","#7dd3fc","STRIDE");
refreshAllVisuals();
setLog(_tl(`${sel.name} ใช้คำสั่ง Stride (0 AP · 2 TP) — เพิ่มระยะเดิน +120m!`,`${sel.name} activated Stride (0 AP · 2 TP) — +120m movement!`));
}else if(orderId==="analyze"&&lockedEn){
sel.ap=Math.max(0,sel.ap-o.ap);
sel.tp=Math.max(0,sel.tp-o.tp);
lockedEn.analyzed=true;
const es=worldToScreen(lockedEn.wx,lockedEn.wy,20);
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
spawnRing(es.x,es.y,"#38bdf8",88);
spawnPopup(es.x,es.y,"ANALYZED","#7dd3fc","PRTS SCAN");
refreshAllVisuals();
setLog(_tl(`${sel.name} สแกน ${lockedEn.name} สำเร็จ (Analyze · 2 TP)`,`${sel.name} analyzed ${lockedEn.name} (2 TP).`));
}else if(orderId==="mark"&&lockedEn){
sel.ap=Math.max(0,sel.ap-o.ap);
sel.tp=Math.max(0,sel.tp-o.tp);
lockedEn.marked=true;
const es=worldToScreen(lockedEn.wx,lockedEn.wy,20);
if(window.PrtsSfx)window.PrtsSfx.play("emote_alert",0.55);
spawnRing(es.x,es.y,"#f59e0b",82);
spawnPopup(es.x,es.y,"MARKED","#fde68a","FOCUS TARGET");
refreshAllVisuals();
setLog(_tl(`${sel.name} ปักเป้า Mark ใส่ ${lockedEn.name} (2 TP)`,`${sel.name} marked ${lockedEn.name} (2 TP).`));
}else if(orderId==="overwatch"){
sel.ap=Math.max(0,sel.ap-o.ap);
sel.tp=Math.max(0,sel.tp-o.tp);
sel.overwatchActive=true;
if(window.PrtsSfx)window.PrtsSfx.playActionStart("guard");
spawnRing(selS.x,selS.y,"#f59e0b",84);
spawnPopup(selS.x,selS.y,"OVERWATCH","#fde68a","INTERCEPT READY");
refreshAllVisuals();
setLog(_tl(`${sel.name} เข้าสู่โหมด Overwatch — จะยิงดักทันทีเมื่อศัตรูเดินเข้าระยะ!`,`${sel.name} entered Overwatch — will intercept enemies entering range!`));
}else if(orderId==="allout"&&lockedEn){
const living=state.allies.filter((a)=>a.hp>0);
if(living.some((a)=>a.tp<2))return;
state.busy=true;
setButtonsDisabled(true);
sel.ap=Math.max(0,sel.ap-o.ap);
living.forEach((a)=>{a.tp=Math.max(0,a.tp-2);});
flashHoloComms(sel.portrait,"PRTS // ALL-OUT ATTACK",false);
if(window.PrtsSfx)window.PrtsSfx.playActionStart("apex","weapon_rifle_v7");
const es=worldToScreen(lockedEn.wx,lockedEn.wy,getGroundZ(lockedEn.wx,lockedEn.wy)+18);
triggerShake("#f59e0b",0.28,70);
for(const a of living){
const as=worldToScreen(a.wx,a.wy,getGroundZ(a.wx,a.wy)+18);
spawnBeam(as.x,as.y,es.x,es.y,"#fde68a",12);
spawnSlash(es.x,es.y,(Math.random()-0.5)*1.4,"#38bdf8",1.25);
await sleep(90);
}
if(window.PrtsSfx)window.PrtsSfx.playActionImpact("apex","weapon_rifle_v7");
const totalRaw=Math.round(living.reduce((s,a)=>s+a.atk,0)*0.72);
const res=applyDamage(lockedEn,totalRaw,"phys");
spawnRing(es.x,es.y,"#f59e0b",120);
spawnPopup(es.x,es.y,`-${res.hpDmg+res.shd}`,"#fde68a",`ALL-OUT ×${living.length}!`);
await sleep(260);
state.busy=false;
setButtonsDisabled(false);
refreshAllVisuals();
setLog(_tl(`ALL-OUT ATTACK! ทั้งทีม ${living.length} คนประสานงานโจมตี ${lockedEn.name} (-2 TP/คน)`,`ALL-OUT ATTACK! ${living.length} operators coordinated strike on ${lockedEn.name} (-2 TP each).`));
if(state.enemies.every((e)=>e.hp<=0))showResult(true);
}
});
});
document.querySelectorAll(".cmd-btn[data-item]").forEach((btn)=>{
btn.addEventListener("click",()=>{
if(state.busy||state.phase!=="player")return;
const sel=state.allies.find((a)=>a.id===state.selectedAllyId&&a.hp>0);
const itemId=btn.dataset.item;
const it=ITEM_SPECS[itemId];
if(!sel||!it||btn.disabled)return;
if(itemId==="flashbang"){
executeCommand("flashbang");
return;
}
sel.ap=Math.max(0,sel.ap-(it.ap||0));
sel.ba=Math.max(0,(sel.ba||0)-(it.ba||0));
state.itemStock[itemId]=Math.max(0,(state.itemStock[itemId]||0)-1);
const selS=worldToScreen(sel.wx,sel.wy,getGroundZ(sel.wx,sel.wy)+18);
if(window.PrtsSfx)window.PrtsSfx.playActionStart("guard");
if(itemId==="med_injector"){
const gained=Math.min(520,sel.maxHp-sel.hp);
sel.hp+=gained;
spawnRing(selS.x,selS.y,"#10b981",72);
spawnPopup(selS.x,selS.y,`+${gained} HP`,"#34d399","MED KIT");
setLog(_tl(`${sel.name} ใช้ Med Kit ฟื้นฟู +${gained} HP`,`${sel.name} used Med Kit (+${gained} HP).`));
}else if(itemId==="ration"){
sel.sta=Math.min(sel.staMax,sel.sta+45);
spawnRing(selS.x,selS.y,"#facc15",66);
spawnPopup(selS.x,selS.y,"+45 STA","#fde047","RATION");
setLog(_tl(`${sel.name} ใช้ Energy Ration (0 AP) ฟื้นฟู +45 STA`,`${sel.name} used Energy Ration (+45 STA).`));
}else if(itemId==="aegis_cap"){
sel.shield=Math.min(sel.maxShield,sel.shield+300);
spawnRing(selS.x,selS.y,"#ffffff",78);
spawnPopup(selS.x,selS.y,"+300 SHD","#ffffff","AEGIS CAP");
setLog(_tl(`${sel.name} ใช้ Aegis Capsule สร้างโล่สีขาว +300 SHD`,`${sel.name} used Aegis Capsule (+300 SHD).`));
}else if(itemId==="cleanse"){
sel.impairment="none";
spawnRing(selS.x,selS.y,"#34d399",74);
spawnPopup(selS.x,selS.y,"CLEANSED","#a7f3d0","CURE FX");
setLog(_tl(`${sel.name} ใช้ Cleanse Ampoule (0 AP) ล้างสถานะธาตุเรียบร้อย`,`${sel.name} used Cleanse Ampoule (status cleared).`));
}
refreshAllVisuals();
});
});
els.btnEndTurn.addEventListener("click",()=>{
if(state.hostDriven){postHostAction("[data-act='end_turn']");return;}
executeEnemyPhase();
});
const _hostCtrlMap=[
["btn-host-speed","[data-act='cycle_speed']"],
["btn-host-auto","[data-act='toggle_auto_battle']"],
["btn-host-party","[data-act='toggle_party_mode']"],
["btn-host-retreat","[data-act='retreat']"]
];
_hostCtrlMap.forEach(([id,sel])=>{
const el=document.getElementById(id);
if(el)el.addEventListener("click",()=>{if(state.hostDriven)postHostAction(sel);});
});
els.viewport.addEventListener("mousemove",(ev)=>{
const r=els.viewport.getBoundingClientRect();
state.mouse.sx=ev.clientX-r.left;
state.mouse.sy=ev.clientY-r.top;
state.mouse.inside=true;
if(state.cam.dragging){
state.cam.yaw=state.cam.dragStartYaw+(ev.clientX-state.cam.dragStartX)*0.0065;
state.cam.targetYaw=state.cam.yaw;
}
});
els.viewport.addEventListener("mouseleave",()=>{state.mouse.inside=false;});
els.viewport.addEventListener("click",onRadarMapClick);
els.intelCard.addEventListener("mouseenter",()=>{
state.hoveringIntelCard=true;
clearTimeout(state.intelHideTimer);
});
els.intelCard.addEventListener("mouseleave",()=>{
state.hoveringIntelCard=false;
scheduleHideIntelCard();
});
window.addEventListener("resize",resizeCanvases);
}
async function boot(){
resizeCanvases();
bindEvents();
if(state.hostDriven)clearPrototypeDeckForHost();
await initChibiRig();
if(!(state.hostDriven&&(state.allies.length||state.enemies.length))){
loadStage(state.hostDriven?"open_steppe":"lungmen",!state.hostDriven);
}
requestAnimationFrame(animationLoop);
}
const PLAYER_SILHOUETTE_PORTRAIT="data:image/svg+xml;utf8,"+encodeURIComponent(
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">`+
`<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0b1220"/><stop offset="100%" stop-color="#05080f"/></linearGradient>`+
`<radialGradient id="rim" cx="50%" cy="34%" r="55%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient></defs>`+
`<rect width="96" height="96" fill="url(#bg)"/><rect width="96" height="96" fill="url(#rim)"/>`+
`<path d="M48 18c-9.5 0-16 6.8-16 16.2 0 6.2 2.9 11.4 7.2 14.3-11.5 3.6-20.2 13.8-21.8 29.5h61.2c-1.6-15.7-10.3-25.9-21.8-29.5 4.3-2.9 7.2-8.1 7.2-14.3C64 24.8 57.5 18 48 18z" fill="#090e18" stroke="#38bdf8" stroke-width="2" stroke-opacity="0.72"/>`+
`<path d="M35 33c3.5-4.5 8-6.5 13-6.5s9.5 2 13 6.5" fill="none" stroke="#7dd3fc" stroke-width="1.4" stroke-opacity="0.55"/>`+
`<rect x="38" y="34" width="20" height="3.2" rx="1.6" fill="#38bdf8" fill-opacity="0.55"/>`+
`</svg>`
);
function resolveHostPortrait(src,isAlly,model){
if(isAlly&&src&&src.isPlayer)return PLAYER_SILHOUETTE_PORTRAIT;
if(src&&src.portrait&&typeof src.portrait==="string"){
const p=src.portrait.trim();
if(p){
if(/^(https?:|data:|\.\.\/|\/)/i.test(p)||p.startsWith("assets/portraits/official/"))return p;
if(p.startsWith("assets/"))return"../"+p;
return p;
}
}
const nameLow=String((src&&src.name)||"").toLowerCase();
const roleLow=String((src&&(src.cls||src.role))||"").toLowerCase();
if(isAlly){
if(/amiya/.test(nameLow))return"assets/portraits/official/char_002_amiya.webp";
if(/saria/.test(nameLow))return"assets/portraits/official/char_202_demkni.webp";
if(/exusiai|angel|lemuel/.test(nameLow))return"assets/portraits/official/char_103_angel.webp";
if(/texas/.test(nameLow))return"assets/portraits/official/char_102_texas.webp";
if(/defender|tank|protector|guardian/.test(roleLow))return"assets/portraits/official/char_202_demkni.webp";
if(/caster|medic|support|arts|healer/.test(roleLow))return"assets/portraits/official/char_002_amiya.webp";
if(/sniper|marksman|ranged|deadeye/.test(roleLow))return"assets/portraits/official/char_103_angel.webp";
return"assets/portraits/official/char_102_texas.webp";
}
if(ENEMY_PORTRAITS[model])return ENEMY_PORTRAITS[model];
if(/patriot|wendigo/.test(nameLow))return ENEMY_PORTRAITS.patriot;
if(/frostnova|frost|yeti/.test(nameLow))return ENEMY_PORTRAITS.frostnova;
if(/blood knight|lancer/.test(nameLow))return ENEMY_PORTRAITS.blood_knight;
if(/degenbrecher/.test(nameLow))return ENEMY_PORTRAITS.degenbrecher;
if(/hound|wolf|beast/.test(nameLow))return ENEMY_PORTRAITS.guerrilla_hound;
if(/armorless|sniper|archer|marksman/.test(nameLow)||model==="sniper")return ENEMY_PORTRAITS.armorless;
if(/caster|mage|arts|shaman/.test(nameLow)||(src&&src.isCaster))return ENEMY_PORTRAITS.sarkaz_caster;
if(/knight|paladin/.test(nameLow)||model==="knight_lancer")return ENEMY_PORTRAITS.kazimierz_kgt;
if(/shield|defender|heavy|steam|colossus|guard/.test(nameLow)||model==="heavy_defender"||model==="steam_knight")return ENEMY_PORTRAITS.heavy_defender;
return ENEMY_PORTRAITS.sarkaz_blade;
}
function applyHostExtras(payload){
if(!payload||typeof payload!=="object")return;
if(state.hostDriven){
state.deployables=Array.isArray(payload.deployables)
?payload.deployables.map((d,idx)=>({
id:d.id||("hdep_"+idx),
type:d.type||"summon",
label:(d.hp!=null&&d.maxHp)?`${d.label||"COMPANION"} (${d.hp}/${d.maxHp})`:(d.label||"COMPANION"),
wx:d.wx!=null?Number(d.wx):(-150+idx*55),
wy:d.wy!=null?Number(d.wy):(95+idx*35),
radius:Number(d.radius)||0,
turnsLeft:d.turnsLeft!=null?Number(d.turnsLeft):9,
}))
:[];
if(Array.isArray(payload.hazards)){
state.hazards=payload.hazards.map((h,idx)=>({
id:h.id||("hhz_"+idx),
type:h.type||"burn_zone",
label:h.label||String(h.type||"HAZARD").toUpperCase(),
wx:Number(h.wx)||0,
wy:Number(h.wy)||0,
radius:Number(h.radius)||58,
turnsLeft:h.turnsLeft!=null?Number(h.turnsLeft):2,
}));
}
}
const resEl=document.getElementById("host-reserve-pill");
if(resEl){
const r=payload.reserve;
if(r&&r.count>0){
const nextTxt=Array.isArray(r.next)&&r.next.length
?" · NEXT: "+r.next.map((n)=>`${n.tier==="boss"?"[BOSS] ":n.tier==="elite"?"[ELITE] ":""}${n.name}`).join(" → ")
:"";
resEl.textContent=`ON FIELD ${r.onField}/${r.maxActive} · RESERVE +${r.count}${nextTxt}`;
resEl.style.display="block";
}else{
resEl.style.display="none";
}
}
if(payload.phaseBanner&&payload.phaseBanner!==state._lastPhaseBanner){
state._lastPhaseBanner=payload.phaseBanner;
flashLoreResonance(payload.phaseBanner);
}
if(payload.banter&&payload.banter.line){
const bKey=`${payload.banter.name||""}::${payload.banter.line}`;
if(bKey!==state._lastBanterKey){
state._lastBanterKey=bKey;
const bNameLow=String(payload.banter.name||"").toLowerCase();
const matched=[...state.allies,...state.enemies].find((u)=>u&&String(u.name||"").toLowerCase()===bNameLow);
const imgUrl=matched?matched.portrait:resolveHostPortrait({name:payload.banter.name},!payload.banter.hostile,"");
flashHoloComms(imgUrl,`${String(payload.banter.name||"PRTS").toUpperCase()} // “${payload.banter.line}”`,!!payload.banter.hostile,3400);
}
}
}
function loadEncounterFromHost(payload){
if(!payload||typeof payload!=="object")return;
const bridge=window.AK_COMBAT_V2_BRIDGE||null;
state.lang=payload.lang||(new URLSearchParams(window.location.search).get("lang"))||"en";
const preset=(bridge&&typeof bridge.resolveArenaPreset==="function")
?bridge.resolveArenaPreset(payload.arenaCtx||payload.arenaPreset||"open_steppe")
:null;
const stageId=(preset&&preset.id)||"open_steppe";
loadStage(stageId,false);
const snap=(bridge&&typeof bridge.buildStageSnapshot==="function")
?bridge.buildStageSnapshot({turn:1,arenaPreset:stageId,allies:payload.allies||[],enemies:payload.enemies||[]},stageId,state.lang)
:{allies:payload.allies||[],enemies:payload.enemies||[],arenaName:(preset&&preset.nameEn)||stageId};
const rawAllies=Array.isArray(payload.allies)&&payload.allies.length?payload.allies:(Array.isArray(snap.allies)?snap.allies:[]);
const rawEnemies=Array.isArray(payload.enemies)&&payload.enemies.length?payload.enemies:(Array.isArray(snap.enemies)?snap.enemies:[]);
if(rawAllies.length||rawEnemies.length){
const mapUnit=(src,idx,team)=>{
const isAlly=team==="ally";
const role=String(src.role||src.cls||(isAlly?"guard":"enemy")).toLowerCase();
const nameLow=String(src.name||"").toLowerCase();
const isRanged=!!(src.ranged||/sniper|caster|medic|support|ranged/.test(role));
const isBoss=!!(src.isBoss||String(src.tier||"").toUpperCase()==="BOSS");
let model="heavy_defender";
if(!isAlly){
if(src.model)model=src.model;
else if(/patriot|wendigo/.test(nameLow))model="patriot";
else if(/emperor.*blade|pursuer|collapsal|dominion/.test(nameLow))model="emperor_blade";
else if(/lucian|blood diamond|mouthpiece|playwright|wandering puppet|crimson shadow/.test(nameLow))model="troupe_phantom";
else if(/frostnova|frost buck|snow doe|snowpriest|yeti frost/.test(nameLow))model="frost_caster";
else if(/talulah|mandragora|dublinn flame/.test(nameLow))model="flame_draco";
else if(/steam knight|steam-armor|lost colossus|big sad lock|powered exosuit|gopnik/.test(nameLow))model="steam_knight";
else if(/blood knight|corrupted arena|forsaken one|shadow knight/.test(nameLow))model="knight_lancer";
else if(/ishar|seaborn|nethersea|sea crawler|abyssal husk/.test(nameLow))model="seaborn_horror";
else if(/sanguinarch|theresis|manfred|sarkaz royal/.test(nameLow))model="sanguinarch_lord";
else if(/sui-xiang|sui-ink|tianshi/.test(nameLow))model="sui_construct";
else if(src.altitude==="air"||/drone|aerial|fly|jetman/.test(nameLow))model="air_drone";
else if(/hound|beast|wolf/.test(nameLow))model="hound";
else if(isRanged||src.isCaster)model="sniper";
else model="heavy_defender";
}
return{
id:(isAlly?"ha_":"he_")+idx,
sourceId:src.id,
code:(isAlly?"OP-0":(isBoss?"BOSS-0":"EN-0"))+(idx+1),
team,
isEnemy:!isAlly,
isBoss,
tier:isBoss?"BOSS":(String(src.tier||"").toUpperCase()||(isAlly?"OPERATOR":"HOSTILE")),
model,
icon:isAlly?"vanguard":model,
name:src.name||(isAlly?`Operator ${idx+1}`:`Hostile ${idx+1}`),
faction:isAlly?"Deployed Squad":(isBoss?"High-Threat Boss":"Hostile Force"),
role:String(src.role||src.cls||(isAlly?"Operator":"Hostile")),
cls:String(src.cls||src.role||(isAlly?"Guard":"Enemy")).toUpperCase(),
wx:src.x!=null?src.x:(isAlly?-220:220),
wy:src.y!=null?src.y:(-60+idx*55),
hp:Math.max(0,Math.round(Number(src.hp!=null?src.hp:100))),
maxHp:Math.max(1,Math.round(Number(src.maxHp)||100)),
shield:Math.max(0,Math.round(Number(src.shield)||0)),
maxShield:Math.max(100,Math.round(Number(src.maxShield||src.shield||150))),
atk:Math.max(10,Math.round(Number(src.atk||src.arts)||45)),
def:Math.max(0,Math.round(Number(src.def)||18)),
res:Math.max(0,Math.round(Number(src.res)||15)),
ap:src.ap!=null?Number(src.ap):(isAlly?1:2),
apMax:src.apMax!=null?Number(src.apMax):(isAlly?1:2),
ba:src.ba!=null?Number(src.ba):1,
baMax:src.baMax!=null?Number(src.baMax):1,
sta:src.sta!=null?Math.round(Number(src.sta)):100,
staMax:src.staMax!=null?Math.round(Number(src.staMax)):100,
tp:Number(src.tp!=null?src.tp:2),
tpMax:Number(src.tpMax!=null?src.tpMax:10),
tac:Number(src.tac!=null?src.tac:(isAlly?50:45)),
cmb:Number(src.cmb!=null?src.cmb:(isAlly?50:48)),
atkRange:src.range||(isRanged?255:85),
range:src.range||(isRanged?255:85),
movMax:(()=>{
if(src.moveDist)return Math.max(115,Math.min(255,Math.round(src.moveDist)));
const mRaw=Number(src.mob!=null?src.mob:(src.stats&&src.stats.mob!=null?src.stats.mob:40))||40;
const mEff=mRaw<=70?mRaw:(mRaw<=90?70+(mRaw-70)*0.72:84.4+(mRaw-90)*0.45);
const heavyPen=(/defender|tank/.test(role)||src.weaponWeight==="heavy")?15:0;
return Math.max(115,Math.min(255,Math.round(110+mEff*1.4-heavyPen)));
})(),
movLeft:(()=>{
if(src.movLeft!=null)return Math.max(0,Math.round(src.movLeft));
if(src.moveDist)return Math.max(115,Math.min(255,Math.round(src.moveDist)));
const mRaw=Number(src.mob!=null?src.mob:(src.stats&&src.stats.mob!=null?src.stats.mob:40))||40;
const mEff=mRaw<=70?mRaw:(mRaw<=90?70+(mRaw-70)*0.72:84.4+(mRaw-90)*0.45);
const heavyPen=(/defender|tank/.test(role)||src.weaponWeight==="heavy")?15:0;
return Math.max(115,Math.min(255,Math.round(110+mEff*1.4-heavyPen)));
})(),
moveRange:(()=>{
if(src.moveDist)return Math.max(115,Math.min(255,Math.round(src.moveDist)));
const mRaw=Number(src.mob!=null?src.mob:(src.stats&&src.stats.mob!=null?src.stats.mob:40))||40;
const mEff=mRaw<=70?mRaw:(mRaw<=90?70+(mRaw-70)*0.72:84.4+(mRaw-90)*0.45);
const heavyPen=(/defender|tank/.test(role)||src.weaponWeight==="heavy")?15:0;
return Math.max(115,Math.min(255,Math.round(110+mEff*1.4-heavyPen)));
})(),
isRanged,
isTank:/defender|tank/.test(role),
altitude:src.altitude||"ground",
weightVal:src.weight!=null?src.weight:2,
skills:Array.isArray(src.skills)?src.skills:[],
intents:isAlly?[]:[
{label:isRanged?"🎯 RANGED SHOT":"⚔️ STRIKE",type:(src.isCaster||isRanged)?"arts":"phys",dmg:Math.max(20,Math.round(Number(src.atk||src.arts)||55))},
{label:isBoss?"💥 LETHAL SURGE":"⚔️ HEAVY STRIKE",type:src.isCaster?"arts":"phys",dmg:Math.max(28,Math.round((Number(src.atk||src.arts)||55)*1.25))}
],
hostIntentLabel:src.intentLabel||null,
hostIntentType:src.intentType||null,
portrait:resolveHostPortrait(src,isAlly,model),
pixel:isAlly?(/defender|tank/.test(role)?"ally_defender":/caster|medic|support/.test(role)?"ally_caster":/sniper|ranged/.test(role)?"ally_sniper":"ally_vanguard"):model,
alive:(src.hp==null?true:Number(src.hp)>0),
acted:false,
wallActive:!!src.wallActive,
overwatchActive:false,
leapZ:0,
spinPhase:idx*1.1,
impairment:src.impairment||null,
impairmentVal:Number(src.impairmentVal)||0,
side:isAlly?"ally":"enemy",
};
};
state.allies=rawAllies.map((u,i)=>mapUnit(u,i,"ally"));
state.enemies=rawEnemies.map((u,i)=>mapUnit(u,i,"enemy"));
state.units=[...state.allies,...state.enemies];
if(payload.selectedAllyId){
const mA=state.allies.find((a)=>a.sourceId===payload.selectedAllyId||a.id===payload.selectedAllyId);
if(mA)state.selectedAllyId=mA.id;
}else if(state.allies[0]){
state.selectedAllyId=state.allies[0].id;
}
if(payload.lockedTargetId){
const mE=state.enemies.find((e)=>e.sourceId===payload.lockedTargetId||e.id===payload.lockedTargetId);
if(mE)state.lockedTargetId=mE.id;
}else if(state.enemies[0]){
state.lockedTargetId=state.enemies[0].id;
}
if(els.hdrStageCode&&payload.title)els.hdrStageCode.textContent=`PRTS // ${String(payload.title).toUpperCase()}`;
if(els.introTitle&&payload.title)els.introTitle.textContent=String(payload.title).toUpperCase();
if(els.introMeta&&snap.arenaName)els.introMeta.textContent=snap.arenaName;
if(typeof setLog==="function"&&payload.title)setLog(`OPERATION LIVE — ${payload.title}`);
if(payload.hostDeck)state.hostDeck=payload.hostDeck;
applyHostExtras(payload);
if(state.hostDriven&&state.hostDeck)renderHostDeck(state.hostDeck);
if(typeof renderUnits==="function")renderUnits();
else if(typeof refreshAllVisuals==="function")refreshAllVisuals();
}else if(state.hostDriven&&payload.hostDeck){
state.hostDeck=payload.hostDeck;
renderHostDeck(state.hostDeck);
}
}
function findUnitBySourceId(srcId){
if(!srcId)return null;
return[...state.allies,...state.enemies].find((u)=>u.sourceId===srcId||u.id===srcId)||null;
}
async function playHostVfxQueue(events){
if(!Array.isArray(events)||!events.length)return;
for(const ev of events){
if(!ev||typeof ev!=="object")continue;
const u=findUnitBySourceId(ev.unitId||ev.targetId);
const srcU=findUnitBySourceId(ev.attackerId||ev.sourceId);
if(ev.kind==="move"&&u&&ev.wx!=null&&ev.wy!=null){
await animateUnitMoveWorld(u,ev.wx,ev.wy,u.isEnemy?(u.tier==="BOSS"?"#f59e0b":"#f43f5e"):"#38bdf8");
}else if(ev.kind==="attack"&&u){
const tS=worldToScreen(u.wx,u.wy,getGroundZ(u.wx,u.wy)+18);
const aS=srcU?worldToScreen(srcU.wx,srcU.wy,getGroundZ(srcU.wx,srcU.wy)+18):tS;
if(ev.ranged||ev.arts){
spawnBeam(aS.x,aS.y,tS.x,tS.y,ev.color||(ev.arts?"#a855f7":"#38bdf8"),9);
}else{
spawnSlash(tS.x,tS.y,0.55,ev.color||"#f43f5e",1.1);
}
const el=document.getElementById(`unit-${u.id}`);
if(el){el.classList.remove("hit-recoil");void el.offsetWidth;el.classList.add("hit-recoil");}
if(ev.shake)triggerShake(ev.color||"#f43f5e",0.12);
}else if(ev.kind==="popup"&&u&&ev.text){
const tS=worldToScreen(u.wx,u.wy,getGroundZ(u.wx,u.wy)+22);
spawnPopup(tS.x,tS.y,String(ev.text),ev.color||"#fb7185",ev.sub||"");
}else if(ev.kind==="ring"&&u){
const tS=worldToScreen(u.wx,u.wy,getGroundZ(u.wx,u.wy)+12);
spawnRing(tS.x,tS.y,ev.color||"#38bdf8",ev.radius||75);
}else if(ev.kind==="shake"&&u){
const el=document.getElementById(`unit-${u.id}`);
if(el){el.classList.remove("hit-recoil");void el.offsetWidth;el.classList.add("hit-recoil");}
triggerShake(ev.color||"#f43f5e",0.1);
}else if(ev.kind==="boss_comms"&&ev.caption){
flashHoloComms(ENEMY_PORTRAITS.patriot||"assets/portraits/official/enemy_1010_demon.webp",String(ev.caption),true);
}else if(ev.kind==="lore_resonance"&&ev.label){
flashLoreResonance(String(ev.label));
}
}
}
function postHostAction(selector){
if(!selector||!window.parent||window.parent===window)return;
if(window.PrtsSfx)window.PrtsSfx.playUiTick();
try{window.parent.postMessage({type:"PRTS_RADAR_HOST_ACTION",selector:String(selector)},"*");}catch(_){}
}
function _escHtmlHost(s){
return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function clearPrototypeDeckForHost(){
const qbBar=document.getElementById("quick-basic-bar");
if(qbBar){
const moveBtn=document.getElementById("btn-move-mode");
qbBar.innerHTML="";
if(moveBtn)qbBar.appendChild(moveBtn);
}
["deck-skills","deck-orders","deck-items"].forEach((paneId)=>{
const pane=document.getElementById(paneId);
if(!pane)return;
pane.innerHTML="";
});
}
function renderHostDeck(deck){
if(!deck||typeof deck!=="object")return;
const hdr=deck.header||{};
const btnSpd=document.getElementById("btn-host-speed");
if(btnSpd){
const sp=Number(hdr.speed)||1;
btnSpd.textContent=`${sp}×`;
btnSpd.classList.toggle("speed-fast",sp===2);
btnSpd.classList.toggle("speed-max",sp>=3);
}
const btnAuto=document.getElementById("btn-host-auto");
if(btnAuto){
btnAuto.textContent=hdr.autoOn?"AUTO: ON":"AUTO";
btnAuto.classList.toggle("active-on",!!hdr.autoOn);
}
const btnParty=document.getElementById("btn-host-party");
if(btnParty){
btnParty.style.display=hdr.hasParty?"":"none";
btnParty.textContent=hdr.partyAuto?"AUTO ALLY":"MANUAL";
btnParty.classList.toggle("active-on",!hdr.partyAuto);
}
const btnRet=document.getElementById("btn-host-retreat");
if(btnRet){
btnRet.style.display=hdr.canRetreat===false?"none":"";
if(hdr.retreatLabel)btnRet.textContent=hdr.retreatLabel;
}
const qbBar=document.getElementById("quick-basic-bar");
if(qbBar&&Array.isArray(deck.quickBar)){
const keys=["Z","X","C","V"];
const basicMap=["normal","special","weapon_special","guard"];
const moveBtn=document.getElementById("btn-move-mode");
qbBar.innerHTML="";
deck.quickBar.slice(0,4).forEach((item,idx)=>{
const b=document.createElement("button");
b.type="button";
b.className=`qb-btn ${item.cls||"atk"}`;
b.dataset.basic=basicMap[idx]||"normal";
b.dataset.hostBound="1";
b.disabled=!!item.disabled;
if(item.title)b.title=item.title;
const ico=item.icon||(idx===3?"guard":idx===2?"rail":idx===1?"leap":"strike");
b.innerHTML=`<span class="kbd-cap">${keys[idx]}</span><img class="prts-ico xs" src="assets/icons/prts/${_escHtmlHost(ico)}.webp" alt=""><span>${_escHtmlHost(item.label||"Action")}</span><span class="qb-cost">${_escHtmlHost(item.meta||"")}</span>`;
b.addEventListener("click",(ev)=>{
ev.stopPropagation();
if(!b.disabled&&item.selector)postHostAction(item.selector);
});
qbBar.appendChild(b);
});
if(moveBtn)qbBar.appendChild(moveBtn);
}
const renderPane=(paneId,list,emptyLabel)=>{
const pane=document.getElementById(paneId);
if(!pane)return;
const qwer=["Q","W","E","R"];
pane.innerHTML="";
const arr=Array.isArray(list)?list:[];
if(!arr.length){
const emptyBtn=document.createElement("button");
emptyBtn.type="button";
emptyBtn.className="cmd-btn";
emptyBtn.disabled=true;
emptyBtn.innerHTML=`<span class="cmd-title">${_escHtmlHost(emptyLabel)}</span><span class="cmd-sub">—</span>`;
pane.appendChild(emptyBtn);
return;
}
arr.forEach((item,idx)=>{
const b=document.createElement("button");
b.type="button";
b.className=`cmd-btn ${item.cls||"atk"}${item.golden?" mech-golden":""}`;
b.disabled=!!item.disabled;
if(item.title)b.title=item.title;
const fbIco=`assets/icons/prts/${_escHtmlHost(item.fallbackIcon||"strike")}.webp`;
const icoSrc=item.icon?_escHtmlHost(item.icon):fbIco;
const badgeHtml=item.badge?`<span class="cmd-ap-badge ${_escHtmlHost(item.badgeCls||"")}">${_escHtmlHost(item.badge)}</span>`:"";
const mechHtml=item.mechBadge
?`<span class="cmd-mech-badge ${_escHtmlHost(item.mechCls||"")}">${_escHtmlHost(item.mechBadge)}${item.unloadSelector?`<span class="cmd-unload-mini">UNLOAD</span>`:""}</span>`
:"";
const kbdHtml=idx<4?`<span class="slot-kbd-cap">${qwer[idx]}</span>`:"";
b.innerHTML=`${badgeHtml}<span class="cmd-title"><img class="cmd-ico" src="${icoSrc}" onerror="this.onerror=null;this.src='${fbIco}';" alt="">${_escHtmlHost(item.name||"Skill")}</span><span class="cmd-sub">${_escHtmlHost(item.sub||"")}</span>${mechHtml}${kbdHtml}`;
b.addEventListener("click",(ev)=>{
ev.stopPropagation();
const unloadEl=ev.target.closest(".cmd-unload-mini");
if(unloadEl&&item.unloadSelector){
ev.stopPropagation();
postHostAction(item.unloadSelector);
return;
}
if(!b.disabled&&item.selector)postHostAction(item.selector);
});
pane.appendChild(b);
});
};
renderPane("deck-skills",deck.skills,"No Skills Equipped");
renderPane("deck-orders",deck.orders,"No Orders Available");
renderPane("deck-items",deck.items,"Supply Bag Empty");
if(els.btnEndTurn&&deck.endTurn){
els.btnEndTurn.disabled=!!deck.endTurn.disabled;
const titleEl=els.btnEndTurn.querySelector(".cmd-title");
const subEl=els.btnEndTurn.querySelector(".cmd-sub");
if(titleEl)titleEl.innerHTML=`<img class="cmd-ico" src="assets/icons/prts/end_turn.webp" alt="">${_escHtmlHost(deck.endTurn.label||"End Turn")}`;
if(subEl)subEl.textContent=deck.endTurn.sub||"Next Phase";
}
}
function syncStateFromHost(payload){
if(!payload||typeof payload!=="object")return;
if(payload.round!=null)state.turn=Number(payload.round)||1;
if(payload.phase){
state.phase=payload.phase==="enemy"?"enemy":"player";
if(els.turnBadge)els.turnBadge.classList.toggle("enemy-phase",state.phase==="enemy");
if(els.phaseLabel)els.phaseLabel.textContent=state.phase==="enemy"?"HOSTILE PHASE":"PLAYER PHASE";
}
if(els.turnNum)els.turnNum.textContent=`TURN ${String(state.turn).padStart(2,"0")}`;
if(payload.hostDeck)state.hostDeck=payload.hostDeck;
const needRebuild=(Array.isArray(payload.allies)&&payload.allies.length!==state.allies.length)
||(Array.isArray(payload.enemies)&&payload.enemies.length!==state.enemies.length);
if(needRebuild){
loadEncounterFromHost(payload);
}else{
const syncList=(srcList,dstList)=>{
if(!Array.isArray(srcList))return;
srcList.forEach((s)=>{
const u=dstList.find((d)=>d.sourceId===s.id||d.id===s.id);
if(!u)return;
u.hp=Math.max(0,Math.round(Number(s.hp)||0));
u.maxHp=Math.max(1,Math.round(Number(s.maxHp)||u.maxHp));
u.shield=Math.max(0,Math.round(Number(s.shield)||0));
u.alive=u.hp>0;
u.wallActive=!!s.wallActive;
if(s.ap!=null)u.ap=Number(s.ap);
if(s.apMax!=null)u.apMax=Number(s.apMax);
if(s.ba!=null)u.ba=Number(s.ba);
if(s.baMax!=null)u.baMax=Number(s.baMax);
if(s.sta!=null)u.sta=Math.round(Number(s.sta));
if(s.staMax!=null)u.staMax=Math.round(Number(s.staMax));
if(s.tp!=null)u.tp=Number(s.tp);
if(s.tpMax!=null)u.tpMax=Number(s.tpMax);
if(s.movLeft!=null)u.movLeft=Number(s.movLeft);
if(s.impairment!==undefined)u.impairment=s.impairment;
if(s.impairmentVal!==undefined)u.impairmentVal=Number(s.impairmentVal)||0;
if(s.intentLabel)u.hostIntentLabel=s.intentLabel;
if(s.intentType)u.hostIntentType=s.intentType;
if(s.wx!=null&&s.wy!=null&&!payload.animateMoves){
u.wx=Number(s.wx);u.wy=Number(s.wy);
}
});
};
syncList(payload.allies,state.allies);
syncList(payload.enemies,state.enemies);
}
if(payload.selectedAllyId){
const mA=findUnitBySourceId(payload.selectedAllyId);
if(mA&&!mA.isEnemy)state.selectedAllyId=mA.id;
}
if(payload.lockedTargetId){
const mE=findUnitBySourceId(payload.lockedTargetId);
if(mE&&mE.isEnemy)state.lockedTargetId=mE.id;
}
if(payload.logText&&typeof setLog==="function")setLog(payload.logText);
applyHostExtras(payload);
refreshAllVisuals();
if(Array.isArray(payload.vfxEvents)&&payload.vfxEvents.length){
playHostVfxQueue(payload.vfxEvents);
}
}
window.addEventListener("message",(ev)=>{
if(!ev||!ev.data)return;
try{
if(ev.data.type==="PRTS_RADAR_LOAD_ENCOUNTER"){
loadEncounterFromHost(ev.data.payload);
}else if(ev.data.type==="PRTS_RADAR_SYNC_STATE"){
syncStateFromHost(ev.data.payload);
}
}catch(err){
if(typeof console!=="undefined"&&console.error)console.error("[PRTS_RADAR] message handler error:",err);
}
});
window.PRTS_RADAR={
spawnDeployable:(dep)=>{state.deployables.push({turnsLeft:3,...dep});},
spawnHazard:(hz)=>{state.hazards.push({turnsLeft:2,...hz});},
loadEncounter:loadEncounterFromHost,
syncState:syncStateFromHost,
flashLoreResonance,
animatePushPull,
canHitTargetAltitude,
getState:()=>state,
};
const _urlParams=new URLSearchParams(window.location.search);
if(_urlParams.get("lang"))state.lang=_urlParams.get("lang");
if(_urlParams.get("host_driven")==="1"){
state.hostDriven=true;
if(document.body)document.body.classList.add("host-driven");
clearPrototypeDeckForHost();
}
if(_urlParams.get("embed")==="1"&&els.selStage){
els.selStage.style.display="none";
}
boot().then(()=>{
if(window.parent&&window.parent!==window){
const notifyReady=()=>{try{window.parent.postMessage({type:"PRTS_RADAR_READY"},"*");}catch(_){}};
notifyReady();
[250,750,1600,3000].forEach((ms)=>{
setTimeout(()=>{if(state.hostDriven&&(!state.allies.length&&!state.enemies.length))notifyReady();},ms);
});
}
});
})();
