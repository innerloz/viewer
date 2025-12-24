import { useEffect, useRef } from 'react';
import { CubeScene, SceneConfig } from '../three/CubeScene';

interface ThreeSceneProps {
  config?: Partial<SceneConfig>;
}

export const ThreeScene = ({ config }: ThreeSceneProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<CubeScene | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Initialize the Three.js scene with configuration
    sceneRef.current = new CubeScene(canvasRef.current, config);

    // Cleanup on unmount or when config changes
    return () => {
      if (sceneRef.current) {
        sceneRef.current.dispose();
        sceneRef.current = null;
      }
    };
  }, [config]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        touchAction: 'none', // Prevent default touch gestures
      }}
    />
  );
};

