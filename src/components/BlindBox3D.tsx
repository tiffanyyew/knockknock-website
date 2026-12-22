import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, ContactShadows, Environment, RoundedBox } from '@react-three/drei';
import { Suspense } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

export default function BlindBox3D({ color = '#FFD1DC' }: { color?: string }) {
  return (
    <div className="w-full h-[400px] md:h-[500px] cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        <Suspense fallback={null}>
          <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <group>
              {/* Main Box */}
              <RoundedBox args={[2, 2.5, 2]} radius={0.1} smoothness={4}>
                <meshStandardMaterial color={color} roughness={0.2} metalness={0.1} />
              </RoundedBox>
              
              {/* Ribbon/Band */}
              <mesh position={[0, 0, 1.01]}>
                <planeGeometry args={[2, 0.5]} />
                <meshStandardMaterial color="#ffffff" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, -1.01]}>
                <planeGeometry args={[2, 0.5]} />
                <meshStandardMaterial color="#ffffff" roughness={0.5} />
              </mesh>
              <mesh position={[1.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[2, 0.5]} />
                <meshStandardMaterial color="#ffffff" roughness={0.5} />
              </mesh>
              <mesh position={[-1.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[2, 0.5]} />
                <meshStandardMaterial color="#ffffff" roughness={0.5} />
              </mesh>
              
              {/* Top Bow placeholder */}
              <mesh position={[0, 1.3, 0]}>
                <sphereGeometry args={[0.3, 32, 32]} />
                <meshStandardMaterial color="#ffffff" roughness={0.2} />
              </mesh>
            </group>
          </Float>
          
          <ContactShadows position={[0, -2, 0]} opacity={0.4} scale={10} blur={2} far={4} />
        </Suspense>
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Environment preset="city" />
          </Suspense>
        </ErrorBoundary>
        
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={2} />
      </Canvas>
    </div>
  );
}
