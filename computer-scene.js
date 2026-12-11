const showcase = document.querySelector(".computer-showcase");
const canvas = showcase?.querySelector(".computer-showcase-canvas");

if (showcase && canvas && window.location.protocol !== "file:" && window.innerWidth > 820) {
  import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js")
    .then((THREE) => {
      let renderer;

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
        });
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
      const device = new THREE.Group();
      const lid = new THREE.Group();
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const metal = new THREE.MeshStandardMaterial({
        color: 0xb9c5d0,
        metalness: 0.72,
        roughness: 0.28,
      });
      const darkMetal = new THREE.MeshStandardMaterial({
        color: 0x182535,
        metalness: 0.48,
        roughness: 0.38,
      });
      const keyMaterial = new THREE.MeshStandardMaterial({
        color: 0x263646,
        metalness: 0.22,
        roughness: 0.55,
      });

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);

      scene.add(new THREE.HemisphereLight(0xd8efff, 0x18304b, 2.2));

      const keyLight = new THREE.DirectionalLight(0xffffff, 3.1);
      keyLight.position.set(-4, 7, 6);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x54b8ff, 2.4);
      rimLight.position.set(5, 3, -5);
      scene.add(rimLight);

      const base = new THREE.Mesh(new THREE.BoxGeometry(5, 0.18, 3.55), metal);
      base.position.y = -0.02;
      device.add(base);

      const underside = new THREE.Mesh(new THREE.BoxGeometry(4.82, 0.1, 3.35), darkMetal);
      underside.position.set(0, -0.13, 0.02);
      device.add(underside);

      const hinge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 4.35, 18),
        darkMetal
      );
      hinge.rotation.z = Math.PI / 2;
      hinge.position.set(0, 0.08, -1.62);
      device.add(hinge);

      const keyboardBed = new THREE.Mesh(
        new THREE.BoxGeometry(4.05, 0.025, 1.55),
        darkMetal
      );
      keyboardBed.position.set(0, 0.083, -0.15);
      device.add(keyboardBed);

      for (let row = 0; row < 5; row += 1) {
        for (let column = 0; column < 14; column += 1) {
          const key = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.028, 0.16),
            keyMaterial
          );
          key.position.set(-1.82 + column * 0.27, 0.108, -0.77 + row * 0.29);
          device.add(key);
        }
      }

      const spaceBar = new THREE.Mesh(
        new THREE.BoxGeometry(1.05, 0.028, 0.13),
        keyMaterial
      );
      spaceBar.position.set(0, 0.108, 0.72);
      device.add(spaceBar);

      const trackpad = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.018, 0.72),
        new THREE.MeshStandardMaterial({
          color: 0x8997a5,
          metalness: 0.5,
          roughness: 0.35,
        })
      );
      trackpad.position.set(0, 0.083, 1.3);
      device.add(trackpad);

      for (const x of [-1.85, 1.85]) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.16), darkMetal);
        foot.position.set(x, -0.19, 1.38);
        device.add(foot);
      }

      const lidShell = new THREE.Mesh(new THREE.BoxGeometry(4.78, 3.22, 0.12), metal);
      lidShell.position.y = 1.61;
      lid.add(lidShell);

      const screenMaterial = new THREE.MeshBasicMaterial({ color: 0x07172a });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.48, 3.04), screenMaterial);
      screen.position.set(0, 1.61, 0.066);
      lid.add(screen);

      const cameraDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0x172b3b })
      );
      cameraDot.position.set(0, 3.17, 0.068);
      lid.add(cameraDot);

      lid.position.set(0, 0.08, -1.62);
      device.add(lid);
      scene.add(device);

      const resize = () => {
        const { width, height } = canvas.getBoundingClientRect();
        if (!width || !height) return;

        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.set(0, 3.9, width < 620 ? 9.8 : 8.6);
        camera.lookAt(0, 1.05, 0);
        camera.updateProjectionMatrix();
      };

      resize();
      window.addEventListener("resize", resize);

      const startAnimation = () => {
        if (reducedMotion.matches) {
          device.position.set(0, -0.08, 0);
          device.rotation.set(0, 0, 0);
          lid.rotation.x = 0;
          renderer.render(scene, camera);
          return;
        }

        const startTime = performance.now();
        const duration = 2900;

        const animate = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const arrival = THREE.MathUtils.smoothstep(progress, 0, 0.48);
          const opening = THREE.MathUtils.smoothstep(progress, 0.3, 0.76);

          device.position.set(THREE.MathUtils.lerp(-6.8, 0, arrival), -0.08, 0);
          device.rotation.set(0, THREE.MathUtils.lerp(-0.9, 0, arrival), 0);
          device.scale.setScalar(THREE.MathUtils.lerp(0.78, 1, arrival));
          lid.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, 0, opening);

          renderer.render(scene, camera);

          if (progress < 1) {
            requestAnimationFrame(animate);
          }
        };

        requestAnimationFrame(animate);
      };

      const imageTexture = new THREE.TextureLoader();
      imageTexture.load(
        "assets/maquette.png",
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          screenMaterial.map = texture;
          screenMaterial.needsUpdate = true;
          showcase.classList.add("is-webgl-ready");

          if (showcase.classList.contains("is-visible")) {
            startAnimation();
          } else {
            showcase.addEventListener("computer-showcase:visible", startAnimation, { once: true });
          }
        },
        undefined,
        () => {
          showcase.classList.add("is-webgl-ready");
          if (showcase.classList.contains("is-visible")) startAnimation();
          else showcase.addEventListener("computer-showcase:visible", startAnimation, { once: true });
        }
      );
    })
    .catch(() => {});
}