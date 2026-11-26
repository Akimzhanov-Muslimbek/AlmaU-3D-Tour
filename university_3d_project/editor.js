import * as THREE from "three"; // Импортируем библиотеку Three.js для работы с 3D-графикой

import { // Импортируем функции и материалы из модуля structures.js
  createTable,
  createChair,
  createComputer,
  createCeilingLight,
  createWhiteboard,
  registerEditable
} from "./structures.js";


/* =========================================================
   1. ЗАПУСК РЕДАКТОРА
   ========================================================= */

export function installEditor({ // Экспортируем функцию установки редактора, которая принимает объект с параметрами
  scene,
  camera,
  renderer,
  controls,
  statusElement
}) {

  /* -------------------------------------------------------
     1.1. Список объектов, доступных для редактирования
     ------------------------------------------------------- */

  const objects = [];// Создаём массив для хранения объектов, которые можно редактировать

  // Находим в сцене объекты, отмеченные как редактируемые.
  scene.traverse((object) => {// Проходим по всем объектам в сцене
    if (object.userData?.isEditable) {// Если объект имеет свойство isEditable в userData, то он доступен для редактирования
      objects.push(object);// Добавляем объект в массив объектов, доступных для редактирования
    }
  });


  /* -------------------------------------------------------
     1.2. Инструменты для определения положения курсора
     ------------------------------------------------------- */

  const raycaster = new THREE.Raycaster();// Создаём объект Raycaster для определения пересечения луча с объектами сцены
  const pointer = new THREE.Vector2();// Создаём объект Vector2 для хранения координат курсора мыши в нормализованных координатах

  // Горизонтальная плоскость на уровне пола (Y = 0).
  const plane = new THREE.Plane(// Создаём плоскость, которая будет использоваться для определения положения курсора на уровне пола
    new THREE.Vector3(0, 1, 0),// Вектор нормали плоскости, направленный вверх (ось Y)
    0
  );

  const hitPoint = new THREE.Vector3();// Создаём объект Vector3 для хранения точки пересечения луча с плоскостью пола


  /* -------------------------------------------------------
     1.3. Состояние редактора
     ------------------------------------------------------- */

  let mode = null;              // Текущий режим редактора.
  let active = null;            // Объект, который сейчас редактируется.
  let valid = false;             // Можно ли разместить объект в текущем месте.
  let oldMaterials = [];         // Исходные материалы выбранного объекта.


  /* =========================================================
     2. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ИНТЕРФЕЙСА
     ========================================================= */

  // Показывает сообщение о текущем действии редактора.
  function status(message, success = null) {// Создаёт функцию для отображения сообщения о текущем действии редактора, принимает сообщение и необязательный параметр успеха
    statusElement.textContent = message;// Устанавливает текстовое содержимое элемента статуса на переданное сообщение

    statusElement.className =// Устанавливает класс элемента статуса в зависимости от значения success
      success === true 
        ? "good"
        : success === false
          ? "bad"
          : "";
  }


  // Получаем все кнопки редактора из HTML.
  const buttons = [ // Создаём массив для хранения кнопок редактора
    ...document.querySelectorAll("[data-edit]") // Находим все элементы с атрибутом data-edit и добавляем их в массив
  ];


  // Устанавливает режим и визуально выделяет соответствующую кнопку.
  function setMode(newMode) { // Создаёт функцию для установки режима редактора, принимает новый режим
    if (mode === newMode) return; // Если текущий режим совпадает с новым, выходим из функции
    mode = newMode;// Устанавливаем текущий режим на новый

    buttons.forEach((button) => {// Проходим по всем кнопкам редактора
      button.classList.toggle( // Переключаем класс "active" у кнопки в зависимости от того, соответствует ли её режим новому режиму
        "active", 
        button.dataset.edit === newMode 
      );
    });
  }


  /* =========================================================
     3. ПОЛУЧЕНИЕ КООРДИНАТ КУРСОРА
     ========================================================= */

  // Переводит положение мыши в точку на горизонтальной плоскости.
  function point(event) { // Создаёт функцию для получения координат курсора мыши на горизонтальной плоскости, принимает событие мыши
    const rect = renderer.domElement.getBoundingClientRect();// Получаем размеры и положение элемента рендерера относительно окна браузера

    // Нормализованные координаты мыши от -1 до +1.
    pointer.set(// Устанавливаем координаты указателя в нормализованные координаты мыши от -1 до +1
      ((event.clientX - rect.left) / rect.width) * 2 - 1,// Вычисляем нормализованную координату X курсора мыши
      -((event.clientY - rect.top) / rect.height) * 2 + 1// Вычисляем нормализованную координату Y курсора мыши
    );

    // Направляем луч из камеры через положение курсора.
    raycaster.setFromCamera(pointer, camera);

    // Возвращаем точку пересечения луча с плоскостью пола.
    const intersection = raycaster.ray.intersectPlane(
      plane,
      hitPoint
    );

    return intersection ? hitPoint.clone() : null;// Если есть пересечение луча с плоскостью пола, возвращаем точку пересечения, иначе возвращаем null
  }


  /* =========================================================
     4. ПОИСК РЕДАКТИРУЕМОГО ОБЪЕКТА
     ========================================================= */

  // Поднимаемся по иерархии родителей до корневой редактируемой группы.
  function root(object) {
    while (object && !object.userData.isEditable) {// Пока объект существует и не является редактируемым, поднимаемся по иерархии родителей
      object = object.parent;// Переходим к родительскому объекту
    }

    return object || null;// Возвращаем найденный редактируемый объект или null, если не найден
  }


  /* =========================================================
     5. ПРОВЕРКА ГЕОМЕТРИИ И СТОЛКНОВЕНИЙ
     ========================================================= */

  // Рассчитывает четыре угла прямоугольной области объекта
  // с учётом его мирового положения и поворота.
  function corners(object) {
    const width = object.userData.width / 2;
    const depth = object.userData.depth / 2;

    const position = object.getWorldPosition(
      new THREE.Vector3()
    );

    const quaternion = object.getWorldQuaternion(
      new THREE.Quaternion()
    );

    const euler = new THREE.Euler().setFromQuaternion(quaternion);

    const cos = Math.cos(euler.y);
    const sin = Math.sin(euler.y);

    const localCorners = [
      [-width, -depth],
      [ width, -depth],
      [ width,  depth],
      [-width,  depth]
    ];

    return localCorners.map(([x, z]) => ({
      x: position.x + x * cos + z * sin,
      z: position.z - x * sin + z * cos
    }));
  }


  // Проверяет пересечение двух прямоугольных объектов.
  // Используется метод разделяющих осей (SAT).
  function overlap(objectA, objectB) {
    const cornersA = corners(objectA);
    const cornersB = corners(objectB);

    const axes = [];

    // Получаем оси проверки для обоих прямоугольников.
    for (const polygon of [cornersA, cornersB]) {
      for (let i = 0; i < 2; i++) {
        const pointA = polygon[i];
        const pointB = polygon[i + 1];

        const dx = pointB.x - pointA.x;
        const dz = pointB.z - pointA.z;
        const length = Math.hypot(dx, dz);

        axes.push({
          x: -dz / length,
          z: dx / length
        });
      }
    }

    // Проверяем проекции прямоугольников на каждую ось.
    for (const axis of axes) {
      const projectionA = cornersA.map(
        (point) => point.x * axis.x + point.z * axis.z
      );

      const projectionB = cornersB.map(
        (point) => point.x * axis.x + point.z * axis.z
      );

      const separated =
        Math.max(...projectionA) <= Math.min(...projectionB) + 0.001 ||
        Math.max(...projectionB) <= Math.min(...projectionA) + 0.001;

      // Если хотя бы на одной оси есть разделение,
      // объекты не пересекаются.
      if (separated) {
        return false;
      }
    }

    return true;
  }


  // Проверяет, не вышли ли углы объекта за заданные границы.
  function within(object) {
    const bounds = object.userData.bounds;

    // Если границы не заданы, эта проверка считается пройденной.
    if (!bounds) {
      return true;
    }

    return corners(object).every((point) => (
      point.x >= bounds.minX &&
      point.x <= bounds.maxX &&
      point.z >= bounds.minZ &&
      point.z <= bounds.maxZ
    ));
  }


  // Общая проверка: объект внутри границ и не пересекается с другими.
  function canPlace(object) {
    return (
      within(object) &&
      objects.every((other) => (
        other === object || overlap(object, other) === false
      ))
    );
  }


  /* =========================================================
     6. ВИЗУАЛЬНОЕ ВЫДЕЛЕНИЕ ОБЪЕКТА
     ========================================================= */

  // Временно окрашивает объект, чтобы показать, что он выбран.
  function tint(object) {
    oldMaterials = [];

    object.traverse((child) => {
      if (!child.isMesh) {
        return;
      }

      // Сохраняем исходный материал.
      oldMaterials.push([
        child,
        child.material
      ]);

      // Создаём копию материала и меняем её цвет.
      const material = child.material.clone();

      if (material.color) {
        material.color.set(0x35d46a);
      }

      material.transparent = true;
      material.opacity = 0.65;

      child.material = material;
    });
  }


  // Возвращает объекту исходные материалы.
  function restore() {
    for (const [child, material] of oldMaterials) {
      child.material.dispose?.();
      child.material = material;
    }

    oldMaterials = [];
  }


  // Окрашивает выбранный объект:
  // зелёный — место свободно, красный — размещение запрещено.
  function color(isValid) {
    valid = isValid;

    active?.traverse((child) => {
      if (child.isMesh && child.material?.color) {
        child.material.color.set(
          isValid ? 0x35d46a : 0xef3434
        );
      }
    });
  }


  /* =========================================================
     7. ОТМЕНА ТЕКУЩЕГО ДЕЙСТВИЯ
     ========================================================= */

  function cancel() {
    // Если объект только что добавлялся, удаляем его из сцены.
    if (active && mode?.startsWith("add:")) {
      scene.remove(active);

      const index = objects.indexOf(active);

      if (index >= 0) {
        objects.splice(index, 1);
      }
    } else if (active) {
      // Если редактировался существующий объект,
      // возвращаем его исходные материалы.
      restore();
    }

    active = null;

    setMode(null);
    controls.enabled = true;

    status("Действие отменено.");
  }


  /* =========================================================
     8. ДОБАВЛЕНИЕ НОВЫХ ОБЪЕКТОВ
     ========================================================= */

  function add(type) {
    // Сначала завершаем предыдущее действие.
    cancel();

    // Функции создания объектов из structures.js.
    const makers = {
      table: () => createTable(scene, 0, 0),

      chair: () => createChair(scene, 0, 0),

      computer: () => createComputer(scene, 0, 0.82, 0),

      light: () => createCeilingLight(scene, 0, 2.9, 0),

      board: () => createWhiteboard(scene, 0, 1.9, 0)
    };

    // Создаём выбранный объект.
    active = makers[type]();

    // Добавляем его в список редактируемых объектов.
    objects.push(active);

    // При наличии глобальных границ назначаем их новому объекту.
    active.userData.bounds = window.currentEditBounds || null;

    // Включаем режим добавления.
    mode = `add:${type}`;

    // Подсвечиваем новый объект и отключаем управление камерой.
    tint(active);
    controls.enabled = false;

    setMode(mode);

    status(
      "Передвиньте объект курсором и нажмите, чтобы разместить."
    );
  }


  /* =========================================================
     9. ОБРАБОТЧИКИ КНОПОК РЕДАКТОРА
     ========================================================= */

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.edit;

      // Добавление объекта.
      if (action.startsWith("add:")) {
        add(action.slice(4));
      }

      // Режим перемещения.
      else if (action === "move") {
        cancel();

        setMode("move");
        controls.enabled = false;

        status("Выберите объект, затем переместите его.");
      }

      // Режим удаления.
      else if (action === "delete") {
        cancel();

        setMode("delete-select");
        controls.enabled = false;

        status("Нажмите на объект, который нужно удалить.");
      }

      // Поворот активного объекта на 90 градусов.
      else if (action === "rotate") {
        if (!active) {
          status("Сначала выберите объект.");
          return;
        }

        active.rotation.y += Math.PI / 2;

        color(canPlace(active));
      }

      // Отмена текущего действия.
      else {
        cancel();
      }
    });
  });


  /* =========================================================
     10. ПЕРЕМЕЩЕНИЕ ОБЪЕКТА ПРИ ДВИЖЕНИИ МЫШИ
     ========================================================= */

  renderer.domElement.addEventListener("pointermove", (event) => {
    // Если редактор не активен или объект не выбран,
    // ничего не делаем.
    if (!mode || !active) {
      return;
    }

    const position = point(event);

    if (!position) {
      return;
    }

    // Меняем положение объекта по горизонтальным осям.
    active.position.x = position.x;
    active.position.z = position.z;

    // Проверяем, можно ли поставить объект в этом месте.
    color(canPlace(active));

    // Показываем пользователю результат проверки.
    status(
      valid
        ? "Свободное место — нажмите для подтверждения."
        : "Пересечение или выход за границы.",
      valid
    );
  });


  /* =========================================================
     11. ОБРАБОТКА НАЖАТИЯ МЫШИ
     ========================================================= */

  renderer.domElement.addEventListener("pointerup", (event) => {
    if (!mode) {
      return;
    }

    const position = point(event);


    /* -------------------------------------------------------
       11.1. УДАЛЕНИЕ ВЫБРАННОГО ОБЪЕКТА
       ------------------------------------------------------- */

    if (mode === "delete-select") {
      raycaster.setFromCamera(pointer, camera);

      const intersection = raycaster.intersectObjects(
        objects,
        true
      )[0];

      const target = intersection
        ? root(intersection.object)
        : null;

      if (target) {
        // Удаляем объект из его родительской группы.
        target.parent?.remove(target);

        // Удаляем объект из списка редактора.
        const index = objects.indexOf(target);

        if (index >= 0) {
          objects.splice(index, 1);
        }

        status("Объект удалён.", true);
      } else {
        status("Не удалось выбрать объект.", false);
      }

      setMode(null);
      controls.enabled = true;

      return;
    }


    /* -------------------------------------------------------
       11.2. ВЫБОР ОБЪЕКТА ДЛЯ ПЕРЕМЕЩЕНИЯ
       ------------------------------------------------------- */

    if (mode === "move" && !active) {
      raycaster.setFromCamera(pointer, camera);

      const intersection = raycaster.intersectObjects(
        objects,
        true
      )[0];

      if (!intersection) {
        return;
      }

      active = root(intersection.object);

      // Сохраняем мировое положение объекта при переносе
      // из группы кабинета непосредственно в сцену.
      scene.attach(active);

      tint(active);

      active.userData.bounds =
        window.currentEditBounds || active.userData.bounds;

      status("Переместите объект и нажмите ещё раз.");

      return;
    }


    /* -------------------------------------------------------
       11.3. ПОДТВЕРЖДЕНИЕ РАЗМЕЩЕНИЯ
       ------------------------------------------------------- */

    if (active && position) {
      if (canPlace(active)) {
        // Возвращаем исходный материал.
        restore();

        active = null;

        setMode(null);
        controls.enabled = true;

        status("Изменения сохранены.", true);
      } else {
        status(
          "Нельзя разместить здесь: есть пересечение или выход за границы.",
          false
        );
      }
    }
  });


  /* =========================================================
     12. ОБРАБОТКА КЛАВИАТУРЫ
     ========================================================= */

  window.addEventListener("keydown", (event) => {

    // Escape — отмена текущего действия.
    if (event.key === "Escape") {
      cancel();
    }

    // Q — поворот влево на 15 градусов.
    // E — поворот вправо на 15 градусов.
    if (
      active &&
      (
        event.key.toLowerCase() === "q" ||
        event.key.toLowerCase() === "e"
      )
    ) {
      const direction =
        event.key.toLowerCase() === "q" ? -1 : 1;

      active.rotation.y += direction * Math.PI / 12;

      color(canPlace(active));
    }
  });


  /* =========================================================
     13. РЕЗУЛЬТАТ РАБОТЫ РЕДАКТОРА
     ========================================================= */

  return {
    objects,
    cancel
  };
}
