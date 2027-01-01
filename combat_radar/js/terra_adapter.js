(function(global){
"use strict";
const norm=(v)=>String(v||"").trim().toLowerCase().replace(/[\s-]+/g,"_");
const RACE_MAP={
human:{label:"Human",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"none"},
lupo:{label:"Lupo",races_ears:"ears_lupo_v7",races_horns:"none",races_halos:"none",races_back:"tail_lupo_v7"},
perro:{label:"Perro",races_ears:"ears_lupo_v7",races_horns:"none",races_halos:"none",races_back:"tail_lupo_v7"},
reproba:{label:"Reproba",races_ears:"ears_lupo_v7",races_horns:"none",races_halos:"none",races_back:"tail_lupo_v7"},
cerberus:{label:"Cerberus",races_ears:"ears_lupo_v7",races_horns:"none",races_halos:"none",races_back:"tail_lupo_v7"},
vulpo:{label:"Vulpo",races_ears:"ears_vulpo_v7",races_horns:"none",races_halos:"none",races_back:"tail_vulpo_v7"},
kitsune:{label:"Kitsune",races_ears:"ears_vulpo_v7",races_horns:"none",races_halos:"none",races_back:"tail_vulpo_v7"},
feline:{label:"Feline",races_ears:"ears_feline_v7",races_horns:"none",races_halos:"none",races_back:"tail_feline_v7"},
aslan:{label:"Aslan",races_ears:"ears_ursus_v7",races_horns:"none",races_halos:"none",races_back:"tail_feline_v7"},
cautus:{label:"Cautus",races_ears:"ears_cautus_v7",races_horns:"none",races_halos:"none",races_back:"none"},
kuranta:{label:"Kuranta",races_ears:"ears_kuranta_v7",races_horns:"none",races_halos:"none",races_back:"tail_kuranta_v7"},
nightzmora:{label:"Nightzmora",races_ears:"ears_kuranta_v7",races_horns:"none",races_halos:"none",races_back:"tail_kuranta_v7"},
pegasus:{label:"Pegasus",races_ears:"ears_kuranta_v7",races_horns:"none",races_halos:"none",races_back:"tail_kuranta_v7"},
unicorn:{label:"Unicorn",races_ears:"ears_kuranta_v7",races_horns:"horns_oni_v7",races_halos:"none",races_back:"tail_kuranta_v7"},
ursus:{label:"Ursus",races_ears:"ears_ursus_v7",races_horns:"none",races_halos:"none",races_back:"tail_ursus_v7"},
anaty:{label:"Anaty",races_ears:"ears_ursus_v7",races_horns:"none",races_halos:"none",races_back:"tail_vulpo_v7"},
zalak:{label:"Zalak",races_ears:"ears_ursus_v7",races_horns:"none",races_halos:"none",races_back:"tail_vulpo_v7"},
pilosa:{label:"Pilosa",races_ears:"ears_ursus_v7",races_horns:"none",races_halos:"none",races_back:"none"},
liberi:{label:"Liberi",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"tail_liberi_v7"},
hippogryph:{label:"Hippogryph",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"tail_liberi_v7"},
griffin:{label:"Griffin",races_ears:"ears_feline_v7",races_horns:"none",races_halos:"none",races_back:"tail_liberi_v7"},
kukulkan:{label:"Kukulkan",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"tail_liberi_v7"},
sarkaz:{label:"Sarkaz",races_ears:"ears_elf_v7",races_horns:"horns_sarkaz_v7",races_halos:"none",races_back:"tail_sarkaz_v7"},
sarkaz_royal:{label:"Sarkaz Royal",races_ears:"ears_elf_v7",races_horns:"horns_sarkaz_v7",races_halos:"none",races_back:"tail_sarkaz_v7"},
sankta:{label:"Sankta",races_ears:"none",races_horns:"none",races_halos:"halo_sankta_v7",races_back:"wings_sankta_v7"},
fallen_sankta:{label:"Fallen Sankta",races_ears:"none",races_horns:"horns_sarkaz_v7",races_halos:"halo_fallen_sankta_v7",races_back:"none"},
anasa:{label:"Anasa",races_ears:"ears_elf_v7",races_horns:"none",races_halos:"halo_sankta_v7",races_back:"none"},
lung:{label:"Lung",races_ears:"none",races_horns:"horns_lung_v7",races_halos:"none",races_back:"tail_lung_v7"},
draco:{label:"Draco",races_ears:"none",races_horns:"horns_vouivre_v7",races_halos:"none",races_back:"tail_lung_v7"},
kylin:{label:"Kylin",races_ears:"ears_elf_v7",races_horns:"horns_lung_v7",races_halos:"none",races_back:"tail_lung_v7"},
vouivre:{label:"Vouivre",races_ears:"none",races_horns:"horns_vouivre_v7",races_halos:"none",races_back:"tail_vouivre_v7"},
archosauria:{label:"Archosauria",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"tail_phidia_v7"},
savra:{label:"Savra",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"tail_phidia_v7"},
petram:{label:"Petram",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"tail_phidia_v7"},
phidia:{label:"Phidia",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"tail_phidia_v7"},
manticore:{label:"Manticore",races_ears:"ears_feline_v7",races_horns:"none",races_halos:"none",races_back:"tail_sarkaz_v7"},
caprinae:{label:"Caprinae",races_ears:"none",races_horns:"horns_caprinae_v7",races_halos:"none",races_back:"none"},
forte:{label:"Forte",races_ears:"none",races_horns:"horns_forte_v7",races_halos:"none",races_back:"tail_forte_v7"},
cerato:{label:"Cerato",races_ears:"none",races_horns:"horns_oni_v7",races_halos:"none",races_back:"tail_forte_v7"},
elafia:{label:"Elafia",races_ears:"none",races_horns:"horns_elafia_v7",races_halos:"none",races_back:"none"},
itra:{label:"Itra",races_ears:"none",races_horns:"horns_elafia_v7",races_halos:"none",races_back:"none"},
oni:{label:"Oni",races_ears:"none",races_horns:"horns_oni_v7",races_halos:"none",races_back:"none"},
elf:{label:"Elf",races_ears:"ears_elf_v7",races_horns:"none",races_halos:"none",races_back:"none"},
aegir:{label:"Ægir",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"none"},
durin:{label:"Durin",races_ears:"ears_elf_v7",races_horns:"none",races_halos:"none",races_back:"none"},
anura:{label:"Anura",races_ears:"none",races_horns:"none",races_halos:"none",races_back:"none"},
};
const JOB_MAP={
rhodes_op:{label:"Rhodes Operator",tier:"base",outfit:"outfit_rhodes_v7",weapon_hand:"weapon_sword_v7",action:"strike"},
soldier:{label:"Field Soldier",tier:"base",outfit:"outfit_soldier_v7",weapon_hand:"weapon_rifle_v7",action:"shoot"},
mercenary:{label:"Mercenary",tier:"base",outfit:"outfit_soldier_v7",weapon_hand:"weapon_sword_v7",action:"strike"},
knight:{label:"Competition Knight",tier:"base",outfit:"outfit_kazimierz_v7",weapon_hand:"weapon_shield_v7",action:"guard"},
medic:{label:"Medic",tier:"base",outfit:"outfit_medic_lab_v7",weapon_hand:"weapon_staff_v7",action:"arts"},
caster:{label:"Originium Caster",tier:"base",outfit:"outfit_yan_coat_v7",weapon_hand:"weapon_staff_v7",action:"arts"},
researcher:{label:"Researcher",tier:"base",outfit:"outfit_medic_lab_v7",weapon_hand:"none",action:"arts"},
teacher:{label:"Scholar / Teacher",tier:"base",outfit:"outfit_victoria_trench_v7",weapon_hand:"none",action:"arts"},
engineer:{label:"Engineer",tier:"base",outfit:"outfit_engineer_v7",weapon_hand:"weapon_hammer_v7",weapon_back:"weapon_back_backpack_v7",action:"strike"},
official:{label:"Official / Bureaucrat",tier:"base",outfit:"outfit_victoria_trench_v7",weapon_hand:"none",action:"guard"},
merchant:{label:"Merchant",tier:"base",outfit:"outfit_victoria_trench_v7",weapon_hand:"none",weapon_back:"weapon_back_backpack_v7",action:"dash"},
transporter:{label:"Transporter",tier:"base",outfit:"outfit_laterano_poncho_v7",weapon_hand:"weapon_crossbow_v7",weapon_back:"weapon_back_backpack_v7",action:"dash"},
messenger:{label:"Messenger",tier:"base",outfit:"outfit_laterano_poncho_v7",weapon_hand:"weapon_crossbow_v7",weapon_back:"weapon_back_backpack_v7",action:"dash"},
cat_messenger:{label:"Catastrophe Messenger",tier:"base",outfit:"outfit_kjerag_parka_v7",weapon_hand:"weapon_staff_v7",weapon_back:"weapon_back_backpack_v7",action:"dash"},
wandering_bard:{label:"Wandering Bard",tier:"base",outfit:"outfit_victoria_trench_v7",weapon_hand:"none",action:"arts"},
laborer:{label:"Laborer",tier:"base",outfit:"outfit_civilian_v7",weapon_hand:"none",action:"strike"},
miner:{label:"Originium Miner",tier:"base",outfit:"outfit_civilian_v7",weapon_hand:"none",action:"strike"},
farmer:{label:"Farmer",tier:"base",outfit:"outfit_civilian_v7",weapon_hand:"none",action:"strike"},
herder:{label:"Herder",tier:"base",outfit:"outfit_kjerag_parka_v7",weapon_hand:"none",action:"strike"},
factory:{label:"Factory Worker",tier:"base",outfit:"outfit_civilian_v7",weapon_hand:"none",action:"strike"},
craftsman:{label:"Craftsman",tier:"base",outfit:"outfit_civilian_v7",weapon_hand:"none",action:"strike"},
vic_duke_guard:{label:"[Victoria] Duke's Guard",tier:"prestige",outfit:"outfit_soldier_v7",weapon_hand:"weapon_shield_v7",action:"guard"},
vic_steam_knight:{label:"[Victoria] Steam Knight",tier:"prestige",outfit:"outfit_ursus_coat_v7",weapon_hand:"weapon_shield_v7",action:"apex"},
kaz_silverlance:{label:"[Kazimierz] Silverlance Pegasi",tier:"prestige",outfit:"outfit_kazimierz_v7",weapon_hand:"weapon_spear_v7",action:"apex"},
laterano_executor:{label:"[Laterano] Notarial Executor",tier:"prestige",outfit:"outfit_laterano_poncho_v7",weapon_hand:"weapon_rifle_v7",action:"shoot"},
lat_apostolic_knight:{label:"[Laterano] Apostolic Knight",tier:"prestige",outfit:"outfit_laterano_poncho_v7",weapon_hand:"weapon_rifle_v7",action:"apex"},
yan_inspector:{label:"[Yan] Sui / LGD Inspector",tier:"prestige",outfit:"outfit_yan_coat_v7",weapon_hand:"weapon_sword_v7",action:"strike"},
yan_shadow_guard:{label:"[Yan] Shadow Guard",tier:"prestige",outfit:"outfit_yan_coat_v7",weapon_hand:"weapon_sword_v7",action:"apex"},
yan_tianshi_master:{label:"[Yan] Tianshi Master",tier:"prestige",outfit:"outfit_yan_coat_v7",weapon_hand:"weapon_staff_v7",action:"apex"},
col_rhine_director:{label:"[Columbia] Rhine Lab Director",tier:"prestige",outfit:"outfit_medic_lab_v7",weapon_hand:"weapon_staff_v7",action:"arts"},
col_pioneer:{label:"[Columbia] Frontier Pioneer",tier:"prestige",outfit:"outfit_soldier_v7",weapon_hand:"weapon_rifle_v7",action:"shoot"},
iberia_coastal_inq:{label:"[Iberia] Coastal Inquisitor",tier:"prestige",outfit:"outfit_iberia_v7",weapon_hand:"weapon_sword_v7",action:"apex"},
aeg_abyssal_hunter:{label:"[Ægir] Abyssal Hunter",tier:"prestige",outfit:"outfit_iberia_v7",weapon_hand:"weapon_sword_v7",action:"apex"},
urs_emp_blade:{label:"[Ursus] Emperor's Blade",tier:"prestige",outfit:"outfit_ursus_coat_v7",weapon_hand:"weapon_sword_v7",action:"apex"},
leith_spire_musician:{label:"[Leithanien] Spire Caster",tier:"prestige",outfit:"outfit_leithanien_v7",weapon_hand:"weapon_staff_v7",action:"arts"},
};
const REGION_MAP={
rhodes_island:{label:"Rhodes Island",outfit:"outfit_rhodes_v7"},
victoria:{label:"Victoria",outfit:"outfit_victoria_trench_v7"},
kazimierz:{label:"Kazimierz",outfit:"outfit_kazimierz_v7"},
yan:{label:"Yan / Lungmen",outfit:"outfit_yan_coat_v7"},
lungmen:{label:"Lungmen",outfit:"outfit_yan_coat_v7"},
kjerag:{label:"Kjerag",outfit:"outfit_kjerag_parka_v7"},
laterano:{label:"Laterano",outfit:"outfit_laterano_poncho_v7"},
ursus:{label:"Ursus Empire",outfit:"outfit_ursus_coat_v7"},
columbia:{label:"Columbia",outfit:"outfit_medic_lab_v7"},
rhine_lab:{label:"Rhine Lab",outfit:"outfit_medic_lab_v7"},
iberia:{label:"Iberia",outfit:"outfit_iberia_v7"},
aegir:{label:"Ægir",outfit:"outfit_iberia_v7"},
sargon:{label:"Sargon",outfit:"outfit_sargon_v7"},
higashi:{label:"Higashi",outfit:"outfit_higashi_v7"},
siracusa:{label:"Siracusa",outfit:"outfit_siracusa_v7"},
leithanien:{label:"Leithanien",outfit:"outfit_leithanien_v7"},
rim_billiton:{label:"RIM Billiton",outfit:"outfit_engineer_v7"},
};
const TerraChibiAdapter={
RACE_MAP,
JOB_MAP,
REGION_MAP,
listRaces(){
return Object.entries(RACE_MAP).map(([id,v])=>({id,label:v.label}));
},
listJobs(){
return Object.entries(JOB_MAP).map(([id,v])=>({id,label:v.label,tier:v.tier}));
},
listRegions(){
return Object.entries(REGION_MAP).map(([id,v])=>({id,label:v.label}));
},
mapRace(raceId){
const k=norm(raceId);
const hit=RACE_MAP[k]||RACE_MAP.human;
return{
races_ears:hit.races_ears,
races_horns:hit.races_horns,
races_halos:hit.races_halos,
races_back:hit.races_back,
};
},
mapJob(jobId){
const k=norm(jobId);
return JOB_MAP[k]||JOB_MAP.rhodes_op;
},
mapRegion(regionId){
const k=norm(regionId);
return REGION_MAP[k]||REGION_MAP.rhodes_island;
},
mapHpState(hpPercent=100,forceClothesDamaged=false){
const hp=Number(hpPercent);
if(hp<25){
return{
hpState:"critical",
overlay:"overlay_critical_face_v7",
damage_overlay:"damage_critical_v7",
clothesDamaged:true,
};
}
if(hp<60){
return{
hpState:"wounded",
overlay:"overlay_plaster_v7",
damage_overlay:forceClothesDamaged?"damage_critical_v7":"damage_wounded_v7",
clothesDamaged:!!forceClothesDamaged,
};
}
return{
hpState:"healthy",
overlay:"none",
damage_overlay:forceClothesDamaged?"damage_wounded_v7":"none",
clothesDamaged:!!forceClothesDamaged,
};
},
fromGameCharacter(ch={}){
const raceParts=this.mapRace(ch.race);
const jobSpec=ch.job?this.mapJob(ch.job):null;
const regSpec=ch.region?this.mapRegion(ch.region):null;
const hpSpec=this.mapHpState(ch.hpPercent!==undefined?ch.hpPercent:100,ch.clothesDamaged);
const outfit=(ch.preferRegionOutfit&&regSpec)
?regSpec.outfit
:(jobSpec?jobSpec.outfit:(regSpec?regSpec.outfit:"outfit_rhodes_v7"));
const patch=Object.assign(
{},
raceParts,
hpSpec,
{
outfit,
weapon_hand:ch.weapon_hand||(jobSpec?jobSpec.weapon_hand:"none"),
weapon_back:ch.weapon_back||(jobSpec&&jobSpec.weapon_back?jobSpec.weapon_back:"none"),
}
);
if(ch.hairColor)patch.hairColor=ch.hairColor;
if(ch.eyeColor)patch.eyeColor=ch.eyeColor;
if(ch.skinTone)patch.skinTone=ch.skinTone;
return{patch,suggestedAction:jobSpec?jobSpec.action:"strike"};
},
};
global.TerraChibiAdapter=TerraChibiAdapter;
})(typeof window!=="undefined"?window:globalThis);
