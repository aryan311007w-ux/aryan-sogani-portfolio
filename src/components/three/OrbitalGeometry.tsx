"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface OrbitalGeometryProps {
  darkTheme: boolean;
}

const TICK_COUNT = 24;

export function OrbitalGeometry({ darkTheme }: OrbitalGeometryProps) {
  const tickMeshRef = useRef<THREE.InstancedMesh>(null);

  const outerHairline = useMemo(
    () => new THREE.RingGeometry(1.56, 1.575, 72),
    []
  );

  // Share compiled material programs across rings and geometric satellites to minimize shader compilations.
  const materials = useMemo(() => {
    const boneColor = darkTheme ? "#d4d0c5" : "#efece4";
    const inkColor = darkTheme ? "#a8a499" : "#272725";
    const accentColor = darkTheme ? "#ff6e42" : "#b5340d";

    return {
      bone: new THREE.MeshStandardMaterial({
        color: boneColor,
        roughness: 0.4,
        metalness: 0.3,
      }),
      ink: new THREE.MeshStandardMaterial({
        color: inkColor,
        roughness: 0.32,
        metalness: 0.62,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: accentColor,
        roughness: 0.32,
        metalness: 0.45,
        flatShading: true,
      }),
      hairline: new THREE.MeshBasicMaterial({
        color: inkColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      }),
    };
  }, [darkTheme]);

  useEffect(() => {
    return () => {
      outerHairline.dispose();
    };
  }, [outerHairline]);

  useEffect(() => {
    return () => {
      materials.bone.dispose();
      materials.ink.dispose();
      materials.accent.dispose();
      materials.hairline.dispose();
    };
  }, [materials]);

  useEffect(() => {
    const mesh = tickMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < TICK_COUNT; i += 1) {
      const angle = (i / TICK_COUNT) * Math.PI * 2;
      const radius = 1.565;
      dummy.position.set(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      );
      dummy.rotation.set(0, -angle, 0);
      const isCardinal = i % 6 === 0;
      dummy.scale.set(isCardinal ? 1.8 : 1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* Primary Archival Bone Equatorial Gimbal Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.bone}>
        <torusGeometry args={[1.42, 0.024, 12, 72]} />
      </mesh>

      {/* Vernier Measurement Calibration Ring & 24 Instanced Ticks */}
      <mesh
        geometry={outerHairline}
        material={materials.hairline}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <instancedMesh
        ref={tickMeshRef}
        args={[undefined, undefined, TICK_COUNT]}
        material={materials.ink}
      >
        <boxGeometry args={[0.045, 0.008, 0.012]} />
      </instancedMesh>

      {/* Secondary Inclined Graphite Ring */}
      <mesh rotation={[Math.PI / 3.1, Math.PI / 5, 0]} material={materials.ink}>
        <torusGeometry args={[1.16, 0.018, 12, 64]} />
      </mesh>

      {/* Inner Accent Vermilion Orbital Ring */}
      <mesh
        rotation={[-Math.PI / 4, -Math.PI / 3, 0]}
        material={materials.accent}
      >
        <torusGeometry args={[0.9, 0.015, 12, 56]} />
      </mesh>

      {/* Three Calibrated Geometric Satellites */}
      <mesh position={[1.42, 0, 0]} material={materials.accent}>
        <octahedronGeometry args={[0.065, 0]} />
      </mesh>
      <mesh position={[-0.95, 0.68, 0]} material={materials.ink}>
        <boxGeometry args={[0.075, 0.075, 0.075]} />
      </mesh>
      <mesh position={[0.18, -0.78, 0.72]} material={materials.bone}>
        <octahedronGeometry args={[0.055, 0]} />
      </mesh>
    </group>
  );
}
