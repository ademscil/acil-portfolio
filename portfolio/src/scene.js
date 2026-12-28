import { Curve3 } from "@babylonjs/core/Maths/math.path.js";
import { Vector3 } from "@babylonjs/core/Maths/math.vector.pure.js";
import { Quat } from "playcanvas/build/playcanvas/src/core/math/quat.js";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function buildRobot(root, mode) {
  const material = (color, roughness = 0.38, metalness = 0.08) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const shell = material(0xf7f5ff),
    graphite = material(0x20232c),
    rubber = material(0x101219, 0.63);
  const violet = material(0x7948fc, 0.31),
    trim = material(0x4019ac),
    steel = material(0xabb1bc, 0.31, 0.6);
  const glass = material(0x080e1a, 0.19, 0.32);
  const led = new THREE.MeshBasicMaterial({ color: 0x90faff });
  function put(parent, obj, x, y, z) {
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function mesh(parent, geo, mat, ...pos) {
    const obj = put(parent, new THREE.Mesh(geo, mat), ...pos);
    obj.castShadow = obj.receiveShadow = true;
    return obj;
  }
  const box = (p, m, w, h, d, r, ...xyz) =>
    mesh(p, new RoundedBoxGeometry(w, h, d, 5, r), m, ...xyz);
  const ball = (p, m, r, ...xyz) =>
    mesh(p, new THREE.SphereGeometry(r, 40, 24), m, ...xyz);
  function tube(p, m, r, ...coords) {
    const points = Curve3.CreateCubicBezier(
      ...coords.map((v) => new Vector3(...v)),
      40,
    ).getPoints();
    const line = new THREE.CatmullRomCurve3(
      points.map((v) => new THREE.Vector3(v.x, v.y, v.z)),
    );
    return mesh(p, new THREE.TubeGeometry(line, 48, r, 16), m, 0, 0, 0);
  }
  function disc(p, m, r, width, x, y, z) {
    const part = mesh(
      p,
      new THREE.CylinderGeometry(r, r, width, 64),
      m,
      x,
      y,
      z,
    );
    part.rotation.z = Math.PI / 2;
    return part;
  }
  const head = put(root, new THREE.Group(), 0, 1.02, 0);
  const eyes = [],
    legs = [],
    arms = [];
  head.rotation.set(0.1, 0.12, -0.095);
  box(head, shell, 3.32, 2.39, 2.21, 0.93, 0, 0, 0);
  box(head, graphite, 2.98, 1.88, 0.91, 0.455, 0, -0.035, 0.751);
  box(head, glass, 2.88, 1.78, 0.88, 0.44, 0, -0.035, 0.8);
  tube(
    head,
    graphite,
    0.105,
    [-1.8, 0.05, 0],
    [-1.8, 1.92, 0],
    [1.8, 1.92, 0],
    [1.8, 0.05, 0],
  );
  tube(
    head,
    violet,
    0.085,
    [-1.8, 0.2, 0],
    [-1.75, 1.93, 0],
    [1.75, 1.93, 0],
    [1.8, 0.2, 0],
  );
  tube(
    head,
    graphite,
    0.044,
    [0.99, 0.88, -0.32],
    [1.06, 1.2, -0.32],
    [1.28, 1.4, -0.32],
    [1.34, 1.64, -0.32],
  );
  ball(head, violet, 0.155, 1.34, 1.64, -0.32);
  for (const s of [-1, 1]) {
    if (mode === 1) {
      tube(
        head,
        led,
        0.055,
        [s * 0.72, 0.02, 1.25],
        [s * 0.64, 0.3, 1.25],
        [s * 0.37, 0.3, 1.25],
        [s * 0.32, 0.02, 1.25],
      );
    } else {
      eyes.push(
        box(
          head,
          led,
          0.22,
          mode === 2 ? 0.11 : 0.49,
          0.1,
          0.05,
          s * 0.55,
          0.04,
          1.25,
        ),
      );
    }
    for (let k = 0; k < 3; k++)
      box(
        head,
        violet,
        0.045,
        0.092,
        0.04,
        0.02,
        s * (0.78 + k * 0.094),
        -0.28,
        1.243,
      ).rotation.z = -0.28;
    disc(head, rubber, 0.697, 0.29, 1.62 * s, 0, 0);
    disc(head, violet, 0.65, 0.31, 1.84 * s, 0, 0);
    ball(head, violet, 0.61, s * 1.974, 0, 0).scale.x = 0.22;
    disc(head, trim, 0.386, 0.025, 2.087 * s, 0, 0);
    disc(head, graphite, 0.34, 0.035, 2.11 * s, 0, 0);
    for (let j = -1; j <= 1; j++)
      box(
        head,
        shell,
        0.04,
        j === 0 ? 0.31 : 0.165,
        0.047,
        0.018,
        s * 2.134,
        0,
        j * 0.115,
      );
  }
  tube(
    head,
    led,
    0.039,
    [-0.21, -0.285, 1.25],
    [-0.115, -0.45, 1.25],
    [0.115, -0.45, 1.25],
    [0.21, -0.285, 1.25],
  );
  box(root, graphite, 1.86, 1.52, 0.87, 0.3, 0, -0.9, -0.78);
  for (const side of [-1, 1]) {
    box(root, shell, 0.56, 1.52, 0.71, 0.26, side * 0.91, -0.92, -0.83);
    box(root, violet, 0.52, 0.31, 0.66, 0.12, side * 0.91, -1.36, -0.83);
    ball(root, led, 0.17, side * 0.91, -1.65, -0.83);
  }
  box(root, violet, 1.95, 1.75, 1.5, 0.64, 0, -1.02, 0);
  box(root, trim, 2.02, 0.54, 1.73, 0.27, 0, -0.32, -0.09);
  box(root, graphite, 1.67, 0.78, 1.34, 0.35, 0, -1.77, 0);
  for (const s of [-1, 1]) {
    const arm = put(root, new THREE.Group(), s * 0.88, -0.66, 0.03);
    arms.push(arm);
    arm.rotation.z = mode === 1 && s === 1 ? 1.95 : s * 0.29;
    box(arm, violet, 0.73, 1.19, 0.84, 0.36, 0, -0.22, 0.17).rotation.x = -0.36;
    box(arm, rubber, 0.61, 0.53, 0.58, 0.23, 0, -0.61, 0.56);
    box(arm, shell, 0.63, 0.55, 0.65, 0.24, 0, -0.62, 0.89);
    ball(arm, shell, 0.175, -s * 0.21, -0.43, 1);
    const leg = put(root, new THREE.Group(), s * 0.64, -1.77, 0.35);
    legs.push(leg);
    leg.rotation.set(s === 1 ? -0.32 : -0.53, -s * 0.08, s * 0.36);
    box(leg, graphite, 0.7, 1.06, 0.7, 0.31, 0, -0.32, 0);
    box(leg, shell, 0.89, 0.84, 1.24, 0.34, 0, -0.83, 0.13);
    box(leg, violet, 0.91, 0.26, 1.22, 0.13, 0, -1.1, 0.15);
    box(leg, rubber, 0.82, 0.12, 1.1, 0.06, 0, -1.23, 0.15);
  }
  box(root, steel, 2.49, 0.121, 1.33, 0.06, 0, -1.48, 1.24);
  const laptop = put(root, new THREE.Group(), 0, -1.45, 1.875);
  laptop.rotation.x = 0.25;
  box(laptop, graphite, 2.5, 1.57, 0.148, 0.074, 0, 0.755, 0);
  box(
    laptop,
    material(0x28243e, 0.35, 0.53),
    2.48,
    1.54,
    0.1,
    0.05,
    0,
    0.755,
    0.049,
  );
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      box(
        laptop,
        shell,
        0.26,
        0.062,
        0.04,
        0.02,
        s * 0.31,
        0.755 + t * 0.079,
        0.11,
      ).rotation.z = -s * t * 0.72;
  }
  box(laptop, violet, 0.07, 0.5, 0.042, 0.02, 0, 0.755, 0.11).rotation.z = -0.3;
  return (t, lookX, lookY) => {
    const beat = Math.sin(t * 1.63);
    head.rotation.set(
      0.1 + lookY * 0.17 + beat * 0.04,
      0.12 + lookX * 0.34,
      -0.095 + beat * 0.045,
    );
    const blink = 1 - 0.93 * Math.pow(Math.max(0, Math.cos(t * 1.57 + 2)), 160);
    eyes.forEach((eye) => (eye.scale.y = blink));
    legs[0].rotation.x = -0.53 + 0.15 * beat;
    legs[1].rotation.x = -0.32 - 0.16 * beat;
    arms[0].rotation.x = 0.055 * Math.sin(t * 6);
    if (mode === 1) arms[1].rotation.z = 2.04 + 0.34 * Math.sin(6 * t);
    else arms[1].rotation.x = 0.065 * Math.cos(t * 6);
  };
}

export function createScene(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(
    -3.34,
    3.34,
    3.34,
    -3.34,
    0.1,
    40,
  );
  camera.position.z = 12;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.05);
  room.dispose();
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.54;
  const body = new THREE.Group();
  function clearBody() {
    const materials = new Set();
    body.traverse((obj) => {
      obj.geometry?.dispose();
      if (obj.material) materials.add(obj.material);
    });
    materials.forEach((mat) => mat.dispose());
    body.clear();
  }
  body.position.y = 0.28;
  scene.add(body);
  const sun = new THREE.DirectionalLight(0xf3eaff, 1.64);
  sun.position.set(-4, 6, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 4;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0xae78ff, 7);
  rim.position.set(3, 2, -3);
  scene.add(rim);
  const bounce = new THREE.DirectionalLight(0x7642ff, 2.7);
  bounce.position.set(2, -3, 1);
  scene.add(bounce);
  const rotation = new Quat();
  let animate;
  return {
    pose(mode) {
      clearBody();
      animate = buildRobot(body, mode);
    },
    draw(x, y, t = 0, lookX = 0, lookY = 0) {
      animate(t, lookX, lookY);
      body.position.y = 0.26 + 0.127 * Math.sin(t * 1.63);
      rotation.setFromEulerAngles(x, y, -9 + Math.sin(t * 1.21) * 3);
      body.quaternion.copy(rotation);
      renderer.render(scene, camera);
    },
    resize() {
      const size = Math.min(
        1050,
        Math.round(canvas.clientWidth * Math.min(1.6, devicePixelRatio + 0.25)),
      );
      renderer.setSize(size, size, false);
      renderer.render(scene, camera);
    },
    dispose() {
      clearBody();
      env.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
