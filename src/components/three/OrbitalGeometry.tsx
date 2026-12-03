"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface OrbitalGeometryProps {
  darkTheme: boolean;
}

const TICK_COUNT = 24;

export function OrbitalGeometry({ darkTheme }: OrbitalGeometryProps) {
  const tickMeshRef = useRef<THREE.InstancedMesh>(null);

  const outerHairline = useMemo(() => {
    const geo = new THREE.RingGeometry(1.56, 1.575, 96);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      outerHairline.dispose();
    };
  }, [outerHairline]);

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

  const boneColor = darkTheme ? "#d4d0c5" : "#efece4";
  const inkColor = darkTheme ? "#a8a499" : "#272725";
  const primaryAccent = darkTheme ? "#ff6e42" : "#c43b12";
  const signalAccent = darkTheme ? "#ff6338" : "#d9481e";

  return (
    <group>
      {/* Primary Archival Bone Equatorial Gimbal Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.42, 0.024, 16, 96]} />
        <meshStandardMaterial
          color={boneColor}
          roughness={0.42}
          metalness={0.28}
        />
      </mesh>

      {/* Vernier Measurement Calibration Ring & 24 Instanced Ticks */}
      <mesh geometry={outerHairline} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial
          color={inkColor}
          side={THREE.DoubleSide}
          transparent
          opacity={0.45}
        />
      </mesh>
      <instancedMesh
        ref={tickMeshRef}
        args={[undefined, undefined, TICK_COUNT]}
      >
        <boxGeometry args={[0.045, 0.008, 0.012]} />
        <meshStandardMaterial
          color={inkColor}
          roughness={0.5}
          metalness={0.5}
        />
      </instancedMesh>

      {/* Secondary Inclined Graphite Ring */}
      <mesh rotation={[Math.PI / 3.1, Math.PI / 5, 0]}>
        <torusGeometry args={[1.16, 0.018, 16, 84]} />
        <meshStandardMaterial
          color={inkColor}
          roughness={0.28}
          metalness={0.7}
        />
      </mesh>

      {/* Inner Accent Vermilion Orbital Ring */}
      <mesh rotation={[-Math.PI / 4, -Math.PI / 3, 0]}>
        <torusGeometry args={[0.9, 0.015, 16, 72]} />
        <meshStandardMaterial
          color={primaryAccent}
          roughness={0.34}
          metalness={0.44}
        />
      </mesh>

      {/* Three Calibrated Geometric Satellites */}
      <mesh position={[1.42, 0, 0]}>
        <octahedronGeometry args={[0.065, 0]} />
        <meshStandardMaterial
          color={signalAccent}
          roughness={0.32}
          metalness={0.48}
          flatShading
        />
      </mesh>
      <mesh position={[-0.95, 0.68, 0]}>
        <boxGeometry args={[0.075, 0.075, 0.075]} />
        <meshStandardMaterial
          color={inkColor}
          roughness={0.35}
          metalness={0.62}
        />
      </mesh>
      <mesh position={[0.18, -0.78, 0.72]}>
        <octahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial
          color={boneColor}
          roughness={0.4}
          metalness={0.35}
          flatShading
        />
      </mesh>
    </group>
  );
}
