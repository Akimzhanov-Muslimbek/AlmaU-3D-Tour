import * as THREE from "three";
import {addBox,materials,createGridCeiling,createFrostedGlassPanel,createGlassPanel,addTextLabel} from "./structures.js";

function makeTimelineTexture(){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');
  ctx.fillStyle='#0646a5';ctx.fillRect(0,0,1024,512);
  ctx.fillStyle='#fff';ctx.font='bold 36px Arial';ctx.fillText('ALMAU  |  INTERNATIONAL MILESTONES',48,62);
  const years=['1996','1997','2000','2003','2006','2009','2012','2015','2018','2020','2023','2026'];
  years.forEach((y,i)=>{const x=55+(i%3)*315,yy=112+Math.floor(i/3)*94;ctx.fillStyle='#fff';ctx.font='bold 25px Arial';ctx.fillText(y,x,yy);ctx.fillStyle='#a9283d';ctx.beginPath();ctx.moveTo(x+70,yy-25);ctx.lineTo(x+250,yy-25);ctx.lineTo(x+275,yy);ctx.lineTo(x+250,yy+25);ctx.lineTo(x+70,yy+25);ctx.closePath();ctx.fill();});
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
export function createCorridor(scene,{x=0,z=0,width=4.2,length=25}={}){
  const g=new THREE.Group();g.position.set(x,0,z);g.name='Коридор 3 этажа AlmaU';scene.add(g);const H=3.25;
  const floor=new THREE.MeshStandardMaterial({color:0xd8d2c6,roughness:.32});
  const tileLine=new THREE.MeshStandardMaterial({color:0xb7b1a7,roughness:.8});
  addBox(g,width,.12,length,floor,0,-.06,0,{name:'Плиточный пол'});
  for(let xx=-width/2;xx<=width/2;xx+=.9)addBox(g,.009,.008,length,tileLine,xx,.008,0,{castShadow:false});
  for(let zz=-length/2;zz<=length/2;zz+=.9)addBox(g,width,.008,.009,tileLine,0,.008,zz,{castShadow:false});
  const wall=new THREE.MeshStandardMaterial({color:0xf0eee8,roughness:.9});
  const dark=new THREE.MeshStandardMaterial({color:0x292725,roughness:.6});
  const trim=new THREE.MeshStandardMaterial({color:0xc7c0b5,roughness:.75});
  // Левая стена в основном остеклённая: фасады учебных кабинетов.
  addBox(g,.14,H,length,wall,-width/2,H/2,0);
  // Правая сторона открыта к стеклянным фасадам А301 и А303.
  // Две тёмные горизонтальные полосы и нижний плинтус на стенах.
  for(const side of [-1]){
    const sx=side*(width/2-.085);
    addBox(g,.045,.15,length,dark,sx,1.05,0,{castShadow:false});
    addBox(g,.045,.095,length,dark,sx,1.30,0,{castShadow:false});
    addBox(g,.05,.12,length,dark,sx,.10,0,{castShadow:false});
    addBox(g,.04,.018,length,trim,sx,1.205,0,{castShadow:false});
  }
  // Синяя стена с хронологией университета — справа по направлению движения.
  const blueMat=new THREE.MeshStandardMaterial({map:makeTimelineTexture(),roughness:.8});
  addBox(g,.035,2.85,7.8,blueMat,-width/2+.085,1.73,-4.8,{castShadow:false,name:'Синяя стена истории AlmaU'});
  // Стеклянные фасады А301 и А303 создаются в модулях соответствующих комнат.
  // Светлая стена и проём в торце.
  addBox(g,width,H,.14,wall,0,H/2,-length/2);
  addBox(g,width,H,.14,wall,0,H/2,length/2);
  // Потолочная сетка 600x600 мм и световые панели.
  const lights=[];for(let zz=-length/2+1.2;zz<length/2;zz+=3.0)lights.push([0,zz]);
  createGridCeiling(g,width,length,H,lights);
  // Возврат результата для навигации и редактора.
  return {group:g,bounds:{minX:x-width/2,maxX:x+width/2,minZ:z-length/2,maxZ:z+length/2}};
}
