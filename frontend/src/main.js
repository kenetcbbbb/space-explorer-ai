import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// A. Создаём 3D-сцену, камеру и renderer
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x03050a);
scene.fog = new THREE.FogExp2(0x03050a, 0.0012);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 2000);
camera.position.set(0, 30, 65);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.getElementById('space-root').appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4;
controls.maxDistance = 350;

// B. Освещение

 // B. Освещение планет

// Мягкий общий свет, чтобы тёмная сторона планет
// не становилась полностью чёрной
const ambientLight = new THREE.AmbientLight(
  0x9baed0,
  1.1
);

scene.add(ambientLight);

// Дополнительный свет сверху
const hemisphereLight = new THREE.HemisphereLight(
  0xc5ddff,
  0x29202d,
  0.8
);

scene.add(hemisphereLight);

// Свет Солнца
const sunlight = new THREE.PointLight(
  0xffe0a1,
  2200,
  500,
  1.4
);

scene.add(sunlight);


// C. Солнце и несколько слоёв сияния

const sunTexture = new THREE.TextureLoader().load(
  '/textures/sun.jpg'
);

sunTexture.colorSpace = THREE.SRGBColorSpace;

const sun = new THREE.Mesh(
  new THREE.SphereGeometry(3, 96, 96),

  new THREE.MeshBasicMaterial({
    map: sunTexture
  })
);

scene.add(sun);


function addSunGlow(radius, color, opacity) {
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.BackSide, depthWrite: false })
  );
  sun.add(glow);
}
addSunGlow(3.6, 0xffa52f, 0.18);
addSunGlow(5.2, 0xffb84a, 0.07);
addSunGlow(8, 0xff9d32, 0.025);

// D. Звёзды: тысячи маленьких точек
const starPositions = [];
for (let i = 0; i < 6500; i++) {
  starPositions.push((Math.random() - 0.5) * 900, (Math.random() - 0.5) * 900, (Math.random() - 0.5) * 900);
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xdce7ff, size: 0.55 }));
scene.add(stars);

// E. Создаём планеты. Все расстояния здесь условные, не масштаб Солнечной системы.

const textureLoader = new THREE.TextureLoader();

function loadPlanetTexture(name) {
  const texture = textureLoader.load(
    `/textures/${name.toLowerCase()}.jpg`,
    undefined,
    undefined,
    error => {
      console.warn(
        `Не удалось загрузить текстуру ${name}`,
        error
      );
    }
  );

  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

const planets = [];
const settings = [
  ['Mercury','Меркурий',0.38,0x9b9891,7,0.010,'Самая маленькая планета Солнечной системы.'],
  ['Venus','Венера',0.62,0xd7a86f,10,0.007,'Планета с плотной атмосферой и сильным парниковым эффектом.'],
  ['Earth','Земля',0.66,0x3c8bd8,14,0.005,'Наш дом — единственная известная планета с подтверждённой жизнью.'],
  ['Mars','Марс',0.50,0xc65d3b,18,0.004,'Красная планета, на которой изучают следы древней воды.'],
  ['Jupiter','Юпитер',1.65,0xc9a17c,25,0.0025,'Крупнейшая планета Солнечной системы, газовый гигант.'],
  ['Saturn','Сатурн',1.35,0xd7c49b,33,0.0018,'Газовый гигант, знаменитый своей системой колец.'],
  ['Uranus','Уран',1.00,0x83cbd2,41,0.0013,'Ледяной гигант, вращающийся почти на боку.'],
  ['Neptune','Нептун',0.98,0x3b65d8,49,0.0010,'Далёкий ледяной гигант с быстрыми ветрами.']
];


function createPlanet(item) {
  const [
    name,
    russianName,
    radius,
    color,
    distance,
    speed,
    description
  ] = item;

  // Загружаем изображение планеты
  const texture = loadPlanetTexture(name);

  // Создаём красивую сферу с текстурой
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 96, 96),

    new THREE.MeshStandardMaterial({
      map: texture,
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.0
    })
  );

  planet.userData = {
    name,
    russianName,
    radius,
    distance,
    speed,
    description,
    angle: Math.random() * Math.PI * 2
  };

  scene.add(planet);
  planets.push(planet);

  return planet;
}

settings.forEach(createPlanet);

 // Луна — спутник Земли

const earth = planets.find(
  planet => planet.userData.name === 'Earth'
);

// Группа, вокруг которой будет вращаться Луна
const moonOrbit = new THREE.Group();

earth.add(moonOrbit);

// Загружаем текстуру Луны
const moonTexture = new THREE.TextureLoader().load(
  '/textures/moon.jpg'
);

moonTexture.colorSpace = THREE.SRGBColorSpace;

// Создаём сферу Луны
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.18, 64, 64),

  new THREE.MeshStandardMaterial({
    map: moonTexture,
    roughness: 1.0,
    metalness: 0.0
  })
);

// Расстояние от Земли в масштабе нашей модели
moon.position.set(1.8, 0, 0);

moon.userData = {
  name: 'Moon',
  russianName: 'Луна',
  radius: 0.18,
  distance: 0.00257,
  type: 'Спутник Земли',
  description:
    'Естественный спутник Земли. Луна влияет на приливы и отливы и является единственным небесным телом, на поверхности которого побывали люди.'
};

moonOrbit.add(moon);


 // F. Красивые кольца Сатурна

 // F. Кольца Сатурна с тонкой полосатой текстурой

const saturn = planets.find(
  planet => planet.userData.name === 'Saturn'
);

// Создаём текстуру колец процедурно
const ringCanvas = document.createElement('canvas');

ringCanvas.width = 2048;
ringCanvas.height = 8;

const ringContext = ringCanvas.getContext('2d');

const ringImage = ringContext.createImageData(
  ringCanvas.width,
  ringCanvas.height
);

for (let x = 0; x < ringCanvas.width; x++) {
  const t = x / ringCanvas.width;

  // Множество тонких полос
  const bands =
    Math.sin(t * 420) * 0.12 +
    Math.sin(t * 950) * 0.07 +
    Math.sin(t * 1800) * 0.035;

  // Общая яркость кольца
  let brightness = 0.72 + bands;

  // Щель Кассини — тёмный промежуток
  if (t > 0.58 && t < 0.63) {
    brightness *= 0.12;
  }

  // Более тёмная внутренняя область
  if (t < 0.12) {
    brightness *= 0.55;
  }

  // Внешний край становится прозрачнее
  let alpha = 220;

  if (t > 0.88) {
    alpha = Math.max(
      0,
      220 * (1 - (t - 0.88) / 0.12)
    );
  }

  for (let y = 0; y < ringCanvas.height; y++) {
    const index =
      (y * ringCanvas.width + x) * 4;

    ringImage.data[index] =
      190 * brightness;

    ringImage.data[index + 1] =
      170 * brightness;

    ringImage.data[index + 2] =
      130 * brightness;

    ringImage.data[index + 3] =
      alpha;
  }
}

ringContext.putImageData(ringImage, 0, 0);

// Создаём текстуру
const ringTexture = new THREE.CanvasTexture(
  ringCanvas
);

ringTexture.colorSpace = THREE.SRGBColorSpace;

// Геометрия кольца
const ringGeometry = new THREE.RingGeometry(
  saturn.userData.radius * 1.25,
  saturn.userData.radius * 2.5,
  512
);

// Материал кольца
const ringMaterial = new THREE.MeshBasicMaterial({
  map: ringTexture,
  transparent: true,
  side: THREE.DoubleSide,
  depthWrite: false
});

const saturnRings = new THREE.Mesh(
  ringGeometry,
  ringMaterial
);

// Наклон колец
saturnRings.rotation.x = -Math.PI / 2.35;

saturn.add(saturnRings);


// G. Орбиты
const orbitMeshes = [];
function createOrbit(distance) {
  const orbit = new THREE.Mesh(
    new THREE.RingGeometry(distance - 0.025, distance + 0.025, 160),
    new THREE.MeshBasicMaterial({ color: 0x7d8290, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  orbit.rotation.x = -Math.PI / 2;
  scene.add(orbit);
  orbitMeshes.push(orbit);
}
settings.forEach(item => createOrbit(item[4]));

// H. Пояс астероидов
const asteroidPositions = [];
for (let i = 0; i < 2800; i++) {
  const angle = Math.random() * Math.PI * 2;
  const distance = 20.5 + Math.random() * 3.5;
  asteroidPositions.push(Math.cos(angle) * distance, (Math.random() - 0.5) * 1.2, Math.sin(angle) * distance);
}
const asteroidGeometry = new THREE.BufferGeometry();
asteroidGeometry.setAttribute('position', new THREE.Float32BufferAttribute(asteroidPositions, 3));
const asteroids = new THREE.Points(asteroidGeometry, new THREE.PointsMaterial({ color: 0x9b958c, size: 0.055 }));
scene.add(asteroids);

// Все объекты, которые можно выбрать мышкой
const selectableObjects = [...planets, moon];

// J. Камера и перелёт

let travel = null;
let selectedObject = null;
let lastObjectPosition = null;

function flyTo(object) {
  selectedObject = object;

  const radius = object.userData.radius || 1;

  // Камера будет приближаться под углом,
  // чтобы планету было красиво видно
  const direction = new THREE.Vector3(
    1,
    0.45,
    1
  ).normalize();

  const isSaturn = object.userData.name === 'Saturn';

const distance = isSaturn
  ? radius * 7.5
  : Math.max(radius * 4.5, 6);

  const offset = direction.multiplyScalar(distance);

  travel = {
    start: performance.now(),
    duration: 3500,

    from: camera.position.clone(),

    offset,

    oldTarget: controls.target.clone(),

    object
  };

  showReport(object);
}


const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

renderer.domElement.addEventListener('click', event => {
  const rect = renderer.domElement.getBoundingClientRect();

  mouse.x =
    ((event.clientX - rect.left) / rect.width) * 2 - 1;

  mouse.y =
    -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const hits = raycaster.intersectObjects(
    selectableObjects,
    false
  );

  if (hits.length > 0) {
    const object = hits[0].object;

    flyTo(object);

    addLog(
      `Объект выбран: ${object.userData.russianName}`
    );
  }
});



// K. Панель научного отчёта
const report = document.getElementById('report');

function showReport(object) {
  document.getElementById('report-name').textContent =
    object.userData.name.toUpperCase();

  document.getElementById('report-description').textContent =
    object.userData.description;

  const stats = document.getElementById('report-stats');
  stats.replaceChildren();

  [
    ['Объект', object.userData.russianName],
    ['Тип', object.userData.type || 'Планета'],
    ['Орбита', `${object.userData.distance} AU*`],
    ['Радиус модели', `${object.userData.radius} units`]
  ].forEach(([label, value]) => {
    const cell = document.createElement('div');
    const small = document.createElement('small');
    const bold = document.createElement('b');

    small.textContent = label;
    bold.textContent = value;

    cell.append(small, bold);
    stats.appendChild(cell);
  });

  report.classList.remove('hidden');
}

document.getElementById('close-report').addEventListener('click', () => {
  report.classList.add('hidden');
});


// L. Demo AI-агент: анализирует ключевые слова и выполняет действие
const logs = document.getElementById('logs');
const logList = document.getElementById('log-list');
function addLog(text) {
  logs.classList.remove('hidden');
  const line = document.createElement('div');
  line.textContent = text;
  logList.appendChild(line);
  logList.scrollTop = logList.scrollHeight;
}
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function findPlanet(query) {
  const text = query.toLowerCase();

  return selectableObjects.find(object =>
    text.includes(object.userData.name.toLowerCase()) ||
    text.includes(object.userData.russianName.toLowerCase())
  );
}


async function research(query) {
  logList.replaceChildren();
  report.classList.add('hidden');

  addLog('Запрос получен. Подключение к Backend...');
  
  try {
    // Отправляем запрос на Python-сервер
    const response = await fetch(
      'https://space-explorer-ai-backend.onrender.com/api/research',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: query
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    // Получаем ответ Backend
    const data = await response.json();

    addLog('Соединение с Backend установлено.');
    await pause(400);

    addLog('Ответ получен. Анализирую результат...');

    if (data.status === 'success') {
      addLog(`Backend обнаружил объект: ${data.object}.`);

      // Находим соответствующий объект в 3D-сцене
      const object = findPlanet(query);

      if (object) {
        await pause(500);

        addLog('Построение маршрута...');
        await pause(500);

        addLog('Warp sequence initiated...');

        flyTo(object);

        addLog('Target detected. Research mode activated.');
      } else {
        addLog('Объект найден Backend, но отсутствует в 3D-сцене.');
      }

    } else {
      addLog(data.message || 'Объект не найден.');
      addLog('Попробуй: «Найди Сатурн» или «Найди Луну».');
    }

  } catch (error) {
    console.error('Backend connection error:', error);

    addLog('Ошибка подключения к Backend.');
    addLog('Проверь доступность сервера Render.');
  }
}

const form = document.getElementById('research-form');
const input = document.getElementById('research-input');
form.addEventListener('submit', event => {
  event.preventDefault();
  const query = input.value.trim();
  if (query) research(query);
  input.value = '';
});
document.querySelectorAll('[data-query]').forEach(button => {
  button.addEventListener('click', () => {
    input.value = button.dataset.query;
    research(button.dataset.query);
  });
});

// M. Кнопки управления камерой
document.getElementById('zoom-in').onclick = () => camera.position.sub(controls.target).multiplyScalar(0.82).add(controls.target);
document.getElementById('zoom-out').onclick = () => camera.position.sub(controls.target).multiplyScalar(1.22).add(controls.target);
document.getElementById('reset-camera').onclick = () => {
  travel = { start: performance.now(), duration: 2200, from: camera.position.clone(), to: new THREE.Vector3(0, 30, 65), oldTarget: controls.target.clone(), target: new THREE.Vector3(0, 0, 0), object: null };
};
let showOrbits = true;
document.getElementById('toggle-orbits').onclick = () => {
  showOrbits = !showOrbits;
  orbitMeshes.forEach(mesh => mesh.visible = showOrbits);
};

// N. Главный цикл: обновляет движение и рисует каждый кадр
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  sun.rotation.y += delta * 0.08;
  moonOrbit.rotation.y += delta * 0.18;
moon.rotation.y += delta * 0.05;
  planets.forEach(planet => {
    planet.userData.angle += planet.userData.speed;
    const a = planet.userData.angle;
    const d = planet.userData.distance;
    planet.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
    planet.rotation.y += delta * 0.15;
  });
  asteroids.rotation.y += delta * 0.012;
  stars.rotation.y += delta * 0.0015;


if (travel) {
  const t = Math.min(
    (performance.now() - travel.start) / travel.duration,
    1
  );

  // Плавное ускорение и замедление
  const smooth = t * t * (3 - 2 * t);

  // Берём актуальное положение планеты
  const objectPosition =
    travel.object.position.clone();

  // Камера летит к текущему положению объекта
  const destination =
    objectPosition.clone().add(travel.offset);

  camera.position.lerpVectors(
    travel.from,
    destination,
    smooth
  );

  controls.target.lerpVectors(
    travel.oldTarget,
    objectPosition,
    smooth
  );

  // Эффект ускорения во время перелёта
  camera.fov = 60 + Math.sin(t * Math.PI) * 10;
  camera.updateProjectionMatrix();

  if (t >= 1) {
    camera.position.copy(destination);
    controls.target.copy(objectPosition);

    travel = null;

    lastObjectPosition =
      selectedObject.position.clone();

    camera.fov = 60;
    camera.updateProjectionMatrix();
  }
}


else if (selectedObject) {
  // Следим за планетой, пока она движется по орбите
  const currentPosition =
    selectedObject.position.clone();

  if (lastObjectPosition) {
    const movement = currentPosition
      .clone()
      .sub(lastObjectPosition);

    camera.position.add(movement);
  }

  controls.target.copy(currentPosition);

  lastObjectPosition = currentPosition;
}

  controls.update();
  renderer.render(scene, camera);
}
animate();

// O. Подстраиваем сцену под изменение размера окна
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
