"use client";

import { useEffect, useRef } from "react";
import type * as THREE_NS from "three";

/*
  Cena 3D fixa atrás da página inteira, sobre um degradê laranja → preto renderizado na própria cena.
  Cada momento ilustra o texto da seção onde está preso (data-coin-stage):
  - "hero"   ("a gente vira sócio"): moedas de metal caindo, o valor que a sociedade traz
  - "thesis" ("você continua dono da maior parte"): a participação da empresa em 3D; a fatia do
             investidor começa com 80% e encolhe enquanto você lê, a sua cresce
  - "stack"  ("Bora fazer esse merge?"): chuva lenta de moedas em vários planos de profundidade

  Renderiza só quando algo muda (rolagem, ponteiro, entrada, resize) ou enquanto a chuva está na tela.
*/

type Stage = "hero" | "thesis" | "stack";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

// Posições de repouso das moedas do hero, centradas na altura da tela (tela de ~7.5 x 4.5).
// [x, y, z, escala, rotX, rotY, rotZ]
const HERO_COINS = [
  [2.5, 0.75, 0.4, 0.95, 1.15, 0.3, 0.45],
  [1.15, 0.35, -0.9, 0.78, 0.55, -0.4, -0.35],
  [3.4, -0.5, -1.1, 0.85, 1.45, 0.2, 1.0],
  [0.25, 1.25, -2.2, 0.7, 0.85, 0.6, 0.2],
  [1.85, -0.85, 1.5, 0.55, 1.9, -0.2, 0.7],
  [3.7, 1.55, -2.8, 0.75, 0.95, -0.5, 0.4],
  [0.9, -0.6, -2.6, 0.62, 0.3, 0.1, -0.6],
] as const;

export function CoinScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const youLabelRef = useRef<HTMLSpanElement>(null);
  const investorLabelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const youLabel = youLabelRef.current;
    const investorLabel = investorLabelRef.current;
    if (!host || !youLabel || !investorLabel) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { mergeGeometries } = await import("three/examples/jsm/utils/BufferGeometryUtils.js");
      if (disposed) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const isSmall = () => window.innerWidth < 768;

      // Sem GPU de verdade, nada de 3D: fica o degradê em CSS do body.
      let renderer: THREE_NS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: true,
        });
      } catch {
        return;
      }
      const gl = renderer.getContext();
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      const gpuName = String(debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      if (/swiftshader|llvmpipe|software|basic render/i.test(gpuName)) {
        renderer.dispose();
        return;
      }

      // Renderiza sempre a 2x (supersampling em telas 1x): o metal cintila menos nas bordas finas.
      let maxDpr = 2;
      renderer.setPixelRatio(maxDpr);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      const canvas = renderer.domElement;
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      host.prepend(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      const CAM_Z = 8.4;
      camera.position.set(0, 0, CAM_Z);

      // --- Fundo: degradê num plano bem atrás.
      const paintGradient = (c: CanvasRenderingContext2D, w: number, h: number) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, "#d9692a");
        g.addColorStop(0.2, "#c4561d");
        g.addColorStop(0.45, "#7e2a10");
        g.addColorStop(0.7, "#2a0f07");
        g.addColorStop(0.9, "#0e0d0c");
        g.addColorStop(1, "#0e0d0c");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      };
      const bgCanvas = document.createElement("canvas");
      bgCanvas.width = 512;
      bgCanvas.height = 512;
      const bgCtx = bgCanvas.getContext("2d")!;
      paintGradient(bgCtx, 512, 512);
      const glow = bgCtx.createRadialGradient(150, 40, 0, 150, 40, 300);
      glow.addColorStop(0, "rgba(255,170,100,0.45)");
      glow.addColorStop(1, "rgba(255,170,100,0)");
      bgCtx.fillStyle = glow;
      bgCtx.fillRect(0, 0, 512, 512);
      const bgTexture = new THREE.CanvasTexture(bgCanvas);
      bgTexture.colorSpace = THREE.SRGBColorSpace;
      const bgDepth = 20;
      const background = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: bgTexture, toneMapped: false, depthWrite: false }),
      );
      background.position.z = -bgDepth;
      scene.add(background);

      // --- Ambiente para o metal refletir: o mesmo degradê quente + duas "softboxes" de estúdio.
      const envCanvas = document.createElement("canvas");
      envCanvas.width = 1024;
      envCanvas.height = 512;
      const envCtx = envCanvas.getContext("2d")!;
      paintGradient(envCtx, 1024, 512);
      const sky = envCtx.createLinearGradient(0, 0, 0, 230);
      sky.addColorStop(0, "#fff3e4");
      sky.addColorStop(1, "rgba(240,176,122,0)");
      envCtx.fillStyle = sky;
      envCtx.fillRect(0, 0, 1024, 230);
      envCtx.filter = "blur(14px)";
      envCtx.fillStyle = "#fff4e6";
      envCtx.fillRect(170, 70, 190, 90);
      envCtx.fillRect(640, 50, 240, 60);
      envCtx.fillStyle = "#ffcf9e";
      envCtx.fillRect(0, 200, 1024, 26);
      envCtx.filter = "none";
      const envSource = new THREE.CanvasTexture(envCanvas);
      envSource.mapping = THREE.EquirectangularReflectionMapping;
      envSource.colorSpace = THREE.SRGBColorSpace;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromEquirectangular(envSource).texture;
      scene.environment = envTexture;

      const key = new THREE.DirectionalLight(0xffdcae, 2.4);
      key.position.set(3, 5, 4);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xff9a5c, 1.2);
      fill.position.set(-4, -1, 3);
      scene.add(fill);

      // --- Moeda: face plana, aro fino em relevo, borda serrilhada e um "A" em relevo nas duas faces.
      const R = 1;
      const FIELD = 0.07; // altura da face
      const RIM = 0.085; // altura do aro
      const profile = [
        [0, FIELD],
        [0.83, FIELD],
        [0.855, RIM],
        [0.965, RIM],
        [0.99, 0.07],
        [R, 0.055],
        [R, -0.055],
        [0.99, -0.07],
        [0.965, -RIM],
        [0.855, -RIM],
        [0.83, -FIELD],
        [0, -FIELD],
      ]
        .map(([x, y]) => new THREE.Vector2(x, y))
        // O torno do three espera o perfil de baixo para cima; na ordem inversa as faces
        // ficam viradas para dentro e o "A" do verso aparece através da moeda.
        .reverse();
      const radialSegments = isSmall() ? 432 : 720;
      const body = new THREE.LatheGeometry(profile, radialSegments);
      // Serrilha: afunda a borda em ranhuras regulares.
      // Ranhuras suaves (senoide) e largas o bastante para não ficarem menores que um pixel.
      const grooves = isSmall() ? 72 : 120;
      const pos = body.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z);
        if (r > 0.995 && Math.abs(y) < 0.056) {
          const phi = Math.atan2(x, z);
          const inset = 0.009 * (0.5 - 0.5 * Math.cos(phi * grooves));
          const k = (r - inset) / r;
          pos.setXYZ(i, x * k, y, z * k);
        }
      }
      body.computeVertexNormals();

      // "A" do wordmark AUVP em relevo, refeito a partir do traçado do SVG oficial
      // (y para baixo no SVG; centrado e invertido para o plano da moeda).
      const toCoin = (x: number, y: number) => new THREE.Vector2((x - 184.95) / 51, -(y - 63.1) / 51);
      const letterA = new THREE.Shape();
      const moveTo = (x: number, y: number) => letterA.moveTo(...(toCoin(x, y).toArray() as [number, number]));
      const lineTo = (x: number, y: number) => letterA.lineTo(...(toCoin(x, y).toArray() as [number, number]));
      moveTo(203.2, 84);
      lineTo(197, 73.5);
      lineTo(192.7, 66.1);
      lineTo(184.6, 52.5);
      lineTo(166.1, 83.9);
      lineTo(155.3, 83.9);
      lineTo(178.6, 45.1);
      {
        const c1 = toCoin(179.7, 43.3);
        const c2 = toCoin(181.7, 42.2);
        const end = toCoin(183.8, 42.2);
        letterA.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, end.x, end.y);
      }
      lineTo(189.5, 42.2);
      lineTo(214.6, 84);
      letterA.closePath();
      const emblem = new THREE.ExtrudeGeometry(letterA, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.012,
        bevelSegments: 3,
      });
      const front = emblem.clone();
      front.rotateX(-Math.PI / 2);
      front.translate(0, FIELD, 0);
      const back = emblem.clone();
      back.rotateX(Math.PI / 2);
      back.rotateY(Math.PI);
      back.translate(0, -FIELD, 0);
      const parts = [body, front, back].map((g) => {
        const ng = g.index ? g.toNonIndexed() : g.clone();
        ng.deleteAttribute("uv");
        return ng;
      });
      // Grupos: 0 = corpo (campo polido), 1 e 2 = relevo (fosco), como numa moeda de coleção.
      const coinGeometry = mergeGeometries(parts, true)!;
      [body, emblem, front, back, ...parts].forEach((g) => g.dispose());

      const champagne = new THREE.MeshPhysicalMaterial({
        color: "#f2e2c6",
        metalness: 1,
        roughness: 0.36,
        clearcoat: 0.25,
        clearcoatRoughness: 0.3,
        envMapIntensity: 1.25,
      });
      const frosted = champagne.clone();
      frosted.roughness = 0.68;
      frosted.color = new THREE.Color("#fff1dc");
      frosted.clearcoat = 0;
      const coinMaterials = [champagne, frosted, frosted];
      const satin = champagne.clone();
      satin.roughness = 0.42;
      const ink = new THREE.MeshPhysicalMaterial({
        color: "#151311",
        metalness: 0.3,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.1,
      });

      const rig = new THREE.Group();
      scene.add(rig);

      // --- 1. Hero: moedas caindo.
      const heroGroup = new THREE.Group();
      rig.add(heroGroup);
      const heroCoins = HERO_COINS.slice(0, isSmall() ? 5 : HERO_COINS.length).map(() => {
        const coin = new THREE.Mesh(coinGeometry, coinMaterials);
        heroGroup.add(coin);
        return coin;
      });

      // --- 2. Tese: participação em fatias. Geometrias por fração, em cache.
      const thesisGroup = new THREE.Group();
      rig.add(thesisGroup);
      const pieSpin = new THREE.Group();
      thesisGroup.add(pieSpin);
      const PIE_DEPTH = 0.34;
      const INVESTOR_DIR = -0.55; // direção (rad) da bissetriz da fatia do investidor
      const sectorCache = new Map<string, THREE_NS.ExtrudeGeometry>();
      const sector = (start: number, length: number, tag: string) => {
        const cacheKey = `${tag}:${Math.round(length * 1000)}`;
        let geo = sectorCache.get(cacheKey);
        if (!geo) {
          const shape = new THREE.Shape();
          shape.moveTo(0, 0);
          shape.absarc(0, 0, 1, start, start + length, false);
          shape.lineTo(0, 0);
          geo = new THREE.ExtrudeGeometry(shape, {
            depth: PIE_DEPTH,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.03,
            bevelSegments: 3,
            curveSegments: Math.max(6, Math.round((72 * length) / (Math.PI * 2))),
          });
          geo.translate(0, 0, -PIE_DEPTH / 2);
          sectorCache.set(cacheKey, geo);
        }
        return geo;
      };
      const youSlice = new THREE.Mesh(new THREE.BufferGeometry(), satin);
      const investorSlice = new THREE.Mesh(new THREE.BufferGeometry(), ink);
      pieSpin.add(youSlice, investorSlice);
      let currentShare = -1;
      const setShare = (share: number) => {
        const q = Math.round(share * 100) / 100;
        if (q === currentShare) return;
        currentShare = q;
        const span = q * Math.PI * 2;
        const gap = 0.04;
        investorSlice.geometry = sector(INVESTOR_DIR - span / 2 + gap / 2, span - gap, "inv");
        youSlice.geometry = sector(INVESTOR_DIR + span / 2 + gap / 2, Math.PI * 2 - span - gap, "you");
      };
      // A fatia do investidor sai um pouco para fora.
      investorSlice.position.set(Math.cos(INVESTOR_DIR) * 0.12, Math.sin(INVESTOR_DIR) * 0.12, 0);
      setShare(0.8);

      // --- 3. Chuva: moedas caindo em câmera lenta, em vários planos de profundidade, em loop.
      // Cada moeda tem posição horizontal normalizada, profundidade, velocidade e giro próprios.
      const rainGroup = new THREE.Group();
      rig.add(rainGroup);
      const RAIN_COUNT = isSmall() ? 32 : 60;
      let seed = 7;
      const rand = () => {
        // mulberry32: aleatório determinístico, a chuva sai igual em toda visita
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      // Três camadas: longe (pequenas e lentas), meio e perto (maiores e um pouco mais rápidas).
      const LAYERS = [
        { z: [-9, -5], speed: [0.045, 0.06], share: 0.5 },
        { z: [-4, -1], speed: [0.055, 0.075], share: 0.35 },
        { z: [0, 2.6], speed: [0.07, 0.09], share: 0.15 },
      ] as const;
      type RainCoin = {
        nx: number; // -1..1 na largura visível daquela profundidade
        z: number;
        speed: number; // fração da altura da seção por segundo
        offset: number; // fase inicial (0..1)
        rx: number;
        ry: number;
        rz: number;
        spin: [number, number, number]; // rad/s
        size: number;
      };
      const rainCoins: RainCoin[] = [];
      for (let i = 0; i < RAIN_COUNT; i++) {
        const r = rand();
        const layer = r < LAYERS[0].share ? LAYERS[0] : r < LAYERS[0].share + LAYERS[1].share ? LAYERS[1] : LAYERS[2];
        const lerp = (range: readonly [number, number]) => range[0] + rand() * (range[1] - range[0]);
        rainCoins.push({
          nx: rand() * 2 - 1,
          z: lerp(layer.z),
          speed: lerp(layer.speed),
          offset: rand(),
          rx: rand() * Math.PI * 2,
          ry: rand() * Math.PI * 2,
          rz: rand() * Math.PI * 2,
          spin: [(rand() - 0.5) * 1.1, (rand() - 0.5) * 0.8, (rand() - 0.5) * 0.9],
          size: (0.24 + rand() * 0.08) * (isSmall() ? 0.7 : 1),
        });
      }
      // Uma malha instanciada desenha todas as moedas numa única chamada.
      const rain = new THREE.InstancedMesh(coinGeometry, coinMaterials, RAIN_COUNT);
      rain.frustumCulled = false;
      rainGroup.add(rain);
      const rainDummy = new THREE.Object3D();
      const rainClockStart = performance.now();

      // --- Medidas da página.
      const stages = new Map<Stage, { top: number; height: number }>();
      let heroCopyRight = 0;
      const measure = () => {
        heroCopyRight = document.querySelector("[data-hero-copy]")?.getBoundingClientRect().right ?? 0;
        document.querySelectorAll<HTMLElement>("[data-coin-stage]").forEach((el) => {
          const rect = el.getBoundingClientRect();
          stages.set(el.dataset.coinStage as Stage, { top: rect.top + window.scrollY, height: rect.height });
        });
      };

      let visW = 1;
      let visH = 1;
      let ready = false;
      let frame = 0;

      function kick() {
        // Antes de compilar os shaders, renderizar travaria a thread principal.
        if (!ready) return;
        if (!frame) frame = requestAnimationFrame(step);
      }

      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM_Z;
        visW = visH * camera.aspect;
        const bgH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * (CAM_Z + bgDepth) * 1.15;
        background.scale.set(bgH * camera.aspect, bgH, 1);
        measure();
        kick();
      };

      const pageToWorldY = (pageY: number, scroll: number) => -((pageY - scroll) / window.innerHeight - 0.5) * visH;
      const stageProgress = (stage: Stage, scroll: number) => {
        const s = stages.get(stage);
        if (!s) return -1;
        const vh = window.innerHeight;
        return (scroll + vh - s.top) / (vh + s.height);
      };

      // Rótulos HTML que acompanham as fatias na tela.
      const tmp = new THREE.Vector3();
      const placeLabel = (el: HTMLElement, object: THREE_NS.Object3D, local: THREE_NS.Vector3, visible: boolean) => {
        if (!visible) {
          el.style.opacity = "0";
          return;
        }
        tmp.copy(local);
        object.localToWorld(tmp);
        tmp.project(camera);
        const x = ((tmp.x + 1) / 2) * window.innerWidth;
        const y = ((1 - tmp.y) / 2) * window.innerHeight;
        el.style.opacity = "1";
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      };
      const youAnchor = new THREE.Vector3();
      const investorAnchor = new THREE.Vector3();

      let smoothScroll = window.scrollY;
      let pointerX = 0;
      let pointerY = 0;
      let smoothPX = 0;
      let smoothPY = 0;
      let startTime = performance.now();
      const ENTRANCE_MS = reduceMotion ? 0 : 1500;
      let slowFrames = 0;
      let lastFrameAt = 0;

      const update = (now: number) => {
        const small = isSmall();
        const entranceT = ENTRANCE_MS ? (now - startTime) / ENTRANCE_MS : 1;

        rig.rotation.y = smoothPX * 0.1;
        rig.rotation.x = smoothPY * 0.05;

        // --- Hero
        const hero = stages.get("hero");
        if (hero) {
          const p = reduceMotion ? 0 : clamp(smoothScroll / Math.max(1, hero.height));
          heroGroup.visible = p < 0.99;
          // O grupo sobe com a página, mais devagar que o texto (paralaxe).
          heroGroup.position.y = (smoothScroll / window.innerHeight) * visH * 0.55;
          // No desktop, as moedas ocupam só a faixa à direita do texto.
          const left = ((heroCopyRight + 24) / window.innerWidth - 0.5) * visW;
          const right = visW / 2 - 0.2;
          const room = Math.max(1.6, right - left);
          const fit = clamp(room / 3.6, 0.62, 1.1);
          heroCoins.forEach((coin, i) => {
            const [x, y, z, s, rx, ry, rz] = HERO_COINS[i];
            const nx = (x - 0.25) / 3.45;
            const enter = ENTRANCE_MS ? easeOut(clamp(entranceT * 1.4 - i * 0.07)) : 1;
            // Entrada: cai de cima girando. Rolagem: continua caindo, cada uma num ritmo.
            const fall = p * (2.2 + (i % 3) * 0.9);
            coin.position.set(
              small ? x * 0.42 - 0.35 : left + 0.55 * fit + nx * (room - 1.1 * fit),
              (small ? y * 0.7 + 1.35 : y) + (1 - enter) * 4.5 - fall,
              z,
            );
            coin.rotation.set(rx + (1 - enter) * 2.2 + p * (1.5 + i * 0.25), ry + p * 0.6, rz - (1 - enter) * 1.2);
            coin.scale.setScalar(s * (small ? 0.72 : fit));
          });
        }

        // --- Tese
        const thesis = stages.get("thesis");
        let thesisVisible = false;
        if (thesis) {
          const raw = stageProgress("thesis", smoothScroll);
          thesisVisible = raw > -0.05 && raw < 1.05;
          thesisGroup.visible = thesisVisible;
          const p = clamp(raw);
          // Enquanto o texto fala de 60% a 80%, a fatia do investidor é grande; depois encolhe.
          const share = reduceMotion ? 0.15 : THREE.MathUtils.lerp(0.8, 0.15, smooth(0.38, 0.62, p));
          setShare(share);
          const anchorY = pageToWorldY(thesis.top + thesis.height * (small ? 0.26 : 0.5), smoothScroll);
          thesisGroup.position.set(small ? 0 : visW * 0.23, anchorY, 0);
          thesisGroup.rotation.set(-0.95, 0, 0.12);
          thesisGroup.scale.setScalar(small ? 0.8 : 1.35);
          pieSpin.rotation.z = reduceMotion ? 0 : (p - 0.5) * 0.9;

          // Âncoras dos rótulos: centro de cada fatia, na face de cima.
          const youDir = INVESTOR_DIR + Math.PI;
          youAnchor.set(Math.cos(youDir) * 0.5, Math.sin(youDir) * 0.5, PIE_DEPTH / 2 + 0.05);
          investorAnchor.set(Math.cos(INVESTOR_DIR) * 0.66, Math.sin(INVESTOR_DIR) * 0.66, PIE_DEPTH / 2 + 0.05);
          investorLabel.textContent = share > 0.45 ? "Investidor" : "AUVP";
        }
        thesisGroup.updateMatrixWorld(true);
        placeLabel(youLabel, youSlice, youAnchor, thesisVisible);
        placeLabel(investorLabel, investorSlice, investorAnchor, thesisVisible);

        // --- Chuva
        let raining = false;
        const stack = stages.get("stack");
        if (stack) {
          const raw = stageProgress("stack", smoothScroll);
          const visible = raw > -0.05 && raw < 1.05;
          rainGroup.visible = visible;
          raining = visible && !reduceMotion;
          if (visible) {
            const vh = window.innerHeight;
            const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            // Faixa de queda em pixels da tela: começa um pouco acima da seção (atrás da seção
            // escura de cima) e termina no fundo dela, coberto pelo degradê.
            const sectionTop = stack.top - smoothScroll;
            const startPx = sectionTop - vh * 0.15;
            const endPx = sectionTop + stack.height + vh * 0.05;
            const time = reduceMotion ? 0 : (now - rainClockStart) / 1000;
            rainCoins.forEach((c, i) => {
              const f = (c.offset + time * c.speed) % 1;
              const screenY = startPx + f * (endPx - startPx);
              // Converte posição de tela em mundo na profundidade da moeda.
              const dist = CAM_Z - c.z;
              const halfH = tanHalf * dist;
              const halfW = halfH * camera.aspect;
              rainDummy.position.set(c.nx * halfW * 1.05, -(screenY / vh - 0.5) * 2 * halfH, c.z);
              rainDummy.rotation.set(c.rx + time * c.spin[0], c.ry + time * c.spin[1], c.rz + time * c.spin[2]);
              rainDummy.scale.setScalar(c.size);
              rainDummy.updateMatrix();
              rain.setMatrixAt(i, rainDummy.matrix);
            });
            rain.instanceMatrix.needsUpdate = true;
          }
        }

        return entranceT < 1.6 || raining;
      };

      const step = (now: number) => {
        frame = 0;
        const lerp = reduceMotion ? 1 : 0.14;
        smoothScroll += (window.scrollY - smoothScroll) * lerp;
        if (Math.abs(window.scrollY - smoothScroll) < 0.3) smoothScroll = window.scrollY;
        smoothPX += (pointerX - smoothPX) * 0.08;
        smoothPY += (pointerY - smoothPY) * 0.08;

        const entering = update(now);
        renderer.render(scene, camera);

        if (lastFrameAt) {
          slowFrames = now - lastFrameAt > 40 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
          if (slowFrames > 12 && maxDpr > 1) {
            maxDpr = 1;
            renderer.setPixelRatio(1);
            resize();
          }
        }
        lastFrameAt = now;

        const moving =
          entering ||
          Math.abs(window.scrollY - smoothScroll) > 0.3 ||
          Math.abs(pointerX - smoothPX) > 0.002 ||
          Math.abs(pointerY - smoothPY) > 0.002;
        if (moving) frame = requestAnimationFrame(step);
        else lastFrameAt = 0;
      };

      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || reduceMotion) return;
        pointerX = event.clientX / window.innerWidth - 0.5;
        pointerY = event.clientY / window.innerHeight - 0.5;
        kick();
      };

      const resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(document.body);
      window.addEventListener("resize", resize);
      window.addEventListener("scroll", kick, { passive: true });
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.fonts?.ready.then(() => {
        measure();
        kick();
      });

      cleanup = () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        window.removeEventListener("resize", resize);
        window.removeEventListener("scroll", kick);
        window.removeEventListener("pointermove", onPointer);
        coinGeometry.dispose();
        sectorCache.forEach((g) => g.dispose());
        [champagne, frosted, satin, ink].forEach((m) => m.dispose());
        background.geometry.dispose();
        (background.material as THREE_NS.Material).dispose();
        bgTexture.dispose();
        envSource.dispose();
        envTexture.dispose();
        pmrem.dispose();
        renderer.dispose();
        canvas.remove();
        youLabel.style.opacity = "0";
        investorLabel.style.opacity = "0";
      };

      resize();
      try {
        await renderer.compileAsync(scene, camera);
      } catch {}
      if (disposed) return;

      // Mede um quadro completo (readPixels força a GPU a terminar). Lento demais: desiste do 3D.
      update(performance.now());
      const t0 = performance.now();
      renderer.render(scene, camera);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      if (performance.now() - t0 > 120) {
        renderer.setPixelRatio(1);
        const t1 = performance.now();
        renderer.render(scene, camera);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        if (performance.now() - t1 > 60) {
          cleanup();
          return;
        }
      }

      startTime = performance.now(); // a entrada começa quando a cena aparece
      ready = true;
      host.dataset.ready = "true";
      kick();
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const label =
    "absolute left-0 top-0 whitespace-nowrap text-sm font-semibold opacity-0 transition-opacity duration-200 ease-out";

  return (
    <div
      ref={hostRef}
      className="pointer-events-none fixed inset-0 -z-20 opacity-0 transition-opacity duration-700 ease-out data-[ready=true]:opacity-100 motion-reduce:transition-none"
      aria-hidden="true"
    >
      <span ref={youLabelRef} className={`${label} text-ink`}>
        Você
      </span>
      <span ref={investorLabelRef} className={`${label} text-fg`}>
        Investidor
      </span>
    </div>
  );
}
