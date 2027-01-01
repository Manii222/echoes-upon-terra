(function(global){
"use strict";
const imgCache=new Map();
const tintCache=new Map();
const CACHE_BUST="v921_wave2_pack";
function loadImage(src){
if(!src)return Promise.resolve(null);
if(imgCache.has(src))return imgCache.get(src);
const p=new Promise((resolve)=>{
const im=new Image();
im.onload=()=>resolve(im);
im.onerror=()=>resolve(null);
im.src=src+(src.includes("?")?"&":"?")+"cb="+CACHE_BUST;
});
imgCache.set(src,p);
return p;
}
function hexToRgb(hex){
const clean=(hex||"#FFFFFF").replace("#","");
const num=parseInt(clean,16);
return[(num>>16)&255,(num>>8)&255,num&255];
}
function rgbToHsl(r,g,b){
r/=255;g/=255;b/=255;
const max=Math.max(r,g,b),min=Math.min(r,g,b);
let h=0,s=0;
const l=(max+min)/2;
if(max!==min){
const d=max-min;
s=l>0.5?d/(2-max-min):d/(max+min);
switch(max){
case r:h=((g-b)/d+(g<b?6:0))/6;break;
case g:h=((b-r)/d+2)/6;break;
case b:h=((r-g)/d+4)/6;break;
}
}
return[h,s,l];
}
function hslToRgb(h,s,l){
if(s===0){
const v=Math.round(l*255);
return[v,v,v];
}
const hue2rgb=(p,q,t)=>{
if(t<0)t+=1;
if(t>1)t-=1;
if(t<1/6)return p+(q-p)*6*t;
if(t<1/2)return q;
if(t<2/3)return p+(q-p)*(2/3-t)*6;
return p;
};
const q=l<0.5?l*(1+s):l+s-l*s;
const p=2*l-q;
return[
Math.round(hue2rgb(p,q,h+1/3)*255),
Math.round(hue2rgb(p,q,h)*255),
Math.round(hue2rgb(p,q,h-1/3)*255),
];
}
function getTintedCanvas(img,hex,mode){
if(!img||!hex||hex==="#DEFAULT"||mode==="none")return img;
if(mode!=="eye"&&hex.toUpperCase()==="#FFFFFF")return img;
const key=`${img.src}|${hex}|${mode}`;
if(tintCache.has(key))return tintCache.get(key);
const c=document.createElement("canvas");
c.width=img.naturalWidth||img.width;
c.height=img.naturalHeight||img.height;
const ctx=c.getContext("2d");
ctx.drawImage(img,0,0);
const idata=ctx.getImageData(0,0,c.width,c.height);
const d=idata.data;
const[tr,tg,tb]=hexToRgb(hex);
if(mode==="outfit_skin"){
for(let i=0;i<d.length;i+=4){
if(d[i+3]<20)continue;
const r=d[i],g=d[i+1],b=d[i+2];
const lum=0.299*r+0.587*g+0.114*b;
if(lum<120)continue;
const isPeachSkin=(r>180&&g>130&&b>105&&(r-b)>=8&&(r-b)<=98&&r>=g&&g>=b-8);
if(!isPeachSkin)continue;
d[i]=Math.min(255,d[i]*(tr/255));
d[i+1]=Math.min(255,d[i+1]*(tg/255));
d[i+2]=Math.min(255,d[i+2]*(tb/255));
}
}else if(mode==="eye"){
const[th,ts]=rgbToHsl(tr,tg,tb);
for(let i=0;i<d.length;i+=4){
if(d[i+3]<20)continue;
const r=d[i],g=d[i+1],b=d[i+2];
const lum=0.299*r+0.587*g+0.114*b;
if(lum<42||lum>238)continue;
const[h,s,l]=rgbToHsl(r,g,b);
if(s<0.16)continue;
const isWarmMouth=(h<0.09||h>0.92)&&r>b+22&&l>0.45;
if(isWarmMouth)continue;
const newS=Math.min(1,s*(0.45+ts*0.75));
const[nr,ng,nb]=hslToRgb(th,newS,l);
d[i]=nr;d[i+1]=ng;d[i+2]=nb;
}
}else if(mode==="hair"){
const shR=Math.max(0,tr*0.74);
const shG=Math.max(0,tg*0.75);
const shB=Math.min(255,tb*0.79+Math.min(5,tb*0.04));
const hiR=Math.min(255,tr*0.78+56);
const hiG=Math.min(255,tg*0.78+56);
const hiB=Math.min(255,tb*0.78+60);
for(let i=0;i<d.length;i+=4){
if(d[i+3]===0)continue;
const lum=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
if(lum<65)continue;
if(lum<226){
if(lum<140){
const s=(lum-65)/(140-65);
d[i]=d[i]*(1-s)+shR*s;
d[i+1]=d[i+1]*(1-s)+shG*s;
d[i+2]=d[i+2]*(1-s)+shB*s;
}else{
const t=Math.min(1,(lum-140)/(226-140));
d[i]=shR+(tr-shR)*t;
d[i+1]=shG+(tg-shG)*t;
d[i+2]=shB+(tb-shB)*t;
}
}else{
const h=Math.min(1,(lum-226)/28);
d[i]=tr+(hiR-tr)*h;
d[i+1]=tg+(hiG-tg)*h;
d[i+2]=tb+(hiB-tb)*h;
}
}
}else{
for(let i=0;i<d.length;i+=4){
if(d[i+3]===0)continue;
const lum=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
if(lum<65)continue;
d[i]=Math.min(255,d[i]*(tr/255));
d[i+1]=Math.min(255,d[i+1]*(tg/255));
d[i+2]=Math.min(255,d[i+2]*(tb/255));
}
}
ctx.putImageData(idata,0,0);
tintCache.set(key,c);
return c;
}
function getMaskedSkinOutfit(img,maskImg,hex){
if(!img||!maskImg||!hex||hex.toUpperCase()==="#FFFFFF")return img;
const key=`maskskin|${img.src}|${hex}`;
if(tintCache.has(key))return tintCache.get(key);
const w=img.naturalWidth||img.width;
const h=img.naturalHeight||img.height;
const c=document.createElement("canvas");
c.width=w;c.height=h;
const ctx=c.getContext("2d");
ctx.drawImage(img,0,0);
const idata=ctx.getImageData(0,0,w,h);
const d=idata.data;
const mc=document.createElement("canvas");
mc.width=w;mc.height=h;
const mctx=mc.getContext("2d");
mctx.drawImage(maskImg,0,0,w,h);
const md=mctx.getImageData(0,0,w,h).data;
const[tr,tg,tb]=hexToRgb(hex);
for(let i=0;i<d.length;i+=4){
if(d[i+3]===0||md[i+3]<40)continue;
const lum=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
if(lum<65)continue;
const wgt=md[i+3]/255;
d[i]=d[i]*(1-wgt)+Math.min(255,d[i]*(tr/255))*wgt;
d[i+1]=d[i+1]*(1-wgt)+Math.min(255,d[i+1]*(tg/255))*wgt;
d[i+2]=d[i+2]*(1-wgt)+Math.min(255,d[i+2]*(tb/255))*wgt;
}
ctx.putImageData(idata,0,0);
tintCache.set(key,c);
return c;
}
function getCroppedRef(img){
if(!img)return null;
const key=`crop|${img.src}`;
if(tintCache.has(key))return tintCache.get(key);
const w=img.naturalWidth||img.width;
const h=img.naturalHeight||img.height;
const c=document.createElement("canvas");
c.width=w;c.height=h;
const ctx=c.getContext("2d");
ctx.drawImage(img,0,0);
const data=ctx.getImageData(0,0,w,h).data;
let minX=w,minY=h,maxX=0,maxY=0;
for(let y=0;y<h;y++){
for(let x=0;x<w;x++){
if(data[(y*w+x)*4+3]>20){
if(x<minX)minX=x;
if(x>maxX)maxX=x;
if(y<minY)minY=y;
if(y>maxY)maxY=y;
}
}
}
if(maxX<=minX||maxY<=minY)return img;
const out=document.createElement("canvas");
out.width=maxX-minX+1;
out.height=maxY-minY+1;
out.getContext("2d").drawImage(img,minX,minY,out.width,out.height,0,0,out.width,out.height);
tintCache.set(key,out);
return out;
}
function defaultAdjustments(){
return{
hair_front:{dx:0,dy:0,scale:1.0,rot:0},
hair_back:{dx:0,dy:0,scale:1.0,rot:0},
hands:{dx:0,dy:0,scale:1.0,rot:0},
races_ears:{dx:0,dy:0,scale:1.0,rot:0},
races_horns:{dx:0,dy:0,scale:1.0,rot:0},
races_halos:{dx:0,dy:0,scale:1.0,rot:0},
races_back:{dx:0,dy:0,scale:1.0,rot:0},
weapon_hand:{dx:0,dy:0,scale:1.0,rot:0},
weapon_back:{dx:0,dy:0,scale:1.0,rot:0},
};
}
class ChibiRigEngine{
constructor(canvas,manifest){
this.canvas=canvas;
this.ctx=canvas.getContext("2d");
this.manifest=manifest;
this.state={
head:"head_v7",
outfit:"outfit_rhodes_v7",
hands:"hand_classic_v7",
expression:"expr_graphic_v7",
overlay:"none",
damage_overlay:"none",
hair_front:"hf_base_v7",
hair_back:"hb_base_v7",
races_ears:"none",
races_horns:"none",
races_halos:"none",
races_back:"none",
weapon_hand:"none",
weapon_back:"none",
hairColor:"#FFFFFF",
eyeColor:"#DEFAULT",
skinTone:"#FFFFFF",
pose:"idle",
hpState:"healthy",
clothesDamaged:false,
autoBlink:true,
flipX:false,
animate:true,
compareRef:"saria",
adjustments:defaultAdjustments(),
};
this.loaded={};
this.exprMap={};
this.damagedOutfitImg=null;
this.refImg=null;
this.t=0;
this.jumpT=0;
this._nextBlinkAt=3.0;
this._blinkProgress=0;
this._raf=null;
this.emote=null;
this.action=null;
this.particles=[];
this.popups=[];
this.shake={mag:0,x:0,y:0};
this.stageFlash={alpha:0,color:"#FFFFFF"};
this.drag={
active:false,
pointerId:null,
offsetX:0,
offsetY:0,
velX:0,
startX:0,
startY:0,
moved:false,
dropBounce:0,
};
this._bindPointerEvents();
}
_canvasCoords(ev){
const rect=this.canvas.getBoundingClientRect();
return{
x:((ev.clientX-rect.left)/rect.width)*this.canvas.width,
y:((ev.clientY-rect.top)/rect.height)*this.canvas.height,
};
}
_bindPointerEvents(){
const c=this.canvas;
c.style.touchAction="none";
c.addEventListener("pointerdown",(ev)=>{
const pt=this._canvasCoords(ev);
const hasRef=!!(this.refImg&&this.refImg.img);
const ocX=(hasRef?c.width*0.34:c.width*0.5)+this.drag.offsetX;
const footY=c.height-72+this.drag.offsetY;
if(Math.abs(pt.x-ocX)<=130&&pt.y>=footY-390&&pt.y<=footY+30){
c.setPointerCapture(ev.pointerId);
this.drag.active=true;
this.drag.pointerId=ev.pointerId;
this.drag.startX=pt.x;
this.drag.startY=pt.y;
this.drag.moved=false;
this.drag.velX=0;
this._dragPrevX=pt.x;
this._dragBaseOffX=this.drag.offsetX;
this._dragBaseOffY=this.drag.offsetY;
}
});
c.addEventListener("pointermove",(ev)=>{
if(!this.drag.active||ev.pointerId!==this.drag.pointerId)return;
const pt=this._canvasCoords(ev);
const dx=pt.x-this.drag.startX;
const dy=pt.y-this.drag.startY;
if(Math.hypot(dx,dy)>8)this.drag.moved=true;
if(this.drag.moved){
this.drag.velX=(pt.x-this._dragPrevX)*0.65;
this._dragPrevX=pt.x;
this.drag.offsetX=Math.max(-220,Math.min(220,this._dragBaseOffX+dx));
this.drag.offsetY=Math.max(-220,Math.min(20,this._dragBaseOffY+dy));
}
});
const release=(ev)=>{
if(!this.drag.active||ev.pointerId!==this.drag.pointerId)return;
this.drag.active=false;
this.drag.pointerId=null;
if(!this.drag.moved){
this.triggerEmote("trust");
this.triggerJump();
}else{
this.drag.dropBounce=1.0;
}
};
c.addEventListener("pointerup",release);
c.addEventListener("pointercancel",release);
}
resetAdjustments(){
this.state.adjustments=defaultAdjustments();
}
applyState(incoming){
if(!incoming||typeof incoming!=="object")return;
const baseAdj=defaultAdjustments();
if(incoming.adjustments){
for(const k of Object.keys(baseAdj)){
if(incoming.adjustments[k]){
baseAdj[k]={
dx:Number(incoming.adjustments[k].dx)||0,
dy:Number(incoming.adjustments[k].dy)||0,
scale:Number(incoming.adjustments[k].scale)||1.0,
rot:Number(incoming.adjustments[k].rot)||0,
};
}
}
}
Object.assign(this.state,incoming,{adjustments:baseAdj});
}
async syncAssets(){
const tasks=[];
for(const slot of this.manifest.layerOrder){
const list=this.manifest.slots[slot]||[];
const picked=list.find((x)=>x.id===this.state[slot])||list[0];
if(!picked||!picked.file){
this.loaded[slot]=null;
continue;
}
tasks.push(
Promise.all([
loadImage(picked.file),
picked.skinMask?loadImage(picked.skinMask):Promise.resolve(null),
]).then(([im,sm])=>{
this.loaded[slot]={
img:im,
skinMaskImg:sm,
tint:picked.tint||"none",
footY:picked.footY||877,
crownY:picked.crownY||198,
rigVer:picked.rigVer||6,
hasBakedHands:!!picked.hasBakedHands,
};
})
);
if(slot==="outfit"){
if(picked.damagedFile){
tasks.push(loadImage(picked.damagedFile).then((im)=>{this.damagedOutfitImg=im;}));
}else{
this.damagedOutfitImg=null;
}
}
}
for(const ex of(this.manifest.slots.expression||[])){
if(ex.file){
tasks.push(
loadImage(ex.file).then((im)=>{
this.exprMap[ex.id]={img:im,tint:ex.tint||"none"};
})
);
}
}
const refObj=(this.manifest.officialRefs||[]).find((r)=>r.id===this.state.compareRef);
if(refObj&&refObj.file){
tasks.push(
loadImage(refObj.file).then((im)=>{
this.refImg={img:im,scale:refObj.scale||1.05,label:refObj.label};
})
);
}else{
this.refImg=null;
}
await Promise.all(tasks);
}
triggerJump(){
this.jumpT=1.0;
if(global.PrtsSfx)global.PrtsSfx.playJump();
}
triggerEmote(type){
const durations={trust:2.2,cheer:2.4,alert:1.8,sleepy:3.2,charge:2.4};
this.emote={type,elapsed:0,duration:durations[type]||2.0};
if(type==="alert")this.jumpT=0.85;
if(global.PrtsSfx)global.PrtsSfx.playEmote(type);
}
triggerCombatAction(type){
const durations={
strike:0.65,
combo:0.92,
shoot:0.60,
arts:1.15,
guard:1.10,
dash:0.55,
hit:0.65,
apex:1.45,
};
this.action={type,elapsed:0,duration:durations[type]||0.85,impactFired:false,comboHits:0};
if(global.PrtsSfx)global.PrtsSfx.playActionStart(type,this.state.weapon_hand);
if(type==="hit"){
this._spawnActionBurst("hit");
}else if(type==="guard"){
this._spawnActionBurst("guard");
}else if(type==="dash"){
this._spawnActionBurst("dash");
}
}
_getOcAnchor(){
const w=this.canvas.width,h=this.canvas.height;
const hasRef=!!(this.refImg&&this.refImg.img);
const cx=(hasRef?w*0.34:w*0.5)+this.drag.offsetX;
const footY=h-72+this.drag.offsetY;
const dir=this.state.flipX?-1:1;
return{cx,footY,dir};
}
_spawnComboHit(step){
const{cx,footY,dir}=this._getOcAnchor();
if(global.PrtsSfx)global.PrtsSfx.playComboHit(step);
const isFinisher=step===2;
this.shake.mag=Math.max(this.shake.mag,isFinisher?13:7);
this.stageFlash={alpha:isFinisher?0.18:0.10,color:isFinisher?"#FDE047":"#7DE2FF"};
const count=isFinisher?18:10;
for(let i=0;i<count;i++){
const ang=-1.1+Math.random()*2.2;
const spd=160+Math.random()*(isFinisher?360:250);
this.particles.push({
x:cx+dir*(78+step*10),y:footY-125+(Math.random()-0.5)*48,
vx:Math.cos(ang)*spd*dir,vy:Math.sin(ang)*spd-50,
size:3+Math.random()*(isFinisher?5:3.5),
color:isFinisher?(i%2?"#FDE047":"#FFFFFF"):(i%2?"#38BDF8":"#FFFFFF"),
alpha:1,life:0,maxLife:0.28+Math.random()*0.22,
shape:"spark",rot:ang,vrot:0,grav:380
});
}
const dmg=isFinisher?(680+Math.floor(Math.random()*140)):(260+step*55+Math.floor(Math.random()*60));
this.popups.push({
x:cx+dir*(95+step*26),y:footY-(165+step*24),vy:-95,
text:`-${dmg}`,sub:isFinisher?"★ FINISH!":"",
color:isFinisher?"#FDE047":"#7DE2FF",
life:0,maxLife:isFinisher?1.05:0.78,scale:isFinisher?1.2:0.96
});
}
_spawnActionBurst(type){
const{cx,footY,dir}=this._getOcAnchor();
const pushP=(p)=>this.particles.push(p);
if(global.PrtsSfx)global.PrtsSfx.playActionImpact(type,this.state.weapon_hand);
if(type==="strike"){
this.shake.mag=Math.max(this.shake.mag,9);
this.stageFlash={alpha:0.16,color:"#7DE2FF"};
for(let i=0;i<16;i++){
const ang=-0.9+Math.random()*1.8;
const spd=180+Math.random()*340;
pushP({
x:cx+dir*75,y:footY-125+(Math.random()-0.5)*40,
vx:Math.cos(ang)*spd*dir,vy:Math.sin(ang)*spd-60,
size:3+Math.random()*4.5,color:i%3===0?"#FFFFFF":"#38BDF8",
alpha:1,life:0,maxLife:0.32+Math.random()*0.25,
shape:"spark",rot:ang,vrot:0,grav:420
});
}
for(let i=0;i<6;i++){
pushP({
x:cx-dir*10+(Math.random()-0.5)*30,y:footY-6,
vx:-dir*(40+Math.random()*90),vy:-20-Math.random()*45,
size:7+Math.random()*8,color:"#94A3B8",
alpha:0.5,life:0,maxLife:0.4+Math.random()*0.2,
shape:"dust",rot:0,vrot:0,grav:-10
});
}
const dmg=380+Math.floor(Math.random()*95);
this.popups.push({x:cx+dir*110,y:footY-175,vy:-95,text:`-${dmg}`,sub:"",color:"#7DE2FF",life:0,maxLife:0.95,scale:1.0});
}else if(type==="shoot"){
this.shake.mag=Math.max(this.shake.mag,6);
this.stageFlash={alpha:0.14,color:"#FDE047"};
pushP({
x:cx+dir*32,y:footY-132,
vx:-dir*(80+Math.random()*55),vy:-190-Math.random()*60,
size:5,color:"#FACC15",alpha:1,life:0,maxLife:0.72,
shape:"shell",rot:0,vrot:dir*18,grav:680
});
for(let i=0;i<12;i++){
const spread=(Math.random()-0.5)*0.45;
const spd=280+Math.random()*380;
pushP({
x:cx+dir*68,y:footY-130,
vx:Math.cos(spread)*spd*dir,vy:Math.sin(spread)*spd,
size:2.5+Math.random()*3.5,color:i%2?"#FEF08A":"#FB923C",
alpha:1,life:0,maxLife:0.24+Math.random()*0.18,
shape:"spark",rot:spread,vrot:0,grav:120
});
}
const dmg=310+Math.floor(Math.random()*85);
this.popups.push({x:cx+dir*145,y:footY-165,vy:-85,text:`-${dmg}`,sub:"",color:"#FDE047",life:0,maxLife:0.9,scale:1.0});
}else if(type==="arts"){
this.shake.mag=Math.max(this.shake.mag,8);
this.stageFlash={alpha:0.18,color:"#C084FC"};
for(let i=0;i<18;i++){
const ang=(i/18)*Math.PI*2;
const spd=90+Math.random()*190;
pushP({
x:cx,y:footY-125,
vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-65,
size:5+Math.random()*5,color:i%2?"#38BDF8":"#C084FC",
alpha:1,life:0,maxLife:0.55+Math.random()*0.35,
shape:"diamond",rot:Math.random()*Math.PI,vrot:6,grav:-60
});
}
const dmg=820+Math.floor(Math.random()*160);
this.popups.push({x:cx+dir*95,y:footY-210,vy:-80,text:`-${dmg}`,sub:"ARTS",color:"#C084FC",life:0,maxLife:1.05,scale:1.12});
}else if(type==="guard"){
for(let i=0;i<10;i++){
const ang=-1.2+Math.random()*2.4;
pushP({
x:cx+dir*68,y:footY-125+(Math.random()-0.5)*90,
vx:dir*(40+Math.random()*70),vy:-25-Math.random()*45,
size:5+Math.random()*4,color:"#7DE2FF",
alpha:0.9,life:0,maxLife:0.45+Math.random()*0.2,
shape:"diamond",rot:0,vrot:4,grav:-30
});
}
this.popups.push({x:cx+dir*62,y:footY-210,vy:-55,text:"GUARD",sub:"",color:"#38BDF8",life:0,maxLife:0.85,scale:0.95});
}else if(type==="dash"){
for(let i=0;i<10;i++){
pushP({
x:cx+(Math.random()-0.5)*40,y:footY-10-Math.random()*90,
vx:-dir*(140+Math.random()*200),vy:-15-Math.random()*30,
size:6+Math.random()*7,color:i%2?"#38BDF8":"#94A3B8",
alpha:0.65,life:0,maxLife:0.35+Math.random()*0.2,
shape:i%2?"spark":"dust",rot:0,vrot:0,grav:0
});
}
}else if(type==="hit"){
this.shake.mag=Math.max(this.shake.mag,15);
this.stageFlash={alpha:0.26,color:"#FF4D5A"};
for(let i=0;i<18;i++){
const ang=Math.random()*Math.PI*2;
const spd=140+Math.random()*290;
pushP({
x:cx,y:footY-135,
vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-40,
size:3.5+Math.random()*5,color:i%3===0?"#FFFFFF":"#FF5A67",
alpha:1,life:0,maxLife:0.35+Math.random()*0.25,
shape:i%2?"spark":"diamond",rot:ang,vrot:10,grav:380
});
}
const isCrit=Math.random()>0.55;
const dmg=isCrit?(620+Math.floor(Math.random()*190)):(290+Math.floor(Math.random()*120));
this.popups.push({
x:cx-dir*18,y:footY-225,vy:-110,
text:`-${dmg}`,sub:isCrit?"CRITICAL HIT!":"DAMAGE",
color:isCrit?"#FF4D5A":"#FF7A85",life:0,maxLife:1.05,scale:isCrit?1.25:1.05
});
}else if(type==="apex"){
this.shake.mag=Math.max(this.shake.mag,18);
this.stageFlash={alpha:0.16,color:"#FDE047"};
for(let i=0;i<28;i++){
const ang=(i/28)*Math.PI*2;
const spd=120+Math.random()*340;
pushP({
x:cx,y:footY-120,
vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-110,
size:5+Math.random()*6.5,color:i%3===0?"#FFFFFF":(i%3===1?"#FDE047":"#38BDF8"),
alpha:1,life:0,maxLife:0.65+Math.random()*0.45,
shape:i%2?"diamond":"spark",rot:Math.random()*Math.PI,vrot:9,grav:120
});
}
const dmg=2280+Math.floor(Math.random()*420);
this.popups.push({
x:cx+dir*75,y:footY-255,vy:-85,
text:`-${dmg.toLocaleString()}`,sub:"★ CRITICAL",
color:"#FDE047",life:0,maxLife:1.25,scale:1.32
});
}
}
start(){
const loop=(ts)=>{
const prevT=this.t;
this.t=ts*0.001;
const dt=prevT?Math.min(0.05,this.t-prevT):0.016;
if(this.jumpT>0)this.jumpT=Math.max(0,this.jumpT-dt*2.7);
if(!this.drag.active){
this.drag.offsetX*=Math.pow(0.002,dt);
this.drag.offsetY*=Math.pow(0.0008,dt);
this.drag.velX*=Math.pow(0.01,dt);
if(Math.abs(this.drag.offsetX)<0.5)this.drag.offsetX=0;
if(Math.abs(this.drag.offsetY)<0.5)this.drag.offsetY=0;
if(this.drag.dropBounce>0)this.drag.dropBounce=Math.max(0,this.drag.dropBounce-dt*3.0);
}
if(this.emote){
this.emote.elapsed+=dt;
if(this.emote.elapsed>=this.emote.duration)this.emote=null;
}
if(this.action){
this.action.elapsed+=dt;
const p=this.action.elapsed/this.action.duration;
if(this.action.type==="combo"){
const marks=[0.16,0.42,0.68];
while(this.action.comboHits<marks.length&&p>=marks[this.action.comboHits]){
this._spawnComboHit(this.action.comboHits);
this.action.comboHits++;
}
}
const impactAt=this.action.type==="apex"?0.42:this.action.type==="arts"?0.36:0.24;
if(!this.action.impactFired&&p>=impactAt&&["strike","shoot","arts","apex"].includes(this.action.type)){
this.action.impactFired=true;
this._spawnActionBurst(this.action.type);
}
if(this.action.elapsed>=this.action.duration)this.action=null;
}
for(let i=this.particles.length-1;i>=0;i--){
const pt=this.particles[i];
pt.life+=dt;
if(pt.life>=pt.maxLife){this.particles.splice(i,1);continue;}
pt.vy+=pt.grav*dt;
pt.x+=pt.vx*dt;
pt.y+=pt.vy*dt;
pt.rot+=pt.vrot*dt;
}
for(let i=this.popups.length-1;i>=0;i--){
const pop=this.popups[i];
pop.life+=dt;
if(pop.life>=pop.maxLife){this.popups.splice(i,1);continue;}
pop.y+=pop.vy*dt;
pop.vy*=Math.pow(0.08,dt);
}
if(this.shake.mag>0.15){
this.shake.mag*=Math.pow(0.0012,dt);
this.shake.x=(Math.random()-0.5)*2*this.shake.mag;
this.shake.y=(Math.random()-0.5)*2*this.shake.mag;
}else{
this.shake.mag=0;this.shake.x=0;this.shake.y=0;
}
if(this.stageFlash.alpha>0.005){
this.stageFlash.alpha*=Math.pow(0.001,dt);
}else{
this.stageFlash.alpha=0;
}
if(this.state.animate&&this.state.autoBlink){
if(this._blinkProgress>0){
this._blinkProgress=Math.max(0,this._blinkProgress-dt/0.14);
}else if(this.t>=this._nextBlinkAt){
this._blinkProgress=1.0;
this._nextBlinkAt=this.t+2.6+Math.random()*2.8;
}
}else{
this._blinkProgress=0;
}
this.render();
this._raf=requestAnimationFrame(loop);
};
this._raf=requestAnimationFrame(loop);
}
_resolveExpressionOverride(){
if(this.action){
if(this.action.type==="hit"&&this.exprMap.expr_surprised)return this.exprMap.expr_surprised;
if(["strike","combo","shoot","arts","guard","apex"].includes(this.action.type)&&this.exprMap.expr_serious){
return this.exprMap.expr_serious;
}
}
if(this.emote){
if((this.emote.type==="trust"||this.emote.type==="cheer")&&this.exprMap.expr_smile){
return this.exprMap.expr_smile;
}
if(this.emote.type==="alert"&&this.exprMap.expr_surprised)return this.exprMap.expr_surprised;
if(this.emote.type==="sleepy"&&this.exprMap.expr_blink)return this.exprMap.expr_blink;
if(this.emote.type==="charge"&&this.exprMap.expr_serious)return this.exprMap.expr_serious;
}
if(this.state.hpState==="critical"&&this.exprMap.expr_serious){
return this.exprMap.expr_serious;
}
return null;
}
_drawHeadDamage(ctx,hpState,pivX=548,pivY=440,isV6=true){
if(hpState!=="critical")return;
ctx.save();
ctx.translate(-pivX,-pivY);
const pulse=0.55+0.45*Math.sin(this.t*6.5);
ctx.fillStyle=`rgba(110, 220, 255, ${0.88*pulse})`;
ctx.strokeStyle="#251F1E";
ctx.lineWidth=3;
ctx.beginPath();
ctx.moveTo(474,304);
ctx.quadraticCurveTo(486,329,474,337);
ctx.quadraticCurveTo(462,329,474,304);
ctx.fill();
ctx.stroke();
ctx.restore();
}
_drawBodyDamage(ctx,ox,oy,hpState,clothesDamaged){
return;
}
_drawCombatVfx(ctx,cx,footY,scale,dir){
if(!this.action)return;
const{type,elapsed,duration}=this.action;
const p=Math.min(1,elapsed/duration);
ctx.save();
ctx.translate(cx,footY);
ctx.scale(dir*scale,scale);
ctx.globalCompositeOperation="lighter";
if(type==="combo"){
const drawSlash=(sp,flipY,radOut,radIn,colMain,colCore)=>{
if(sp<=0||sp>=1)return;
const alpha=Math.pow(1-sp,0.8);
ctx.save();
if(flipY){ctx.translate(0,-275);ctx.scale(1,-1);ctx.translate(0,275);}
const sweep=-1.45+sp*0.75;
const drawArc=(ro,ri,a0,a1,fill)=>{
ctx.fillStyle=fill;
ctx.beginPath();
const steps=18;
for(let i=0;i<=steps;i++){
const t=i/steps,a=a0+(a1-a0)*t;
const px=115+Math.cos(a)*ro,py=-275+Math.sin(a)*ro;
if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
for(let i=steps;i>=0;i--){
const t=i/steps,a=a0+(a1-a0)*t;
const r=ro-(ro-ri)*Math.sin(t*Math.PI);
ctx.lineTo(115+Math.cos(a)*r,-275+Math.sin(a)*r);
}
ctx.closePath();ctx.fill();
};
drawArc(radOut,radIn,sweep,sweep+2.05,`rgba(${colMain}, ${alpha*0.65})`);
drawArc(radOut-10,radOut-26,sweep+0.2,sweep+1.85,`rgba(${colCore}, ${alpha})`);
ctx.restore();
};
drawSlash((p-0.14)/0.34,false,245,175,"56, 189, 248","255, 255, 255");
drawSlash((p-0.40)/0.34,true,255,180,"147, 197, 253","255, 255, 255");
drawSlash((p-0.66)/0.34,false,290,190,"253, 224, 71","255, 255, 255");
}else if(type==="strike"){
if(p<0.26){
const gp=p/0.26;
const ga=Math.sin(gp*Math.PI);
ctx.fillStyle=`rgba(180, 240, 255, ${ga*0.95})`;
ctx.beginPath();
const r1=36*ga,r2=8*ga;
for(let i=0;i<8;i++){
const a=(i*Math.PI)/4;
const r=i%2===0?r1:r2;
const px=-40+Math.cos(a)*r,py=-290+Math.sin(a)*r;
if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();
}else{
const sp=Math.min(1,(p-0.22)/0.72);
const alpha=Math.pow(1-sp,0.75);
const drawCrescent=(radOuter,radInner,aStart,aEnd,fill)=>{
ctx.fillStyle=fill;
ctx.beginPath();
const steps=22;
for(let i=0;i<=steps;i++){
const t=i/steps;
const a=aStart+(aEnd-aStart)*t;
const px=110+Math.cos(a)*radOuter,py=-275+Math.sin(a)*radOuter;
if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
for(let i=steps;i>=0;i--){
const t=i/steps;
const a=aStart+(aEnd-aStart)*t;
const taper=Math.sin(t*Math.PI);
const r=radOuter-(radOuter-radInner)*taper;
ctx.lineTo(110+Math.cos(a)*r,-275+Math.sin(a)*r);
}
ctx.closePath();ctx.fill();
};
const sweep=-1.45+sp*0.65;
drawCrescent(268,178,sweep,sweep+2.15,`rgba(56, 189, 248, ${alpha*0.55})`);
drawCrescent(254,212,sweep+0.14,sweep+2.02,`rgba(147, 232, 255, ${alpha*0.88})`);
drawCrescent(248,232,sweep+0.28,sweep+1.88,`rgba(255, 255, 255, ${alpha})`);
ctx.strokeStyle=`rgba(125, 226, 255, ${alpha*0.7})`;
ctx.lineWidth=4;
ctx.beginPath();
ctx.arc(110,-275,290+sp*28,sweep+0.2,sweep+1.75);
ctx.stroke();
if(sp<0.45){
const fa=1-sp/0.45;
ctx.fillStyle=`rgba(255, 255, 255, ${fa})`;
ctx.beginPath();
ctx.ellipse(315,-245,78*fa,10*fa,-0.35,0,Math.PI*2);
ctx.ellipse(315,-245,10*fa,62*fa,-0.35,0,Math.PI*2);
ctx.fill();
}
}
}else if(type==="shoot"){
if(p<0.24){
const rp=p/0.24;
ctx.strokeStyle=`rgba(253, 224, 71, ${rp*0.9})`;
ctx.lineWidth=4;
const rr=58-rp*24;
ctx.beginPath();ctx.arc(210,-285,rr,0,Math.PI*2);ctx.stroke();
ctx.beginPath();
ctx.moveTo(210-rr-12,-285);ctx.lineTo(210-rr+8,-285);
ctx.moveTo(210+rr-8,-285);ctx.lineTo(210+rr+12,-285);
ctx.stroke();
}else{
const sp=Math.min(1,(p-0.22)/0.72);
const alpha=Math.pow(1-sp,0.9);
if(sp<0.4){
const fa=1-sp/0.4;
ctx.fillStyle=`rgba(255, 232, 120, ${fa*0.95})`;
ctx.beginPath();
for(let i=0;i<10;i++){
const a=(i*Math.PI)/5;
const r=i%2===0?(78*fa):(22*fa);
const px=165+Math.cos(a)*r,py=-285+Math.sin(a)*r;
if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();
}
ctx.save();
ctx.translate(185+sp*42,-285);
ctx.scale(0.32,1.0);
ctx.strokeStyle=`rgba(255, 220, 120, ${alpha*0.85})`;
ctx.lineWidth=8*alpha;
ctx.beginPath();ctx.arc(0,0,26+sp*78,0,Math.PI*2);ctx.stroke();
ctx.restore();
const xStart=172+sp*110;
const xEnd=172+Math.min(680,220+sp*620);
ctx.strokeStyle=`rgba(251, 146, 60, ${alpha*0.6})`;
ctx.lineWidth=22*alpha;
ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(xStart,-285);ctx.lineTo(xEnd,-285);ctx.stroke();
ctx.strokeStyle=`rgba(255, 255, 255, ${alpha})`;
ctx.lineWidth=7*alpha;
ctx.beginPath();ctx.moveTo(xStart+10,-285);ctx.lineTo(xEnd,-285);ctx.stroke();
}
}else if(type==="arts"||type==="apex"){
const isApex=type==="apex";
const alpha=p<0.15?p/0.15:(p>0.82?(1-p)/0.18:1);
const colMain=isApex?"253, 224, 71":"56, 189, 248";
const colAccent=isApex?"56, 189, 248":"192, 132, 252";
const R=isApex?310:235;
ctx.save();
ctx.translate(0,-10);
ctx.scale(1,0.27);
ctx.save();
ctx.rotate(this.t*3.4);
ctx.strokeStyle=`rgba(${colMain}, ${alpha*0.92})`;
ctx.lineWidth=isApex?12:9;
for(let i=0;i<6;i++){
const a0=(i*Math.PI)/3;
ctx.beginPath();ctx.arc(0,0,R,a0,a0+0.72);ctx.stroke();
}
ctx.lineWidth=4;
for(let i=0;i<18;i++){
const a=(i/18)*Math.PI*2;
ctx.beginPath();
ctx.moveTo(Math.cos(a)*(R-22),Math.sin(a)*(R-22));
ctx.lineTo(Math.cos(a)*(R-6),Math.sin(a)*(R-6));
ctx.stroke();
}
ctx.restore();
ctx.save();
ctx.rotate(-this.t*5.2);
ctx.strokeStyle=`rgba(${colAccent}, ${alpha*0.9})`;
ctx.lineWidth=7;
const rIn=R*0.68;
ctx.beginPath();
for(let i=0;i<6;i++){
const a=(i*Math.PI)/3;
const px=Math.cos(a)*rIn,py=Math.sin(a)*rIn;
if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.stroke();
ctx.beginPath();
ctx.moveTo(0,-rIn);ctx.lineTo(rIn,0);ctx.lineTo(0,rIn);ctx.lineTo(-rIn,0);ctx.closePath();
ctx.stroke();
ctx.restore();
ctx.restore();
const climax=isApex?0.40:0.34;
if(p>=climax){
const bp=Math.min(1,(p-climax)/(1-climax));
const ba=Math.pow(1-bp,0.85);
const beamW=(isApex?220:120)*(1-bp*0.45);
const grad=ctx.createLinearGradient(-beamW,0,beamW,0);
grad.addColorStop(0,`rgba(${colAccent}, 0)`);
grad.addColorStop(0.28,`rgba(${colMain}, ${ba*0.52})`);
grad.addColorStop(0.5,`rgba(255, 255, 255, ${ba*0.92})`);
grad.addColorStop(0.72,`rgba(${colMain}, ${ba*0.52})`);
grad.addColorStop(1,`rgba(${colAccent}, 0)`);
ctx.fillStyle=grad;
ctx.fillRect(-beamW,-920,beamW*2,920);
ctx.save();
ctx.translate(0,-10);
ctx.scale(1,0.27);
ctx.strokeStyle=`rgba(255, 255, 255, ${ba*0.9})`;
ctx.lineWidth=14*ba;
ctx.beginPath();ctx.arc(0,0,R*(0.4+bp*1.35),0,Math.PI*2);ctx.stroke();
ctx.restore();
}
}else if(type==="guard"){
const alpha=p<0.15?p/0.15:(p>0.78?(1-p)/0.22:1);
const expand=Math.min(1,p*4.5);
ctx.save();
ctx.translate(168,-285);
ctx.scale(0.85+0.15*expand,0.85+0.15*expand);
const drawHex=(hx,hy,rx,ry,fillA,strokeA,lw)=>{
ctx.beginPath();
for(let i=0;i<6;i++){
const a=(i*Math.PI)/3-Math.PI/6;
const px=hx+Math.cos(a)*rx,py=hy+Math.sin(a)*ry;
if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();
if(fillA>0){ctx.fillStyle=`rgba(56, 189, 248, ${alpha*fillA})`;ctx.fill();}
ctx.strokeStyle=`rgba(147, 232, 255, ${alpha*strokeA})`;
ctx.lineWidth=lw;
ctx.stroke();
};
drawHex(0,0,128,165,0.22,0.95,9);
drawHex(0,0,96,124,0.12,0.65,4);
drawHex(0,-64,48,56,0.15,0.5,3);
drawHex(0,64,48,56,0.15,0.5,3);
const scanY=-140+((p*2.2)%1)*280;
ctx.fillStyle=`rgba(255, 255, 255, ${alpha*0.55})`;
ctx.fillRect(-95,scanY,190,8);
ctx.restore();
}else if(type==="dash"){
const alpha=Math.sin(p*Math.PI);
ctx.strokeStyle=`rgba(125, 226, 255, ${alpha*0.85})`;
ctx.lineWidth=6;
for(let i=0;i<5;i++){
const ly=-90-i*82;
const lx=-60-i*35-p*180;
ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx-180,ly);ctx.stroke();
}
}else if(type==="hit"){
const alpha=Math.pow(1-p,0.8);
ctx.fillStyle=`rgba(255, 75, 90, ${alpha*0.9})`;
ctx.beginPath();
ctx.ellipse(0,-305,190*(0.4+p*0.9),18*alpha,-0.55,0,Math.PI*2);
ctx.ellipse(0,-305,165*(0.4+p*0.9),14*alpha,0.55,0,Math.PI*2);
ctx.fill();
ctx.fillStyle=`rgba(255, 255, 255, ${alpha})`;
ctx.beginPath();
ctx.ellipse(0,-305,145*(0.4+p*0.8),7*alpha,-0.55,0,Math.PI*2);
ctx.fill();
ctx.strokeStyle=`rgba(255, 110, 120, ${alpha*0.85})`;
ctx.lineWidth=10*alpha;
ctx.beginPath();ctx.arc(0,-305,45+p*195,0,Math.PI*2);ctx.stroke();
}
ctx.restore();
}
_drawParticlesAndPopups(ctx){
if(this.particles.length){
ctx.save();
for(const pt of this.particles){
const t=pt.life/pt.maxLife;
const a=pt.alpha*(1-t);
ctx.save();
ctx.globalAlpha=Math.max(0,a);
ctx.globalCompositeOperation=pt.shape==="dust"?"source-over":"lighter";
ctx.translate(pt.x,pt.y);
ctx.rotate(pt.rot);
ctx.fillStyle=pt.color;
if(pt.shape==="spark"){
ctx.beginPath();
ctx.ellipse(0,0,pt.size*2.6,pt.size*0.55,0,0,Math.PI*2);
ctx.fill();
}else if(pt.shape==="diamond"){
const s=pt.size*(1-t*0.3);
ctx.beginPath();
ctx.moveTo(0,-s*1.4);ctx.lineTo(s,0);ctx.lineTo(0,s*1.4);ctx.lineTo(-s,0);
ctx.closePath();ctx.fill();
}else if(pt.shape==="shell"){
ctx.fillRect(-pt.size*0.9,-pt.size*0.45,pt.size*1.8,pt.size*0.9);
}else{
ctx.beginPath();ctx.arc(0,0,pt.size*(0.8+t*0.9),0,Math.PI*2);ctx.fill();
}
ctx.restore();
}
ctx.restore();
}
if(this.popups.length){
ctx.save();
ctx.textAlign="center";
for(const pop of this.popups){
const t=pop.life/pop.maxLife;
const alpha=t<0.12?t/0.12:(t>0.72?(1-t)/0.28:1);
const popScale=t<0.14?(0.65+(t/0.14)*0.55):(t<0.28?(1.2-((t-0.14)/0.14)*0.2):1.0);
ctx.save();
ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
ctx.translate(pop.x,pop.y);
ctx.scale(popScale*pop.scale,popScale*pop.scale);
if(pop.sub){
ctx.font="800 11px -apple-system, BlinkMacSystemFont, sans-serif";
ctx.lineWidth=3.5;
ctx.strokeStyle="rgba(10, 14, 24, 0.92)";
ctx.strokeText(pop.sub,0,-24);
ctx.fillStyle="#E2E8F0";
ctx.fillText(pop.sub,0,-24);
}
ctx.font="900 28px -apple-system, BlinkMacSystemFont, sans-serif";
ctx.lineWidth=5;
ctx.strokeStyle="rgba(10, 14, 24, 0.95)";
ctx.strokeText(pop.text,0,0);
ctx.fillStyle=pop.color;
ctx.fillText(pop.text,0,0);
ctx.restore();
}
ctx.restore();
}
}
_drawEmoteBubble(ctx,cx,footY,scale){
if(!this.emote)return;
const{type,elapsed,duration}=this.emote;
const p=elapsed/duration;
const alpha=p<0.15?p/0.15:p>0.8?(1-p)/0.2:1;
const floatY=-p*42;
ctx.save();
ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
ctx.translate(cx+88*scale,footY-465*scale+floatY);
ctx.font=`700 ${Math.round(44*scale)}px -apple-system, sans-serif`;
ctx.textAlign="center";
if(type==="trust"){
ctx.fillStyle="#FF6B8B";
ctx.fillText("♥",0,0);
ctx.font=`700 ${Math.round(28*scale)}px -apple-system, sans-serif`;
ctx.fillText("♥",-26*scale,-22*scale);
}else if(type==="cheer"){
ctx.fillStyle="#5EEAD4";
ctx.fillText("♪",0,0);
ctx.fillText("♫",28*scale,-18*scale);
}else if(type==="alert"){
ctx.fillStyle="#FF5C5C";
ctx.fillText("!",0,0);
}else if(type==="sleepy"){
ctx.fillStyle="#93C5FD";
ctx.fillText("Zzz",0,0);
}else if(type==="charge"){
ctx.fillStyle="#FDE047";
ctx.fillText("✦",0,0);
}
ctx.restore();
}
drawCharacter(ctx,cx,footY,scale,animated){
const pose=this.state.pose||"idle";
const hpState=this.state.hpState||"healthy";
let breath=0,headSway=0,tailSway=0,bodyLean=0,bounceY=0,lungeX=0;
let squashX=1.0,squashY=1.0;
let handDx=0,handDy=0,handRot=0;
if(animated){
const speedMul=hpState==="critical"?1.85:hpState==="wounded"?1.3:1.0;
if(pose==="combat"){
breath=Math.sin(this.t*4.2*speedMul)*3.4;
headSway=Math.sin(this.t*2.4)*0.01+0.035;
tailSway=Math.sin(this.t*4.8)*0.08;
bodyLean=0.045;
}else if(pose==="happy"){
const hop=Math.abs(Math.sin(this.t*4.6));
bounceY=-hop*14;
breath=Math.sin(this.t*4.6)*2.6;
headSway=Math.sin(this.t*4.6)*0.042;
tailSway=Math.sin(this.t*6.0)*0.11;
}else{
breath=Math.sin(this.t*2.6*speedMul)*(hpState==="critical"?4.2:2.2);
headSway=Math.sin(this.t*1.9)*0.014;
tailSway=Math.sin(this.t*3.1)*0.05;
}
if(hpState==="critical"){
bodyLean+=0.055;
headSway+=0.04;
}
if(this.emote&&this.emote.type==="sleepy"){
headSway=Math.sin(this.t*2.0)*0.09+0.06;
}else if(this.emote&&this.emote.type==="cheer"){
bounceY=-Math.abs(Math.sin(this.t*8.0))*18;
headSway=Math.sin(this.t*8.0)*0.06;
}
if(this.action){
const p=Math.min(1,this.action.elapsed/this.action.duration);
if(this.action.type==="combo"){
const phase=(p*3)%1;
const hitNum=Math.min(2,Math.floor(p*3));
const snap=Math.sin(phase*Math.PI);
const alt=hitNum===1?-1:1;
lungeX=30+hitNum*26+snap*54;
bodyLean+=0.12+snap*0.18;
squashX=1+snap*0.06;squashY=1-snap*0.05;
handDx=18+snap*64;
handDy=alt*(-16*snap);
handRot=alt*(0.48*snap);
}else if(this.action.type==="strike"){
if(p<0.24){
const t=p/0.24;
lungeX=-t*28;bodyLean-=t*0.14;
squashX=1+t*0.06;squashY=1-t*0.06;
handDx=-t*26;handDy=-t*14;handRot=-t*0.22;
}else if(p<0.54){
const t=(p-0.24)/0.30;
const snap=Math.sin(t*Math.PI*0.5);
lungeX=-28+snap*124;bodyLean+=-0.14+snap*0.36;
squashX=1.08-snap*0.04;squashY=0.94+snap*0.04;
handDx=-26+snap*76;handDy=-14+snap*6;handRot=-0.22+snap*0.44;
}else{
const t=(p-0.54)/0.46;
const ease=1-t*t;
lungeX=96*ease;bodyLean+=0.22*ease;
handDx=50*ease;handDy=-8*ease;handRot=0.22*ease;
}
}else if(this.action.type==="shoot"){
if(p<0.24){
const t=p/0.24;
bodyLean+=t*0.06;handDx=t*24;handDy=-t*16;
}else{
const t=(p-0.24)/0.76;
const kick=Math.exp(-t*5.5);
lungeX=-38*kick;bodyLean-=0.12*kick;
squashX=1+0.05*kick;squashY=1-0.05*kick;
handDx=24-32*kick;handDy=-16-14*kick;handRot=-0.18*kick;
}
}else if(this.action.type==="arts"||this.action.type==="apex"){
const isApex=this.action.type==="apex";
const lift=Math.sin(p*Math.PI);
bounceY-=lift*(isApex?44:22);
squashX=1-lift*0.04;squashY=1+lift*0.05;
handDx=lift*16;handDy=-lift*(isApex?34:22);handRot=-lift*0.20;
headSway-=lift*0.06;
}else if(this.action.type==="guard"){
const s=Math.sin(p*Math.PI);
lungeX=-s*18;bodyLean-=s*0.11;
squashX=1+s*0.07;squashY=1-s*0.07;
handDx=s*32;handDy=-s*18;
}else if(this.action.type==="dash"){
const s=Math.sin(p*Math.PI);
lungeX=Math.sin(p*Math.PI*2)*92;
bodyLean+=Math.sin(p*Math.PI*2)*0.22;
squashX=1+s*0.10;squashY=1-s*0.08;
handDx=-s*24;
}else if(this.action.type==="hit"){
const kick=Math.exp(-p*4.2);
const shakeX=Math.sin(p*48)*14*kick;
lungeX=-54*kick+shakeX;
bodyLean-=0.26*kick;
headSway-=0.22*kick;
squashX=1+0.10*kick;squashY=1-0.10*kick;
handDx=-24*kick;handDy=-18*kick;
}
}
if(this.drag.active){
bodyLean+=Math.max(-0.28,Math.min(0.28,this.drag.velX*0.015));
headSway+=Math.sin(this.t*7.0)*0.04;
}
}
const dir=this.state.flipX?-1:1;
const jumpY=animated&&this.jumpT>0?-Math.sin(this.jumpT*Math.PI)*36:0;
const dropY=animated&&this.drag.dropBounce>0?-Math.abs(Math.sin(this.drag.dropBounce*Math.PI*2))*18*this.drag.dropBounce:0;
const finalX=cx+lungeX*dir*scale;
const finalY=footY+jumpY+bounceY+dropY;
if(animated&&this.action&&this.action.type==="dash"){
for(const[off,alpha]of[[-52,0.14],[-26,0.28]]){
ctx.save();
ctx.globalAlpha=alpha;
this._drawRigLayers(ctx,finalX+off*dir*scale,finalY,scale,dir,bodyLean,breath,headSway,tailSway,false,squashX,squashY,handDx,handDy,handRot);
ctx.restore();
}
}
this._drawRigLayers(ctx,finalX,finalY,scale,dir,bodyLean,breath,headSway,tailSway,animated,squashX,squashY,handDx,handDy,handRot);
if(animated){
this._drawCombatVfx(ctx,finalX,finalY,scale,dir);
this._drawEmoteBubble(ctx,finalX,finalY,scale);
}
}
_drawRigLayers(ctx,cx,footY,scale,dir,bodyLean,breath,headSway,tailSway,animated,squashX=1,squashY=1,handDx=0,handDy=0,handRot=0){
ctx.save();
ctx.translate(cx,footY);
ctx.scale(dir*scale*squashX,scale*squashY);
if(bodyLean)ctx.rotate(bodyLean);
const ox=-512;
const outfitMeta=this.loaded.outfit||{};
const outfitFootY=outfitMeta.footY||877;
const isV6=(outfitMeta.rigVer||6)>=6;
const oy=-outfitFootY;
const HEAD_SLOTS=new Set([
"head","expression","overlay","hair_front","hair_back",
"races_ears","races_horns","races_halos",
]);
const HEAD_CANON_SCALE=isV6?1.0:(outfitFootY<=820?0.87:1.0);
const headPivX=isV6?548:539;
const headPivY=isV6?440:476;
const blinkAmt=animated?Math.sin(this._blinkProgress*Math.PI):0;
const exprOverride=animated?this._resolveExpressionOverride():null;
const blinkSpec=this.exprMap.expr_blink||null;
for(const slot of this.manifest.layerOrder){
if(slot==="hands"&&outfitMeta.hasBakedHands)continue;
let item=this.loaded[slot];
if(slot==="outfit"&&(this.state.clothesDamaged||this.state.hpState!=="healthy")&&this.damagedOutfitImg){
item={img:this.damagedOutfitImg,tint:"none"};
}
if(slot==="expression"&&exprOverride){
item=exprOverride;
}
if(!item||!item.img)continue;
let srcImg=item.img;
let activeTint=item.tint;
if(slot==="expression"&&blinkAmt>0.5&&blinkSpec&&blinkSpec.img&&!exprOverride){
srcImg=blinkSpec.img;
activeTint="none";
}
let drawImg=srcImg;
if(activeTint==="hair")drawImg=getTintedCanvas(srcImg,this.state.hairColor,"hair");
else if(activeTint==="skin")drawImg=getTintedCanvas(srcImg,this.state.skinTone,"skin");
else if(activeTint==="eye")drawImg=getTintedCanvas(srcImg,this.state.eyeColor,"eye");
else if(slot==="outfit"&&this.state.skinTone&&this.state.skinTone.toUpperCase()!=="#FFFFFF"){
drawImg=item.skinMaskImg
?getMaskedSkinOutfit(srcImg,item.skinMaskImg,this.state.skinTone)
:getTintedCanvas(srcImg,this.state.skinTone,"outfit_skin");
}
const adj=(this.state.adjustments&&this.state.adjustments[slot])||{dx:0,dy:0,scale:1.0,rot:0};
const rad=((adj.rot||0)*Math.PI)/180;
ctx.save();
if(HEAD_SLOTS.has(slot)){
ctx.translate(headPivX+ox+adj.dx,headPivY+oy+breath+adj.dy);
const rotMul=slot==="hair_back"?1.55:slot==="races_halos"?0.5:1.0;
ctx.rotate(headSway*rotMul+rad);
const finalSc=HEAD_CANON_SCALE*(adj.scale||1.0);
if(finalSc!==1.0)ctx.scale(finalSc,finalSc);
if(slot==="expression"&&blinkAmt>0.05&&!(blinkSpec&&blinkSpec.img)){
const eyeY=(isV6?380:412)-headPivY;
ctx.translate(0,eyeY);
ctx.scale(1,Math.max(0.18,1-blinkAmt*0.82));
ctx.translate(0,-eyeY);
}
ctx.drawImage(drawImg,-headPivX,-headPivY,1024,1024);
if(slot==="expression"&&!this.damagedOutfitImg){
this._drawHeadDamage(ctx,this.state.hpState,headPivX,headPivY,isV6);
}
}else if(slot==="races_back"||slot==="weapon_back"){
const tailY=outfitFootY<=820?635:680;
ctx.translate(475+ox+adj.dx,tailY+oy+breath*0.6+adj.dy);
ctx.rotate((slot==="races_back"?tailSway:headSway*0.4)+rad);
if(adj.scale!==1.0)ctx.scale(adj.scale,adj.scale);
ctx.drawImage(drawImg,-475,-tailY,1024,1024);
}else if(slot==="hands"){
const handPivX=560,handPivY=632;
ctx.translate(handPivX+ox+adj.dx+handDx,handPivY+oy+breath*0.55+adj.dy+handDy);
ctx.rotate(rad+handRot);
if(adj.scale!==1.0)ctx.scale(adj.scale,adj.scale);
ctx.drawImage(drawImg,-handPivX,-handPivY,1024,1024);
}else if(slot==="weapon_hand"){
const handX=485,handY=632;
const swing=(animated&&this.action&&this.action.type==="strike")
?Math.sin((this.action.elapsed/this.action.duration)*Math.PI)*0.78:handRot;
ctx.translate(handX+ox+adj.dx+handDx,handY+oy+breath*0.55+adj.dy+handDy);
ctx.rotate(rad+swing);
if(adj.scale!==1.0)ctx.scale(adj.scale,adj.scale);
ctx.drawImage(drawImg,-handX,-handY,1024,1024);
}else{
ctx.translate(adj.dx,breath*0.45+adj.dy);
ctx.drawImage(drawImg,ox,oy,1024,1024);
if(slot==="outfit"&&!this.damagedOutfitImg){
this._drawBodyDamage(ctx,ox,oy,this.state.hpState,this.state.clothesDamaged);
}
}
ctx.restore();
}
ctx.restore();
}
render(){
const ctx=this.ctx;
const w=this.canvas.width;
const h=this.canvas.height;
ctx.clearRect(0,0,w,h);
ctx.save();
ctx.strokeStyle="rgba(110, 180, 240, 0.032)";
ctx.lineWidth=1;
for(let gx=48;gx<w;gx+=48){
ctx.beginPath();ctx.moveTo(gx,0);ctx.lineTo(gx,h);ctx.stroke();
}
for(let gy=48;gy<h;gy+=48){
ctx.beginPath();ctx.moveTo(0,gy);ctx.lineTo(w,gy);ctx.stroke();
}
ctx.strokeStyle="rgba(88, 213, 255, 0.22)";
ctx.lineWidth=1.5;
const b=16;
ctx.beginPath();
ctx.moveTo(14,14+b);ctx.lineTo(14,14);ctx.lineTo(14+b,14);
ctx.moveTo(w-14-b,14);ctx.lineTo(w-14,14);ctx.lineTo(w-14,14+b);
ctx.moveTo(14,h-14-b);ctx.lineTo(14,h-14);ctx.lineTo(14+b,h-14);
ctx.moveTo(w-14-b,h-14);ctx.lineTo(w-14,h-14);ctx.lineTo(w-14,h-14-b);
ctx.stroke();
ctx.fillStyle="rgba(120, 195, 240, 0.35)";
ctx.font="600 10px ui-monospace, SFMono-Regular, monospace";
ctx.textAlign="left";
ctx.fillText("PRTS // TACTICAL RIG v8.0",24,28);
ctx.restore();
if(this.action&&this.action.type==="apex"){
const p=Math.min(1,this.action.elapsed/this.action.duration);
const va=Math.sin(p*Math.PI)*0.52;
const vg=ctx.createRadialGradient(w*0.36,h*0.55,60,w*0.5,h*0.5,w*0.72);
vg.addColorStop(0,`rgba(8, 16, 36, ${va*0.2})`);
vg.addColorStop(1,`rgba(4, 8, 18, ${va})`);
ctx.fillStyle=vg;
ctx.fillRect(0,0,w,h);
}
ctx.save();
if(this.shake.mag>0)ctx.translate(this.shake.x,this.shake.y);
const footY=h-72;
ctx.strokeStyle="rgba(88, 213, 255, 0.25)";
ctx.lineWidth=1.5;
ctx.beginPath();
ctx.moveTo(40,footY);
ctx.lineTo(w-40,footY);
ctx.stroke();
const hasRef=!!(this.refImg&&this.refImg.img);
const baseOcX=hasRef?w*0.34:w*0.5;
const ocX=baseOcX+this.drag.offsetX;
const ocY=footY+this.drag.offsetY;
const outfitMeta=this.loaded.outfit||{};
const outfitFootY=outfitMeta.footY||877;
const isV6=(outfitMeta.rigVer||6)>=6;
const crownY=isV6?(outfitMeta.crownY||198):(outfitFootY<=820?282:258);
const bodyHeightPx=Math.max(460,outfitFootY-crownY);
const charScale=315/bodyHeightPx;
const liftRatio=Math.max(0.35,1+this.drag.offsetY/260);
ctx.fillStyle=`rgba(0, 0, 0, ${0.26*liftRatio})`;
ctx.beginPath();
ctx.ellipse(ocX,footY+4,72*liftRatio,14*liftRatio,0,0,Math.PI*2);
ctx.fill();
this.drawCharacter(ctx,ocX,ocY,charScale,this.state.animate);
if(hasRef){
const refX=w*0.68;
ctx.fillStyle="rgba(0, 0, 0, 0.22)";
ctx.beginPath();
ctx.ellipse(refX,footY+4,72,14,0,0,Math.PI*2);
ctx.fill();
const rim=getCroppedRef(this.refImg.img);
const targetH=315*(this.refImg.scale||1.0);
const rw=(rim.width/rim.height)*targetH;
ctx.drawImage(rim,refX-rw/2,footY-targetH,rw,targetH);
ctx.fillStyle="rgba(255, 200, 80, 0.9)";
ctx.font="600 13px -apple-system, sans-serif";
ctx.textAlign="center";
ctx.fillText(`OFFICIAL: ${this.refImg.label}`,refX,footY+34);
}
const hpBadge=this.state.hpState==="critical"?" [CRITICAL]":this.state.hpState==="wounded"?" [WOUNDED]":"";
ctx.fillStyle=this.state.hpState==="critical"?"rgba(255, 105, 105, 0.95)":"rgba(88, 213, 255, 0.9)";
ctx.font="600 13px -apple-system, sans-serif";
ctx.textAlign="center";
ctx.fillText(`YOUR MODULAR OC${hpBadge}`,baseOcX,footY+34);
if(this.stageFlash.alpha>0.005){
ctx.save();
ctx.globalCompositeOperation="lighter";
ctx.globalAlpha=this.stageFlash.alpha;
const rg=ctx.createRadialGradient(baseOcX,footY-140,20,baseOcX,footY-140,w*0.55);
rg.addColorStop(0,this.stageFlash.color);
rg.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=rg;
ctx.fillRect(0,0,w,h);
ctx.restore();
}
this._drawParticlesAndPopups(ctx);
ctx.restore();
}
exportPng(size=1024,avatarCrop=false){
const c=document.createElement("canvas");
c.width=size;
c.height=size;
const ctx=c.getContext("2d");
if(avatarCrop){
this.drawCharacter(ctx,size*0.48,size*1.48,(size/1024)*1.68,false);
}else{
this.drawCharacter(ctx,size*0.5,size*0.912,size/1024,false);
}
return c.toDataURL("image/png");
}
exportSpriteSheet(frameSize=512){
const frames=4;
const c=document.createElement("canvas");
c.width=frameSize*frames;
c.height=frameSize;
const ctx=c.getContext("2d");
const savedT=this.t,savedJump=this.jumpT,savedBlink=this._blinkProgress;
const keyframes=[
{t:0.0,jump:0.0,blink:0.0},
{t:0.6,jump:0.0,blink:0.0},
{t:1.2,jump:0.0,blink:0.5},
{t:1.8,jump:0.5,blink:0.0},
];
keyframes.forEach((kf,i)=>{
this.t=kf.t;this.jumpT=kf.jump;this._blinkProgress=kf.blink;
ctx.save();
ctx.beginPath();ctx.rect(i*frameSize,0,frameSize,frameSize);ctx.clip();
this.drawCharacter(ctx,i*frameSize+frameSize*0.5,frameSize*0.912,frameSize/1024,true);
ctx.restore();
});
this.t=savedT;this.jumpT=savedJump;this._blinkProgress=savedBlink;
return c.toDataURL("image/png");
}
async exportWebM(durationMs=3000,size=512){
if(typeof MediaRecorder==="undefined"){
throw new Error("Browser does not support MediaRecorder");
}
const off=document.createElement("canvas");
off.width=size;off.height=size;
const octx=off.getContext("2d");
const stream=off.captureStream(30);
const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
?"video/webm;codecs=vp9":"video/webm";
const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:2500000});
const chunks=[];
rec.ondataavailable=(e)=>{if(e.data&&e.data.size)chunks.push(e.data);};
const done=new Promise((resolve)=>{rec.onstop=()=>resolve(new Blob(chunks,{type:"video/webm"}));});
rec.start();
const startTs=performance.now();
return await new Promise((resolve)=>{
const pump=(now)=>{
const elapsed=now-startTs;
octx.fillStyle="#181e2b";octx.fillRect(0,0,size,size);
octx.fillStyle="rgba(0,0,0,0.26)";
octx.beginPath();octx.ellipse(size*0.5,size*0.915,size*0.14,size*0.028,0,0,Math.PI*2);octx.fill();
this.drawCharacter(octx,size*0.5,size*0.912,size/1024,true);
if(elapsed<durationMs)requestAnimationFrame(pump);
else{rec.stop();done.then(resolve);}
};
requestAnimationFrame(pump);
});
}
}
global.ChibiRigEngine=ChibiRigEngine;
})(window);
