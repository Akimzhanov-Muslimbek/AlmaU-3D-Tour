import * as THREE from 'three';
import {addBox,materials,createGridCeiling,createFrostedGlassPanel,createGlassDoor,createTable,createChair,createWhiteboard,createWaterDispenser} from './structures.js';

// А303: отдельная комната, с собственным расположением мебели.
// Визуальные признаки: оконный фасад с жалюзи, серые стеклянные
// перегородки, светлые стены, коричневое покрытие и потолок Armstrong.
export function createRoom303(scene,x=5.1,z=-1.0){
 const g=new THREE.Group();g.position.set(x,0,z);g.name='Кабинет А303';scene.add(g);
 const W=8.0,D=7.7,H=3.35;
 const floor=new THREE.MeshStandardMaterial({color:0x887c6b,roughness:.84}); // Создается материал пола
 const wall=new THREE.MeshStandardMaterial({color:0xece8df,roughness:.92}); // Создается материал стен
 addBox(g,W,.12,D,floor,0,-.06,0,{name:'Коричневое напольное покрытие'}); // Создается пол
 addBox(g,W,H,.14,wall,0,H/2,-D/2); // Создается задняя стена
 addBox(g,.14,H,D,wall,-W/2,H/2,0); // Создается левая стена
 addBox(g,.14,H,D,wall,W/2,H/2,0); // Создается правая стена
 
 // Панорамные окна на дальней стене, с частично опущенными светлыми жалюзи.
 const glass=new THREE.MeshPhysicalMaterial({color:0x8eafbd,transparent:true,opacity:.3,roughness:.13}); // Создается материал стекла
 addBox(g,W-.25,2.4,.06,glass,0,2.05,D/2-.08,{castShadow:false}); // Создается панорамное окно, без тени
 const frame=materials.frame; // Создается материал рамки
 for(let xx=-W/2+.18;xx<=W/2;xx+=1.6)addBox(g,.06,2.5,.09,frame,xx,2.05,D/2-.035,{castShadow:false}); // Создаются вертикальные рамки
 addBox(g,W-.2,.06,.09,frame,0,.86,D/2-.035,{castShadow:false}); // Создается горизонтальная рамка
 const blind=new THREE.MeshStandardMaterial({color:0xe6e3dc,roughness:.95}); // Создается светлый матовый материал жалюзи
 for(let i=0;i<5;i++)addBox(g,1.5,.98,.035,blind,-3.2+i*1.6,2.78,D/2-.005,{castShadow:false}); // Создаются пять отдельных прямоугольных панелей жалюзи

 // Стеклянный фасад с отдельной дверью и матовой геометрической плёнкой.
 createFrostedGlassPanel(g,2.55,3.05,-2.0,1.62,-D/2+.08,0); // Создается первую матовую стеклянную перегородку
 createFrostedGlassPanel(g,2.2,3.05,2.45,1.62,-D/2+.08,0); // Создается вторую матовую стеклянную перегородку
 createGlassDoor(g,.75,0,-D/2+.09,Math.PI/2,'А303'); // Создается стеклянная дверь с надписью "А303"

 // Передняя учебная зона: переносная доска и настенный экран.
 createWhiteboard(g,-1.55,1.9,-D/2+.12,0); // Вызываем функцию создания доски
 // Создаём отдельную группу для телевизора; Создаём чёрный корпус телевизора; Создаём экран телевизора; Устанавливаем положение телевизора; Поворачиваем телевизор на 90 градусов вокруг вертикальной оси Y; Добавляем телевизор в группу комнаты
 const tv=new THREE.Group();addBox(tv,1.65,.98,.07,materials.black,0,0,0);addBox(tv,1.54,.87,.02,materials.screen,0,0,.045);tv.position.set(W/2-.13,2.15,-.9);tv.rotation.y=-Math.PI/2;g.add(tv);
 // Вызываем функцию создания потолка
 createGridCeiling(g,W,D,H,[[-2.4,-2.4],[0,-2.4],[2.4,-2.4],[-2.4,0],[0,0],[2.4,0],[-2.4,2.4],[0,2.4],[2.4,2.4]]);
 const vent=new THREE.MeshStandardMaterial({color:0x777b79,roughness:.8}); // Создаём серый материал вентиляционной решётки
 addBox(g,.62,.035,.42,vent,-2.8,H-.12,-2.45,{castShadow:false}); // Создаём вентиляционную решётку на потолке

 // В А303 мебель собрана в более выраженные ряды; количество и позиции отличаются от А301.
 // Создаём массив rows
 const rows=[[-2.35,-2.45],[-.25,-2.45],[1.85,-2.45],[-2.35,-.35],[-.25,-.35],[1.85,-.35],[-2.35,1.75],[-.25,1.75],[1.85,1.75]];
 rows.forEach(([tx,tz])=>{ // Это цикл проходит по каждой паре координат в массиве
   const t=createTable(g,tx,tz,1.6,.72);t.userData.bounds={minX:-W/2+.35,maxX:W/2-.35,minZ:-D/2+.4,maxZ:D/2-.4}; // Создаём стол
   const c1=createChair(g,tx-.48,tz+.56,Math.PI),c2=createChair(g,tx+.48,tz+.56,Math.PI); // Создаём два стула
   c1.userData.bounds=c2.userData.bounds=t.userData.bounds; // Задаём границы для стульев и стола
 });
 createWaterDispenser(g,3.35,3.05); // Создаём кулер для воды
 return {group:g,bounds:{minX:x-W/2,maxX:x+W/2,minZ:z-D/2,maxZ:z+D/2}}; // Возвращаем объект с группой и границами комнаты
}
