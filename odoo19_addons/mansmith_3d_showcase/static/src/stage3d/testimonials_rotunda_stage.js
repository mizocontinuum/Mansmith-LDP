/** @odoo-module **/

const CAMERA_PRESETS = {
    theater: { pos: [0, 1.45, 11.4], lookY: -0.25, fov: 36 },
    elevated: { pos: [0, 4.15, 12.2], lookY: -0.95, fov: 38 },
    wide: { pos: [0, 2.05, 14.4], lookY: -0.45, fov: 40 },
};

function detectSoftwareWebGL() {
    try {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2");
        if (!gl) return true;
        const dbg = gl.getExtension("WEBGL_debug_renderer_info");
        const rendererStr = dbg
            ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
            : String(gl.getParameter(gl.RENDERER));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    } catch {
        return true;
    }
}

function createStageGlowTexture(THREE, innerAlpha) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
        const grad = ctx.createRadialGradient(
            size / 2,
            size / 2,
            size * 0.03,
            size / 2,
            size / 2,
            size * 0.5
        );
        grad.addColorStop(0, `rgba(232, 199, 78, ${innerAlpha})`);
        grad.addColorStop(0.42, "rgba(34, 48, 108, 0.24)");
        grad.addColorStop(1, "rgba(7, 9, 18, 0.0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createLightBeamTexture(THREE) {
    const w = 128;
    const h = 256;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (ctx) {
        const grad = ctx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, "rgba(232, 199, 78, 0.34)");
        grad.addColorStop(0.45, "rgba(232, 199, 78, 0.12)");
        grad.addColorStop(1, "rgba(232, 199, 78, 0.0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/**
 * Mounts the Three.js 3D Architectural Rotunda & Monolith Carousel inside a dedicated DOM element.
 * Returns imperative handles so Odoo OWL components never tear down the WebGLRenderer on state updates.
 */
export function mountTestimonials3DStage(container, options = {}) {
    const vendor = globalThis.MansmithThreeVendor;
    if (!container || !vendor || !vendor.THREE) {
        options.onUnavailable?.();
        return null;
    }

    const { THREE, RoomEnvironment, RectAreaLightUniformsLib } = vendor;
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer;

    try {
        renderer = new THREE.WebGLRenderer({
            antialias: !isSoftwareGl,
            alpha: true,
            powerPreference: "high-performance",
        });
    } catch {
        options.onUnavailable?.();
        return null;
    }

    const state = {
        activeIndex: options.activeIndex ?? 0,
        count: Math.max(options.count ?? 4, 1),
        cameraPreset: options.cameraPreset || "theater",
        reducedMotion: Boolean(options.reducedMotion),
        pointerX: 0,
        pointerY: 0,
    };

    const initialW = Math.max(container.clientWidth, 1);
    const initialH = Math.max(container.clientHeight, 1);

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialW, initialH, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070912, 0.032);

    const startPreset = CAMERA_PRESETS[state.cameraPreset] || CAMERA_PRESETS.theater;
    const camera = new THREE.PerspectiveCamera(
        startPreset.fov,
        initialW / initialH,
        0.1,
        80
    );
    camera.position.set(...startPreset.pos);
    camera.lookAt(0, startPreset.lookY, -1.5);

    // Studio IBL environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point + Softbox Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0x7c9aff, 0x070912, 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1c9, 2.35);
    keyLight.position.set(7.5, 9.5, 8.2);
    if (!isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 34;
        keyLight.shadow.camera.left = -10;
        keyLight.shadow.camera.right = 10;
        keyLight.shadow.camera.top = 8;
        keyLight.shadow.camera.bottom = -8;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x5b7fff, 1.45);
    rimLight.position.set(-8.5, 5.2, -7.5);
    scene.add(rimLight);

    const dynamicGoldLight = new THREE.PointLight(0xe8c74e, 5.2, 22, 1.35);
    dynamicGoldLight.position.set(0, 1.8, 3.6);
    scene.add(dynamicGoldLight);

    if (!isSoftwareGl && RectAreaLightUniformsLib) {
        RectAreaLightUniformsLib.init();
        const softbox = new THREE.RectAreaLight(0xffe7a8, 2.3, 9.5, 2.6);
        softbox.position.set(0, 6.0, 4.5);
        softbox.lookAt(0, -1.4, -1.6);
        scene.add(softbox);
    }

    const geometriesToDispose = [];
    const materialsToDispose = [];
    const texturesToDispose = [];

    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xe8c74e),
        metalness: 0.94,
        roughness: 0.18,
        clearcoat: 0.72,
        clearcoatRoughness: 0.14,
        anisotropy: 0.82,
        envMapIntensity: 1.5,
        emissive: new THREE.Color(0x4a3405),
        emissiveIntensity: 0.14,
    });
    const basaltMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x0b0f1e),
        metalness: 0.18,
        roughness: 0.72,
        envMapIntensity: 0.85,
    });
    const obsidianMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x141b35),
        metalness: 0.35,
        roughness: 0.4,
        envMapIntensity: 1.2,
    });
    const finMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x10152a),
        metalness: 0.42,
        roughness: 0.5,
        envMapIntensity: 1.05,
    });
    const edgeGoldMat = new THREE.LineBasicMaterial({
        color: 0xe8c74e,
        transparent: true,
        opacity: 0.36,
    });
    const gridLineMat = new THREE.LineBasicMaterial({
        color: 0xe8c74e,
        transparent: true,
        opacity: 0.16,
    });
    const moteMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xf6e3a0),
        metalness: 0.9,
        roughness: 0.2,
        clearcoat: 0.55,
        envMapIntensity: 1.35,
    });

    materialsToDispose.push(
        brushedGoldMat,
        basaltMat,
        obsidianMat,
        finMat,
        edgeGoldMat,
        gridLineMat,
        moteMat
    );

    const stageRoot = new THREE.Group();
    stageRoot.position.set(0, -1.75, -1.65);
    scene.add(stageRoot);

    // 1. 3-Tiered Plinth & Brass Horizon Inlays
    const plinthTier1Geo = new THREE.CylinderGeometry(7.2, 7.6, 0.2, 72);
    const plinthTier2Geo = new THREE.CylinderGeometry(5.6, 5.9, 0.16, 72);
    const plinthTier3Geo = new THREE.CylinderGeometry(4.1, 4.3, 0.14, 72);
    const inlayInnerGeo = new THREE.TorusGeometry(4.2, 0.032, 12, 96);
    const inlayMidGeo = new THREE.TorusGeometry(5.75, 0.028, 12, 120);
    const inlayOuterGeo = new THREE.TorusGeometry(7.35, 0.024, 12, 128);

    geometriesToDispose.push(
        plinthTier1Geo,
        plinthTier2Geo,
        plinthTier3Geo,
        inlayInnerGeo,
        inlayMidGeo,
        inlayOuterGeo
    );

    const plinthTier1 = new THREE.Mesh(plinthTier1Geo, basaltMat);
    plinthTier1.position.y = -0.24;
    if (!isSoftwareGl) plinthTier1.receiveShadow = true;
    stageRoot.add(plinthTier1);

    const plinthTier2 = new THREE.Mesh(plinthTier2Geo, obsidianMat);
    plinthTier2.position.y = -0.07;
    if (!isSoftwareGl) plinthTier2.receiveShadow = true;
    stageRoot.add(plinthTier2);

    const plinthTier3 = new THREE.Mesh(plinthTier3Geo, basaltMat);
    plinthTier3.position.y = 0.08;
    if (!isSoftwareGl) plinthTier3.receiveShadow = true;
    stageRoot.add(plinthTier3);

    const inlayInner = new THREE.Mesh(inlayInnerGeo, brushedGoldMat);
    inlayInner.rotation.x = Math.PI / 2;
    inlayInner.position.y = 0.155;
    stageRoot.add(inlayInner);

    const inlayMid = new THREE.Mesh(inlayMidGeo, brushedGoldMat);
    inlayMid.rotation.x = Math.PI / 2;
    inlayMid.position.y = 0.02;
    stageRoot.add(inlayMid);

    const inlayOuter = new THREE.Mesh(inlayOuterGeo, brushedGoldMat);
    inlayOuter.rotation.x = Math.PI / 2;
    inlayOuter.position.y = -0.13;
    stageRoot.add(inlayOuter);

    const radialVertices = [];
    for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        radialVertices.push(cos * 4.25, 0.03, sin * 4.25);
        radialVertices.push(cos * 7.3, -0.12, sin * 7.3);
    }
    const radialGeo = new THREE.BufferGeometry();
    radialGeo.setAttribute("position", new THREE.Float32BufferAttribute(radialVertices, 3));
    geometriesToDispose.push(radialGeo);
    stageRoot.add(new THREE.LineSegments(radialGeo, gridLineMat));

    const glowTex = createStageGlowTexture(THREE, 0.32);
    texturesToDispose.push(glowTex);
    const glowPlaneGeo = new THREE.PlaneGeometry(13.5, 13.5);
    geometriesToDispose.push(glowPlaneGeo);
    const glowPlaneMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
    });
    materialsToDispose.push(glowPlaneMat);
    const glowPlane = new THREE.Mesh(glowPlaneGeo, glowPlaneMat);
    glowPlane.rotation.x = -Math.PI / 2;
    glowPlane.position.y = 0.16;
    stageRoot.add(glowPlane);

    // 2. Outer Colonnade Architectural Fins
    const finGeo = new THREE.BoxGeometry(0.14, 3.3, 0.52);
    geometriesToDispose.push(finGeo);
    const finCount = 16;
    const finInstanced = new THREE.InstancedMesh(finGeo, finMat, finCount);
    const _finObj = new THREE.Object3D();
    for (let i = 0; i < finCount; i++) {
        const angle = (i / finCount) * Math.PI * 2;
        const radius = 8.1;
        const isFrontSightline =
            Math.sin(angle) > -0.35 && Math.sin(angle) < 0.35 && Math.cos(angle) > 0.72;
        const hScale = isFrontSightline ? 0.15 : 0.78 + (i % 3) * 0.18;
        _finObj.position.set(
            Math.sin(angle) * radius,
            1.5 * hScale - 0.15,
            Math.cos(angle) * radius
        );
        _finObj.rotation.set(0, angle, 0);
        _finObj.scale.set(1, hScale, 1);
        _finObj.updateMatrix();
        finInstanced.setMatrixAt(i, _finObj.matrix);
    }
    finInstanced.computeBoundingSphere();
    stageRoot.add(finInstanced);

    // Brass index studs
    const studGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.045, 8);
    geometriesToDispose.push(studGeo);
    const studCount = 36;
    const studInstanced = new THREE.InstancedMesh(studGeo, brushedGoldMat, studCount);
    for (let i = 0; i < studCount; i++) {
        const a = (i / studCount) * Math.PI * 2;
        _finObj.position.set(Math.cos(a) * 6.5, -0.1, Math.sin(a) * 6.5);
        _finObj.rotation.set(0, -a, 0);
        _finObj.scale.setScalar(i % 3 === 0 ? 1.4 : 0.85);
        _finObj.updateMatrix();
        studInstanced.setMatrixAt(i, _finObj.matrix);
    }
    studInstanced.computeBoundingSphere();
    stageRoot.add(studInstanced);

    // 3. Three-Axis Astrolabe Rings
    const gyroGroup = new THREE.Group();
    gyroGroup.position.set(0, 1.85, -0.9);
    stageRoot.add(gyroGroup);

    const ringAGeo = new THREE.TorusGeometry(5.65, 0.022, 12, 128);
    const ringBGeo = new THREE.TorusGeometry(4.95, 0.017, 12, 112);
    const ringCGeo = new THREE.TorusGeometry(6.35, 0.014, 10, 128);
    geometriesToDispose.push(ringAGeo, ringBGeo, ringCGeo);

    const ringA = new THREE.Mesh(ringAGeo, brushedGoldMat);
    ringA.rotation.set(Math.PI * 0.43, 0.18, 0);
    gyroGroup.add(ringA);

    const ringB = new THREE.Mesh(ringBGeo, brushedGoldMat);
    ringB.rotation.set(-Math.PI * 0.39, -0.24, 0);
    gyroGroup.add(ringB);

    const ringC = new THREE.Mesh(ringCGeo, brushedGoldMat);
    ringC.rotation.set(Math.PI * 0.48, -0.08, 0.14);
    gyroGroup.add(ringC);

    // 4. Synchronized Composite Monoliths
    const carouselRig = new THREE.Group();
    stageRoot.add(carouselRig);

    const hexShape = new THREE.Shape();
    for (let s = 0; s < 6; s++) {
        const theta = (s / 6) * Math.PI * 2;
        const hx = Math.cos(theta) * 0.38;
        const hy = Math.sin(theta) * 0.38;
        if (s === 0) hexShape.moveTo(hx, hy);
        else hexShape.lineTo(hx, hy);
    }
    hexShape.closePath();

    const shaftGeo = new THREE.ExtrudeGeometry(hexShape, {
        depth: 2.75,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.032,
        bevelSegments: 2,
    });
    shaftGeo.rotateX(-Math.PI / 2);
    shaftGeo.computeVertexNormals();

    const footGeo = new THREE.CylinderGeometry(0.5, 0.64, 0.2, 6);
    const collarGeo = new THREE.TorusGeometry(0.45, 0.036, 12, 28);
    const haloArcGeo = new THREE.TorusGeometry(0.6, 0.018, 10, 48);
    const crownGeo = new THREE.OctahedronGeometry(0.28, 0);
    const shaftEdgesGeo = new THREE.EdgesGeometry(shaftGeo, 24);
    const pedestalSpotGeo = new THREE.PlaneGeometry(2.1, 2.1);
    const beamConeGeo = new THREE.CylinderGeometry(0.75, 0.38, 3.4, 24, 1, true);

    const spotTex = createStageGlowTexture(THREE, 0.5);
    const beamTex = createLightBeamTexture(THREE);
    texturesToDispose.push(spotTex, beamTex);

    geometriesToDispose.push(
        shaftGeo,
        footGeo,
        collarGeo,
        haloArcGeo,
        crownGeo,
        shaftEdgesGeo,
        pedestalSpotGeo,
        beamConeGeo
    );

    const monoliths = [];
    const carouselRadius = 5.45;
    const nMonoliths = Math.max(state.count, 4);

    for (let i = 0; i < nMonoliths; i++) {
        const angle = (i / nMonoliths) * Math.PI * 2;
        const mGroup = new THREE.Group();
        mGroup.position.set(
            Math.sin(angle) * carouselRadius,
            0.02,
            Math.cos(angle) * carouselRadius
        );
        mGroup.rotation.y = angle;

        const spotMat = new THREE.MeshBasicMaterial({
            map: spotTex,
            transparent: true,
            depthWrite: false,
            opacity: i === 0 ? 0.85 : 0.3,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
        });
        materialsToDispose.push(spotMat);
        const spotPlane = new THREE.Mesh(pedestalSpotGeo, spotMat);
        spotPlane.rotation.x = -Math.PI / 2;
        spotPlane.position.y = 0.015;
        mGroup.add(spotPlane);

        const foot = new THREE.Mesh(footGeo, basaltMat);
        foot.position.y = 0.1;
        if (!isSoftwareGl) {
            foot.castShadow = true;
            foot.receiveShadow = true;
        }
        mGroup.add(foot);

        const shaft = new THREE.Mesh(shaftGeo, obsidianMat);
        shaft.position.y = 0.2;
        if (!isSoftwareGl) {
            shaft.castShadow = true;
            shaft.receiveShadow = true;
        }
        mGroup.add(shaft);

        const edges = new THREE.LineSegments(shaftEdgesGeo, edgeGoldMat);
        edges.position.y = 0.2;
        edges.scale.setScalar(1.004);
        mGroup.add(edges);

        const collar = new THREE.Mesh(collarGeo, brushedGoldMat);
        collar.rotation.x = Math.PI / 2;
        collar.position.y = 2.98;
        mGroup.add(collar);

        const halo = new THREE.Mesh(haloArcGeo, brushedGoldMat);
        halo.position.y = 3.38;
        halo.rotation.set(Math.PI * 0.35, i * 0.5, 0);
        mGroup.add(halo);

        const crownMat = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(0xf6e3a0),
            metalness: 0.76,
            roughness: 0.14,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08,
            emissive: new THREE.Color(0xe8c74e),
            emissiveIntensity: i === 0 ? 0.65 : 0.1,
        });
        materialsToDispose.push(crownMat);
        const crown = new THREE.Mesh(crownGeo, crownMat);
        crown.position.y = 3.42;
        mGroup.add(crown);

        const beamMat = new THREE.MeshBasicMaterial({
            map: beamTex,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            opacity: i === 0 ? 0.55 : 0.06,
        });
        materialsToDispose.push(beamMat);
        const beam = new THREE.Mesh(beamConeGeo, beamMat);
        beam.position.y = 2.1;
        mGroup.add(beam);

        carouselRig.add(mGroup);
        monoliths.push({ crown, halo, crownMat, beamMat, spotMat });
    }

    // 5. Floating Instanced Gold Micro-Crystals
    const moteGeo = new THREE.OctahedronGeometry(0.062, 0);
    geometriesToDispose.push(moteGeo);
    const moteCount = 36;
    const moteInstanced = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    moteInstanced.computeBoundingSphere();
    stageRoot.add(moteInstanced);

    const moteOrbits = Array.from({ length: moteCount }, (_, i) => {
        const h1 = Math.sin(i * 19.37) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const h2 = Math.sin(i * 71.13) * 43758.5453;
        const r2 = h2 - Math.floor(h2);
        return {
            radius: 3.6 + r1 * 3.8,
            theta: (i / moteCount) * Math.PI * 2 + r2 * 0.5,
            baseY: 0.45 + r2 * 3.8,
            scale: 0.48 + r1 * 0.78,
            speed: 0.16 + r2 * 0.24,
            phase: i * 0.63,
        };
    });

    const _dummy = new THREE.Object3D();

    const updateResponsivePlacement = (w, h) => {
        const aspect = w / Math.max(h, 1);
        camera.aspect = aspect;
        const p = CAMERA_PRESETS[state.cameraPreset] || CAMERA_PRESETS.theater;
        camera.fov = w < 640 ? p.fov + 8 : w < 1024 ? p.fov + 3 : p.fov;
        camera.updateProjectionMatrix();

        if (w < 640) {
            stageRoot.scale.setScalar(0.72);
            stageRoot.position.set(0, -1.85, -2.2);
        } else if (w < 1024) {
            stageRoot.scale.setScalar(0.86);
            stageRoot.position.set(0, -1.78, -1.85);
        } else {
            stageRoot.scale.setScalar(1.0);
            stageRoot.position.set(0, -1.72, -1.55);
        }
    };

    updateResponsivePlacement(initialW, initialH);

    if (!isSoftwareGl) {
        renderer.compile(scene, camera);
    }

    let isDisposed = false;
    let isVisible = true;
    let rafId = 0;
    let syncTimerId = 0;
    let activeSync = null;
    let lastTime = performance.now();
    let elapsed = 0;

    let currentCarouselYaw = 0;
    let smoothCamX = startPreset.pos[0];
    let smoothCamY = startPreset.pos[1];
    let smoothCamZ = startPreset.pos[2];
    let smoothLookY = startPreset.lookY;
    let smoothFov = camera.fov;
    let smoothLightX = 0;
    let smoothLightY = 1.8;

    let continuousStepIndex = state.activeIndex;
    let prevTrackedIndex = state.activeIndex;
    let prevPreset = state.cameraPreset;

    const applyScenePose = (timeSec, deltaSec) => {
        const clampedDelta = Math.min(deltaSec, 0.05);
        const total = state.count;
        const targetIdx = state.activeIndex;
        const activePresetKey = state.cameraPreset;
        const preset = CAMERA_PRESETS[activePresetKey] || CAMERA_PRESETS.theater;

        if (targetIdx !== prevTrackedIndex) {
            let diff = targetIdx - prevTrackedIndex;
            if (diff > total / 2) diff -= total;
            if (diff < -total / 2) diff += total;
            continuousStepIndex += diff;
            prevTrackedIndex = targetIdx;
        }

        const targetYaw = -(continuousStepIndex / total) * Math.PI * 2;
        const w = Math.max(container.clientWidth, 1);
        const responsiveFovBoost = w < 640 ? 8 : w < 1024 ? 3 : 0;
        const targetFov = preset.fov + responsiveFovBoost;

        const targetCamX = state.reducedMotion ? preset.pos[0] : preset.pos[0] + state.pointerX * 0.95;
        const targetCamY = state.reducedMotion ? preset.pos[1] : preset.pos[1] - state.pointerY * 0.42;
        const targetCamZ = preset.pos[2];

        if (state.reducedMotion) {
            currentCarouselYaw = targetYaw;
            smoothCamX = targetCamX;
            smoothCamY = targetCamY;
            smoothCamZ = targetCamZ;
            smoothLookY = preset.lookY;
            smoothFov = targetFov;
        } else {
            currentCarouselYaw = THREE.MathUtils.damp(currentCarouselYaw, targetYaw, 5.0, clampedDelta);
            smoothCamX = THREE.MathUtils.damp(smoothCamX, targetCamX, 4.5, clampedDelta);
            smoothCamY = THREE.MathUtils.damp(smoothCamY, targetCamY, 4.5, clampedDelta);
            smoothCamZ = THREE.MathUtils.damp(smoothCamZ, targetCamZ, 4.5, clampedDelta);
            smoothLookY = THREE.MathUtils.damp(smoothLookY, preset.lookY, 4.5, clampedDelta);
            smoothFov = THREE.MathUtils.damp(smoothFov, targetFov, 5.0, clampedDelta);
        }

        if (Math.abs(camera.fov - smoothFov) > 0.01 || activePresetKey !== prevPreset) {
            camera.fov = smoothFov;
            camera.updateProjectionMatrix();
            prevPreset = activePresetKey;
        }

        carouselRig.rotation.y = currentCarouselYaw;
        camera.position.set(smoothCamX, smoothCamY, smoothCamZ);
        camera.lookAt(0, smoothLookY, -1.55);

        if (!state.reducedMotion) {
            ringA.rotation.z = timeSec * 0.055;
            ringB.rotation.z = -timeSec * 0.042;
            ringC.rotation.z = timeSec * 0.032;
        }

        smoothLightX = THREE.MathUtils.damp(smoothLightX, state.pointerX * 4.4, 5.5, clampedDelta);
        smoothLightY = THREE.MathUtils.damp(smoothLightY, 1.8 - state.pointerY * 1.5, 5.5, clampedDelta);
        dynamicGoldLight.position.set(smoothLightX, smoothLightY, 3.6);

        for (let i = 0; i < monoliths.length; i++) {
            const m = monoliths[i];
            const isCurrent = i === targetIdx;
            const targetGlow = isCurrent ? 0.72 : 0.08;
            const targetBeam = isCurrent ? 0.52 : 0.04;
            const targetSpot = isCurrent ? 0.9 : 0.25;

            if (state.reducedMotion) {
                m.crownMat.emissiveIntensity = targetGlow;
                m.beamMat.opacity = targetBeam;
                m.spotMat.opacity = targetSpot;
            } else {
                m.crownMat.emissiveIntensity = THREE.MathUtils.damp(
                    m.crownMat.emissiveIntensity,
                    targetGlow,
                    6,
                    clampedDelta
                );
                m.beamMat.opacity = THREE.MathUtils.damp(
                    m.beamMat.opacity,
                    targetBeam,
                    5.5,
                    clampedDelta
                );
                m.spotMat.opacity = THREE.MathUtils.damp(
                    m.spotMat.opacity,
                    targetSpot,
                    5.5,
                    clampedDelta
                );
                m.crown.position.y =
                    3.42 + Math.sin(timeSec * 1.65 + i * 1.1) * (isCurrent ? 0.1 : 0.04);
                m.crown.rotation.y = timeSec * (isCurrent ? 0.95 : 0.42) + i;
                m.halo.rotation.y = timeSec * (isCurrent ? -0.6 : -0.22) + i * 0.5;
            }
        }

        for (let i = 0; i < moteOrbits.length; i++) {
            const mo = moteOrbits[i];
            const angle = state.reducedMotion
                ? mo.theta
                : mo.theta + timeSec * mo.speed * 0.24;
            const bobY = state.reducedMotion
                ? mo.baseY
                : mo.baseY + Math.sin(timeSec * 0.85 + mo.phase) * 0.22;

            _dummy.position.set(
                Math.cos(angle) * mo.radius,
                bobY,
                Math.sin(angle) * mo.radius
            );
            _dummy.rotation.set(timeSec * 0.4 + mo.phase, timeSec * 0.65 + mo.phase, 0);
            _dummy.scale.setScalar(mo.scale);
            _dummy.updateMatrix();
            moteInstanced.setMatrixAt(i, _dummy.matrix);
        }
        moteInstanced.instanceMatrix.needsUpdate = true;
    };

    const rawGl = isSoftwareGl ? renderer.getContext() : null;

    const afterDraw = (cb) => {
        if (isDisposed) return;
        if (!isSoftwareGl || !rawGl || typeof rawGl.fenceSync !== "function") {
            rafId = requestAnimationFrame(cb);
            return;
        }
        const sync = rawGl.fenceSync(rawGl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
            rafId = requestAnimationFrame(cb);
            return;
        }
        activeSync = sync;
        rawGl.flush();
        const deadline = performance.now() + 80;
        const poll = () => {
            if (isDisposed) {
                rawGl.deleteSync(sync);
                activeSync = null;
                return;
            }
            const status = rawGl.getSyncParameter(sync, rawGl.SYNC_STATUS);
            if (status === rawGl.SIGNALED || performance.now() >= deadline) {
                rawGl.deleteSync(sync);
                activeSync = null;
                rafId = requestAnimationFrame(cb);
            } else {
                syncTimerId = window.setTimeout(poll, 4);
            }
        };
        syncTimerId = window.setTimeout(poll, 0);
    };

    const renderFrame = () => {
        if (isDisposed) return;
        renderer.render(scene, camera);
    };

    const tick = (now) => {
        if (isDisposed || !isVisible || state.reducedMotion) return;
        const deltaSec = (now - lastTime) / 1000;
        lastTime = now;
        elapsed += Math.min(deltaSec, 0.05);
        applyScenePose(elapsed, deltaSec);
        renderFrame();
        afterDraw(tick);
    };

    applyScenePose(0, 0.016);
    renderFrame();
    if (!state.reducedMotion) {
        rafId = requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver((entries) => {
        if (isDisposed) return;
        const entry = entries[0];
        if (!entry) return;
        const { width, height } = entry.contentRect;
        if (width <= 0 || height <= 0) return;
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height, false);
        updateResponsivePlacement(width, height);
        renderFrame();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
        (entries) => {
            const entry = entries[0];
            if (!entry) return;
            const nowVisible = entry.isIntersecting;
            if (nowVisible && !isVisible) {
                isVisible = true;
                lastTime = performance.now();
                if (!state.reducedMotion && !isDisposed) {
                    rafId = requestAnimationFrame(tick);
                }
            } else if (!nowVisible) {
                isVisible = false;
                cancelAnimationFrame(rafId);
            }
        },
        { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    const handleContextLost = (e) => {
        e.preventDefault();
        cancelAnimationFrame(rafId);
        window.clearTimeout(syncTimerId);
        options.onUnavailable?.();
    };

    const handleContextRestored = () => {
        if (isDisposed) return;
        lastTime = performance.now();
        applyScenePose(elapsed, 0.016);
        renderFrame();
        if (!state.reducedMotion && isVisible) {
            rafId = requestAnimationFrame(tick);
        }
    };

    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    return {
        setActiveIndex(idx) {
            state.activeIndex = idx;
            if (state.reducedMotion) {
                applyScenePose(elapsed, 0.016);
                renderFrame();
            }
        },
        setCameraPreset(preset) {
            state.cameraPreset = preset;
            if (state.reducedMotion) {
                applyScenePose(elapsed, 0.016);
                renderFrame();
            }
        },
        setPointer(x, y) {
            state.pointerX = x;
            state.pointerY = y;
        },
        destroy() {
            isDisposed = true;
            cancelAnimationFrame(rafId);
            window.clearTimeout(syncTimerId);
            if (activeSync && rawGl) {
                rawGl.deleteSync(activeSync);
                activeSync = null;
            }
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
            canvas.removeEventListener("webglcontextlost", handleContextLost);
            canvas.removeEventListener("webglcontextrestored", handleContextRestored);

            geometriesToDispose.forEach((g) => g.dispose());
            materialsToDispose.forEach((m) => m.dispose());
            texturesToDispose.forEach((t) => t.dispose());
            envTarget.dispose();
            renderer.dispose();

            if (canvas.parentNode === container) {
                container.removeChild(canvas);
            }
        },
    };
}
