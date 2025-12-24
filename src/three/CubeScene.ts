import * as THREE from 'three';

// Configuration interfaces
export type ColorScheme = 'rainbow' | 'random' | 'solid';

export interface SceneConfig {
  cubeCount: number;
  colorScheme: ColorScheme;
  solidColor?: string;
  cubeSpacing: number;
  rotationSpeed: number;
}

// Scene constants
const SCENE_CONSTANTS = {
  BACKGROUND_COLOR: 0x1a1a2e,
  CAMERA_FOV: 75,
  CAMERA_NEAR: 0.1,
  CAMERA_FAR: 1000,
  CAMERA_POSITION: { x: 0, y: 5, z: 15 },
  AMBIENT_LIGHT_INTENSITY: 0.5,
  DIRECTIONAL_LIGHT_INTENSITY: 1.8,
  DIRECTIONAL_LIGHT_POSITION: { x: 5, y: 10, z: 7.5 },
  MAX_PIXEL_RATIO: 2,
  CUBE_SIZE: 1,
} as const;

const DEFAULT_RAINBOW_COLORS = [
  0xff6b6b, // Red
  0xff9f43, // Orange
  0xfeca57, // Yellow
  0x1dd1a1, // Green
  0x0abde3, // Cyan
  0x5f27cd, // Purple
  0xee5a6f, // Pink
  0x1dd1a1, // Green
] as const;

// Default configuration
const DEFAULT_CONFIG: SceneConfig = {
  cubeCount: 8,
  colorScheme: 'rainbow',
  cubeSpacing: 2,
  rotationSpeed: 0.01,
};

export class CubeScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private cubes: THREE.Mesh[] = [];
  private animationId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private sharedGeometry: THREE.BoxGeometry;
  private config: SceneConfig;
  private lastTime: number = 0;

  constructor(canvas: HTMLCanvasElement, config: Partial<SceneConfig> = {}) {
    // Merge user config with defaults
    this.config = { ...DEFAULT_CONFIG, ...config };

    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SCENE_CONSTANTS.BACKGROUND_COLOR);

    // Get initial size from parent container
    const container = canvas.parentElement;
    const width = container?.clientWidth || window.innerWidth;
    const height = container?.clientHeight || window.innerHeight;

    // Create camera with proper aspect ratio
    this.camera = new THREE.PerspectiveCamera(
      SCENE_CONSTANTS.CAMERA_FOV,
      width / height,
      SCENE_CONSTANTS.CAMERA_NEAR,
      SCENE_CONSTANTS.CAMERA_FAR
    );
    this.camera.position.set(
      SCENE_CONSTANTS.CAMERA_POSITION.x,
      SCENE_CONSTANTS.CAMERA_POSITION.y,
      SCENE_CONSTANTS.CAMERA_POSITION.z
    );
    this.camera.lookAt(0, 0, 0);

    // Create renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, SCENE_CONSTANTS.MAX_PIXEL_RATIO));

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, SCENE_CONSTANTS.AMBIENT_LIGHT_INTENSITY);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, SCENE_CONSTANTS.DIRECTIONAL_LIGHT_INTENSITY);
    directionalLight.position.set(
      SCENE_CONSTANTS.DIRECTIONAL_LIGHT_POSITION.x,
      SCENE_CONSTANTS.DIRECTIONAL_LIGHT_POSITION.y,
      SCENE_CONSTANTS.DIRECTIONAL_LIGHT_POSITION.z
    );
    this.scene.add(directionalLight);

    // Create shared geometry for all cubes
    this.sharedGeometry = new THREE.BoxGeometry(
      SCENE_CONSTANTS.CUBE_SIZE,
      SCENE_CONSTANTS.CUBE_SIZE,
      SCENE_CONSTANTS.CUBE_SIZE
    );

    // Create cubes based on configuration
    this.createCubes();

    // Use ResizeObserver for better resize handling
    this.setupResizeObserver(canvas);

    // Start animation
    this.animate(0);
  }

  private generateColors(): number[] {
    const { colorScheme, solidColor, cubeCount } = this.config;

    switch (colorScheme) {
      case 'rainbow':
        // Repeat rainbow colors if needed
        return Array.from({ length: cubeCount }, (_, i) =>
          DEFAULT_RAINBOW_COLORS[i % DEFAULT_RAINBOW_COLORS.length]
        );

      case 'random':
        return Array.from({ length: cubeCount }, () =>
          Math.random() * 0xffffff
        );

      case 'solid':
        const color = solidColor ? parseInt(solidColor.replace('#', ''), 16) : 0xffffff;
        return Array.from({ length: cubeCount }, () => color);

      default:
        return Array.from({ length: cubeCount }, (_, i) =>
          DEFAULT_RAINBOW_COLORS[i % DEFAULT_RAINBOW_COLORS.length]
        );
    }
  }

  private createCubes(): void {
    const colors = this.generateColors();
    const { cubeCount, cubeSpacing } = this.config;

    // Calculate starting position to center the cubes
    const totalWidth = (cubeCount - 1) * cubeSpacing;
    const startX = -totalWidth / 2;

    for (let i = 0; i < cubeCount; i++) {
      const material = new THREE.MeshStandardMaterial({ color: colors[i] });
      const cube = new THREE.Mesh(this.sharedGeometry, material);

      cube.position.x = startX + i * cubeSpacing;
      cube.position.y = 0;
      cube.position.z = 0;

      this.scene.add(cube);
      this.cubes.push(cube);
    }
  }

  private animate = (currentTime: number): void => {
    this.animationId = requestAnimationFrame(this.animate);

    // Calculate delta time in seconds for frame-rate independent animation
    const deltaTime = this.lastTime ? (currentTime - this.lastTime) / 1000 : 0;
    this.lastTime = currentTime;

    // Rotate each cube using delta time
    const rotationAmount = this.config.rotationSpeed * deltaTime * 60; // Multiply by 60 to maintain similar visual speed
    this.cubes.forEach((cube) => {
      cube.rotation.x += rotationAmount;
      cube.rotation.y += rotationAmount;
    });

    this.renderer.render(this.scene, this.camera);
  };

  private setupResizeObserver(canvas: HTMLCanvasElement): void {
    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        this.handleResize(width, height);
      }
    });
    
    const container = canvas.parentElement;
    if (container) {
      this.resizeObserver.observe(container);
    }
  }

  private handleResize = (width: number, height: number): void => {
    if (width === 0 || height === 0) return;

    // Update camera aspect ratio
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    // Update renderer size (false = don't update canvas style)
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, SCENE_CONSTANTS.MAX_PIXEL_RATIO));
  };

  public dispose(): void {
    // Stop animation
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }

    // Disconnect resize observer
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    // Dispose of materials (each cube has its own material)
    this.cubes.forEach((cube) => {
      if (cube.material instanceof THREE.Material) {
        cube.material.dispose();
      }
    });

    // Dispose of shared geometry only once
    this.sharedGeometry.dispose();

    // Dispose of renderer
    this.renderer.dispose();
  }
}

