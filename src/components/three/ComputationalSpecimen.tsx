"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { OrbitalGeometry } from "./OrbitalGeometry";
import { SignalCore } from "./SignalCore";

interface ComputationalSpecimenProps {
  darkTheme: boolean;
}

export function ComputationalSpecimen({
  darkTheme,
}: ComputationalSpecimenProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const spinYRef = useRef(0.35);

  useFrame((state, rawDelta) => {
    const group = rootGroupRef.current;
    if (!group) return;

    const delta = Math.min(rawDelta, 0.05);
    spinYRef.current += delta * 0.22;

    const targetX = 0.22 - state.pointer.y * 0.18;
    const targetY = spinYRef.current + state.pointer.x * 0.34;
    const targetZ = state.pointer.x * -0.06;

    const damp = 1 - Math.exp(-5 * delta);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetX, damp);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetY, damp);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetZ, damp);
  });

  return (
    <>
      <ambientLight intensity={darkTheme ? 0.9 : 1.05} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={darkTheme ? 1.55 : 1.7}
        color="#fffaf2"
      />
      <directionalLight
        position={[-4, -3, -2]}
        intensity={0.55}
        color={darkTheme ? "#ff8662" : "#e6dfd2"}
      />

      <group ref={rootGroupRef} rotation={[0.22, 0.35, 0]}>
        <SignalCore darkTheme={darkTheme} />
        <OrbitalGeometry darkTheme={darkTheme} />
      </group>
    </>
  );
}
