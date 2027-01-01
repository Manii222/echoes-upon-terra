(function(global){
"use strict";
const PALETTES={
ally:{
base:"#38bdf8",
dark:"#0284c7",
deep:"#0369a1",
light:"#7dd3fc",
bright:"#e0f2fe",
eye:"#ffffff",
accent:"#e879f9",
halo:"#fde68a",
},
enemy:{
base:"#f43f5e",
dark:"#be123c",
deep:"#881337",
light:"#fda4af",
bright:"#fff1f2",
eye:"#ffffff",
accent:"#c084fc",
halo:"#fb7185",
},
boss:{
base:"#f59e0b",
dark:"#b45309",
deep:"#78350f",
light:"#fde68a",
bright:"#fef3c7",
eye:"#ffffff",
accent:"#fb7185",
halo:"#ffffff",
},
};
const BACK_PARTS={
none:()=>"",
tail_fluffy:(p)=>`
      <rect x="2" y="10" width="2" height="3" fill="${p.light}"/>
      <rect x="1" y="9" width="2" height="2" fill="${p.bright}"/>
    `,
tail_slim:(p)=>`
      <rect x="2" y="11" width="2" height="1" fill="${p.light}"/>
      <rect x="1" y="9" width="1" height="3" fill="${p.light}"/>
    `,
tail_horse:(p)=>`
      <rect x="2" y="9" width="2" height="4" fill="${p.light}"/>
      <rect x="1" y="11" width="1" height="2" fill="${p.base}"/>
    `,
tail_short:(p)=>`<rect x="3" y="11" width="2" height="2" fill="${p.light}"/>`,
tail_demon:(p)=>`
      <rect x="2" y="11" width="2" height="1" fill="${p.dark}"/>
      <rect x="1" y="9" width="1" height="2" fill="${p.light}"/>
      <rect x="0" y="8" width="2" height="1" fill="${p.bright}"/>
    `,
tail_dragon:(p)=>`
      <rect x="2" y="11" width="3" height="2" fill="${p.dark}"/>
      <rect x="1" y="12" width="2" height="2" fill="${p.light}"/>
    `,
wings_feather:(p)=>`
      <rect x="1" y="7" width="3" height="4" fill="${p.light}"/>
      <rect x="0" y="8" width="2" height="2" fill="${p.bright}"/>
    `,
wings_halo:(p)=>`
      <rect x="1" y="6" width="3" height="4" fill="${p.halo}" opacity="0.9"/>
      <rect x="0" y="7" width="2" height="2" fill="${p.bright}"/>
    `,
};
const BODY_PARTS={
tactical:(p)=>`
      <rect x="5" y="7" width="6" height="5" fill="${p.dark}"/>
      <rect x="6" y="7" width="4" height="4" fill="${p.base}"/>
      <rect x="6" y="12" width="1" height="3" fill="${p.light}"/>
      <rect x="9" y="12" width="1" height="3" fill="${p.light}"/>
    `,
armored:(p)=>`
      <rect x="4" y="7" width="8" height="5" fill="${p.deep}"/>
      <rect x="5" y="7" width="6" height="4" fill="${p.base}"/>
      <rect x="4" y="7" width="2" height="2" fill="${p.light}"/>
      <rect x="10" y="7" width="2" height="2" fill="${p.light}"/>
      <rect x="5" y="12" width="2" height="3" fill="${p.light}"/>
      <rect x="9" y="12" width="2" height="3" fill="${p.light}"/>
    `,
coat:(p)=>`
      <rect x="4" y="7" width="8" height="6" fill="${p.deep}"/>
      <rect x="5" y="7" width="6" height="5" fill="${p.base}"/>
      <rect x="7" y="8" width="2" height="4" fill="${p.light}"/>
      <rect x="6" y="13" width="1" height="2" fill="${p.light}"/>
      <rect x="9" y="13" width="1" height="2" fill="${p.light}"/>
    `,
medic:(p)=>`
      <rect x="5" y="7" width="6" height="6" fill="${p.bright}"/>
      <rect x="6" y="8" width="4" height="4" fill="${p.base}"/>
      <rect x="7" y="9" width="2" height="2" fill="#34d399"/>
      <rect x="6" y="13" width="1" height="2" fill="${p.light}"/>
      <rect x="9" y="13" width="1" height="2" fill="${p.light}"/>
    `,
utility:(p)=>`
      <rect x="4" y="7" width="2" height="4" fill="${p.light}"/>
      <rect x="5" y="7" width="6" height="5" fill="${p.dark}"/>
      <rect x="6" y="7" width="4" height="4" fill="${p.base}"/>
      <rect x="6" y="12" width="1" height="3" fill="${p.light}"/>
      <rect x="9" y="12" width="1" height="3" fill="${p.light}"/>
    `,
};
const HEAD_BASE=(p)=>`
    <rect x="6" y="3" width="4" height="4" fill="${p.base}"/>
    <rect x="7" y="4" width="1" height="1" fill="${p.eye}"/>
    <rect x="9" y="4" width="1" height="1" fill="${p.eye}"/>
  `;
const EARS_PARTS={
none:()=>"",
ears_cautus:(p)=>`
      <rect x="6" y="0" width="1" height="3" fill="${p.bright}"/>
      <rect x="9" y="0" width="1" height="3" fill="${p.bright}"/>
      <rect x="6" y="1" width="1" height="2" fill="${p.light}"/>
      <rect x="9" y="1" width="1" height="2" fill="${p.light}"/>
    `,
ears_pointed:(p)=>`
      <rect x="5" y="1" width="2" height="2" fill="${p.light}"/>
      <rect x="9" y="1" width="2" height="2" fill="${p.light}"/>
      <rect x="5" y="1" width="1" height="1" fill="${p.bright}"/>
      <rect x="10" y="1" width="1" height="1" fill="${p.bright}"/>
    `,
ears_round:(p)=>`
      <rect x="5" y="2" width="2" height="2" fill="${p.light}"/>
      <rect x="9" y="2" width="2" height="2" fill="${p.light}"/>
    `,
ears_elf:(p)=>`
      <rect x="4" y="4" width="2" height="1" fill="${p.bright}"/>
      <rect x="10" y="4" width="2" height="1" fill="${p.bright}"/>
    `,
};
const HORNS_PARTS={
none:()=>"",
horns_sarkaz:(p)=>`
      <rect x="4" y="1" width="2" height="2" fill="${p.bright}"/>
      <rect x="3" y="0" width="2" height="1" fill="${p.light}"/>
      <rect x="10" y="1" width="2" height="2" fill="${p.bright}"/>
      <rect x="11" y="0" width="2" height="1" fill="${p.light}"/>
    `,
horns_dragon:(p)=>`
      <rect x="5" y="1" width="1" height="2" fill="${p.halo}"/>
      <rect x="4" y="0" width="2" height="1" fill="${p.bright}"/>
      <rect x="10" y="1" width="1" height="2" fill="${p.halo}"/>
      <rect x="10" y="0" width="2" height="1" fill="${p.bright}"/>
    `,
horns_ram:(p)=>`
      <rect x="4" y="2" width="2" height="2" fill="${p.light}"/>
      <rect x="4" y="4" width="1" height="1" fill="${p.bright}"/>
      <rect x="10" y="2" width="2" height="2" fill="${p.light}"/>
      <rect x="11" y="4" width="1" height="1" fill="${p.bright}"/>
    `,
horns_antler:(p)=>`
      <rect x="5" y="0" width="1" height="3" fill="${p.light}"/>
      <rect x="4" y="1" width="1" height="1" fill="${p.bright}"/>
      <rect x="10" y="0" width="1" height="3" fill="${p.light}"/>
      <rect x="11" y="1" width="1" height="1" fill="${p.bright}"/>
    `,
horns_bull:(p)=>`
      <rect x="3" y="2" width="3" height="1" fill="${p.bright}"/>
      <rect x="3" y="1" width="1" height="1" fill="${p.light}"/>
      <rect x="10" y="2" width="3" height="1" fill="${p.bright}"/>
      <rect x="12" y="1" width="1" height="1" fill="${p.light}"/>
    `,
horns_oni:(p)=>`
      <rect x="7" y="1" width="2" height="2" fill="${p.bright}"/>
      <rect x="7" y="0" width="1" height="1" fill="${p.halo}"/>
    `,
};
const HALO_PARTS={
none:()=>"",
halo_sankta:(p)=>`<rect x="5" y="0" width="6" height="1" fill="${p.halo}"/>`,
halo_fallen:(p)=>`
      <rect x="5" y="0" width="2" height="1" fill="${p.light}"/>
      <rect x="9" y="0" width="2" height="1" fill="${p.light}"/>
    `,
};
const WEAPON_PARTS={
none:()=>"",
sword:(p)=>`
      <rect x="12" y="5" width="1" height="5" fill="${p.bright}"/>
      <rect x="13" y="3" width="1" height="4" fill="${p.eye}"/>
      <rect x="11" y="9" width="3" height="1" fill="${p.light}"/>
    `,
shield:(p)=>`
      <rect x="11" y="6" width="4" height="6" fill="${p.light}"/>
      <rect x="12" y="7" width="2" height="4" fill="${p.bright}"/>
      <rect x="12" y="8" width="2" height="2" fill="${p.dark}"/>
    `,
staff:(p)=>`
      <rect x="12" y="3" width="1" height="10" fill="${p.light}"/>
      <rect x="11" y="2" width="3" height="2" fill="${p.accent}"/>
      <rect x="12" y="2" width="1" height="1" fill="${p.eye}"/>
    `,
rifle:(p)=>`
      <rect x="10" y="8" width="6" height="2" fill="${p.bright}"/>
      <rect x="14" y="7" width="1" height="1" fill="${p.light}"/>
      <rect x="11" y="10" width="1" height="1" fill="${p.dark}"/>
    `,
spear:(p)=>`
      <rect x="12" y="2" width="1" height="11" fill="${p.light}"/>
      <rect x="12" y="0" width="2" height="3" fill="${p.bright}"/>
      <rect x="13" y="0" width="1" height="1" fill="${p.eye}"/>
    `,
hammer:(p)=>`
      <rect x="12" y="5" width="1" height="7" fill="${p.light}"/>
      <rect x="10" y="3" width="5" height="3" fill="${p.bright}"/>
      <rect x="11" y="4" width="3" height="1" fill="${p.dark}"/>
    `,
crossbow:(p)=>`
      <rect x="10" y="8" width="5" height="1" fill="${p.bright}"/>
      <rect x="13" y="6" width="1" height="5" fill="${p.light}"/>
      <rect x="14" y="8" width="2" height="1" fill="${p.eye}"/>
    `,
};
function mapEarKey(id){
if(!id||id==="none")return"none";
if(id.includes("cautus"))return"ears_cautus";
if(id.includes("ursus"))return"ears_round";
if(id.includes("elf"))return"ears_elf";
return"ears_pointed";
}
function mapHornKey(id){
if(!id||id==="none")return"none";
if(id.includes("sarkaz"))return"horns_sarkaz";
if(id.includes("lung")||id.includes("vouivre"))return"horns_dragon";
if(id.includes("caprinae"))return"horns_ram";
if(id.includes("elafia"))return"horns_antler";
if(id.includes("forte"))return"horns_bull";
return"horns_oni";
}
function mapHaloKey(id){
if(!id||id==="none")return"none";
if(id.includes("fallen"))return"halo_fallen";
return"halo_sankta";
}
function mapBackKey(id){
if(!id||id==="none")return"none";
if(id.includes("wings_sankta"))return"wings_halo";
if(id.includes("liberi"))return"wings_feather";
if(id.includes("lupo")||id.includes("vulpo"))return"tail_fluffy";
if(id.includes("feline"))return"tail_slim";
if(id.includes("kuranta"))return"tail_horse";
if(id.includes("ursus"))return"tail_short";
if(id.includes("sarkaz"))return"tail_demon";
return"tail_dragon";
}
function mapBodyKey(jobId,outfitId){
const j=String(jobId||"").toLowerCase();
const o=String(outfitId||"").toLowerCase();
if(j.includes("medic")||j.includes("rhine")||o.includes("medic"))return"medic";
if(j.includes("knight")||j.includes("guard")||j.includes("defender")||o.includes("kazimierz")||o.includes("ursus"))return"armored";
if(j.includes("caster")||j.includes("tianshi")||j.includes("scholar")||j.includes("bard")||j.includes("researcher")||o.includes("leithanien")||o.includes("yan"))return"coat";
if(j.includes("engineer")||j.includes("merchant")||j.includes("transporter")||j.includes("messenger")||o.includes("engineer"))return"utility";
return"tactical";
}
function mapWeaponKey(weaponId){
const w=String(weaponId||"").toLowerCase();
if(w.includes("sword"))return"sword";
if(w.includes("shield"))return"shield";
if(w.includes("staff"))return"staff";
if(w.includes("rifle"))return"rifle";
if(w.includes("spear"))return"spear";
if(w.includes("hammer"))return"hammer";
if(w.includes("crossbow"))return"crossbow";
return"none";
}
function compose(opts={}){
const adapter=global.TerraChibiAdapter;
const raceParts=adapter?adapter.mapRace(opts.race||"human"):{};
const jobSpec=adapter?adapter.mapJob(opts.job||"rhodes_op"):{outfit:"",weapon_hand:"weapon_sword_v7"};
const p=PALETTES[opts.faction||"ally"]||PALETTES.ally;
const backKey=mapBackKey(raceParts.races_back);
const bodyKey=mapBodyKey(opts.job,jobSpec.outfit);
const earKey=mapEarKey(raceParts.races_ears);
const hornKey=mapHornKey(raceParts.races_horns);
const haloKey=mapHaloKey(raceParts.races_halos);
const weapKey=mapWeaponKey(opts.weaponOverride||jobSpec.weapon_hand);
const svg=`
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        ${(BACK_PARTS[backKey]||BACK_PARTS.none)(p)}
        ${(BODY_PARTS[bodyKey]||BODY_PARTS.tactical)(p)}
        ${HEAD_BASE(p)}
        ${(EARS_PARTS[earKey]||EARS_PARTS.none)(p)}
        ${(HORNS_PARTS[hornKey]||HORNS_PARTS.none)(p)}
        ${(HALO_PARTS[haloKey]||HALO_PARTS.none)(p)}
        ${(WEAPON_PARTS[weapKey]||WEAPON_PARTS.none)(p)}
      </svg>`;
return{svg,parts:{backKey,bodyKey,earKey,hornKey,haloKey,weapKey}};
}
global.PixelSpriteComposer={
compose,
PALETTES,
};
})(typeof window!=="undefined"?window:globalThis);
