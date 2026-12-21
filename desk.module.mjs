
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

/* ============================================================
   الكيان — The Entity's Desk
   One persistent 3D environment. Only the camera and explicitly
   animated components ever move; nothing is regenerated.
   ============================================================ */

const RED = 0xF41100;
const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- content (from the ALKAYAN site) ---------------- */
const SERVICES = [
  { ar:'حلول التجارة الإلكترونية', en:'E-COMMERCE SOLUTIONS', num:'01',
    desc:'تطوير تجربة المتجر ومحتواه ورحلة العميل، مع الاهتمام بوضوح المنتجات وسهولة التصفح وتحسين نقاط التحويل.',
    items:['تجربة المتجر وصفحاته','تحسين عرض المنتجات والمحتوى','تطوير تجربة سلة والمتاجر الرقمية'] },
  { ar:'التسويق بالأداء', en:'PERFORMANCE MARKETING', num:'02',
    desc:'تخطيط الحملات الرقمية وإدارتها وتحليلها وفق أهداف العمل والجمهور والميزانية المتاحة.',
    items:['تخطيط الحملات الإعلانية','قياس الأداء والتحسين','تقارير واضحة ومؤشرات ذات معنى'] },
  { ar:'استراتيجية وهوية العلامة', en:'BRAND STRATEGY & IDENTITY', num:'03',
    desc:'تحديد موقع العلامة وشخصيتها ورسائلها، ثم ترجمتها إلى نظام بصري واتصالي متماسك.',
    items:['استراتيجية وتموضع العلامة','الهوية البصرية والإرشادات','نبرة الصوت والرسائل'] },
  { ar:'إدارة التواصل الاجتماعي', en:'SOCIAL MEDIA MANAGEMENT', num:'04',
    desc:'إدارة حضور العلامة على المنصات عبر تخطيط المحتوى وتطوير الرسائل والتصميم والنشر.',
    items:['استراتيجية المحتوى','التصميم وإعداد التقويم','متابعة التفاعل والتقارير'] },
  { ar:'الإنتاج الإبداعي', en:'CREATIVE PRODUCTION', num:'05',
    desc:'إنتاج أصول بصرية ومحتوى إبداعي يخدم الحملات ويعكس شخصية العلامة.',
    items:['تصميم الحملات والإعلانات','المحتوى البصري والرقمي','المواد التسويقية'] },
];

const PROJECTS = [
  { ar:'استراتيجية وهوية العلامة', en:'BRAND SYSTEM', num:'01',
    challenge:'بناء حضور متماسك يعبّر عن شخصية العلامة ويمنحها تموضعاً واضحاً في السوق.',
    strategy:'تحديد الموقع والرسائل والهوية البصرية كنظام واحد مترابط.',
    exec:'تطوير الهوية والإرشادات وتوحيد نقاط الاتصال.',
    note:'دراسة الحالة المعتمدة قيد التوثيق — لن تُعرض النتائج قبل اعتمادها.' },
  { ar:'تجربة تجارة إلكترونية', en:'COMMERCE EXPERIENCE', num:'02',
    challenge:'تجربة متجر لا تعكس قيمة المنتجات ولا تدعم رحلة العميل بوضوح.',
    strategy:'إعادة تصميم تجربة التصفح وعرض المنتجات ونقاط التحويل.',
    exec:'تطوير صفحات المتجر والمحتوى وتجربة السلة.',
    note:'دراسة الحالة المعتمدة قيد التوثيق — لن تُعرض النتائج قبل اعتمادها.' },
  { ar:'حملة تسويقية وإبداعية', en:'CAMPAIGN CREATIVE', num:'03',
    challenge:'رسائل متفرقة لا تصل إلى الجمهور المستهدف بفعالية.',
    strategy:'حملة بأهداف قابلة للقياس وربط الاستثمار بالنتائج.',
    exec:'تصميم الحملات وإنتاج الأصول البصرية وإدارتها وتحليلها.',
    note:'دراسة الحالة المعتمدة قيد التوثيق — لن تُعرض النتائج قبل اعتمادها.' },
  { ar:'حضور رقمي متكامل', en:'DIGITAL PRESENCE', num:'04',
    challenge:'حضور رقمي غير مترابط بين المحتوى والإعلانات وتجربة العميل.',
    strategy:'خارطة طريق تربط الاستراتيجية بالهوية والتجربة والمحتوى والأداء.',
    exec:'مراجعة الحضور وتحديد الأولويات وفرص التحسين.',
    note:'دراسة الحالة المعتمدة قيد التوثيق — لن تُعرض النتائج قبل اعتمادها.' },
];

const CRYSTALS = [
  { ar:'النمو', en:'GROWTH', h:0.38,
    text:'نبدأ من أساس ثابت ونتحرك للأمام بخطوات واضحة — كل تكوين يخدم مرحلة النمو التالية.' },
  { ar:'الشراكة', en:'PARTNERSHIP', h:0.58,
    text:'نتحدث مع العميل كشريك، بلغة مباشرة وشفافة، لنبني قرارات مشتركة وأثراً مستداماً.' },
  { ar:'الإبداع', en:'CREATIVITY', h:0.78,
    text:'الشكل الجرافيكي يخدم الفكرة ولا يزاحمها — إبداع منضبط يترجم الاستراتيجية إلى تجربة.' },
  { ar:'التأثير', en:'IMPACT', h:0.98,
    text:'كل مادة لها هدف واحد واضح وتدعو لخطوة واحدة — أثر يمتد من التفاصيل إلى النتيجة.' },
];

/* ---------------- renderer / scene / camera ---------------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
} catch(e) {
  document.getElementById('fallback').style.display = 'grid';
  document.getElementById('loader').classList.add('hide');
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.6 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('viewport').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(0x000000, 0.05);

const camera = new THREE.PerspectiveCamera(40, innerWidth/innerHeight, 0.1, 60);
const HOME_POS = new THREE.Vector3(0, 3.05, isMobile ? 6.8 : 5.4);
const HOME_TGT = new THREE.Vector3(0, 1.02, 0);
camera.position.copy(HOME_POS);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(HOME_TGT);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 1.6;
controls.maxDistance = 9;
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = 1.45;
controls.minAzimuthAngle = -1.25;
controls.maxAzimuthAngle = 1.25;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.7;

/* HDR-style environment reflections (procedural, no external file) */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

/* ---------------- lights ---------------- */
scene.add(new THREE.HemisphereLight(0x2a2a30, 0x050505, 0.5));

const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
keyLight.position.set(3.5, 5.5, 3.0);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
keyLight.shadow.camera.left = -5; keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 5; keyLight.shadow.camera.bottom = -5;
keyLight.shadow.camera.near = 1; keyLight.shadow.camera.far = 14;
keyLight.shadow.bias = -0.0004;
keyLight.shadow.normalBias = 0.02;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xbfd0ff, 0.35);
fillLight.position.set(-4, 2.5, 2.5);
scene.add(fillLight);

try {
  RectAreaLightUniformsLib.init();
  const area = new THREE.RectAreaLight(0xffffff, 3.2, 6, 3);
  area.position.set(0, 4.2, 0.6);
  area.lookAt(0, 1, 0);
  scene.add(area);
} catch(e) { /* soft area light is an enhancement; key light covers it */ }

const redAccent = new THREE.PointLight(RED, 1.6, 7, 2);
redAccent.position.set(0.2, 1.7, 0.4);
scene.add(redAccent);

/* ---------------- procedural canvas textures ---------------- */
function makeCanvas(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function toTexture(c, srgb = true){
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function woodTexture(){
  const c = makeCanvas(1024, 512), x = c.getContext('2d');
  x.fillStyle = '#0a0a0a'; x.fillRect(0,0,1024,512);
  for (let i=0;i<340;i++){
    const y = Math.random()*512, len = 200+Math.random()*824, sx = Math.random()*1024-200;
    const g = 14 + Math.random()*38;
    x.strokeStyle = `rgba(${g},${g},${g},${0.10+Math.random()*0.22})`;
    x.lineWidth = 0.6 + Math.random()*2.2;
    x.beginPath(); x.moveTo(sx, y);
    x.bezierCurveTo(sx+len*0.3, y+(Math.random()-0.5)*7, sx+len*0.7, y+(Math.random()-0.5)*7, sx+len, y+(Math.random()-0.5)*4);
    x.stroke();
  }
  for (let i=0;i<2600;i++){ /* brushed-metal micro lines */
    const y = Math.random()*512;
    x.strokeStyle = `rgba(255,255,255,${Math.random()*0.05})`;
    x.lineWidth = 1;
    x.beginPath(); x.moveTo(Math.random()*1024, y); x.lineTo(Math.random()*1024, y); x.stroke();
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.5, 1.4);
  return t;
}

function leatherBump(){
  const c = makeCanvas(512, 512), x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0,0,512,512);
  for (let i=0;i<9000;i++){
    const v = 100 + Math.random()*60 | 0;
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.fillRect(Math.random()*512, Math.random()*512, 1.6, 1.6);
  }
  for (let i=0;i<260;i++){
    x.strokeStyle = 'rgba(60,60,60,.5)'; x.lineWidth = 0.7;
    const sx = Math.random()*512, sy = Math.random()*512;
    x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx+(Math.random()-0.5)*26, sy+(Math.random()-0.5)*26); x.stroke();
  }
  const t = toTexture(c, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  return t;
}

function logoTexture(){
  const c = makeCanvas(512, 512), x = c.getContext('2d');
  x.clearRect(0,0,512,512);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '800 150px Alexandria, Tajawal, sans-serif';
  x.fillStyle = 'rgba(255,255,255,.28)'; x.fillText('الكيان', 258, 218); /* emboss highlight */
  x.fillStyle = '#0a0a0a'; x.fillText('الكيان', 256, 216);
  x.font = '600 34px Alexandria, sans-serif';
  x.fillStyle = 'rgba(0,0,0,.85)'; x.fillText('A L  K A Y A N', 256, 310);
  x.strokeStyle = 'rgba(0,0,0,.7)'; x.lineWidth = 3;
  x.strokeRect(96, 120, 320, 240);
  return toTexture(c);
}

function photoTexture(variant){
  const c = makeCanvas(640, 448), x = c.getContext('2d');
  const g = x.createLinearGradient(0,0,640,448);
  g.addColorStop(0,'#e8e8e8'); g.addColorStop(0.55,'#9a9a9a'); g.addColorStop(1,'#2b2b2b');
  x.fillStyle = g; x.fillRect(0,0,640,448);
  x.fillStyle = 'rgba(255,255,255,.85)';
  if (variant === 0){ x.beginPath(); x.moveTo(320,60); x.lineTo(520,380); x.lineTo(120,380); x.closePath(); x.fill(); }
  if (variant === 1){ x.beginPath(); x.arc(320,220,150,0,Math.PI*2); x.fill(); x.fillStyle='#111'; x.beginPath(); x.arc(320,220,90,0,Math.PI*2); x.fill(); }
  if (variant === 2){ for(let i=0;i<5;i++){ x.fillRect(90+i*95, 90, 55, 270); } }
  if (variant === 3){ x.beginPath(); x.moveTo(80,380); x.lineTo(240,140); x.lineTo(400,300); x.lineTo(560,90); x.lineTo(560,380); x.closePath(); x.fill(); }
  x.fillStyle = 'rgba(0,0,0,.9)'; x.fillRect(0, 392, 640, 56);
  x.fillStyle = '#fff'; x.font = '700 26px Tajawal, sans-serif'; x.textAlign = 'right';
  x.fillText('الكيان — حملة ' + ['٠١','٠٢','٠٣','٠٤'][variant], 616, 430);
  x.fillStyle = '#F41100'; x.fillRect(24, 404, 60, 6);
  for (let i=0;i<5200;i++){ const v = Math.random()*255|0; x.fillStyle = `rgba(${v},${v},${v},.08)`; x.fillRect(Math.random()*640, Math.random()*448, 1.4, 1.4); }
  return toTexture(c);
}

/* dossier pages */
const PAGE_W = 1024, PAGE_H = 1420;
const indexCanvas = makeCanvas(PAGE_W, PAGE_H);
const detailCanvas = makeCanvas(PAGE_W, PAGE_H);
const indexTex = toTexture(indexCanvas);
const detailTex = toTexture(detailCanvas);

const ROW_TOP = 300, ROW_H = 176, ROW_GAP = 22;
function rowCenterY(i){ return ROW_TOP + i*(ROW_H+ROW_GAP) + ROW_H/2; }

function drawIndex(hover = -1){
  const x = indexCanvas.getContext('2d');
  x.fillStyle = '#f6f1e6'; x.fillRect(0,0,PAGE_W,PAGE_H);
  for (let i=0;i<2600;i++){ x.fillStyle = `rgba(120,110,90,${Math.random()*0.05})`; x.fillRect(Math.random()*PAGE_W, Math.random()*PAGE_H, 1.5, 1.5); }
  x.fillStyle = '#0a0a0a'; x.textAlign = 'center';
  x.font = '800 84px Alexandria, Tajawal, sans-serif';
  x.fillText('خدمات الكيان', PAGE_W/2, 150);
  x.font = '600 26px Alexandria, sans-serif'; x.fillStyle = '#8a8378';
  x.fillText('A L K A Y A N   ·   S E R V I C E S', PAGE_W/2, 205);
  x.fillStyle = '#F41100'; x.fillRect(PAGE_W/2-70, 232, 140, 5);
  SERVICES.forEach((s, i) => {
    const y = ROW_TOP + i*(ROW_H+ROW_GAP);
    if (i === hover){ x.fillStyle = 'rgba(244,17,0,.10)'; x.fillRect(56, y, PAGE_W-112, ROW_H); }
    x.strokeStyle = 'rgba(20,20,20,.18)'; x.lineWidth = 2; x.strokeRect(56, y, PAGE_W-112, ROW_H);
    x.fillStyle = '#F41100'; x.font = '800 54px Alexandria, sans-serif'; x.textAlign = 'left';
    x.fillText(s.num, 84, y + ROW_H/2 + 20);
    x.fillStyle = '#141414'; x.font = '700 52px Tajawal, sans-serif'; x.textAlign = 'right';
    x.fillText(s.ar, PAGE_W-84, y + ROW_H/2 + 8);
    x.fillStyle = '#8a8378'; x.font = '600 22px Alexandria, sans-serif';
    x.fillText(s.en, PAGE_W-84, y + ROW_H/2 + 52);
  });
  x.fillStyle = '#8a8378'; x.font = '500 24px Tajawal, sans-serif'; x.textAlign = 'center';
  x.fillText('اختر خدمة لقلب الصفحة وعرض تفاصيلها', PAGE_W/2, PAGE_H-60);
  indexTex.needsUpdate = true;
}

function wrapText(x, text, maxW){
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words){
    const test = line ? line + ' ' + w : w;
    if (x.measureText(test).width > maxW && line){ lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawDetail(s){
  const x = detailCanvas.getContext('2d');
  x.fillStyle = '#f6f1e6'; x.fillRect(0,0,PAGE_W,PAGE_H);
  for (let i=0;i<2600;i++){ x.fillStyle = `rgba(120,110,90,${Math.random()*0.05})`; x.fillRect(Math.random()*PAGE_W, Math.random()*PAGE_H, 1.5, 1.5); }
  x.textAlign = 'right';
  x.fillStyle = '#F41100'; x.font = '800 44px Alexandria, sans-serif'; x.textAlign = 'left';
  x.fillText(s.num, 80, 140);
  x.fillStyle = '#141414'; x.font = '800 78px Alexandria, Tajawal, sans-serif'; x.textAlign = 'right';
  wrapText(x, s.ar, PAGE_W-320).forEach((l, i) => x.fillText(l, PAGE_W-80, 150 + i*92));
  x.fillStyle = '#8a8378'; x.font = '600 26px Alexandria, sans-serif';
  x.fillText(s.en, PAGE_W-80, 330);
  x.fillStyle = '#F41100'; x.fillRect(80, 380, 120, 6);
  x.fillStyle = '#2a2a2a'; x.font = '500 40px Tajawal, sans-serif';
  wrapText(x, s.desc, PAGE_W-160).forEach((l, i) => x.fillText(l, PAGE_W-80, 470 + i*58));
  let y = 470 + wrapText(x, s.desc, PAGE_W-160).length*58 + 60;
  s.items.forEach(it => {
    x.fillStyle = '#F41100'; x.fillRect(PAGE_W-96, y-26, 34, 5);
    x.fillStyle = '#1c1c1c'; x.font = '600 38px Tajawal, sans-serif';
    x.fillText(it, PAGE_W-130, y);
    y += 78;
  });
  x.fillStyle = '#8a8378'; x.font = '500 24px Tajawal, sans-serif'; x.textAlign = 'center';
  x.fillText('انقر على الصفحة للعودة إلى الفهرس', PAGE_W/2, PAGE_H-60);
  detailTex.needsUpdate = true;
}
drawIndex(-1);

/* ---------------- materials ---------------- */
const woodTex = woodTexture();
const leatherBumpTex = leatherBump();
const deskMat = new THREE.MeshPhysicalMaterial({
  map: woodTex, color: 0xffffff, roughness: 0.52, metalness: 0.12,
  clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.7,
});
const blackMetal = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.45, metalness: 0.7, envMapIntensity: 0.8 });
const redMetal = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.32, metalness: 0.85, envMapIntensity: 1.2 });
const redLeather = new THREE.MeshPhysicalMaterial({
  color: 0xd40f00, roughness: 0.68, metalness: 0.05,
  bumpMap: leatherBumpTex, bumpScale: 0.6, clearcoat: 0.18, clearcoatRoughness: 0.6, envMapIntensity: 0.55,
});
const chrome = new THREE.MeshStandardMaterial({ color: 0xd8d8dc, roughness: 0.16, metalness: 1.0, envMapIntensity: 1.4 });
const paperEdge = new THREE.MeshStandardMaterial({ color: 0xe9e1cd, roughness: 0.9 });
const glassMat = new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: 0.05,
  transmission: 1, thickness: 1.4, ior: 1.52,
  attenuationColor: new THREE.Color(0xffe9e6), attenuationDistance: 2.5,
  specularIntensity: 1, envMapIntensity: 1.6, flatShading: true,
});

/* ---------------- world ---------------- */
const world = new THREE.Group();
scene.add(world);
function shadowed(mesh, cast = true, receive = true){ mesh.castShadow = cast; mesh.receiveShadow = receive; return mesh; }

/* floor + backdrop */
const floor = shadowed(new THREE.Mesh(
  new THREE.PlaneGeometry(34, 34),
  new THREE.MeshStandardMaterial({ color: 0x060606, roughness: 0.38, metalness: 0.55, envMapIntensity: 0.5 })
), false, true);
floor.rotation.x = -Math.PI/2;
world.add(floor);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 1 }));
wall.position.set(0, 5, -5);
world.add(wall);

/* desk */
const deskTop = shadowed(new THREE.Mesh(new THREE.BoxGeometry(8, 0.12, 4.6), deskMat));
deskTop.position.set(0, 0.94, 0);
world.add(deskTop);
const apron = shadowed(new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.2, 4.1), blackMetal));
apron.position.set(0, 0.76, 0);
world.add(apron);
[[-3.55,-1.85],[3.55,-1.85],[-3.55,1.85],[3.55,1.85]].forEach(([lx,lz]) => {
  const leg = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, 0.14), blackMetal));
  leg.position.set(lx, 0.44, lz);
  world.add(leg);
});
const DESK_Y = 1.0;

/* ---------------- lamp (upper left) ---------------- */
const lampGroup = new THREE.Group();
lampGroup.position.set(-2.6, DESK_Y, -1.25);
world.add(lampGroup);
const lampBase = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.07, 36), redMetal));
lampBase.position.y = 0.035;
lampGroup.add(lampBase);
const pole = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.85, 16), redMetal));
pole.position.y = 0.07 + 0.425;
lampGroup.add(pole);
const elbow = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 16), redMetal));
elbow.position.y = 0.92;
lampGroup.add(elbow);
const armDir = new THREE.Vector3(0.565, 0.825, 0).normalize();
const arm = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 16), redMetal));
arm.position.copy(elbow.position).addScaledVector(armDir, 0.4);
arm.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), armDir);
lampGroup.add(arm);
const shadePosLocal = elbow.position.clone().addScaledVector(armDir, 0.8);
const shadeGroup = new THREE.Group();
shadeGroup.position.copy(shadePosLocal);
lampGroup.add(shadeGroup);
const shade = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.29, 0.36, 36, 1, true), new THREE.MeshStandardMaterial({ color: RED, roughness: 0.32, metalness: 0.85, side: THREE.DoubleSide, envMapIntensity: 1.2 })));
shadeGroup.add(shade);
const shadeCap = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), redMetal));
shadeCap.position.y = 0.18;
shadeGroup.add(shadeCap);
const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff4dd, emissive: 0xffedb8, emissiveIntensity: 2.4, roughness: 0.4 });
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 16), bulbMat);
bulb.position.y = -0.08;
shadeGroup.add(bulb);
/* aim shade at the dossier */
const shadeWorld = new THREE.Vector3();
shadeGroup.getWorldPosition(shadeWorld);
const aimDir = new THREE.Vector3(0.15, DESK_Y, 0.35).sub(shadeWorld).normalize();
shadeGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0), aimDir);

const lampSpot = new THREE.SpotLight(0xffe9c4, 70, 12, 0.62, 0.55, 1.6);
lampSpot.position.copy(shadeWorld);
lampSpot.target.position.set(0.15, DESK_Y, 0.35);
lampSpot.castShadow = true;
lampSpot.shadow.mapSize.set(1024, 1024);
lampSpot.shadow.bias = -0.0003;
scene.add(lampSpot, lampSpot.target);
const lampGlow = new THREE.PointLight(0xffe2b0, 5, 4.5, 2);
lampGlow.position.copy(shadeWorld);
scene.add(lampGlow);

/* ---------------- dossier (center) ---------------- */
const dossier = new THREE.Group();
dossier.position.set(0.15, DESK_Y, 0.35);
dossier.rotation.y = -0.06;
world.add(dossier);

const bottomCover = shadowed(new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.05, 2.3, 4, 0.02), redLeather));
bottomCover.position.y = 0.025;
dossier.add(bottomCover);
const spine = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.3, 16), redLeather));
spine.rotation.x = Math.PI/2;
spine.position.set(-0.85, 0.05, 0);
dossier.add(spine);

const topCoverPivot = new THREE.Group();
topCoverPivot.position.set(-0.85, 0.055, 0);
dossier.add(topCoverPivot);
const topCover = shadowed(new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.05, 2.3, 4, 0.02), redLeather));
topCover.position.x = 0.85;
topCoverPivot.add(topCover);
const logo = new THREE.Mesh(
  new THREE.PlaneGeometry(0.78, 0.78),
  new THREE.MeshStandardMaterial({ map: logoTexture(), transparent: true, roughness: 0.55, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -1 })
);
logo.rotation.x = -Math.PI/2;
logo.position.set(0.85, 0.027, 0);
topCoverPivot.add(logo);

const pagesBlock = shadowed(new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.035, 2.15), paperEdge));
pagesBlock.position.y = 0.055;
dossier.add(pagesBlock);

const indexPage = new THREE.Mesh(
  new THREE.PlaneGeometry(1.55, 2.15),
  new THREE.MeshStandardMaterial({ map: indexTex, roughness: 0.85, side: THREE.DoubleSide })
);
indexPage.rotation.x = -Math.PI/2;
indexPage.position.y = 0.074;
indexPage.receiveShadow = true;
dossier.add(indexPage);

const detailPivot = new THREE.Group();
detailPivot.position.set(-0.775, 0.084, 0);
detailPivot.rotation.z = Math.PI;
dossier.add(detailPivot);
const detailPage = new THREE.Mesh(
  new THREE.PlaneGeometry(1.55, 2.15),
  new THREE.MeshStandardMaterial({ map: detailTex, roughness: 0.85, side: THREE.DoubleSide })
);
detailPage.rotation.x = -Math.PI/2;
detailPage.position.x = 0.775;
detailPage.visible = false;
detailPivot.add(detailPage);

/* clasp */
const clasp = new THREE.Group();
clasp.position.set(0.55, 0.085, 1.16);
dossier.add(clasp);
const strap = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.34), redLeather));
clasp.add(strap);
const claspTip = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.09), chrome));
claspTip.position.set(0, 0.012, 0.2);
clasp.add(claspTip);

/* service hit rows (invisible, aligned with the index texture) */
const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
const serviceHits = [];
SERVICES.forEach((s, i) => {
  const zc = -1.075 + (rowCenterY(i)/PAGE_H) * 2.15;
  const hit = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.34), hitMat);
  hit.rotation.x = -Math.PI/2;
  hit.position.set(0, 0.076, zc);
  hit.visible = false;
  hit.userData = { kind: 'service', index: i };
  dossier.add(hit);
  serviceHits.push(hit);
});

/* ---------------- campaign photographs (left) ---------------- */
const photosGroup = new THREE.Group();
world.add(photosGroup);
const photoDefs = [
  { x:-2.18, z:0.12, r: 0.28, y:0.006 },
  { x:-1.52, z:0.32, r:-0.20, y:0.012 },
  { x:-2.02, z:0.88, r: 0.14, y:0.018 },
  { x:-1.32, z:0.98, r:-0.34, y:0.024 },
];
const photos = photoDefs.map((d, i) => {
  const g = new THREE.Group();
  g.position.set(d.x, DESK_Y + d.y, d.z);
  g.rotation.y = d.r;
  const paper = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.012, 0.68), paperEdge));
  paper.position.y = 0.006;
  g.add(paper);
  const img = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.58),
    new THREE.MeshStandardMaterial({ map: photoTexture(i), roughness: 0.55 })
  );
  img.rotation.x = -Math.PI/2;
  img.position.y = 0.013;
  img.receiveShadow = true;
  g.add(img);
  g.userData = { kind: 'photo', index: i, baseY: DESK_Y + d.y };
  photosGroup.add(g);
  return g;
});

/* ---------------- crystal sculptures (right) ---------------- */
const crystalsGroup = new THREE.Group();
world.add(crystalsGroup);
const crystals = CRYSTALS.map((c, i) => {
  const x = 1.55 + i * 0.4;
  const g = new THREE.Group();
  g.position.set(x, DESK_Y, -0.55);
  const pedestal = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.06, 28), blackMetal));
  pedestal.position.y = 0.03;
  pedestal.userData = { kind: 'crystal', index: i, interactiveId: 'crystal' };
  g.add(pedestal);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), glassMat);
  crystal.scale.y = c.h / 0.4;
  crystal.position.y = 0.06 + c.h/2;
  crystal.rotation.y = i * 0.6;
  g.add(crystal);
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085, 0),
    new THREE.MeshStandardMaterial({ color: 0x1a0505, emissive: RED, emissiveIntensity: 0, roughness: 0.4 })
  );
  core.scale.y = c.h / 0.4;
  core.position.y = crystal.position.y;
  g.add(core);
  const light = new THREE.PointLight(RED, 0, 2.6, 2);
  light.position.y = crystal.position.y;
  g.add(light);
  g.userData = { kind: 'crystal', index: i, crystal, core, light };
  crystalsGroup.add(g);
  return g;
});

/* ---------------- pencil + metallic stationery ---------------- */
const pencil = new THREE.Group();
pencil.position.set(0.88, DESK_Y + 0.018, 1.28);
pencil.rotation.y = 0.7;
world.add(pencil);
const pencilBody = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.55 })));
pencilBody.rotation.z = Math.PI/2;
pencil.add(pencilBody);
const pencilTip = shadowed(new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 12), new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.8 })));
pencilTip.rotation.z = -Math.PI/2;
pencilTip.position.x = 0.285;
pencil.add(pencilTip);
const lead = new THREE.Mesh(new THREE.ConeGeometry(0.006, 0.025, 8), new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.4 }));
lead.rotation.z = -Math.PI/2;
lead.position.x = 0.325;
pencil.add(lead);
pencil.userData = { kind: 'decor', label: 'قلم رصاص' };

const holder = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.17, 28), new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.3, metalness: 0.9, envMapIntensity: 1.1 })));
holder.position.set(1.35, DESK_Y + 0.085, 1.32);
world.add(holder);
[[-0.02, 0.12, 0.3], [0.03, 0.13, -0.25]].forEach(([ox, oy, rz]) => {
  const pen = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 10), chrome));
  pen.position.set(1.35 + ox, DESK_Y + oy, 1.32);
  pen.rotation.z = rz;
  world.add(pen);
});
[[-0.62, 1.32, 0.4], [-0.45, 1.42, -0.2]].forEach(([cx, cz, r]) => {
  const clip = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 10, 28), chrome));
  clip.rotation.x = -Math.PI/2;
  clip.rotation.z = r;
  clip.position.set(cx, DESK_Y + 0.007, cz);
  world.add(clip);
});
const ruler = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.008, 0.09), new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.35, metalness: 0.85, envMapIntensity: 1 })));
ruler.position.set(-0.95, DESK_Y + 0.005, 1.38);
ruler.rotation.y = -0.4;
world.add(ruler);
for (let i=0;i<3;i++){
  const sheet = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.006, 1.05), paperEdge));
  sheet.position.set(-0.35 + i*0.01, DESK_Y + 0.004 + i*0.007, 1.62);
  sheet.rotation.y = (i-1) * 0.06;
  world.add(sheet);
}

/* ---------------- atmospheric dust ---------------- */
const DUST_N = isMobile ? 180 : 380;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST_N * 3);
const dustPhase = new Float32Array(DUST_N);
for (let i=0;i<DUST_N;i++){
  dustPos[i*3]   = (Math.random()-0.5) * 7;
  dustPos[i*3+1] = 1.1 + Math.random() * 2.6;
  dustPos[i*3+2] = (Math.random()-0.5) * 4.2;
  dustPhase[i] = Math.random() * Math.PI * 2;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
  color: 0xffffff, size: 0.016, transparent: true, opacity: 0.32,
  depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
}));
scene.add(dust);

/* ---------------- interaction registry ---------------- */
const interactives = [
  { id:'lamp',    label:'مصباح المكتب', sub:'انقر للتشغيل / الإطفاء', anchor: lampGroup, meshes: [lampBase, pole, elbow, arm, shade, shadeCap, bulb] },
  { id:'dossier', label:'ملف الكيان',   sub:'انقر لفتح الملف',        anchor: dossier,   meshes: [bottomCover, topCover, spine, strap, claspTip, indexPage] },
  { id:'photos',  label:'صور الحملات',  sub:'انقر لتصفح المشاريع',    anchor: photosGroup, meshes: photos },
  { id:'crystals',label:'منحوتات الكريستال', sub:'انقر لعرض الإنجازات', anchor: crystalsGroup, meshes: crystals.map(c => c.userData.crystal) },
];
interactives.forEach(it => it.meshes.forEach(m => { m.userData.interactiveId = it.id; }));
serviceHits.forEach(h => h.userData.interactiveId = 'service');
detailPage.userData.interactiveId = 'detail';
photos.forEach(p => p.children.forEach(m => m.userData.interactiveId = 'photo'));
crystals.forEach(c => c.userData.crystal.userData.interactiveId = 'crystal');

/* anchors for labels */
const anchors = {
  lamp: new THREE.Object3D(), dossier: new THREE.Object3D(),
  photos: new THREE.Object3D(), crystals: new THREE.Object3D(),
};
anchors.lamp.position.set(-2.6, 2.35, -1.25);
anchors.dossier.position.set(0.15, 1.35, 0.35);
anchors.photos.position.set(-1.75, 1.45, 0.55);
anchors.crystals.position.set(2.15, 2.15, -0.55);
Object.values(anchors).forEach(a => scene.add(a));

/* ---------------- state ---------------- */
let view = 'home';
let busy = false;
let lampOn = true;
let dossierOpen = false;
let detailOpen = false;
let currentService = -1;
let selectedPhoto = -1;
let selectedCrystal = -1;
let hoveredId = null;
let hoveredService = -1;

/* ---------------- tween engine ---------------- */
const tweens = [];
const easeInOutCubic = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2;
const easeOutCubic = t => 1 - Math.pow(1-t, 3);
function tween(duration, onUpdate, ease = easeInOutCubic){
  return new Promise(resolve => {
    tweens.push({ start: performance.now(), duration, onUpdate, ease, resolve });
  });
}
function stepTweens(now){
  for (let i = tweens.length-1; i >= 0; i--){
    const tw = tweens[i];
    let p = (now - tw.start) / tw.duration;
    if (p >= 1) p = 1;
    tw.onUpdate(tw.ease(p), p);
    if (p === 1){ tweens.splice(i, 1); tw.resolve(); }
  }
}
function flyTo(pos, tgt, duration = 1600){
  const p0 = camera.position.clone(), t0 = controls.target.clone();
  const p1 = pos.clone(), t1 = tgt.clone();
  controls.enabled = false;
  return tween(duration, k => {
    camera.position.lerpVectors(p0, p1, k);
    controls.target.lerpVectors(t0, t1, k);
    camera.lookAt(controls.target);
  }).then(() => { controls.enabled = true; });
}

/* ---------------- UI helpers ---------------- */
const $ = id => document.getElementById(id);
const panel = $('panel'), backBtn = $('backBtn'), crumb = $('crumb'), hint = $('hint');
const CRUMBS = {
  home: 'المشهد الرئيسي · <b>نظرة عامة على المكتب</b>',
  dossier: 'ملف الكيان · <b>الخدمات</b>',
  photos: 'صور الحملات · <b>دراسات الحالة</b>',
  crystals: 'منحوتات الكريستال · <b>الإنجازات</b>',
};
const HINTS = {
  home: '<b>مرّر المؤشر</b> لاستكشاف المكتب · <b>انقر</b> على الملف أو الصور أو الكريستال أو المصباح',
  dossier: '<b>انقر على خدمة</b> في الفهرس لقلب الصفحة · <b>انقر على الصفحة</b> للعودة إلى الفهرس',
  photos: '<b>انقر على صورة</b> لعرض دراسة حالتها · اسحب للتدوير حول الصور',
  crystals: '<b>انقر على منحوتة</b> لتضيئها وعرض إنجازها',
};
function setView(v){
  view = v;
  crumb.innerHTML = CRUMBS[v];
  hint.innerHTML = HINTS[v];
  backBtn.classList.toggle('show', v !== 'home');
}
function showPanel({ eyebrow, title, body, list = [], meta = '', nav = [] }){
  $('panelEyebrow').textContent = eyebrow;
  $('panelTitle').textContent = title;
  $('panelBody').textContent = body;
  $('panelList').innerHTML = list.map(li => `<li>${li}</li>`).join('');
  $('panelMeta').innerHTML = meta;
  const navEl = $('panelNav');
  navEl.innerHTML = '';
  nav.forEach(n => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = n.label;
    if (n.primary) b.className = 'primary';
    b.addEventListener('click', n.onClick);
    navEl.appendChild(b);
  });
  panel.classList.add('show');
}
function hidePanel(){ panel.classList.remove('show'); }
$('panelClose').addEventListener('click', () => {
  if (view === 'dossier' && detailOpen) closeDetail();
  else if (view === 'photos' && selectedPhoto >= 0) deselectPhoto();
  else if (view === 'crystals' && selectedCrystal >= 0) deselectCrystal();
  else hidePanel();
});

/* ---------------- dossier actions ---------------- */
async function openDossier(){
  if (busy || dossierOpen) return;
  busy = true;
  setView('dossier');
  await flyTo(new THREE.Vector3(0.15, 2.15, 2.75), new THREE.Vector3(0.15, 1.05, 0.35), 1500);
  const c0 = clasp.rotation.x, cy0 = clasp.position.y;
  await tween(450, k => {
    clasp.rotation.x = c0 + (-1.7 - c0) * k;
    clasp.position.y = cy0 + (0.02 - cy0) * k;
  }, easeOutCubic);
  const r0 = topCoverPivot.rotation.z;
  await tween(1300, k => { topCoverPivot.rotation.z = r0 + (3.08 - r0) * k; });
  dossierOpen = true;
  serviceHits.forEach(h => h.visible = true);
  busy = false;
  showPanel({
    eyebrow: 'ملف الكيان · الخدمات', title: 'خمس خدمات، منظومة واحدة',
    body: 'داخل الملف خمس فئات خدمية مترابطة. اختر خدمة من الفهرس لقلب الصفحة وعرض تفاصيلها الكاملة.',
    list: SERVICES.map(s => `${s.num} — ${s.ar}`),
    nav: [{ label: 'العودة إلى المشهد الرئيسي', primary: true, onClick: goHome }],
  });
}
async function closeDossier(){
  if (!dossierOpen) return;
  if (detailOpen){
    const r0 = detailPivot.rotation.z, y0 = detailPivot.position.y;
    await tween(800, (k, p) => {
      detailPivot.rotation.z = r0 + (Math.PI - r0) * k;
      detailPivot.position.y = y0 + Math.sin(p * Math.PI) * 0.07;
    });
    detailPivot.position.y = y0;
    detailPage.visible = false;
    detailOpen = false;
    currentService = -1;
  }
  serviceHits.forEach(h => h.visible = false);
  const r0 = topCoverPivot.rotation.z;
  await tween(1100, k => { topCoverPivot.rotation.z = r0 + (0 - r0) * k; });
  const c0 = clasp.rotation.x, cy0 = clasp.position.y;
  await tween(400, k => {
    clasp.rotation.x = c0 + (0 - c0) * k;
    clasp.position.y = cy0 + (0.085 - cy0) * k;
  }, easeOutCubic);
  dossierOpen = false;
  currentService = -1;
}
async function selectService(i){
  if (busy || !dossierOpen) return;
  busy = true;
  currentService = i;
  if (detailOpen){
    const r0 = detailPivot.rotation.z, y0 = detailPivot.position.y;
    await tween(700, (k, p) => {
      detailPivot.rotation.z = r0 + (Math.PI - r0) * k;
      detailPivot.position.y = y0 + Math.sin(p * Math.PI) * 0.07;
    });
    detailPivot.position.y = y0;
  }
  drawDetail(SERVICES[i]);
  detailPage.visible = true;
  detailPivot.rotation.z = Math.PI;
  const y0 = detailPivot.position.y;
  await tween(1150, (k, p) => {
    detailPivot.rotation.z = Math.PI + (0 - Math.PI) * k;
    detailPivot.position.y = y0 + Math.sin(p * Math.PI) * 0.07;
  });
  detailPivot.position.y = y0;
  detailOpen = true;
  busy = false;
  const s = SERVICES[i];
  showPanel({
    eyebrow: `الخدمة ${s.num} · ${s.en}`, title: s.ar, body: s.desc, list: s.items,
    meta: `<span>الكيان — <b>خدماتنا</b></span><span>استراتيجية · إبداع · نمو</span>`,
    nav: [
      { label: 'العودة إلى الفهرس', primary: true, onClick: closeDetail },
      { label: 'الخدمة التالية ←', onClick: () => selectService((i+1) % SERVICES.length) },
    ],
  });
}
async function closeDetail(silent = false){
  if (!detailOpen || busy) return;
  busy = true;
  const r0 = detailPivot.rotation.z;
  const y0 = detailPivot.position.y;
  await tween(950, (k, p) => {
    detailPivot.rotation.z = r0 + (Math.PI - r0) * k;
    detailPivot.position.y = y0 + Math.sin(p * Math.PI) * 0.07;
  });
  detailPivot.position.y = y0;
  detailPage.visible = false;
  detailOpen = false;
  currentService = -1;
  busy = false;
  if (!silent){
    showPanel({
      eyebrow: 'ملف الكيان · الخدمات', title: 'خمس خدمات، منظومة واحدة',
      body: 'اختر خدمة من الفهرس لقلب الصفحة وعرض تفاصيلها الكاملة.',
      list: SERVICES.map(s => `${s.num} — ${s.ar}`),
      nav: [{ label: 'العودة إلى المشهد الرئيسي', primary: true, onClick: goHome }],
    });
  }
}

/* ---------------- photos actions ---------------- */
async function openPhotos(){
  if (busy || view === 'photos') return;
  busy = true;
  setView('photos');
  await flyTo(new THREE.Vector3(-1.75, 2.0, 2.9), new THREE.Vector3(-1.75, 1.05, 0.55), 1500);
  busy = false;
  showPanel({
    eyebrow: 'صور الحملات · دراسات الحالة', title: 'تصفح المشاريع',
    body: 'أربع مطبوعات أحادية اللون من حملات الكيان. انقر على أي صورة لرفعها وعرض دراسة حالتها.',
    nav: [{ label: 'العودة إلى المشهد الرئيسي', primary: true, onClick: goHome }],
  });
}
function photoPanel(i){
  const p = PROJECTS[i];
  showPanel({
    eyebrow: `دراسة حالة ${p.num} · ${p.en}`, title: p.ar,
    body: p.challenge,
    list: [`الاستراتيجية: ${p.strategy}`, `التنفيذ: ${p.exec}`],
    meta: `<span>${p.note}</span>`,
    nav: [
      { label: 'الصورة السابقة →', onClick: () => selectPhoto((i + PROJECTS.length - 1) % PROJECTS.length) },
      { label: 'الصورة التالية ←', primary: true, onClick: () => selectPhoto((i + 1) % PROJECTS.length) },
    ],
  });
}
async function selectPhoto(i){
  if (busy) return;
  if (view !== 'photos'){ await openPhotos(); }
  if (selectedPhoto === i){ deselectPhoto(); return; }
  busy = true;
  if (selectedPhoto >= 0) await animatePhoto(photos[selectedPhoto], false);
  selectedPhoto = i;
  await animatePhoto(photos[i], true);
  busy = false;
  photoPanel(i);
}
function animatePhoto(g, up){
  const y0 = g.position.y, y1 = up ? g.userData.baseY + 0.3 : g.userData.baseY;
  const r0 = g.rotation.x, r1 = up ? -0.38 : 0;
  const s0 = g.scale.x, s1 = up ? 1.18 : 1;
  return tween(700, k => {
    g.position.y = y0 + (y1 - y0) * k;
    g.rotation.x = r0 + (r1 - r0) * k;
    g.scale.setScalar(s0 + (s1 - s0) * k);
  }, easeOutCubic);
}
async function deselectPhoto(){
  if (selectedPhoto < 0) return;
  busy = true;
  await animatePhoto(photos[selectedPhoto], false);
  selectedPhoto = -1;
  busy = false;
  hidePanel();
}

/* ---------------- crystals actions ---------------- */
async function openCrystals(){
  if (busy || view === 'crystals') return;
  busy = true;
  setView('crystals');
  await flyTo(new THREE.Vector3(2.15, 2.05, 2.7), new THREE.Vector3(2.15, 1.35, -0.55), 1500);
  busy = false;
  showPanel({
    eyebrow: 'منحوتات الكريستال · الإنجازات', title: 'أربع مراحل، صعود واحد',
    body: 'أربع منحوتات زجاجية متصاعدة الارتفاع. انقر على أي منحوتة لتضيء من الداخل باللون الأحمر وتعرض إنجازها.',
    nav: [{ label: 'العودة إلى المشهد الرئيسي', primary: true, onClick: goHome }],
  });
}
async function selectCrystal(i){
  if (busy) return;
  if (view !== 'crystals') await openCrystals();
  selectedCrystal = i;
  const c = crystals[i];
  const tgt = new THREE.Vector3(c.position.x, DESK_Y + c.userData.crystal.position.y, -0.55);
  flyTo(camera.position.clone(), tgt, 900);
  const cr = CRYSTALS[i];
  showPanel({
    eyebrow: `المنحوتة ${['الأولى','الثانية','الثالثة','الرابعة'][i]} · ${cr.en}`,
    title: cr.ar, body: cr.text,
    meta: `<span>الارتفاع: <b>${cr.h.toFixed(2)} م</b></span><span>الكيان — <b>قيمنا</b></span>`,
    nav: [
      { label: 'المنحوتة السابقة →', onClick: () => selectCrystal((i + CRYSTALS.length - 1) % CRYSTALS.length) },
      { label: 'المنحوتة التالية ←', primary: true, onClick: () => selectCrystal((i + 1) % CRYSTALS.length) },
    ],
  });
}
function deselectCrystal(){
  selectedCrystal = -1;
  hidePanel();
}

/* ---------------- lamp ---------------- */
function setLamp(on){
  lampOn = on;
  $('lampBtn').classList.toggle('on', on);
  $('lampBtn').setAttribute('aria-pressed', String(on));
  $('lampBtnText').textContent = on ? 'المصباح يعمل' : 'المصباح مطفأ';
}
$('lampBtn').addEventListener('click', () => setLamp(!lampOn));

/* ---------------- home ---------------- */
async function goHome(){
  if (busy) return;
  busy = true;
  hidePanel();
  if (selectedPhoto >= 0){ await animatePhoto(photos[selectedPhoto], false); selectedPhoto = -1; }
  selectedCrystal = -1;
  await closeDossier();
  setView('home');
  await flyTo(HOME_POS, HOME_TGT, 1600);
  busy = false;
}
backBtn.addEventListener('click', goHome);
addEventListener('keydown', e => { if (e.key === 'Escape' && view !== 'home') goHome(); });

/* ---------------- picking ---------------- */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0, downY = 0, downT = 0;

function pick(e){
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(world.children, true);
  for (const h of hits){
    if (!h.object.visible) continue;
    let o = h.object, found = null, idx = -1;
    while (o){
      if (found === null && o.userData.interactiveId) found = o.userData.interactiveId;
      if (idx === -1 && o.userData.index !== undefined) idx = o.userData.index;
      o = o.parent;
    }
    if (found) return { id: found, index: idx, object: h.object };
  }
  return null;
}

renderer.domElement.addEventListener('pointermove', e => {
  mouseX = (e.clientX / innerWidth) * 2 - 1;
  mouseY = (e.clientY / innerHeight) * 2 - 1;
  if (busy) return;
  const hit = pick(e);
  const id = hit ? hit.id : null;
  if (id !== hoveredId){
    hoveredId = id;
    renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    document.querySelectorAll('.tag').forEach(t => t.classList.toggle('show', t.dataset.id === id));
  }
  const svc = (hit && hit.id === 'service') ? hit.index : -1;
  if (svc !== hoveredService){ hoveredService = svc; if (dossierOpen && !detailOpen) drawIndex(svc); }
});
renderer.domElement.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; downT = performance.now(); });
renderer.domElement.addEventListener('pointerup', e => {
  const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
  if (moved > 7 || performance.now() - downT > 650 || busy) return;
  const hit = pick(e);
  if (!hit) return;
  switch (hit.id){
    case 'lamp': setLamp(!lampOn); break;
    case 'dossier': openDossier(); break;
    case 'service': if (dossierOpen && !detailOpen) selectService(hit.index); break;
    case 'detail': if (detailOpen) closeDetail(); break;
    case 'photos': openPhotos(); break;
    case 'photo': selectPhoto(hit.index); break;
    case 'crystals': openCrystals(); break;
    case 'crystal': selectCrystal(hit.index); break;
  }
});

/* ---------------- labels ---------------- */
const labelsEl = $('labels');
const tagDefs = [
  { id:'lamp', text:'مصباح المكتب', sub:'انقر للتشغيل / الإطفاء' },
  { id:'dossier', text:'ملف الكيان', sub:'انقر لفتح الملف' },
  { id:'photos', text:'صور الحملات', sub:'انقر لتصفح المشاريع' },
  { id:'crystals', text:'منحوتات الكريستال', sub:'انقر لعرض الإنجازات' },
];
tagDefs.forEach(d => {
  const el = document.createElement('div');
  el.className = 'tag'; el.dataset.id = d.id;
  el.innerHTML = `${d.text} <small>${d.sub}</small>`;
  labelsEl.appendChild(el);
  d.el = el;
});
const projV = new THREE.Vector3();
function updateLabels(){
  tagDefs.forEach(d => {
    if (d.id !== hoveredId){ d.el.classList.remove('show'); return; }
    anchors[d.id].getWorldPosition(projV);
    projV.project(camera);
    if (projV.z > 1){ d.el.classList.remove('show'); return; }
    d.el.style.transform = `translate(${(projV.x*0.5+0.5)*innerWidth}px, ${(-projV.y*0.5+0.5)*innerHeight}px) translate(-50%,-150%)`;
    d.el.classList.add('show');
  });
}

/* ---------------- parallax + loop ---------------- */
let mouseX = 0, mouseY = 0, parX = 0, parY = 0;
const clock = new THREE.Clock();

function animate(){
  requestAnimationFrame(animate);
  const now = performance.now();
  const t = clock.getElapsedTime();
  stepTweens(now);

  /* cinematic parallax (added after controls, removed after render) */
  const targetX = reducedMotion ? 0 : mouseX * 0.14;
  const targetY = reducedMotion ? 0 : -mouseY * 0.09;
  parX += (targetX - parX) * 0.045;
  parY += (targetY - parY) * 0.045;

  controls.update();
  camera.position.x += parX;
  camera.position.y += parY;

  /* lamp fade + gentle flicker */
  const spotTarget = lampOn ? 70 : 0;
  const glowTarget = lampOn ? 5 : 0;
  lampSpot.intensity += (spotTarget - lampSpot.intensity) * 0.08;
  lampGlow.intensity += (glowTarget - lampGlow.intensity) * 0.08;
  if (lampOn) lampSpot.intensity *= 1 + Math.sin(t * 23) * 0.006;
  bulbMat.emissiveIntensity += ((lampOn ? 2.4 : 0.02) - bulbMat.emissiveIntensity) * 0.1;

  /* crystals illumination */
  crystals.forEach((c, i) => {
    const on = i === selectedCrystal;
    const u = c.userData;
    u.light.intensity += ((on ? 4.5 : 0) - u.light.intensity) * 0.07;
    u.core.material.emissiveIntensity += ((on ? 2.6 : 0) - u.core.material.emissiveIntensity) * 0.07;
  });

  /* dust drift */
  const pos = dustGeo.attributes.position.array;
  for (let i=0;i<DUST_N;i++){
    pos[i*3]   += Math.sin(t*0.22 + dustPhase[i]) * 0.0006;
    pos[i*3+1] += Math.cos(t*0.16 + dustPhase[i]*1.3) * 0.0005;
    if (pos[i*3+1] > 3.8) pos[i*3+1] = 1.05;
  }
  dustGeo.attributes.position.needsUpdate = true;
  dust.rotation.y = t * 0.008;

  renderer.render(scene, camera);
  camera.position.x -= parX;
  camera.position.y -= parY;

  updateLabels();
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

/* hide loader after first frames */
requestAnimationFrame(() => requestAnimationFrame(() => {
  setTimeout(() => document.getElementById('loader').classList.add('hide'), 350);
}));
