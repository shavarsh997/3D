"use client";

export function SceneLights() {
  return (
    <>
      <hemisphereLight args={["#dbeafe", "#475569", 1.7]} />
      <directionalLight
        castShadow
        position={[8, 12, 6]}
        intensity={2.2}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </>
  );
}
