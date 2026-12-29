import * as T from "three";

// One instanced draw call for the field of tumbling rock in low orbit.
export function createDebris() {
  const shape = new T.IcosahedronGeometry(1, 1);
  const points = shape.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const relief = 1 + 0.22 * Math.sin(7 * x + 4 * y) * Math.cos(5 * z - 2 * x);
    points.setXYZ(i, x * relief, y * relief, z * relief);
  }
  shape.computeVertexNormals();
  const rock = new T.MeshStandardMaterial({
    color: 0x747784, roughness: 0.95, flatShading: true, transparent: true,
  });
  const field = new T.InstancedMesh(shape, rock, 94);
  field.frustumCulled = false;
  field.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const item = new T.Object3D();
  const key = new T.DirectionalLight(0xffad63, 4);
  const rim = new T.DirectionalLight(0x629dff, 2.4);
  key.position.set(6, 2, -5);
  rim.position.set(-3, -2, -1);
  const group = new T.Group();
  group.add(key, rim, field);
  function update(travel, time, x, y, cameraZ, pulse) {
    group.visible = travel < 2;
    if (!group.visible) return;
    rock.opacity = Math.min(1, 2 - travel);
    group.position.set(-x * 0.28, -y * 0.21, cameraZ);
    for (let i = 0; i < field.count; i++) {
      const a = i * 2.39996 + time * 0.016 + travel * 0.5;
      const r = 1.65 + (i * 0.618 % 1) * 4.8;
      const depth = 0.3 + ((i * 0.427 % 1) * 14 - travel * 6.5 + 14) % 14;
      const size = (0.012 + 0.105 * (i * 0.731 % 1) ** 5) * Math.min(1, 14.3 - depth);
      item.position.set(Math.cos(a) * r, Math.sin(a) * r, -depth + pulse * 0.48);
      item.scale.set(size * 1.5, size, size * 0.8);
      item.rotation.set(a * 3, i + time * 0.18, a + time * 0.12);
      item.updateMatrix();
      field.setMatrixAt(i, item.matrix);
    }
    field.instanceMatrix.needsUpdate = true;
  }
  return { group, update };
}

// Fragment coordinates are local to the gate, so the plasma stays attached
// to the mouth of the tunnel as the perspective camera crosses it.
export function createGate() {
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      phase: { value: 0 },
      energy: { value: 0 },
      hue: { value: 0 },
    },
    vertexShader: `
      varying vec2 local;
      void main() {
        local = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 local;
      uniform float phase, energy, hue;
      const float TAU = 6.2831853;
      float hash(vec2 p) {
        vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
      }
      float strand(float d, float width) {
        return width / (abs(d) + width);
      }
      void main() {
        float r = length(local);
        float d = r - 1.;
        vec2 v = local / max(.001, r);
        float theta = atan(v.y,v.x);
        float a = theta/TAU;
        float turn = phase*.34 + 1.8*d;
        vec2 swirl = mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*v;
        float base = noise(5.*swirl + phase*.24);
        float fine = noise(19.*swirl + base*3. + d*8.);
        float flow = (base-.5)*.13 + (fine-.5)*.08;
        float arc = strand(d+flow, .009) + strand(d-flow*.65,.004);
        float core = strand(d,.006);
        float gas = exp(-abs(d+flow)*8.) * (.22+fine) *
          (.4+noise(42.*swirl + fine*4. + phase*.3));
        float rays = pow(noise(v*180. + phase*.5), 5.) * exp(-abs(d)*4.);
        float tick = step(.77,fract(a*120.+phase*.55));
        float sector = step(.16,fract(a*8.-phase*.18));
        float dial = sector * (tick*step(abs(r-1.18),.013)
          + strand(r-1.15,.0017) + strand(r-.873,.0014)*.7);
        vec3 ice = vec3(.1,.57,1.);
        vec3 fire = vec3(1.,.34,.06);
        vec3 tint = mix(ice,fire,smoothstep(-.65,.68,sin(theta*2.+phase*.38+hue)));
        vec3 light = tint*(arc + gas*.92 + rays*2.5) + vec3(1.,.91,.76)*(core*1.75 + dial*.65);
        gl_FragColor = vec4(light, energy*(1.-smoothstep(.32,.56,abs(d))));
      }`,
  });
  return new T.Mesh(new T.RingGeometry(.43, 1.58, 160), material);
}

// Each line has a head and a tail at different depths. Advancing the
// camera stretches nearby rays more than distant ones.
export function createTrails() {
  const geometry = new T.BufferGeometry();
  const points = [];
  for (let i = 0; i < 520; i++) {
    const a = i * 2.39996;
    const radius = 1.06 + (i * 0.739 % 1) ** 2 * 4.5;
    const z = (i * 0.3819 % 1) * 12;
    for (const end of [0, 1])
      points.push(radius * Math.cos(a), radius * Math.sin(a), z + end * (0.12 + i % 7 * 0.115));
  }
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { energy: { value: 0 } },
    vertexShader: `
      varying vec4 light;
      uniform float energy;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position,1.);
        float tail = mod(float(gl_VertexID),2.);
        vec3 color = mix(vec3(.31,.71,1.),vec3(1.,.63,.25),step(0.,position.x*position.y));
        light = vec4(color, energy * (.1+.9*tail) * smoothstep(.2,1.2,-eye.z));
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: `
      varying vec4 light;
      void main(){gl_FragColor = light;}`,
  });
  return new T.LineSegments(geometry, material);
}
