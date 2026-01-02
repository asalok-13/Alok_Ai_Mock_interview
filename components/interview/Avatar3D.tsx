import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";

interface AnimatedAvatarProps {
  isSpeaking: boolean;
}

function AvatarSphere({ isSpeaking }: { isSpeaking: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      // Floating animation
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      
      // Subtle rotation
      meshRef.current.rotation.y += 0.002;
      
      // Speaking pulse effect
      if (isSpeaking) {
        const scale = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.05;
        meshRef.current.scale.setScalar(scale);
      } else {
        meshRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      }
    }

    if (glowRef.current) {
      glowRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      glowRef.current.rotation.y += 0.001;
      
      // Glow pulse
      const glowScale = 1.3 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      glowRef.current.scale.setScalar(glowScale);
    }
  });

  return (
    <group>
      {/* Outer glow */}
      <Sphere ref={glowRef} args={[1, 64, 64]}>
        <meshBasicMaterial
          color="#00d4ff"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </Sphere>

      {/* Main avatar sphere */}
      <Sphere ref={meshRef} args={[1, 64, 64]}>
        <MeshDistortMaterial
          color="#00d4ff"
          attach="material"
          distort={isSpeaking ? 0.4 : 0.2}
          speed={isSpeaking ? 4 : 2}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>

      {/* Inner core */}
      <Sphere args={[0.5, 32, 32]}>
        <meshStandardMaterial
          color="#a855f7"
          emissive="#a855f7"
          emissiveIntensity={0.5}
        />
      </Sphere>

      {/* Eye indicators */}
      <group position={[0, 0.2, 0.85]}>
        <Sphere args={[0.12, 16, 16]} position={[-0.25, 0, 0]}>
          <meshBasicMaterial color="#ffffff" />
        </Sphere>
        <Sphere args={[0.12, 16, 16]} position={[0.25, 0, 0]}>
          <meshBasicMaterial color="#ffffff" />
        </Sphere>
        <Sphere args={[0.06, 16, 16]} position={[-0.25, 0, 0.06]}>
          <meshBasicMaterial color="#1a1a2e" />
        </Sphere>
        <Sphere args={[0.06, 16, 16]} position={[0.25, 0, 0.06]}>
          <meshBasicMaterial color="#1a1a2e" />
        </Sphere>
      </group>

      {/* Mouth indicator - animated when speaking */}
      <group position={[0, -0.2, 0.9]}>
        <Sphere 
          args={[isSpeaking ? 0.15 : 0.1, 16, 16]} 
          scale={[1.5, isSpeaking ? 0.8 : 0.4, 1]}
        >
          <meshBasicMaterial color="#1a1a2e" />
        </Sphere>
      </group>
    </group>
  );
}

function ParticleRing({ isSpeaking }: { isSpeaking: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const particles = Array.from({ length: 20 }, (_, i) => i);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * (isSpeaking ? 0.5 : 0.2);
    }
  });

  return (
    <group ref={groupRef}>
      {particles.map((i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const radius = 1.8;
        return (
          <Sphere
            key={i}
            args={[0.04, 8, 8]}
            position={[
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              0,
            ]}
          >
            <meshBasicMaterial
              color={i % 2 === 0 ? "#00d4ff" : "#a855f7"}
              transparent
              opacity={0.8}
            />
          </Sphere>
        );
      })}
    </group>
  );
}

export function Avatar3D({ isSpeaking }: AnimatedAvatarProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4], fov: 50 }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} color="#a855f7" intensity={0.5} />
      <spotLight
        position={[0, 5, 5]}
        angle={0.3}
        penumbra={1}
        intensity={1}
        color="#00d4ff"
      />
      
      <AvatarSphere isSpeaking={isSpeaking} />
      <ParticleRing isSpeaking={isSpeaking} />
      
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 3}
      />
    </Canvas>
  );
}
