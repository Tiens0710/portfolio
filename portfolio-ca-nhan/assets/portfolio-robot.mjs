import * as THREE from './vendor/three/three.module.min.js';
import { buildRetroRobot } from './retro-robot-mesh.mjs';

const mount = document.querySelector('.hero-robot-stage');
if (mount) mountRobot(mount);

function mountRobot(stage) {
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
        return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 30);
    camera.position.set(2.5, 2.02, 6.3);
    camera.lookAt(0, 1.17, 0);
    camera.zoom = 1.43;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    stage.append(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x293754, 2.15));
    addLight(0xfff2e0, 3.1, [-3, 5, 4]);
    addLight(0x65b8ff, 2.5, [2, 3, -3]);

    addLight(0xff42a7, 2.1, [3, 1.8, 0.4]);

    const { robot, neck, head, left, right, setExpression } = buildRetroRobot();
    scene.add(robot);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;

    function addLight(color, intensity, position) {
        const light = new THREE.DirectionalLight(color, intensity);
        light.position.set(...position);
        scene.add(light);
    }

    function pose(time) {
        const phase = time % 8400;
        if (phase >= 6750 && phase < 7110) setExpression('surprised');
        else if (phase >= 4730 && phase < 5920) setExpression('curious');
        else if (phase >= 3000 && phase < 3530) setExpression('wink');
        else if (phase >= 770 && phase < 910) setExpression('blink');
        else setExpression('happy');
        const lift = THREE.MathUtils.smoothstep(phase, 950, 2450) * (1 - THREE.MathUtils.smoothstep(phase, 4350, 6100));
        const wave = Math.sin(phase * 0.008) * lift * 0.16;
        neck.rotation.y = -0.08 - lift * 0.16;
        head.rotation.z = lift * 0.095;
        head.rotation.x = -lift * 0.045;
        left.shoulder.rotation.z = -0.14;
        left.elbow.rotation.x = -0.2;
        right.shoulder.rotation.z = 0.18 + lift * 1.63;
        right.shoulder.rotation.x = -0.1 - lift * 0.3;
        right.elbow.rotation.z = lift * (0.5 + wave);
        right.elbow.rotation.x = -0.22 - lift * 0.26;
        right.wrist.rotation.z = wave * 1.6;
        renderer.render(scene, camera);
    }

    function updateSize() {
        const { clientWidth: width, clientHeight: height } = stage;
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        pose(0);
    }

    function updatePlayback() {
        if (reducedMotion.matches || !visible || document.hidden) {
            renderer.setAnimationLoop(null);
            pose(0);
        } else {
            renderer.setAnimationLoop(pose);
        }
    }

    new ResizeObserver(updateSize).observe(stage);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        updatePlayback();
    }).observe(stage);
    reducedMotion.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    updateSize();
    stage.classList.add('is-ready');
    updatePlayback();
}
