(function(global){
"use strict";
const CLIPS={
sword_atk_1:{url:"assets/sfx/sword_atk_blade.mp3",vol:0.80},
sword_atk_2:{url:"assets/sfx/sword_atk_light.mp3",vol:0.80},
sword_atk_3:{url:"assets/sfx/sword_atk_katana.mp3",vol:0.82},
sword_atk_4:{url:"assets/sfx/sword_atk_double.mp3",vol:0.84},
sword_imp_1:{url:"assets/sfx/sword_imp_blade.mp3",vol:0.88},
sword_imp_2:{url:"assets/sfx/sword_imp_katana.mp3",vol:0.88},
sword_imp_3:{url:"assets/sfx/sword_imp_double.mp3",vol:0.88},
sword_imp_4:{url:"assets/sfx/sword_imp_heavy.mp3",vol:0.92},
sword_combo_1:{url:"assets/sfx/sword_combo_1.mp3",vol:0.90},
sword_combo_2:{url:"assets/sfx/sword_combo_2.mp3",vol:0.92},
sword_combo_3:{url:"assets/sfx/sword_combo_3.mp3",vol:0.96},
arccutting:{url:"assets/sfx/arccutting.mp3",vol:0.82},
bow_atk:{url:"assets/sfx/bow_atk.mp3",vol:0.84},
bow_imp:{url:"assets/sfx/bow_imp.mp3",vol:0.86},
blunt_atk:{url:"assets/sfx/blunt_atk.mp3",vol:0.86},
blunt_imp:{url:"assets/sfx/blunt_imp.mp3",vol:0.92},
pierce_atk:{url:"assets/sfx/pierce_atk.mp3",vol:0.84},
pierce_imp:{url:"assets/sfx/pierce_imp.mp3",vol:0.90},
shoot_start:{url:"assets/sfx/shoot_start.mp3",vol:0.78},
shoot_impact:{url:"assets/sfx/shoot_impact.mp3",vol:0.82},
arts_start:{url:"assets/sfx/arts_start.mp3",vol:0.76},
arts_impact:{url:"assets/sfx/arts_impact.mp3",vol:0.85},
guard:{url:"assets/sfx/guard.wav",vol:0.70},
dash:{url:"assets/sfx/dash.wav",vol:0.65},
hit:{url:"assets/sfx/hit.mp3",vol:0.88},
apex_start:{url:"assets/sfx/apex_start.mp3",vol:0.85},
apex_impact:{url:"assets/sfx/apex_impact.mp3",vol:0.95},
ui_tick:{url:"assets/sfx/ui_tick.wav",vol:0.45},
jump_set:{url:"assets/sfx/jump_set.wav",vol:0.55},
emote_star:{url:"assets/sfx/emote_star.wav",vol:0.58},
emote_alert:{url:"assets/sfx/emote_alert.wav",vol:0.52},
emote_charge:{url:"assets/sfx/emote_charge.wav",vol:0.65},
};
class PrtsSfxEngine{
constructor(){
this.ctx=null;
this.enabled=true;
this.masterVolume=0.72;
this.buffers=new Map();
this._loading=new Map();
this._slashIdx=0;
}
_ensureCtx(){
if(!this.enabled)return null;
const AC=global.AudioContext||global.webkitAudioContext;
if(!AC)return null;
if(!this.ctx)this.ctx=new AC();
if(this.ctx.state==="suspended")this.ctx.resume().catch(()=>{});
return this.ctx;
}
async _loadBuffer(key){
if(this.buffers.has(key))return this.buffers.get(key);
if(this._loading.has(key))return this._loading.get(key);
const spec=CLIPS[key];
const ctx=this._ensureCtx();
if(!spec||!ctx)return null;
const p=fetch(spec.url)
.then((r)=>(r.ok?r.arrayBuffer():null))
.then((ab)=>(ab?ctx.decodeAudioData(ab):null))
.then((buf)=>{
if(buf)this.buffers.set(key,buf);
this._loading.delete(key);
return buf;
})
.catch(()=>{
this._loading.delete(key);
return null;
});
this._loading.set(key,p);
return p;
}
preloadAll(){
if(!this._ensureCtx())return;
Object.keys(CLIPS).forEach((k)=>this._loadBuffer(k));
}
play(key,volMul=1.0,rate=1.0){
if(!this.enabled)return;
const ctx=this._ensureCtx();
if(!ctx)return;
const spec=CLIPS[key];
if(!spec)return;
const fire=(buf)=>{
if(!buf||!this.enabled)return;
const src=ctx.createBufferSource();
src.buffer=buf;
src.playbackRate.value=rate;
const gain=ctx.createGain();
gain.gain.value=this.masterVolume*(spec.vol||0.7)*volMul;
src.connect(gain);
gain.connect(ctx.destination);
src.start(0);
};
const cached=this.buffers.get(key);
if(cached){
fire(cached);
}else{
this._loadBuffer(key).then(fire);
}
}
playUiTick(){
this.play("ui_tick",0.8);
}
playJump(){
this.play("jump_set",0.85,1.05);
}
playEmote(type){
if(type==="trust"||type==="cheer")this.play("emote_star",1.0);
else if(type==="alert")this.play("emote_alert",0.9);
else if(type==="charge")this.play("emote_charge",0.95);
else if(type==="sleepy")this.play("ui_tick",0.5,0.75);
}
playActionStart(type,weaponId="none"){
if(this.buffers.size<4)this.preloadAll();
if(type==="strike"){
if(weaponId==="weapon_hammer_v7"||weaponId==="weapon_shield_v7"){
this.play("blunt_atk",1.0,0.96+Math.random()*0.08);
}else if(weaponId==="weapon_spear_v7"){
this.play("pierce_atk",1.0,0.96+Math.random()*0.08);
}else{
const atkPool=["sword_atk_1","sword_atk_2","sword_atk_3","sword_atk_4"];
const key=atkPool[this._slashIdx%atkPool.length];
this.play(key,1.0,0.98+(this._slashIdx%4)*0.025);
}
}else if(type==="combo"){
this.play(weaponId==="weapon_spear_v7"?"pierce_atk":"sword_atk_1",0.95,1.04);
}else if(type==="shoot"){
const k=weaponId==="weapon_crossbow_v7"?"bow_atk":"shoot_start";
this.play(k,1.0,0.96+Math.random()*0.08);
}else if(type==="arts")this.play("arts_start");
else if(type==="guard")this.play("guard");
else if(type==="dash")this.play("dash");
else if(type==="apex")this.play("apex_start");
}
playActionImpact(type,weaponId="none"){
if(type==="strike"){
if(weaponId==="weapon_hammer_v7"||weaponId==="weapon_shield_v7"){
this.play("blunt_imp",1.0,0.95+Math.random()*0.08);
}else if(weaponId==="weapon_spear_v7"){
this.play("pierce_imp",1.0,0.96+Math.random()*0.08);
}else{
const impPool=["sword_imp_1","sword_imp_2","sword_imp_3","sword_imp_4"];
const key=impPool[this._slashIdx%impPool.length];
this.play(key,1.0,0.98+(this._slashIdx%4)*0.025);
this._slashIdx=(this._slashIdx+1)%4;
}
}else if(type==="shoot"){
const k=weaponId==="weapon_crossbow_v7"?"bow_imp":"shoot_impact";
this.play(k,1.0,0.96+Math.random()*0.08);
}else if(type==="arts")this.play("arts_impact");
else if(type==="hit")this.play("hit");
else if(type==="apex"){
this.play("arccutting",0.82);
this.play("apex_impact",1.0);
}
}
playComboHit(step){
if(step===0){
this.play("sword_combo_1",1.0,1.0);
}else if(step===1){
this.play("sword_atk_2",0.85,1.06);
this.play("sword_combo_2",1.0,1.02);
}else{
this.play("sword_atk_4",0.9,1.02);
this.play("sword_combo_3",1.05,1.0);
}
}
}
global.PrtsSfx=new PrtsSfxEngine();
})(typeof window!=="undefined"?window:globalThis);
