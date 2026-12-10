"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { cn } from "@/lib/utils";
import { GlobePoster } from "./globe-poster";

/**
 * GPU halftone globe — InstancedMesh dot lattice + analytic SDF shader.
 *
 * Based on the "Web Halftone Globe Rendering Research" recommendation,
 * tuned to the INTELLEX logotype: a coarse, hex-staggered latitude/
 * longitude dot lattice (~11 visible rows) instead of a fine particle field.
 *
 * - Tangent-aligned quads, one draw call, dots live on the 3D surface.
 * - Wrapped diffuse lighting in linear space, area-corrected ink radius,
 *   brand #065bf8 tonal ramp, backface fade and fwidth() anti-aliasing.
 * - Drag momentum, pointer parallax, reduced-motion support, and a
 *   Samarkand hub marker with a CSS label projected every frame.
 */

const SPHERE_RADIUS = 1.25;

/**
 * The brand logo uses a coarse hex-staggered latitude/longitude lattice
 * (~11 visible rows), not a fine particle field. We rebuild that exact
 * rhythm: ~22 bands around the sphere with row-aware dot counts and a
 * half-step offset on alternate rows.
 */
const GRID_SPACING = 0.19; // world units — ≈27px on the rendered globe
const LAT_BANDS = 20;
const QUAD_SIZE = GRID_SPACING * 1.22;

const LATTICE: THREE.Vector3[] = (() => {
  const points: THREE.Vector3[] = [];
  const bandStep = Math.PI / LAT_BANDS;

  for (let band = 1; band < LAT_BANDS; band++) {
    const phi = band * bandStep; // 0 at the north pole
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    const rowsAround = Math.max(
      3,
      Math.round((2 * Math.PI * SPHERE_RADIUS * sinPhi) / GRID_SPACING),
    );
    const stagger = (band % 2) * (Math.PI / rowsAround);
    const ring = sinPhi * SPHERE_RADIUS;

    for (let j = 0; j < rowsAround; j++) {
      const theta = (2 * Math.PI * j) / rowsAround + stagger;
      points.push(
        new THREE.Vector3(
          Math.cos(theta) * ring,
          cosPhi * SPHERE_RADIUS,
          Math.sin(theta) * ring,
        ),
      );
    }
  }

  return points;
})();

const DOT_COUNT = LATTICE.length;

// Samarkand HQ — 39.6542° N, 66.9597° E in sphere-local coordinates.
const HUB_LOCAL = (() => {
  const lat = THREE.MathUtils.degToRad(39.6542);
  const lon = THREE.MathUtils.degToRad(66.9597);
  return new THREE.Vector3(
    Math.cos(lat) * Math.cos(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.sin(lon),
  ).normalize();
})();

const INITIAL_ROT_Y = -0.9;
const INITIAL_TILT_X = 0.12;

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;

    vec4 worldPosition = modelMatrix * instanceMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;

    mat3 instanceRotation = mat3(instanceMatrix);
    vec3 localNormal = normalize(instanceRotation * vec3(0.0, 0.0, 1.0));
    vWorldNormal = normalize(mat3(modelMatrix) * localNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uHighlight;
  uniform vec3 uBrandBlue;
  uniform vec3 uDeepNavy;
  uniform vec3 uLightDir;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  float hash11(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    float facing = dot(N, V);

    // Fade grazing / backface dots so the limb never shimmers.
    float limb = smoothstep(0.0, 0.16, facing);
    if (limb <= 0.002) discard;

    // Wrapped diffuse from the upper-left key light.
    float wrapped = dot(N, uLightDir) * 0.5 + 0.5;
    float shade = pow(wrapped, 1.4);

    // Per-dot organic variance so the field reads like real print.
    float seed = hash11(dot(N, vec3(12.9898, 78.233, 37.719)) * 437.585);
    float ink = clamp(shade * (0.96 + seed * 0.08) + 0.05, 0.0, 1.0);

    // Area-corrected radius mapping (sqrt-ish ramp holds the midtones).
    float radius = mix(0.045, 0.47, pow(ink, 1.35));

    float dist = length(vUv - 0.5);
    float aa = max(fwidth(dist), 0.02);
    float mask = 1.0 - smoothstep(radius - aa, radius + aa, dist);
    if (mask <= 0.002) discard;

    vec3 color = mix(uHighlight, uBrandBlue, smoothstep(0.16, 0.7, ink));
    color = mix(color, uDeepNavy, smoothstep(0.84, 1.0, ink) * 0.65);

    float alpha = mix(0.1, 1.0, smoothstep(0.12, 0.55, ink)) * limb * mask;

    gl_FragColor = vec4(color, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function HalftoneDots() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uHighlight: { value: new THREE.Color("#aac9ff") },
          uBrandBlue: { value: new THREE.Color("#065bf8") },
          uDeepNavy: { value: new THREE.Color("#03246b") },
          uLightDir: {
            value: new THREE.Vector3(-0.72, 0.2, 0.65).normalize(),
          },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const outward = new THREE.Vector3();

    for (let i = 0; i < DOT_COUNT; i++) {
      const position = LATTICE[i]!;

      outward.copy(position).multiplyScalar(2);
      dummy.position.copy(position);
      dummy.lookAt(outward); // local +Z faces away from the sphere center
      dummy.scale.setScalar(QUAD_SIZE);
      dummy.updateMatrix();

      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, DOT_COUNT]}
      material={material}
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1]} />
    </instancedMesh>
  );
}

interface GlobeSceneProps {
  labelRef: RefObject<HTMLDivElement | null>;
}

function GlobeScene({ labelRef }: GlobeSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const markerRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const { gl, camera, size } = useThree();

  const reducedMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  const controls = useRef({
    rotY: INITIAL_ROT_Y,
    rotX: INITIAL_TILT_X,
    velY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    tiltX: 0,
    tiltY: 0,
  });

  const scratch = useMemo(
    () => ({
      hubWorld: new THREE.Vector3(),
      hubNormal: new THREE.Vector3(),
      viewDir: new THREE.Vector3(),
      projected: new THREE.Vector3(),
    }),
    [],
  );

  useEffect(() => {
    const canvas = gl.domElement;
    const c = controls.current;

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      c.dragging = true;
      c.velY = 0;
      c.lastX = event.clientX;
      c.lastY = event.clientY;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignore synthetic events.
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (c.dragging) {
        const dx = event.clientX - c.lastX;
        const dy = event.clientY - c.lastY;
        c.rotY += dx * 0.0085;
        c.velY = dx * 0.0085;
        c.rotX = THREE.MathUtils.clamp(c.rotX + dy * 0.0055, -0.6, 0.6);
        c.lastX = event.clientX;
        c.lastY = event.clientY;
      } else if (event.pointerType !== "touch" && rect.width > 0) {
        c.tiltY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.22;
        c.tiltX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.16;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      c.dragging = false;
      try {
        if (canvas.hasPointerCapture(event.pointerId)) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore synthetic events.
      }
    };

    const onPointerLeave = () => {
      if (!c.dragging) {
        c.tiltX = 0;
        c.tiltY = 0;
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);

    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [gl]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 30);
    const c = controls.current;
    const group = groupRef.current;

    if (group) {
      if (!c.dragging) {
        c.rotY += c.velY;
        c.velY *= Math.pow(0.94, delta * 60);
        if (Math.abs(c.velY) < 1e-4) c.velY = 0;
        if (!reducedMotion) c.rotY += delta * 0.1;
      }

      group.rotation.y = c.rotY + c.tiltY;
      const targetX = c.rotX + c.tiltX;
      group.rotation.x += (targetX - group.rotation.x) * 0.08;
    }

    const marker = markerRef.current;
    if (!marker || !group) return;

    const { hubWorld, hubNormal, viewDir, projected } = scratch;

    // World-space hub direction follows the spinning dot shell.
    hubWorld
      .copy(HUB_LOCAL)
      .multiplyScalar(SPHERE_RADIUS)
      .applyQuaternion(group.quaternion);
    marker.position.copy(hubWorld);
    marker.quaternion.copy(camera.quaternion);

    hubNormal.copy(hubWorld).normalize();
    viewDir.copy(camera.position).sub(hubWorld).normalize();
    const facing = hubNormal.dot(viewDir);

    marker.visible = facing > 0.02;

    if (ringRef.current) {
      const elapsed = state.clock.elapsedTime;
      const pulse = reducedMotion ? 1 : 1 + Math.sin(elapsed * 2.2) * 0.18;
      ringRef.current.scale.setScalar(pulse);
      const ringMaterial = ringRef.current.material as THREE.MeshBasicMaterial;
      ringMaterial.opacity = reducedMotion
        ? 0.4
        : 0.34 + Math.sin(elapsed * 2.2) * 0.12;
    }

    const label = labelRef.current;
    if (label) {
      const visibility = THREE.MathUtils.clamp((facing - 0.12) / 0.22, 0, 1);
      if (visibility > 0.01) {
        projected.copy(hubWorld).project(camera);
        const x = (projected.x * 0.5 + 0.5) * size.width;
        const y = (-projected.y * 0.5 + 0.5) * size.height - 34;
        label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      }
      label.style.opacity = visibility.toFixed(3);
    }
  });

  return (
    <>
      <group
        ref={groupRef}
        rotation={[INITIAL_TILT_X, INITIAL_ROT_Y, 0]}
      >
        <HalftoneDots />
      </group>

      {/* Samarkand hub — camera-facing marker with a pulsing ring. */}
      <group ref={markerRef} visible={false}>
        <mesh ref={ringRef} renderOrder={12}>
          <ringGeometry args={[0.085, 0.093, 48]} />
          <meshBasicMaterial
            color="#065bf8"
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
            depthWrite={false}
            depthTest={false}
          />
        </mesh>
        <mesh renderOrder={13}>
          <circleGeometry args={[0.036, 48]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={1}
            depthWrite={false}
            depthTest={false}
          />
        </mesh>
        <mesh position={[0, 0, 0.001]} renderOrder={14}>
          <circleGeometry args={[0.014, 32]} />
          <meshBasicMaterial
            color="#065bf8"
            transparent
            opacity={1}
            depthWrite={false}
            depthTest={false}
          />
        </mesh>
      </group>
    </>
  );
}

export interface IntellexGlobeCanvasProps {
  hubLabel?: string;
  className?: string;
}

export function IntellexGlobeCanvas({
  hubLabel = "Samarkand",
  className,
}: IntellexGlobeCanvasProps) {
  const labelRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className={cn(
        "relative h-full w-full cursor-grab touch-none select-none active:cursor-grabbing",
        className,
      )}
      role="img"
      aria-label={`INTELLEX interactive 3D halftone globe — ${hubLabel}`}
    >
      {/* Soft cobalt atmosphere behind the dot shell. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 47% 42%, rgba(6,91,248,0.10) 0%, rgba(6,91,248,0.045) 38%, rgba(6,91,248,0.015) 55%, transparent 68%)",
        }}
      />

      {/* Architectural meridian + dashed orbital arc. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
      >
        <circle
          cx="50"
          cy="50"
          r="39"
          fill="none"
          stroke="#ececf0"
          strokeWidth="0.25"
        />
        <ellipse
          cx="50"
          cy="50"
          rx="44"
          ry="12.5"
          fill="none"
          stroke="#065bf8"
          strokeOpacity="0.16"
          strokeWidth="0.22"
          strokeDasharray="1 1.8"
          transform="rotate(-12 50 50)"
        />
      </svg>

      <Canvas
        dpr={[1, 2]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        }}
        camera={{ position: [0, 0, 5.2], fov: 35 }}
        fallback={<GlobePoster />}
      >
        <GlobeScene labelRef={labelRef} />
      </Canvas>

      <div
        ref={labelRef}
        className="pointer-events-none absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e6e9f2] bg-white/90 px-2.5 py-[5px] font-sans text-[11px] font-semibold tracking-[0.01em] text-[#111111] opacity-0 shadow-[0_4px_14px_-6px_rgba(2,16,60,0.35)] backdrop-blur-[2px] will-change-transform"
      >
        <span
          className="h-1.5 w-1.5 rounded-full bg-[#065bf8]"
          aria-hidden="true"
        />
        {hubLabel}
      </div>

      {/* Faint print grain over the dot field. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
