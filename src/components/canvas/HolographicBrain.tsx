import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
const vertex = `attribute float ridge; varying float g;varying vec3 N;varying vec3 V;
void main(){g=ridge;vec4 p=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`;
const fragment = `varying float g;varying vec3 N;varying vec3 V;uniform vec3 tint;uniform float visibility;
void main(){float rim=pow(clamp(1.-abs(dot(normalize(N),normalize(V))),0.,1.),2.1);float crease=smoothstep(.68,.98,g);float a=(.025+.22*rim+.19*crease)*visibility;gl_FragColor=vec4(tint*(.48+rim*.7+crease*.62),a);}`;
function surface(light: boolean, side: number, part: "cortex" | "cerebellum" | "stem") {
  const geo = new T.SphereGeometry(
    1,
    part === "stem" ? 32 : light ? 88 : 160,
    part === "stem" ? 24 : light ? 64 : 112,
  );
  const pos = geo.attributes.position;
  const ridges = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const wave =
      14.0 * x +
      7.2 * y +
      4.6 * z +
      3.4 * Math.sin(4.3 * y - 3.4 * z + 0.45 * side + 0.5 * Math.sin(5 * x)) +
      2.45 * Math.sin(5.3 * x + 3.4 * z + 1.2 * Math.cos(3.2 * y)) +
      0.85 * Math.sin(8 * y - 2 * x + 1.2 * Math.sin(4.2 * z));
    const valley = Math.exp(
      -4.2 *
        Math.pow(
          Math.sin(part === "cerebellum" ? 20 * y + 2 * Math.sin(x * 3) : wave),
          2,
        ),
    );
    const sylvian =
      Math.exp(-90 * Math.pow(y + 0.24 - 0.22 * x - 0.1 * Math.sin(x * 3), 2)) *
      (1 - x * x) *
      Math.abs(z);
    const r =
      1 -
      0.046 * valley -
      0.074 * sylvian +
      0.019 * Math.sin(3.5 * x + 2 * z) * Math.cos(4 * y - z);
    ridges[i] = valley;
    if (part === "cortex") {
      const lateral = side * (0.065 + (1 + z) * 0.63) * (1 - 0.17 * x * x);
      pos.setXYZ(
        i,
        2.65 * x * r,
        (1.44 * y + 0.13 + 0.15 * x - 0.17 * x * x) * r,
        lateral * r,
      );
    } else if (part === "cerebellum") {
      pos.setXYZ(
        i,
        1.42 + x * 0.85 * r,
        -1.06 + y * 0.57 * r,
        (z * 0.49 + side * 0.36) * r,
      );
    } else {
      pos.setXYZ(
        i,
        0.62 + x * (0.23 + 0.05 * y) - 0.21 * y,
        -1.58 + y * 0.72,
        z * (0.25 + 0.06 * y),
      );
    }
  }
  geo.setAttribute("ridge", new T.BufferAttribute(ridges, 1));
  geo.computeVertexNormals();
  return geo;
}
export default function HolographicBrain({
  light,
  stop,
  reduced,
}: {
  light: boolean;
  stop: number;
  reduced: boolean;
}) {
  const anatomy = useMemo(
    () => [
      surface(light, -1, "cortex"),
      surface(light, 1, "cortex"),
      surface(light, -1, "cerebellum"),
      surface(light, 1, "cerebellum"),
      surface(light, 0, "stem"),
    ],
    [light],
  );
  const materials = useMemo(
    () =>
      ["#6756f7", "#38bdf8", "#8f73fd", "#5586e9", "#739df0"].map(
        (color) =>
          new T.ShaderMaterial({
            vertexShader: vertex,
            fragmentShader: fragment,
            uniforms: {
              tint: { value: new T.Color(color) },
              visibility: { value: 1 },
            },
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
            forceSinglePass: true,
            blending: T.AdditiveBlending,
          }),
      ),
    [],
  );
  const flecks = useMemo(() => {
    const a: number[] = [];
    for (const g of anatomy) {
      const p = g.attributes.position;
      for (let i = 11; i < p.count; i += 47)
        a.push(p.getX(i), p.getY(i), p.getZ(i));
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    return geo;
  }, [anatomy]);
  useFrame((_, dt) => {
    for (const m of materials)
      m.uniforms.visibility.value = reduced
        ? stop
          ? 0.4
          : 1
        : T.MathUtils.damp(m.uniforms.visibility.value, stop ? 0.4 : 1, 3, dt);
  });
  useEffect(
    () => () => {
      anatomy.forEach((g) => g.dispose());

      flecks.dispose();
    },
    [anatomy, flecks],
  );
  useEffect(() => () => materials.forEach(m => m.dispose()), [materials]);
  return (
    <group>
      {anatomy.map((g, i) => (
        <mesh key={i} geometry={g} material={materials[i]} />
      ))}
      <points geometry={flecks}>
        <pointsMaterial
          size={0.012}
          color="#72a7ff"
          transparent
          opacity={stop ? 0.12 : 0.32}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
