"use client";

import { useEffect, useRef } from "react";
import type { Material } from "three";

// Alavanca 3D do hero. Só se move em resposta à rolagem e ao ponteiro;
// renderiza sob demanda (sem loop contínuo) e fica parada com prefers-reduced-motion.
export function Lever3D({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.style.display = "block";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      camera.position.set(0, 1.6, 11);
      camera.lookAt(0, 0.4, 0);

      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(4, 6, 5);
      scene.add(key);

      const rig = new THREE.Group();
      rig.rotation.y = -0.45;
      scene.add(rig);

      // Fulcro: o ponto de apoio, no acento da marca.
      const fulcrumShape = new THREE.Shape();
      fulcrumShape.moveTo(-0.75, 0);
      fulcrumShape.lineTo(0.75, 0);
      fulcrumShape.lineTo(0, 1.2);
      fulcrumShape.closePath();
      const fulcrum = new THREE.Mesh(
        new THREE.ExtrudeGeometry(fulcrumShape, { depth: 1.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }),
        new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.38, metalness: 0.1 }),
      );
      fulcrum.position.set(-1.2, -1.2, -0.55);
      rig.add(fulcrum);

      // Barra que gira em torno do topo do fulcro.
      const pivot = new THREE.Group();
      pivot.position.set(-1.2, 0.05, 0);
      rig.add(pivot);

      const barMaterial = new THREE.MeshStandardMaterial({ color: 0x1c1b19, roughness: 0.32, metalness: 0.75 });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 0.7), barMaterial);
      bar.position.set(1.2, 0.08, 0);
      pivot.add(bar);

      // A carga fica no braço curto e sobe quando o peso pequeno desce no braço longo.
      const load = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xecebe7, roughness: 0.55, metalness: 0.0 }),
      );
      load.position.set(-1.55, 0.91, 0);
      pivot.add(load);

      const weight = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.55, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x2a2826, roughness: 0.4, metalness: 0.6 }),
      );
      weight.position.set(4.35, 0.44, 0);
      pivot.add(weight);

      const minTilt = 0.2; // carga embaixo
      const maxTilt = -0.16; // carga erguida
      let targetTilt = minTilt;
      let targetYaw = -0.45;
      let tilt = targetTilt;
      let yaw = targetYaw;
      let frame = 0;

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = host;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = `${w}px`;
        renderer.domElement.style.height = `${h}px`;
        camera.aspect = w / h;
        // Afasta a câmera em telas estreitas para a alavanca inteira caber.
        const distance = Math.max(11, 19 / camera.aspect);
        camera.position.set(0, 1.6 * (distance / 11), distance);
        camera.lookAt(0, 0.4, 0);
        camera.updateProjectionMatrix();
        render();
      };

      const render = () => {
        pivot.rotation.z = tilt;
        rig.rotation.y = yaw;
        renderer.render(scene, camera);
      };

      const step = () => {
        frame = 0;
        tilt += (targetTilt - tilt) * 0.12;
        yaw += (targetYaw - yaw) * 0.12;
        render();
        if (Math.abs(targetTilt - tilt) > 0.0005 || Math.abs(targetYaw - yaw) > 0.0005) {
          frame = requestAnimationFrame(step);
        }
      };

      const kick = () => {
        if (!frame) frame = requestAnimationFrame(step);
      };

      const onScroll = () => {
        const progress = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.6)));
        targetTilt = minTilt + (maxTilt - minTilt) * progress;
        kick();
      };

      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const x = event.clientX / window.innerWidth - 0.5;
        targetYaw = -0.45 + x * 0.35;
        kick();
      };

      const observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();

      if (!reduceMotion) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pointermove", onPointer, { passive: true });
        onScroll();
      }

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onPointer);
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            (obj.material as Material).dispose();
          }
        });
        envTexture.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className={className} />;
}
