'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CustomFrameConfig } from '@/types';
import { FRAME_COLORS } from '@/data/materials';

interface ThreeFramePreviewProps {
  config: CustomFrameConfig;
  className?: string;
  allowRotate?: boolean;
}

export const ThreeFramePreview: React.FC<ThreeFramePreviewProps> = ({
  config,
  className = '',
  allowRotate = true,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const frameGroupRef = useRef<THREE.Group | null>(null);
  const photoMeshRef = useRef<THREE.Mesh | null>(null);
  const animFrameId = useRef<number | null>(null);

  const [currentView, setCurrentView] = useState<'front' | 'angled' | 'side'>('angled');
  const [isDragging, setIsDragging] = useState(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const targetRotation = useRef({ x: 0.15, y: -0.35 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const aspect = container.clientWidth / container.clientHeight;
    const camera = new THREE.PerspectiveCamera(40, aspect, 0.1, 1000);
    camera.position.set(0, 0, 7.5);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // Clear previous canvases
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting (Cinematic Atelier Studio Lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2);
    keyLight.position.set(5, 7, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 0.4); // Subtle purple rim reflection
    rimLight.position.set(-6, -3, -2);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe0e8f0, 1.0);
    fillLight.position.set(-5, 3, 5);
    scene.add(fillLight);

    // Frame Group
    const frameGroup = new THREE.Group();
    scene.add(frameGroup);
    frameGroupRef.current = frameGroup;

    // Animation Loop
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      if (frameGroupRef.current) {
        // Smooth dampening towards target rotation
        frameGroupRef.current.rotation.x += (targetRotation.current.x - frameGroupRef.current.rotation.x) * 0.1;
        frameGroupRef.current.rotation.y += (targetRotation.current.y - frameGroupRef.current.rotation.y) * 0.1;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Resize Observer
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update Geometry & Materials when config changes
  useEffect(() => {
    const frameGroup = frameGroupRef.current;
    if (!frameGroup) return;

    // Clear existing children
    while (frameGroup.children.length > 0) {
      const child = frameGroup.children[0] as THREE.Mesh;
      if (child.geometry) child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else if (child.material) {
        child.material.dispose();
      }
      frameGroup.remove(child);
    }

    // Proportions
    let aspect = 3 / 4; // default portrait
    if (config.size === '4x6') aspect = 4 / 6;
    else if (config.size === '5x7') aspect = 5 / 7;
    else if (config.size === '8x10') aspect = 8 / 10;
    else if (config.size === '10x12') aspect = 10 / 12;
    else if (config.size === '12x16') aspect = 12 / 16;
    else if (config.size === '16x20') aspect = 16 / 20;
    else if (config.size === '20x24') aspect = 20 / 24;
    else if (config.size === '24x36') aspect = 24 / 36;
    else if (config.size === 'custom' && config.customWidth && config.customHeight) {
      aspect = config.customWidth / config.customHeight;
    }

    const frameHeight = 3.6;
    const frameWidth = frameHeight * aspect;

    // Thickness
    let borderThickness = 0.22;
    let depth = 0.24;
    if (config.frameThickness === 'ultra-slim') {
      borderThickness = 0.12;
      depth = 0.18;
    } else if (config.frameThickness === 'gallery-deep') {
      borderThickness = 0.32;
      depth = 0.45;
    }

    // Determine Frame Color & Material properties
    const colorObj = FRAME_COLORS.find((c) => c.id === config.frameColor) || FRAME_COLORS[0];
    const frameHex = parseInt(colorObj.hex.replace('#', '0x'), 16);

    let metalness = 0.1;
    let roughness = 0.65;
    if (config.frameColor === 'golden') {
      metalness = 0.85;
      roughness = 0.25;
    } else if (config.frameColor === 'silver') {
      metalness = 0.9;
      roughness = 0.2;
    } else if (config.frameColor === 'natural-oak' || config.frameColor === 'walnut-brown') {
      metalness = 0.05;
      roughness = 0.75;
    } else if (config.frameColor === 'matte-black') {
      metalness = 0.15;
      roughness = 0.9;
    }

    const frameMaterial = new THREE.MeshStandardMaterial({
      color: frameHex,
      metalness,
      roughness,
    });

    // Outer Frame Borders (Top, Bottom, Left, Right)
    // Top
    const topGeom = new THREE.BoxGeometry(frameWidth + borderThickness * 2, borderThickness, depth);
    const topMesh = new THREE.Mesh(topGeom, frameMaterial);
    topMesh.position.set(0, frameHeight / 2 + borderThickness / 2, 0);
    topMesh.castShadow = true;
    frameGroup.add(topMesh);

    // Bottom
    const bottomGeom = new THREE.BoxGeometry(frameWidth + borderThickness * 2, borderThickness, depth);
    const bottomMesh = new THREE.Mesh(bottomGeom, frameMaterial);
    bottomMesh.position.set(0, -frameHeight / 2 - borderThickness / 2, 0);
    bottomMesh.castShadow = true;
    frameGroup.add(bottomMesh);

    // Left
    const leftGeom = new THREE.BoxGeometry(borderThickness, frameHeight, depth);
    const leftMesh = new THREE.Mesh(leftGeom, frameMaterial);
    leftMesh.position.set(-frameWidth / 2 - borderThickness / 2, 0, 0);
    leftMesh.castShadow = true;
    frameGroup.add(leftMesh);

    // Right
    const rightGeom = new THREE.BoxGeometry(borderThickness, frameHeight, depth);
    const rightMesh = new THREE.Mesh(rightGeom, frameMaterial);
    rightMesh.position.set(frameWidth / 2 + borderThickness / 2, 0, 0);
    rightMesh.castShadow = true;
    frameGroup.add(rightMesh);

    // Backing Board
    const backGeom = new THREE.BoxGeometry(frameWidth + 0.05, frameHeight + 0.05, 0.04);
    const backMaterial = new THREE.MeshStandardMaterial({ color: 0x1f1a16, roughness: 0.9 });
    const backMesh = new THREE.Mesh(backGeom, backMaterial);
    backMesh.position.set(0, 0, -depth / 2 + 0.02);
    frameGroup.add(backMesh);

    // Mat Board (Passe-partout)
    const hasMat = config.matBoard !== 'none';
    const matBorder = hasMat ? Math.min(frameWidth, frameHeight) * 0.14 : 0;
    const photoWidth = frameWidth - matBorder * 2;
    const photoHeight = frameHeight - matBorder * 2;

    if (hasMat) {
      let matHex = 0xf8f8f5;
      if (config.matBoard === 'warm-ivory') matHex = 0xefe9de;
      else if (config.matBoard === 'ebony-black') matHex = 0x151515;
      else if (config.matBoard === 'charcoal') matHex = 0x2b2b2b;

      const matGeom = new THREE.PlaneGeometry(frameWidth, frameHeight);
      const matMaterial = new THREE.MeshStandardMaterial({
        color: matHex,
        roughness: 0.95,
        metalness: 0.0,
      });
      const matMesh = new THREE.Mesh(matGeom, matMaterial);
      matMesh.position.set(0, 0, depth / 2 - 0.06);
      frameGroup.add(matMesh);
    }

    // Photo Canvas
    const photoUrl = config.photoUrl || 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=1200&q=85';
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');
    textureLoader.load(
      photoUrl,
      (texture) => {
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.colorSpace = THREE.SRGBColorSpace;

        const photoGeom = new THREE.PlaneGeometry(photoWidth, photoHeight);
        const photoMaterial = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: config.paper === 'gallery-gloss' ? 0.2 : 0.85,
          metalness: config.paper === 'metallic-pearl' ? 0.25 : 0.0,
        });

        const photoMesh = new THREE.Mesh(photoGeom, photoMaterial);
        photoMesh.position.set(0, 0, depth / 2 - 0.05);
        frameGroup.add(photoMesh);
        photoMeshRef.current = photoMesh;
      },
      undefined,
      () => {
        // Fallback monochrome placeholder
        const photoGeom = new THREE.PlaneGeometry(photoWidth, photoHeight);
        const photoMaterial = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.8 });
        const photoMesh = new THREE.Mesh(photoGeom, photoMaterial);
        photoMesh.position.set(0, 0, depth / 2 - 0.05);
        frameGroup.add(photoMesh);
      }
    );

    // Glass Layer (Front reflection)
    const glassGeom = new THREE.PlaneGeometry(frameWidth, frameHeight);
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: config.glass === 'anti-reflective' ? 0.99 : 0.94,
      opacity: 0.3,
      transparent: true,
      roughness: config.glass === 'anti-reflective' ? 0.3 : 0.05,
      ior: 1.5,
      reflectivity: config.glass === 'anti-reflective' ? 0.05 : 0.4,
    });
    const glassMesh = new THREE.Mesh(glassGeom, glassMaterial);
    glassMesh.position.set(0, 0, depth / 2 - 0.01);
    frameGroup.add(glassMesh);
  }, [config]);

  // Interactive mouse / touch drag rotation
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!allowRotate) return;
    setIsDragging(true);
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !allowRotate) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    targetRotation.current.y += deltaX * 0.01;
    targetRotation.current.x = Math.max(-0.6, Math.min(0.6, targetRotation.current.x + deltaY * 0.01));

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const setView = (view: 'front' | 'angled' | 'side') => {
    setCurrentView(view);
    if (view === 'front') {
      targetRotation.current = { x: 0, y: 0 };
    } else if (view === 'angled') {
      targetRotation.current = { x: 0.18, y: -0.42 };
    } else if (view === 'side') {
      targetRotation.current = { x: 0, y: -1.25 };
    }
  };

  return (
    <div className={`relative flex flex-col items-center justify-center select-none overflow-hidden ${className}`}>
      {/* 3D Canvas Container */}
      <div
        ref={mountRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full h-full min-h-[420px] md:min-h-[540px] cursor-grab active:cursor-grabbing flex items-center justify-center"
      />

      {/* Floating 3D Navigation Controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-[#EFE8FC] shadow-md">
        <span className="text-[11px] font-semibold text-gray-500 mr-1 hidden sm:inline">
          View Angle:
        </span>
        <button
          onClick={() => setView('front')}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-colors ${
            currentView === 'front'
              ? 'bg-[#7138C8] text-white shadow-sm'
              : 'text-gray-700 hover:text-[#7138C8] hover:bg-[#F3EEFF]'
          }`}
        >
          Front
        </button>
        <button
          onClick={() => setView('angled')}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-colors ${
            currentView === 'angled'
              ? 'bg-[#7138C8] text-white shadow-sm'
              : 'text-gray-700 hover:text-[#7138C8] hover:bg-[#F3EEFF]'
          }`}
        >
          Perspective
        </button>
        <button
          onClick={() => setView('side')}
          className={`px-3 py-1 text-xs font-bold rounded-xl transition-colors ${
            currentView === 'side'
              ? 'bg-[#7138C8] text-white shadow-sm'
              : 'text-gray-700 hover:text-[#7138C8] hover:bg-[#F3EEFF]'
          }`}
        >
          Side Edge
        </button>
      </div>

      {/* 360 Drag Hint Tag */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 pointer-events-none">
        <span className="inline-block w-2 h-2 rounded-full bg-[#7138C8] animate-ping" />
        <span className="text-[11px] font-bold text-[#7138C8] bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full border border-purple-100 shadow-sm">
          Interactive 360° Studio
        </span>
      </div>
    </div>
  );
};

