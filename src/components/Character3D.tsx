import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, ContactShadows, Environment, Sphere, Cylinder } from '@react-three/drei';
import { Suspense } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

export default function Character3D({ color = '#AEC6CF' }: { color?: string }) {
  return (
    <div className="w-full h-[500px] cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 1, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        <Suspense fallback={null}>
          <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <group position={[0, -0.5, 0]}>
              {/* Body */}
              <Cylinder args={[0.8, 1, 1.5, 32]} position={[0, 0.75, 0]}>
                <meshStandardMaterial color={color} roughness={0.3} />
              </Cylinder>
              
              {/* Head */}
              <Sphere args={[1.2, 32, 32]} position={[0, 2.5, 0]}>
                <meshStandardMaterial color="#ffffff" roughness={0.2} />
              </Sphere>
              
              {/* Eyes */}
              <Sphere args={[0.15, 16, 16]} position={[-0.4, 2.6, 1.1]}>
                <meshStandardMaterial color="#333333" roughness={0.1} />
              </Sphere>
              <Sphere args={[0.15, 16, 16]} position={[0.4, 2.6, 1.1]}>
                <meshStandardMaterial color="#333333" roughness={0.1} />
              </Sphere>
              
              {/* Blush */}
              <Sphere args={[0.2, 16, 16]} position={[-0.6, 2.4, 1.05]} scale={[1, 0.5, 0.2]}>
                <meshStandardMaterial color="#FFB6C1" roughness={0.5} opacity={0.6} transparent />
              </Sphere>
              <Sphere args={[0.2, 16, 16]} position={[0.6, 2.4, 1.05]} scale={[1, 0.5, 0.2]}>
                <meshStandardMaterial color="#FFB6C1" roughness={0.5} opacity={0.6} transparent />
              </Sphere>
              
              {/* Ears/Horns placeholder */}
              <Cylinder args={[0.1, 0.3, 0.8, 16]} position={[-0.8, 3.5, 0]} rotation={[0, 0, Math.PI / 6]}>
                <meshStandardMaterial color={color} roughness={0.3} />
              </Cylinder>
              <Cylinder args={[0.1, 0.3, 0.8, 16]} position={[0.8, 3.5, 0]} rotation={[0, 0, -Math.PI / 6]}>
                <meshStandardMaterial color={color} roughness={0.3} />
              </Cylinder>
            </group>
          </Float>
          
          <ContactShadows position={[0, -1, 0]} opacity={0.4} scale={10} blur={2} far={4} />
        </Suspense>
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Environment preset="city" />
          </Suspense>
        </ErrorBoundary>
        
        <OrbitControls enableZoom={true} autoRotate autoRotateSpeed={1} />
      </Canvas>
    </div>
  );
}
