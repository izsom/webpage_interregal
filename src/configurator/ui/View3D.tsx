// Loaded only when the user clicks "3D nézet" (React.lazy), so three.js is not in the initial bundle.
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Layout } from '../engine';

interface Props {
  layout: Layout;
  selected: number;
}

const S = 0.001; // mm → m
const SHELF_T = 30;

export default function View3D({ layout, selected }: Props) {
  const { height: H, depth: D, uprightWidth: uw, totalWidth: W } = layout;
  const span = Math.max(W, H) * S;

  return (
    <div className="view3d">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [span * 0.55, H * S * 0.75, span * 1.25], fov: 40 }}
        aria-label="A polcsor forgatható 3D nézete"
      >
        <hemisphereLight args={['#ffffff', '#8a8f96', 1.4]} />
        <directionalLight position={[2, 4, 3]} intensity={1.6} />

        <group position={[(-W / 2) * S, 0, (-D / 2) * S]}>
          {/* floor and wall */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(W / 2) * S, 0, (D / 2) * S]}>
            <planeGeometry args={[W * S + 2, D * S + 2]} />
            <meshStandardMaterial color="#d9dcdf" />
          </mesh>
          <mesh position={[(W / 2) * S, (H / 2) * S + 0.25, -0.01]}>
            <planeGeometry args={[W * S + 2, H * S + 0.5]} />
            <meshStandardMaterial color="#eef0f2" />
          </mesh>

          {layout.uprightX.flatMap((x, i) =>
            [0, D - uw].map((z) => (
              <mesh key={`${i}-${z}`} position={[(x + uw / 2) * S, (H / 2) * S, (z + uw / 2) * S]}>
                <boxGeometry args={[uw * S, H * S, uw * S]} />
                <meshStandardMaterial color="#9aa3ab" metalness={0.6} roughness={0.35} />
              </mesh>
            )),
          )}

          {layout.bays.flatMap((bay, i) =>
            bay.shelfY.map((y, j) => (
              <mesh key={`${i}-${j}`} position={[(bay.x + bay.length / 2) * S, (y - SHELF_T / 2) * S, (D / 2) * S]}>
                <boxGeometry args={[bay.length * S, SHELF_T * S, D * S]} />
                <meshStandardMaterial
                  color={i === selected ? '#e8a77f' : '#c4cbd1'}
                  metalness={0.5}
                  roughness={0.4}
                />
              </mesh>
            )),
          )}
        </group>

        <OrbitControls makeDefault target={[0, (H / 2) * S, 0]} minDistance={0.5} maxDistance={span * 4} maxPolarAngle={Math.PI / 2} />
      </Canvas>
    </div>
  );
}
