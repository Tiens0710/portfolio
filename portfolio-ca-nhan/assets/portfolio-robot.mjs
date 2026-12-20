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

    addLight(0xff42a7, 1.45, [3, 2.2, -1.4]);
    addLight(0xffb66c, 1.05, [-3, 1.6, -1]);

    const { robot, neck, head, left, right, setExpression } = buildRetroRobot();
    scene.add(robot);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    let animationStart = 0;

    function addLight(color, intensity, position) {
        const light = new THREE.DirectionalLight(color, intensity);
        light.position.set(...position);
        scene.add(light);
    }

    function pose(time) {
        const phase = (time - animationStart) % 15000;
        const gesture = (start, end, ease = 520) =>
            THREE.MathUtils.smoothstep(phase, start, start + ease) *
            (1 - THREE.MathUtils.smoothstep(phase, end - ease, end));
        const greeting = gesture(700, 4100);
        const scan = gesture(4400, 7650);
        const nod = gesture(7850, 9900, 330);
        const point = gesture(10100, 12600);
        const celebrate = gesture(12800, 14800, 400);
        const wave = Math.sin((phase - 700) * 0.009) * greeting;
        const idle = Math.sin(phase * Math.PI * 4 / 15000);

        if (phase > 12900 && phase < 14300) setExpression('surprised');
        else if (scan > 0.35 || point > 0.45) setExpression('curious');
        else if (phase > 2780 && phase < 3130) setExpression('wink');
        else if ((phase > 440 && phase < 580) || (phase > 9640 && phase < 9780)) setExpression('blink');
        else setExpression('happy');

        neck.rotation.y = -0.08 + scan * Math.sin((phase - 4850) * 0.0021) * 0.48 - point * 0.32;
        head.rotation.x = idle * 0.025 + scan * 0.11 + nod * Math.sin((phase - 8100) * 0.011) * 0.22;
        head.rotation.z = 0.035 + greeting * 0.085 - scan * 0.13 - point * 0.09;
        robot.rotation.y = scan * Math.sin((phase - 4850) * 0.0021) * 0.15 - point * 0.12;

        left.shoulder.rotation.z = -0.14 - point * 1.10 - celebrate * 1.25;
        left.shoulder.rotation.x = -point * 0.16;
        left.elbow.rotation.x = -0.2 - point * 0.20 - celebrate * 0.55;
        left.elbow.rotation.z = -point * 0.30 - celebrate * 0.40;
        left.wrist.rotation.z = -point * 0.13;
        left.fingers.forEach((finger, index) => {
            finger.rotation.x = index === 0 ? 0 : -point * 1.1;
        });
        right.shoulder.rotation.z = 0.18 + greeting * 1.55 + celebrate * 1.30;
        right.shoulder.rotation.x = -0.1 - greeting * 0.28;
        right.elbow.rotation.z = greeting * 0.5 + wave * 0.16 + celebrate * 0.42;
        right.elbow.rotation.x = -0.22 - greeting * 0.26 - celebrate * 0.5;
        right.wrist.rotation.z = wave * 0.32;
        renderer.render(scene, camera);
    }

    function updateSize() {
        const { clientWidth: width, clientHeight: height } = stage;
        if (!width || !height) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        pose(animationStart);
    }

    function updatePlayback() {
        if (reducedMotion.matches || !visible || document.hidden) {
            renderer.setAnimationLoop(null);
            pose(animationStart);
        } else {
            animationStart = null;
            renderer.setAnimationLoop((time) => {
                animationStart ??= time;
                pose(time);
            });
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
