"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

interface SignalCoreProps {
  darkTheme: boolean;
}

export function SignalCore({ darkTheme }: SignalCoreProps) {
  const cageEdges = useMemo(() => {
    const base = new THREE.OctahedronGeometry(0.56, 0);
    const edges = new THREE.EdgesGeometry(base);
    base.dispose();
    return edges;
  }, []);

  useEffect(() => {
    return () => {
      cageEdges.dispose();
    };
  }, [cageEdges]);

  const wireframeColor = darkTheme ? "#f3f1ea" : "#141413";
  const coreColor = darkTheme ? "#ff6338" : "#d9481e";
  const coreEmissive = darkTheme ? "#c43b12" : "#a6300d";

  return (
    <group>
      {/* Faceted Vermilion Signal Core */}
      <mesh>
        <octahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial
          color={coreColor}
          emissive={coreEmissive}
          emissiveIntensity={0.22}
          roughness={0.32}
          metalness={0.42}
          flatShading
        />
      </mesh>

      {/* Precision Outer Wireframe Lattice */}
      <lineSegments geometry={cageEdges}>
        <lineBasicMaterial color={wireframeColor} transparent opacity={0.85} />
      </lineSegments>
    </group>
  );
}
