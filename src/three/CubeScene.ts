import * as THREE from 'three';

export class CubeScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private cubes: THREE.Mesh[] = [];
  private animationId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private baseHueOffsets: number[] = [];
  private clock = new THREE.Clock();

  constructor(canvas: HTMLCanvasElement) {
    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x100828);
    this.scene.fog = new THREE.Fog(0x100828, 18, 40);

    // Get initial size from parent container
    const container = canvas.parentElement;
    const width = container?.clientWidth || window.innerWidth;
    const height = container?.clientHeight || window.innerHeight;

    // Create camera with proper aspect ratio
    this.camera = new THREE.PerspectiveCamera(
      75,
      width / height,
      0.1,
      1000
    );
    this.camera.position.set(0, 5.5, 15.5);
    this.camera.lookAt(0, 0, 0);

    // Create renderer
    this.renderer = new THREE.WebGLRenderer({ 
      canvas, 
      antialias: true,
      alpha: false 
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    // Add lighting
    const ambientLight = new THREE.AmbientLight(0xdacfff, 0.55);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xff9ad7, 1.9);
    directionalLight.position.set(5, 10, 7.5);
    this.scene.add(directionalLight);

    const cyanFillLight = new THREE.PointLight(0x4de4ff, 18, 45, 2);
    cyanFillLight.position.set(0, 7, 9);
    this.scene.add(cyanFillLight);

    const warmFillLight = new THREE.PointLight(0xffb36b, 14, 38, 2);
    warmFillLight.position.set(-8, -2, 8);
    this.scene.add(warmFillLight);

    // Create 8 cubes in a line
    this.createCubes();

    // Use ResizeObserver for better resize handling
    this.setupResizeObserver(canvas);

    // Start animation
    this.animate();
  }

  private createCubes(): void {
    const geometry = new THREE.BoxGeometry(1, 1, 1);

    // Position cubes from -7 to 7 on x-axis (2 units apart)
    for (let i = 0; i < 8; i++) {
      const hueOffset = i / 8;
      const color = new THREE.Color().setHSL(hueOffset, 0.9, 0.56);
      const emissive = new THREE.Color().setHSL(hueOffset, 0.95, 0.2);
      const material = new THREE.MeshStandardMaterial({
        color,
        emissive,
        emissiveIntensity: 0.65,
        metalness: 0.16,
        roughness: 0.34,
      });
      const cube = new THREE.Mesh(geometry, material);
      
      cube.position.x = -7 + i * 2;
      cube.position.y = Math.sin(i * 0.8) * 0.45;
      cube.position.z = 0;
      cube.rotation.x = i * 0.2;
      cube.rotation.y = i * 0.25;

      this.scene.add(cube);
      this.cubes.push(cube);
      this.baseHueOffsets.push(hueOffset);
    }
  }

  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate);
    const elapsed = this.clock.getElapsedTime();

    // Rotate and color-cycle each cube
    this.cubes.forEach((cube, index) => {
      cube.rotation.x += 0.009 + index * 0.0006;
      cube.rotation.y += 0.011 + index * 0.0005;
      cube.position.y = Math.sin(elapsed * 1.3 + index * 0.7) * 0.75;
      cube.position.z = Math.cos(elapsed * 0.85 + index * 0.4) * 0.3;

      if (cube.material instanceof THREE.MeshStandardMaterial) {
        const hue = (this.baseHueOffsets[index] + elapsed * 0.06) % 1;
        cube.material.color.setHSL(hue, 0.9, 0.56);
        cube.material.emissive.setHSL((hue + 0.07) % 1, 0.95, 0.2);
      }
    });

    this.camera.position.x = Math.sin(elapsed * 0.24) * 1.1;
    this.camera.lookAt(0, 0, 0);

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
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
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

    // Dispose of geometries and materials
    this.cubes.forEach((cube) => {
      cube.geometry.dispose();
      if (cube.material instanceof THREE.Material) {
        cube.material.dispose();
      }
    });
    this.baseHueOffsets = [];

    // Dispose of renderer
    this.renderer.dispose();
  }
}

