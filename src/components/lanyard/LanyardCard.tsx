"use client";

import React, { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useOnScreen } from "@/lib/useOnScreen";
import { createLightBadgeTexture, createAnimatedBackBadge, type AnimatedBackBadge } from "./badgeTextures";
import FlipTrickleBackdrop from "./FlipTrickleBackdrop";

function CardMesh({ onFlip, onReady }: { onFlip: () => void; onReady: () => void }) {
  const meshRef = useRef<THREE.Group>(null);
  const reducedMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Textures
  const [frontTexture, setFrontTexture] = useState<THREE.CanvasTexture | null>(null);
  const [backTexture, setBackTexture] = useState<THREE.CanvasTexture | null>(null);
  const backControllerRef = useRef<AnimatedBackBadge | null>(null);

  useEffect(() => {
    // Wait one frame after the photo is drawn so the texture upload has been rendered before fading in
    // The textures are drawn on a canvas, which only exists in the browser
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFrontTexture(createLightBadgeTexture(false, () => requestAnimationFrame(onReady)));
    const backBadge = createAnimatedBackBadge();
    if (backBadge) {
      backControllerRef.current = backBadge;
      setBackTexture(backBadge.texture);
    }
    // Textures are built once, on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ensure dragging always releases cleanly even if pointer is released outside the card
  // (or the browser cancels it, e.g. when a touch turns into a page scroll)
  useEffect(() => {
    const handleWindowPointerUp = () => setDragActive(false);
    window.addEventListener("pointerup", handleWindowPointerUp);
    window.addEventListener("pointercancel", handleWindowPointerUp);
    return () => {
      window.removeEventListener("pointerup", handleWindowPointerUp);
      window.removeEventListener("pointercancel", handleWindowPointerUp);
    };
  }, []);

  // Touch has no hover: a tap toggles the flip and it stays put. Swipes are left to the
  // browser so the page still scrolls when a finger starts on the badge.
  const tapStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const isTouch = (e: any) => e.pointerType !== "mouse";

  // Smooth pendulum & drag sway
  const targetRotation = useRef({ x: 0, y: 0, z: 0 });
  const targetPosition = useRef({ x: 0, y: -0.22, z: 0 });

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Flip rotation target (PI on hover, 0 otherwise)
    const flipAngle = flipped ? Math.PI : 0;

    // Always smoothly animate the Y-flip (even if slightly dragged)
    meshRef.current.rotation.y = THREE.MathUtils.damp(
      meshRef.current.rotation.y,
      flipAngle,
      7,
      delta
    );

    // Subtly pull back on Z mid-flip so the rotating corners stay completely inside the frame
    meshRef.current.position.z =
      -0.4 * Math.abs(Math.sin(meshRef.current.rotation.y));

    // Gently animate the 4 watercolor spot-illustrations whenever the back side is visible
    if (backControllerRef.current && Math.abs(meshRef.current.rotation.y) > 0.3) {
      backControllerRef.current.update(state.clock.getElapsedTime());
    }

    if (!dragActive) {
      const time = state.clock.getElapsedTime();
      // gentle pendulum sway
      const swayX = reducedMotion ? 0 : Math.sin(time * 1.5) * 0.04;
      const swayZ = reducedMotion ? 0 : Math.cos(time * 1.2) * 0.03;

      meshRef.current.rotation.x = THREE.MathUtils.damp(
        meshRef.current.rotation.x,
        targetRotation.current.x + swayX,
        4,
        delta
      );
      meshRef.current.rotation.z = THREE.MathUtils.damp(
        meshRef.current.rotation.z,
        targetRotation.current.z + swayZ,
        4,
        delta
      );

      meshRef.current.position.x = THREE.MathUtils.damp(
        meshRef.current.position.x,
        targetPosition.current.x,
        4,
        delta
      );
      meshRef.current.position.y = THREE.MathUtils.damp(
        meshRef.current.position.y,
        targetPosition.current.y,
        4,
        delta
      );
    }
  });

  // Handle pointer drag on static hit plane
  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    if (isTouch(e)) {
      tapStart.current = { x: e.clientX, y: e.clientY, t: performance.now() };
      return;
    }
    setDragActive(true);
  };

  const handlePointerMove = (e: any) => {
    if (isTouch(e) || !dragActive || !meshRef.current) return;
    const { x, y } = e.point;
    meshRef.current.position.x = x * 0.8;
    meshRef.current.position.y = y * 0.8;
    meshRef.current.rotation.z = -x * 0.4;
    meshRef.current.rotation.x = y * 0.2;
  };

  const handlePointerUp = (e: any) => {
    setDragActive(false);
    if (!isTouch(e) || !tapStart.current) return;
    const { x, y, t } = tapStart.current;
    tapStart.current = null;
    const isTap =
      Math.hypot(e.clientX - x, e.clientY - y) < 12 && performance.now() - t < 500;
    if (isTap) {
      setFlipped((f) => !f);
      onFlip();
    }
  };

  return (
    <>
      {/* Static invisible hit plane: never rotates or shrinks edge-on, eliminating hover-flip flicker */}
      <mesh
        position={[0, -0.22, 0.25]}
        onPointerEnter={(e) => {
          if (isTouch(e)) return;
          setFlipped(true);
          onFlip();
        }}
        onPointerLeave={(e) => {
          setDragActive(false);
          if (isTouch(e)) return;
          setFlipped(false);
          onFlip();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <planeGeometry args={[2.06, 3.06]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={meshRef} position={[0, -0.22, 0]}>
        {/* Lanyard Cord / Ribbon: Extends cleanly to the very top edge (y=0) of the page */}
        <mesh position={[0, 4.15, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 5.0, 16]} />
          <meshStandardMaterial color="#c5bcae" roughness={0.6} />
        </mesh>

        {/* Silver Metallic Clip / Clasp at the top edge of the card */}
        <mesh position={[0, 1.67, 0]}>
          <torusGeometry args={[0.08, 0.02, 16, 32]} />
          <meshStandardMaterial metalness={0.95} roughness={0.12} color="#f2eee9" />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.14, 16]} />
          <meshStandardMaterial metalness={0.95} roughness={0.12} color="#f2eee9" />
        </mesh>

        {/* Main Light Theme Badge Card */}
        <group position={[0, 0, 0]}>
          {/* Card Body in Warm Ivory */}
          <RoundedBox args={[1.92, 2.96, 0.04]} radius={0.1} smoothness={4}>
            <meshStandardMaterial
              color="#fdfbf7"
              roughness={0.25}
              metalness={0.1}
            />
          </RoundedBox>

          {/* Front Face Texture */}
          {frontTexture && (
            <mesh position={[0, 0, 0.022]}>
              <planeGeometry args={[1.84, 2.88]} />
              <meshBasicMaterial map={frontTexture} />
            </mesh>
          )}

          {/* Back Face Texture (rotated 180 degrees) */}
          {backTexture && (
            <mesh position={[0, 0, -0.022]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.84, 2.88]} />
              <meshBasicMaterial map={backTexture} />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}

export default function LanyardCard() {
  const [flipTrigger, setFlipTrigger] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  // Render the WebGL scene every frame only while the badge is on-screen and the tab is visible;
  // otherwise stop drawing entirely (it was rendering at 60fps even when scrolled far away).
  const onScreen = useOnScreen(wrapRef);
  // Hidden until the badge (with photo) has rendered, then faded in. The timeout is a safety net
  // so a slow or failed photo never leaves the hero empty.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      ref={wrapRef}
      data-bunny-perch="lanyard"
      className="relative w-full h-[460px] sm:h-[520px] lg:h-[min(calc(100vh-136px),625px)] flex items-start justify-center select-none cursor-grab active:cursor-grabbing"
    >
      {/* Trickles down from the top edge of the webpage around & strictly BEHIND the lanyard */}
      <FlipTrickleBackdrop flipTrigger={flipTrigger} />

      <div
        className={`relative z-10 w-full h-full transition-[opacity,transform] duration-700 ease-out ${
          ready ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
        }`}
      >
        <Canvas
          frameloop={onScreen ? "always" : "never"}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true }}
          camera={{ position: [0, 0, 5.45], fov: 42 }}
          style={{ background: "transparent" }}
          className="w-full h-full"
        >
          <ambientLight intensity={2.2} />
          <directionalLight position={[5, 8, 5]} intensity={2.6} color="#fffcf7" />
          <directionalLight position={[-5, -4, -3]} intensity={1.2} color="#e5ded3" />
          <pointLight position={[0, 2, 3]} intensity={1.6} />
          <CardMesh onFlip={() => setFlipTrigger((c) => c + 1)} onReady={() => setReady(true)} />
        </Canvas>
      </div>
    </div>
  );
}
