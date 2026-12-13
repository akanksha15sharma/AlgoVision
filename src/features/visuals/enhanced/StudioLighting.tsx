/** One bounded shadow map, plus unshadowed fill/rim lights; no external environment assets. */
export function StudioLighting({
  dark,
  width = 7,
}: {
  dark: boolean;
  width?: number;
}) {
  const extent = Math.max(4, width / 2 + 2);
  return (
    <>
      <ambientLight intensity={dark ? 0.35 : 0.5} />
      <hemisphereLight
        args={["#d5eaff", dark ? "#182744" : "#8fa6bc", dark ? 0.65 : 0.85]}
      />
      <directionalLight
        name="studio-key"
        position={[4, 9, 6]}
        color="#fff2e1"
        intensity={3.3}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={6}
        shadow-camera-bottom={-extent}
        shadow-camera-near={0.1}
        shadow-camera-far={55}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />
      <directionalLight
        name="studio-fill"
        position={[-6, 4, 2]}
        color="#a9bbff"
        intensity={1.1}
      />
      <spotLight
        name="studio-rim"
        position={[1, 7, -5]}
        color="#91e9cf"
        intensity={38}
        distance={40}
        angle={0.8}
        penumbra={1}
      />
    </>
  );
}
