import * as THREE from 'three';
import {addBox,materials,createFloor,createGridCeiling,createWindowWall,createFrostedGlassPanel,createGlassDoor,createTable,createChair,createCeilingLight,createWhiteboard,createWaterDispenser} from './structures.js';


export function createRoom301(scene,x=-5.1,z=-1.0){ // А301: отдельная комната, с собственным расположением мебели.
 const g=new THREE.Group();g.position.set(x,0,z);g.name='Кабинет А301';scene.add(g); // Создаём группу для комнаты и добавляем её в сцену
 const W=8.4,D=8.2,H=3.35; // Размеры комнаты: ширина, глубина, высота
 const floor=new THREE.MeshStandardMaterial({color:0x8b806f,roughness:.82}); // Создаётся материал пола
 const wall=new THREE.MeshStandardMaterial({color:0xe9e5dc,roughness:.9}); // Создаётся материал стен
 addBox(g,W,.12,D,floor,0,-.06,0,{name:'Коричневое напольное покрытие'}); // Создаётся пол

 // Глухие стены: задняя, левая и правая.
 addBox(g,W,H,.14,wall,0,H/2,-D/2); // Создаётся задняя стена
 addBox(g,.14,H,D,wall,-W/2,H/2,0); // Создаётся левая стена
 addBox(g,.14,H,D,wall,W/2,H/2,0); // Создаётся правая стена

 // Оконная стена почти на всю ширину: чёрно-серые импосты и верхние жалюзи.
 // Создаём материал стекла для панорамных окон
 const glass=new THREE.MeshPhysicalMaterial({color:0x8db7ca,transparent:true,opacity:.28,roughness:.12,metalness:.08});
 // Создаём панорамные окна с чёрно-серыми импостами и верхними жалюзи
 addBox(g,W-.25,2.35,.07,glass,0,2.02,D/2-.09,{castShadow:false,name:'Панорамные окна'});
 const mullion=materials.frame; // Берём готовый материал оконных рам из structures.js
 // Цикл автоматически создаёт вертикальные оконные рамы
 for(let xx=-W/2+.2;xx<=W/2;xx+=1.65)addBox(g,.055,2.45,.10,mullion,xx,2.02,D/2-.04,{castShadow:false});
 addBox(g,W-.2,.06,.10,mullion,0,2.02,D/2-.04,{castShadow:false}); // Создаём горизонтальную оконную раму в верхней части
 addBox(g,W-.2,.055,.10,mullion,0,.86,D/2-.04,{castShadow:false}); // Создаём ещё одну горизонтальную раму в нижней части окна
 const blind=new THREE.MeshStandardMaterial({color:0xe4e1d8,roughness:.95}); // Создаём светлый матовый материал для верхних жалюзи
 for(let i=0;i<5;i++)addBox(g,1.55,.95,.035,blind,-3.3+i*1.65,2.82,D/2-.015,{castShadow:false});9 // Создаём пять отдельных прямоугольных панелей верхних жалюзи

 // Стеклянная перегородка к коридору и входная дверь с матовым геометрическим рисунком.
 createFrostedGlassPanel(g,3.3,3.05,-1.75,1.62,-D/2+.08,0); // Создаём матовую стеклянную перегородку
 createFrostedGlassPanel(g,2.1,3.05,2.65,1.62,-D/2+.08,0); // Создаём вторую матовую стеклянную перегородку
 createGlassDoor(g,.75,0,-D/2+.09,Math.PI/2,'А301'); // Создаём стеклянную дверь с надписью "А301"

 // Белая доска на боковой стене и телевизор.
 // Создаём телевизор с чёрным корпусом и экраном, устанавливаем его на стену и поворачиваем на 90 градусов вокруг вертикальной оси Y
 const tv=new THREE.Group();addBox(tv,1.8,1.05,.08,materials.black,0,0,0);addBox(tv,1.68,.93,.025,materials.screen,0,0,.05);tv.position.set(-W/2+.16,2.15,-1.0);tv.rotation.y=Math.PI/2;g.add(tv);
 createWhiteboard(g,1.9,1.95,-D/2+.12,0); // Создаём белую доску на боковой стене

 // Кассетный потолок, световые панели и вентиляционные решётки.
 // Создаём кассетный потолок с сеткой и световыми панелями
 createGridCeiling(g,W,D,H,[[ -2.4,-2.4],[0,-2.4],[2.4,-2.4],[-2.4,0],[0,0],[2.4,0],[-2.4,2.4],[0,2.4],[2.4,2.4]]);
 const ventMat=new THREE.MeshStandardMaterial({color:0x777b79,roughness:.8}); // Создаём серый материал вентиляционной решётки
 addBox(g,.65,.035,.45,ventMat,2.8,H-.12,-2.7,{castShadow:false}); // Создаём вентиляционную решётку на потолке

 // Свободная, нестрогая расстановка мобильных столов.
 // В А301 мебель расставлена более свободно, без строгих рядов; количество и позиции отличаются от А303.
 const positions=[[-2.8,-2.6],[-.7,-2.7],[1.45,-2.55],[-2.5,-.55],[-.25,-.45],[2.05,-.35],[-2.55,1.55],[-.35,1.7],[1.9,1.65],[-1.1,3.0],[1.15,3.0]];
 positions.forEach(([tx,tz],i)=>{ // Цикл проходит по каждой паре координат в массиве positions
   const t=createTable(g,tx,tz,1.55,.72);t.userData.bounds={minX:-W/2+.35,maxX:W/2-.35,minZ:-D/2+.45,maxZ:D/2-.45}; // Создаём стол и задаём его границы
   const chair1=createChair(g,tx-.48,tz+.55,Math.PI),chair2=createChair(g,tx+.48,tz+.55,Math.PI); // Создаём два стула и задаём их границы
   chair1.userData.bounds=chair2.userData.bounds=t.userData.bounds; // Задаём границы для стульев и стола
 });
 createWaterDispenser(g,-3.65,-3.25); // Создаём кулер для воды
 return {group:g,bounds:{minX:x-W/2,maxX:x+W/2,minZ:z-D/2,maxZ:z+D/2}}; // Возвращаем объект с группой и границами комнаты
}
