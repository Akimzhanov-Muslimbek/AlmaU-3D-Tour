import * as THREE from "three";

export const materials = {
  wall: new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: .85 }),  
  ceiling: new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: .9, side: THREE.DoubleSide }), // позволяет видеть стекло с обеих сторон
  floor: new THREE.MeshStandardMaterial({ color: 0xd7d0c3, roughness: .35 }),
  table: new THREE.MeshStandardMaterial({ color: 0xe7e5df, roughness: .45 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x35414a, roughness: .55, metalness: .2 }),
  chair: new THREE.MeshStandardMaterial({ color: 0x849ba0, roughness: .65 }),
  blind: new THREE.MeshStandardMaterial({ color: 0xcdbda6, roughness: .9 }),
  white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .45 }),
  black: new THREE.MeshStandardMaterial({ color: 0x15191d, roughness: .4 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x805331, roughness: .65 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xb8d9e7, roughness: .12, metalness: .05, transparent: true, opacity: .32, transmission: .25 }), // регулирует шероховатость, включает прозрачность, устанавливает степень прозрачности, пропускание света
  metal: new THREE.MeshStandardMaterial({ color: 0x444b50, roughness: .35, metalness: .65 }),
  screen: new THREE.MeshStandardMaterial({ color: 0x253b4a, roughness: .2, metalness: .15, emissive: 0x07121c }) // собственное свечение 
};

export function addBox(parent, w, h, d, material, x, y, z, opts = {}) { // Создаёт функцию для добавления прямоугольного объекта с заданными размерами и положением
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); // Создаёт 3D-прямоугольник и задаёт ему материал
  mesh.position.set(x, y, z); // Устанавливает объект в нужное место сцены
  mesh.castShadow = opts.castShadow ?? true; // Включает отбрасывание тени от объекта
  mesh.receiveShadow = opts.receiveShadow ?? true; // Разрешает объекту принимать тени от других предметов
  if (opts.name) mesh.name = opts.name; // Присваивает объекту имя, если оно указано
  parent.add(mesh); // Добавляет созданный объект в сцену или группу
  return mesh; // Возвращает созданный объект, чтобы дальше с ним можно было работать
}

export function createFloor(parent, w, d, x = 0, z = 0) { // Создаёт функцию для построения пола с заданными размерами и координатами
  return addBox(parent, w, .12, d, materials.floor, x, -.06, z, { name: "Пол" }); // Создаёт пол толщиной 0,12, задаёт ему материал пола и имя «Пол»
}
export function createCeiling(parent, w, d, h, x = 0, z = 0) { // Создаёт функцию для построения потолка с заданными размерами и координатами
  return addBox(parent, w, .12, d, materials.ceiling, x, h, z, { name: "Потолок" }); // Создаёт потолок толщиной 0,12, задаёт ему материал потолка и имя «Потолок»
}
export function createWall(parent, w, h, d, x, y, z, rotation = 0) {
  const o = addBox(parent, w, h, d, materials.wall, x, y, z, { name: "Стена" });
  o.rotation.y = rotation;
  return o;
}
export function createGlassPanel(parent, w, h, d, x, y, z, rotation = 0) {
  const g = new THREE.Group();
  addBox(g, w, h, d, materials.glass, 0, 0, 0, { name: "Стеклянная панель", castShadow: false });
  const frame = materials.frame;
  addBox(g, .045, h, d + .025, frame, -w/2, 0, 0);
  addBox(g, .045, h, d + .025, frame, w/2, 0, 0);
  addBox(g, w, .045, d + .025, frame, 0, -h/2, 0);
  addBox(g, w, .045, d + .025, frame, 0, h/2, 0);
  g.position.set(x, y, z); g.rotation.y = rotation; parent.add(g);
  g.userData.structureType = "glass";
  return g;
}
export function createWindowWall(parent, width, height, x, y, z, rotation = 0, withBlinds = true) {
  const g = new THREE.Group();
  addBox(g, width, height, .055, materials.glass, 0, 0, 0, { castShadow: false, name: "Окно" });
  const frame = materials.white;
  for (const xx of [-width/2, width/2]) addBox(g, .07, height + .08, .09, frame, xx, 0, 0);
  for (const yy of [-height/2, height/2]) addBox(g, width, .07, .09, frame, 0, yy, 0);
  const count = Math.max(5, Math.floor(width / 1.15));
  for (let i=1;i<count;i++) addBox(g, .035, height, .07, frame, -width/2 + width*i/count, 0, 0);
  if (withBlinds) {
    for (let yy=-height/2+.12; yy<height/2; yy+=.13)
      addBox(g, width-.12, .025, .10, materials.blind, 0, yy, .09, { castShadow: false });
  }
  g.position.set(x,y,z); g.rotation.y=rotation; parent.add(g);
  g.userData.structureType = "window-wall";
  return g;
}
export function createGlassDoor(parent, x, y, z, rotation = 0, label = "") {
  const g = new THREE.Group();
  const w=1.25, h=2.75;
  addBox(g, .055, h, w, materials.glass, 0, h/2, 0, { name: "Стеклянное дверное полотно" });
  for (const xx of [-.04,.04]) addBox(g, .025, h, .035, materials.frame, xx, h/2, -w/2+.04);
  for (const yy of [.04,h-.04]) addBox(g, .12,.035,w,materials.frame,0,yy,0);
  addBox(g,.035,.18,.035,materials.metal,.06,1.05,w/2-.18);
  if(label) addTextLabel(g,label,0,1.65,.045,.32);
  g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);
  g.userData.structureType="glass-door";
  return g;
}
export function createWoodDoor(parent, x, y, z, rotation = 0, label = "422") {
  const g = new THREE.Group(), w=1.15, h=2.35;
  addBox(g,.09,h,w,materials.wood,0,h/2,0,{name:"Деревянная дверь"});
  // Дверь намеренно глухая: никаких стеклянных вставок.
  addBox(g,.025,h-.28,w-.22, new THREE.MeshStandardMaterial({color:0x93653e,roughness:.7}), .055,h/2,0);
  addBox(g,.035,.16,.035,materials.metal,.11,1.02,w/2-.14);
  addTextLabel(g,label,0,1.8,.07,.34);
  g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);
  g.userData.structureType="wood-door";
  return g;
}
export function addTextLabel(parent, text, x, y, z, size=.3) {
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext("2d");ctx.clearRect(0,0,512,256);
  ctx.fillStyle="#ffffff";ctx.font="bold 150px Arial";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.shadowColor="#000000";ctx.shadowBlur=8;ctx.fillText(text,256,130);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false});
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(size,size*.5),m);
  plane.position.set(x,y,z);parent.add(plane);return plane;
}
export function createTable(parent, x=0, z=0, w=1.8, d=.72) {
  const g=new THREE.Group(), top=.76;
  addBox(g,w,.07,d,materials.table,0,top,0,{name:"Столешница"});
  for(const sx of [-1,1])for(const sz of [-1,1])
    addBox(g,.055,top-.035,.055,materials.frame,sx*(w/2-.09),(top-.035)/2,sz*(d/2-.09));
  addBox(g,w-.18,.045,.045,materials.frame,0,.57,0);
  g.position.set(x,0,z); parent.add(g); registerEditable(g,"table",w,d);return g;
}
export function createChair(parent,x=0,z=0,rotation=0) {
  const g=new THREE.Group();
  addBox(g,.43,.075,.42,materials.chair,0,.48,.02);
  const back=addBox(g,.43,.48,.075,materials.chair,0,.73,-.16);back.rotation.x=-.08;
  for(const sx of [-1,1]){
    addBox(g,.035,.47,.035,materials.metal,sx*.16,.245,.13);
    addBox(g,.035,.47,.035,materials.metal,sx*.16,.245,-.13);
    addBox(g,.035,.035,.31,materials.metal,sx*.16,.06,0);
  }
  g.position.set(x,0,z);g.rotation.y=rotation;parent.add(g);registerEditable(g,"chair",.48,.48);return g;
}
export function createComputer(parent,x=0,y=.82,z=0) {
  const g=new THREE.Group();
  addBox(g,.48,.32,.035,materials.black,0,.28,0);
  addBox(g,.445,.27,.012,materials.screen,0,.285,.022);
  addBox(g,.07,.13,.07,materials.frame,0,.075,0);
  addBox(g,.25,.025,.16,materials.frame,0,.012,.02);
  addBox(g,.34,.025,.13,materials.white,0,.035,.25);
  g.position.set(x,y,z);parent.add(g);registerEditable(g,"computer",.55,.48);return g;
}
export function createCeilingLight(parent,x,y,z) {
  const g=new THREE.Group();
  addBox(g,1.0,.055,.32,materials.white,0,0,0,{name:"Светильник"});
  const light=new THREE.PointLight(0xfff4dc,.45,4);light.position.set(0,-.15,0);g.add(light);
  g.position.set(x,y,z);parent.add(g);registerEditable(g,"light",1,.38);return g;
}
export function createWhiteboard(parent,x,y,z,rotation=0) {
  const g=new THREE.Group();
  addBox(g,2.8,1.05,.07,materials.frame,0,0,0);
  addBox(g,2.68,.94,.025,materials.white,0,0,.045);
  g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);registerEditable(g,"board",2.8,.12);return g;
}
export function createRadiator(parent,x,y,z,length=1.5,rotation=0) {
  const g=new THREE.Group();addBox(g,length,.48,.18,materials.white,0,0,0);
  for(let i=0;i<Math.floor(length/.12);i++)addBox(g,.025,.39,.19,materials.floor,(i-(Math.floor(length/.12)-1)/2)*.12,0,0);
  g.position.set(x,y,z);g.rotation.y=rotation;parent.add(g);return g;
}
export function registerEditable(group,type,width,depth) {
  group.userData.isEditable=true;group.userData.type=type;
  group.userData.width=width;group.userData.depth=depth;
  group.userData.id=`${type}_${Math.random().toString(36).slice(2,9)}`;
  return group;
}

// Подвесной кассетный потолок: сетка профилей и отдельные световые панели.
export function createGridCeiling(parent,width,length,height,lightPositions=[]) {
  const g=new THREE.Group();
  const tile=new THREE.MeshStandardMaterial({color:0xf0f0ec,roughness:.9,side:THREE.DoubleSide});
  const rail=new THREE.MeshStandardMaterial({color:0xb7b8b5,roughness:.65,metalness:.18});
  addBox(g,width,.10,length,materials.ceiling,0,height,0,{name:"Подвесной потолок"});
  for(let x=-width/2;x<=width/2+.001;x+=.6)addBox(g,.018,.025,length,rail,x,height-.045,0,{castShadow:false});
  for(let z=-length/2;z<=length/2+.001;z+=.6)addBox(g,width,.025,.018,rail,0,height-.045,z,{castShadow:false});
  // Белые кассеты между профилями
  for(let x=-width/2+.3;x<width/2;x+=.6)for(let z=-length/2+.3;z<length/2;z+=.6)
    addBox(g,.565,.012,.565,tile,x,height-.075,z,{castShadow:false});
  for(const p of lightPositions){
    const lum=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.4,roughness:.25});
    addBox(g,.55,.025,.55,materials.frame,p[0],height-.012,p[1],{castShadow:false});
    addBox(g,.49,.018,.49,lum,p[0],height-.028,p[1],{castShadow:false});
    const l=new THREE.PointLight(0xfff6e8,.35,5);l.position.set(p[0],height-.2,p[1]);g.add(l);
  }
  parent.add(g);return g;
}

export function createFrostedGlassPanel(parent,w,h,x,y,z,rotation=0) {
  const g=createGlassPanel(parent,w,h,.075,x,y,z,rotation);
  const frost=new THREE.MeshStandardMaterial({color:0xdce3e3,transparent:true,opacity:.42,roughness:.45,metalness:.05});
  // Abstract geometric frosted strips, inspired by the real glass graphics.
  for(let i=0;i<5;i++){
    const bar=addBox(g,w*.72,.045,.012,frost,0,-h*.28+i*h*.14,.055,{castShadow:false});
    bar.rotation.z=(i%2===0?.55:-.55);
  }
  return g;
}

export function createWaterDispenser(parent,x,z) {
  const g=new THREE.Group();
  const body=new THREE.MeshStandardMaterial({color:0x777b7c,roughness:.55});
  const bottle=new THREE.MeshPhysicalMaterial({color:0x168bc0,transparent:true,opacity:.55,roughness:.18});
  addBox(g,.42,.82,.42,body,0,.41,0);
  const jug=new THREE.Mesh(new THREE.CylinderGeometry(.16,.20,.48,24),bottle);jug.position.y=1.06;g.add(jug);
  g.position.set(x,0,z);parent.add(g);return g;
}
