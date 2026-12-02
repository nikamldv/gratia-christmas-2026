import * as T from 'three';

const gold = new T.MeshStandardMaterial({ color: 0xe7b458, metalness: .88, roughness: .22 });
const paleGold = new T.MeshStandardMaterial({ color: 0xffdc87, metalness: .75, roughness: .28 });
const berry = new T.MeshStandardMaterial({ color: 0xa82b43, metalness: .42, roughness: .3 });
const crystal = new T.MeshStandardMaterial({ color: 0xf0f0d9, metalness: .47, roughness: .12 });
const pine = new T.LineBasicMaterial({ vertexColors: true });

export function starShape(points = 5, inner = .44) {
  const shape = new T.Shape();
  for (let index = 0; index < points * 2; index++) {
    const angle = Math.PI / 2 + Math.PI * index / points;
    const radius = index % 2 ? inner : 1;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function heartShape() {
  const shape = new T.Shape();
  shape.moveTo(0, -.85);
  shape.bezierCurveTo(-.22, -.57, -1, -.06, -1, .41);
  shape.bezierCurveTo(-1, .96, -.35, 1.09, 0, .61);
  shape.bezierCurveTo(.35, 1.09, 1, .96, 1, .41);
  shape.bezierCurveTo(1, -.06, .22, -.57, 0, -.85);
  return shape;
}

function foliage(tier: number, tiers: number, detail: number) {
  const colors: number[] = [];
  const vertices: number[] = [];
  const dark = new T.Color(0x10371f);
  const middle = new T.Color(0x306d45);
  const tip = new T.Color(0x76937a);
  const brown = new T.Color(0x704832);
  const line = (start: T.Vector3, end: T.Vector3, first: T.Color, second: T.Color) => {
    vertices.push(...start.toArray(), ...end.toArray());
    colors.push(...first.toArray(), ...second.toArray());
  };
  const fraction = tier / tiers;
  const radius = 1.78 * (1 - fraction) ** .79 + .1;
  const circle = Math.PI * 2;
  const branchCount = Math.ceil(12 + (1 - fraction) * 13);
  for (let branch = 0; branch < branchCount; branch++) {
    const angle = branch * circle / branchCount + tier * .93 + Math.random() * .28;
    const length = radius * (.83 + Math.random() * .22);
    const outward = new T.Vector3(Math.cos(angle), -.19 + fraction * .16, Math.sin(angle));
    const side = new T.Vector3(-outward.z, 0, outward.x);
    const start = new T.Vector3(0, (Math.random() - .5) * .23, 0);
    line(start, start.clone().addScaledVector(outward, length), brown, dark);
    for (let twig = 0; twig < 10; twig++) {
      const progress = (twig + 1) / 11;
      const root = start.clone().addScaledVector(outward, progress * length);
      for (const sign of [-1, 1]) {
        const direction = outward.clone().multiplyScalar(.64).addScaledVector(side, sign * .75);
        direction.y += (.6 + Math.random()) * .16;
        const twigLength = length * (.29 - progress * .14);
        line(root, root.clone().addScaledVector(direction, twigLength), dark, middle);
        for (let needle = 0; needle < detail; needle++) {
          const ratio = needle / detail;
          const point = root.clone().addScaledVector(direction, twigLength * ratio);
          const azimuth = needle * 2.4 + Math.random() * .75;
          const length = (.045 + Math.random() * .075) * (1.2 - .45 * fraction);
          const end = point.clone().addScaledVector(side, Math.cos(azimuth) * length)
            .addScaledVector(outward, (.44 + .35 * Math.sin(azimuth)) * length);
          end.y += Math.sin(azimuth) * length + .018;
          line(point, end, dark, middle.clone().lerp(tip, Math.random() * .6));
        }
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return new T.LineSegments(geometry, pine);
}

function gift(w: number, h: number, d: number, color: T.MeshStandardMaterial) {
  const group = new T.Group();
  group.add(new T.Mesh(new T.BoxGeometry(w, h, d), color));
  group.add(new T.Mesh(new T.BoxGeometry(w * 1.015, h * 1.018, d * .14), gold));
  group.add(new T.Mesh(new T.BoxGeometry(w * .14, h * 1.018, d * 1.015), gold));
  const bow = new T.TorusGeometry(w * .15, .022, 7, 23);
  for (const sign of [-1, 1]) {
    const loop = new T.Mesh(bow, paleGold);
    loop.position.set(sign * w * .12, h * .55, 0);
    loop.scale.y = .48;
    loop.rotation.z = sign * .35;
    group.add(loop);
  }
  return group;
}

export function createTree(compact: boolean) {
  const group = new T.Group();
  const crown = new T.Group();
  group.add(crown);
  const tiers = compact ? 14 : 19;
  const branches: T.LineSegments[] = [];
  const lightPositions: number[] = [];
  const randoms: number[] = [];
  const sphere = new T.SphereGeometry(1, 18, 12);
  const heart = new T.ExtrudeGeometry(heartShape(), { depth: .16, bevelEnabled: true, bevelSize: .09, bevelThickness: .1, bevelSegments: 3 });
  const diamond = new T.OctahedronGeometry(1);
  for (let tier = 0; tier < tiers; tier++) {
    const layer = foliage(tier, tiers, compact ? 9 : 13);
    layer.position.y = .32 + tier * 4.12 / tiers;
    branches.push(layer);
    crown.add(layer);
  }
  const ribbonPoints: T.Vector3[] = [];
  for (let index = 0; index <= 300; index++) {
    const fraction = index / 300;
    const angle = fraction * 24;
    const distance = 1.85 * Math.pow(1 - fraction, .81) + .11;
    ribbonPoints.push(new T.Vector3(distance * Math.cos(angle), .44 + fraction * 4.12, distance * Math.sin(angle)));
  }
  const ribbonVertices: number[] = [];
  const ribbonIndices: number[] = [];
  ribbonPoints.forEach((point, index) => {
    const angle = index / 300 * 24;
    const offset = new T.Vector3(Math.cos(angle) * .035, .063 + Math.sin(index * .22) * .021, Math.sin(angle) * .035);
    ribbonVertices.push(...point.clone().add(offset).toArray(), ...point.clone().sub(offset).toArray());
    if (index) {
      const offsetIndex = index * 2;
      ribbonIndices.push(offsetIndex - 2, offsetIndex - 1, offsetIndex, offsetIndex - 1, offsetIndex + 1, offsetIndex);
    }
  });
  const ribbonGeometry = new T.BufferGeometry();
  ribbonGeometry.setAttribute('position', new T.Float32BufferAttribute(ribbonVertices, 3));
  ribbonGeometry.setIndex(ribbonIndices);
  ribbonGeometry.computeVertexNormals();
  crown.add(new T.Mesh(ribbonGeometry, new T.MeshStandardMaterial({ color: 0xd5a657, metalness: .54, roughness: .42, side: T.DoubleSide })));
  for (let index = 0; index < 105; index++) {
    const fraction = .03 + Math.random() * .9;
    const radius = (1.87 * (1 - fraction) ** .79 + .06) * (.87 + Math.random() * .15);
    const angle = index * 2.4;
    const point = new T.Vector3(Math.cos(angle) * radius, .54 + fraction * 3.85, Math.sin(angle) * radius);
    lightPositions.push(...point.toArray());
    randoms.push(Math.random() * 10);
    if (index % 2) continue;
    const isHeart = index % 8 === 0;
    const isCrystal = index % 6 === 0;
    const ornament = new T.Mesh(isHeart ? heart : isCrystal ? diamond : sphere, isHeart ? berry : isCrystal ? crystal : index % 4 ? paleGold : gold);
    ornament.position.copy(point);
    ornament.position.y -= .10;
    ornament.rotation.set(.16, angle + .2, Math.sin(angle) * .25);
    ornament.scale.setScalar(.077 + Math.random() * .072);
    if (isCrystal) ornament.scale.y *= 1.7;
    crown.add(ornament);
  }
  const star = new T.Mesh(new T.ExtrudeGeometry(starShape(), { depth: .13, bevelEnabled: true, bevelSize: .055, bevelThickness: .07, bevelSegments: 3 }), new T.MeshStandardMaterial({ color: 0xffd88f, emissive: 0xc47629, emissiveIntensity: .7, metalness: .6, roughness: .3 }));
  star.scale.setScalar(.39);
  star.position.y = 4.72;
  crown.add(star);
  lightPositions.push(0, 4.72, .12);
  randoms.push(20);

  const lightGeo = new T.BufferGeometry();
  lightGeo.setAttribute('position', new T.Float32BufferAttribute(lightPositions, 3));
  lightGeo.setAttribute('seed', new T.Float32BufferAttribute(randoms, 1));
  const lights = new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, pixelRatio: { value: 1 } },
    vertexShader: `
      uniform float time;
      uniform float pixelRatio;
      attribute float seed;
      varying float glow;
      void main() {
        glow = .66 + .33 * sin(time * (1.6 + seed * .04) + seed * 5.);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_PointSize = (seed > 19. ? 46. : 10. + glow * 7.) * pixelRatio;
      }`,
    fragmentShader: `
      varying float glow;
      void main() {
        float distanceFromCenter = length(gl_PointCoord - .5);
        float falloff = exp(-distanceFromCenter * 12.);
        float core = 1. - smoothstep(.035, .19, distanceFromCenter);
        gl_FragColor = vec4(vec3(1., .64 + .3 * core, .23 + .66 * core), (falloff * .95 + core) * glow);
      }`,
    blending: T.AdditiveBlending, transparent: true, depthWrite: false,
  });
  crown.add(new T.Points(lightGeo, lights));
  const trunk = new T.Mesh(new T.CylinderGeometry(.085, .16, .83, 9), new T.MeshStandardMaterial({ color: 0x68422b, roughness: .94 }));
  trunk.position.y = .26;
  group.add(trunk);
  for (let index = 0; index < 13; index++) {
    const angle = index * 2.4;
    const item = gift(.39 + Math.random() * .55, .28 + Math.random() * .31, .39 + Math.random() * .34, index % 5 === 0 ? paleGold : berry);
    item.position.set(Math.cos(angle) * (1 + index * .075), .19, Math.sin(angle) * (1.1 + (index % 3) * .17));
    item.rotation.y = angle;
    group.add(item);
  }
  for (let index = 0; index < 3; index++) {
    const candle = new T.Mesh(new T.CylinderGeometry(.085, .09, .29 + index * .095, 15), new T.MeshStandardMaterial({ color: 0xead8af, roughness: .53 }));
    candle.position.set(1.47 + index * .24, .12 + index * .047, .73 + (index % 2) * .25);
    const flame = new T.Mesh(sphere, new T.MeshBasicMaterial({ color: 0xffd38a }));
    flame.scale.set(.026, .065, .022);
    flame.position.copy(candle.position).add(new T.Vector3(0, .19 + index * .047, 0));
    group.add(candle, flame);
  }
  for (const x of [-1.47, 1.21]) {
    const plant = new T.Group();
    const petal = new T.SphereGeometry(1, 9, 6);
    for (let index = 0; index < 12; index++) {
      const angle = index * Math.PI / 3 + (index > 5 ? .52 : 0);
      const leaf = new T.Mesh(petal, berry);
      leaf.position.set(Math.cos(angle) * .15, (index > 5 ? .05 : 0), Math.sin(angle) * .15);
      leaf.rotation.y = -angle;
      leaf.scale.set(index > 5 ? .17 : .22, .024, .065);
      plant.add(leaf);
    }
    const center = new T.Mesh(sphere, gold);
    center.position.y = .08;
    center.scale.setScalar(.05);
    plant.add(center);
    plant.position.set(x, .12, 1.33);
    group.add(plant);
  }
  return { group, crown, branches, lights, star };
}
