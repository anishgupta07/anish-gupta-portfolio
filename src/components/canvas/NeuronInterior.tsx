import { Html, Line } from "@react-three/drei";
import { ArrowUpRight, Github, Linkedin } from "lucide-react";
import { useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef } from "react";
import * as T from "three";
import { resume, type Neuron } from "../../data/portfolioData";
import { contactLinks } from "../../data/catalog";
import { NeuronChapter, ProgressionTrail } from "../ui/NeuronChapter";
import { insideDistance, viewDirection } from "./CameraRig";

export function ChapterText({
  node,
  onResume,
}: {
  node: Neuron;
  onResume: () => void;
}) {
  if (node.id === "identity") {
    return (
      <article className="chapter story intro-copy">
        <small>ABOUT ME</small>
        <p className="intro-greeting">Hi, I’m</p>
        <h1>Anish Gupta.</h1>
        <p className="intro-role">AI and backend development</p>
        <p className="story-lead">
          I study Electronics and Computer Science at Ramdeobaba University in Nagpur.
        </p>
        <p>
          I started with C, then built Android apps and the services behind them. Now I’m exploring how to check whether AI answers match their sources.
        </p>
        <div className="chapter-links icon-links intro-links">
          {contactLinks
            .filter(({ label }) => label === "GitHub" || label === "LinkedIn")
            .map(({ label, url }) => {
              const Icon = label === "GitHub" ? Github : Linkedin;
              return (
                <a key={label} href={url} target="_blank" rel="noreferrer">
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              );
            })}
        </div>
        <ProgressionTrail currentId="identity" />
      </article>
    );
  }
  return <NeuronChapter key={node.id} node={node} onResume={onResume} />;
}
function ResumeSheet() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 790;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#102b35";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#64e9ce";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 632, 782);
    ctx.fillStyle = "#eefffb";
    ctx.font = "bold 49px sans-serif";
    ctx.fillText(resume.name, 44, 91);
    ctx.font = "25px sans-serif";
    ctx.fillText(resume.role, 44, 139);
    let y = 220;
    for (const [label, lines] of [
      [
        "EDUCATION",
        ["Electronics and Computer Science", "Ramdeobaba University"],
      ],
      ["PROJECTS", resume.projects.map((p) => p.name)],
    ] as const) {
      ctx.fillStyle = "#70eac4";
      ctx.font = "bold 24px monospace";
      ctx.fillText(label, 44, y);
      y += 42;
      ctx.fillStyle = "#edf6ff";
      ctx.font = "23px sans-serif";
      for (const line of lines) {
        ctx.fillText(line, 44, y);
        y += 37;
      }
      y += 38;
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh>
      <planeGeometry args={[1.5, 1.85]} />
      <meshBasicMaterial map={texture} side={T.DoubleSide} toneMapped={false} />
    </mesh>
  );
}
function Glyph({ kind, color }: { kind: string; color: string }) {
  const mat = (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={0.65}
      metalness={0.35}
      roughness={0.32}
    />
  );
  const ball = (x: number, y: number, z: number, r: number, key: string) => (
    <mesh key={key} position={[x, y, z]}>
      <sphereGeometry args={[r, 12, 10]} />
      {mat}
    </mesh>
  );
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    key: string,
  ) => (
    <mesh key={key} position={[x, y, z]}>
      <boxGeometry args={[w, h, d]} />
      {mat}
    </mesh>
  );
  if (kind === "document") return <ResumeSheet />;
  if (kind === "education")
    return (
      <group rotation={[0.06, -0.22, 0]}>
        {box(0, 0, 0, 1, 1.36, 0.08, "sheet")}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.06, 0.37 - i * 0.16, 0.047]}>
            <boxGeometry args={[i === 0 ? 0.46 : 0.64, 0.035, 0.015]} />
            <meshBasicMaterial color="#142a53" />
          </mesh>
        ))}
      </group>
    );
  if (kind === "android")
    return (
      <group>
        {ball(0, 0.4, 0, 0.4, "head")}
        {box(0, -0.15, 0, 0.83, 0.7, 0.42, "body")}
        {[-1, 1].map((s) => (
          <group key={s}>
            {box(s * 0.53, -0.12, 0, 0.15, 0.55, 0.19, "arm")}
            {box(s * 0.22, -0.57, 0, 0.17, 0.27, 0.23, "foot")}
            <Line
              points={[
                [s * 0.22, 0.6, 0],
                [s * 0.39, 0.91, 0],
              ]}
              color={color}
            />
          </group>
        ))}
      </group>
    );
  if (["containers", "services", "cluster"].includes(kind)) {
    const count = kind === "containers" ? 6 : kind === "cluster" ? 5 : 3;
    return (
      <group rotation={[0.22, 0.32, 0]}>
        {Array.from({ length: count }, (_, i) => {
          const x =
              kind === "containers"
                ? ((i % 3) - 1) * 0.48
                : Math.cos((i * 6.28) / count) * 0.58,
            y =
              kind === "containers"
                ? (Math.floor(i / 3) - 0.5) * 0.42
                : Math.sin((i * 6.28) / count) * 0.55;
          return (
            <group key={i}>
              {box(
                x,
                y,
                i * 0.025,
                kind === "containers" ? 0.45 : 0.3,
                0.3,
                0.36,
                "service",
              )}
              <Line
                points={[
                  [0, 0, 0],
                  [x, y, i * 0.025],
                ]}
                color={color}
              />
            </group>
          );
        })}
      </group>
    );
  }
  if (["tree", "lattice", "agent", "scatter"].includes(kind)) {
    const count =
      kind === "lattice" ? 12 : kind === "tree" ? 7 : kind === "agent" ? 6 : 18;
    const pts = Array.from(
      { length: count },
      (_, i): [number, number, number] =>
        kind === "tree"
          ? [
              i === 0 ? 0 : i < 3 ? (i - 1.5) * 0.8 : (i - 4.5) * 0.48,
              i === 0 ? 0.68 : i < 3 ? 0.07 : -0.54,
              0,
            ]
          : kind === "lattice"
            ? [
                ((i % 3) - 1) * 0.68,
                ((Math.floor(i / 3) % 2) - 0.5) * 0.73,
                (Math.floor(i / 6) - 0.5) * 0.6,
              ]
            : [
                Math.cos(i * 2.4) * (0.3 + (i / count) * 0.45),
                Math.sin(i * 2.4) * (0.3 + (i / count) * 0.45),
                Math.sin(i * 0.9) * 0.36,
              ],
    );
    return (
      <group>
        {pts.map(([x, y, z], i) => (
          <group key={i}>
            {ball(x, y, z, 0.095, "node")}
            {i > 0 && kind !== "scatter" && (
              <Line
                points={[
                  pts[
                    kind === "tree"
                      ? Math.floor((i - 1) / 2)
                      : kind === "agent"
                        ? 0
                        : i - 1
                  ],
                  [x, y, z],
                ]}
                color={color}
                lineWidth={1.2}
              />
            )}
          </group>
        ))}
      </group>
    );
  }
  return (
    <group>
      <mesh>
        {kind === "goal" ? (
          <coneGeometry args={[0.44, 1.12, 5]} />
        ) : kind === "identity" ? (
          <icosahedronGeometry args={[0.53, 1]} />
        ) : (
          <octahedronGeometry args={[0.7]} />
        )}
        <meshBasicMaterial color={color} wireframe />
      </mesh>
      <mesh rotation={[0.8, 0.3, 0]}>
        <torusGeometry args={[0.78, 0.025, 6, 48]} />
        {mat}
      </mesh>
    </group>
  );
}
export default function NeuronInterior({
  node,
  leaving,
  reduced,
  onResume,
}: {
  node: Neuron;
  leaving: boolean;
  reduced: boolean;
  onResume: () => void;
}) {
  const { size } = useThree();
  const root = useRef<HTMLDivElement>(null),
    model = useRef<T.Group>(null),
    alpha = useRef(0);
  const center = useMemo(() => new T.Vector3(...node.position), [node]);
  const sparks = useMemo(
    () =>
      Float32Array.from({ length: 90 }, (_, i) => {
        const angle = Math.floor(i / 3) * 2.39996;
        return [
          Math.cos(angle) * 1.22,
          Math.sin(angle) * 0.92,
          Math.sin(angle * 2) * 0.45,
        ][i % 3];
      }),
    [],
  );
  const target = useMemo(
    () => center.clone().addScaledVector(viewDirection, insideDistance),
    [center],
  );
  const stacked = size.width < 1100;
  const invalidate = useThree(state => state.invalidate);
  const unitsPerPixel = 2 * insideDistance * Math.tan(T.MathUtils.degToRad(21)) / size.height;
  const up = useMemo(() => new T.Vector3(0, 1, 0).projectOnPlane(viewDirection).normalize(), []);

  // Keep the glyph just above the actual card, including after a font loads
  // or a visitor opens a disclosure. The card is centered by drei's Html.
  const measureCard = useCallback((element: HTMLDivElement | null) => {
    root.current = element;
    if (!element) return;
    const place = () => {
      if (!model.current) return;
      const shift = parseFloat(getComputedStyle(element).translate.split(" ")[1]) || 0;
      const cardTop = (size.height - element.offsetHeight) / 2 + shift;
      const available = cardTop - (stacked ? 54 : 0);
      const radius = Math.min(stacked ? 30 : 40, (available - 18) / 2.2);
      const offset = cardTop - radius - 10;
      model.current.position.copy(up).multiplyScalar((size.height / 2 - offset) * unitsPerPixel);
      model.current.scale.setScalar(Math.max(0, radius) * unitsPerPixel);
      invalidate();
    };
    const observer = new ResizeObserver(place);
    observer.observe(element);
    place();
    return () => {
      observer.disconnect();
      root.current = null;
    };
  }, [invalidate, size.height, stacked, unitsPerPixel, up]);
  const narrow = size.width < 640;
  const width = Math.min(narrow ? size.width - 72 : 580, size.width * 0.8);
  useEffect(() => {
    alpha.current = 0;
    if (root.current) root.current.style.opacity = "0";
  }, [node]);

  useFrame(({ camera, clock }, dt) => {
    const distance = camera.position.distanceTo(target);
    const amount = leaving
      ? 0
      : 1 - T.MathUtils.smoothstep(distance, 0.035, 0.18);
    alpha.current = reduced
      ? amount
      : T.MathUtils.damp(alpha.current, amount, 12, dt);
    if (amount > 0 && alpha.current < 0.999 && !leaving) invalidate();
    if (root.current) {
      root.current.style.opacity = String(alpha.current);
      root.current.style.pointerEvents = alpha.current > 0.75 ? "auto" : "none";
      root.current.inert = alpha.current < 0.75;
    }
    if (model.current) {
      model.current.visible = amount > 0.75 && (!stacked || size.height >= 540);
      model.current.rotation.y = reduced
        ? 0
        : Math.sin(clock.elapsedTime * 0.55) * 0.5;
    }
  });
  return (
    <group position={node.position}>
      <group ref={model}>
        <Glyph kind={node.model} color={node.color} />
        {node.layer === "Skills" && (
          <points>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[sparks, 3]}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.00062}
              color={node.color}
              transparent
              opacity={0.75}
            />
          </points>
        )}
      </group>
      <Html
        center
        position={[0, 0, 0]}
        zIndexRange={[12, 1]}
      >
        <div
          ref={measureCard}
          className="sphere-copy"
          tabIndex={0}
          aria-label={node.title}
          role="region"
          data-neuron={node.id}
          style={
            { width, opacity: 0, "--hue": node.color } as React.CSSProperties
          }
        >
          <ChapterText node={node} onResume={onResume} />
        </div>
      </Html>
    </group>
  );
}
