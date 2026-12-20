import * as THREE from './vendor/three/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/three/RoundedBoxGeometry.mjs';

export function buildRetroRobot() {
    const robot = new THREE.Group();
    robot.name = 'Cyberpunk CRT robot';

    const navy = metal(0x23344a, 0.52, 0.48);
    const trim = metal(0x6a747a, 0.46, 0.62);
    const joint = metal(0x29333e, 0.32, 0.56);
    const rubber = metal(0x131924, 0.84, 0.07);
    const slot = metal(0x080e17, 0.58, 0.1);
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x071821, roughness: 0.22, clearcoat: 0.8 });
    const cyan = neon(0x47e5ff, 0x04acdd, 2.1);
    const magenta = neon(0xff56ac, 0xe41474, 1.75);
    const amber = neon(0xffbc58, 0xff7c17, 1.8);

    for (const side of [-1, 1]) buildTrack(side);

    box(robot, [1.08, 0.62, 0.83], 0.15, navy, [0, 0.68, 0]);
    box(robot, [0.98, 0.19, 0.78], 0.07, trim, [0, 0.45, 0.015]);
    box(robot, [0.84, 0.41, 0.085], 0.065, trim, [0, 0.69, 0.401]);
    box(robot, [0.74, 0.32, 0.058], 0.04, navy, [0, 0.70, 0.445]);
    box(robot, [0.5, 0.095, 0.021], 0.015, slot, [-0.05, 0.748, 0.48]);
    box(robot, [0.38, 0.019, 0.016], 0.006, trim, [-0.05, 0.745, 0.491]);
    for (const x of [0.12, 0.235]) box(robot, [0.071, 0.045, 0.035], 0.012, trim, [x, 0.635, 0.484]);
    box(robot, [0.72, 0.022, 0.024], 0.009, magenta, [0, 0.51, 0.402]);
    for (const x of [-0.43, 0.43]) fastener(robot, [x, 0.55, 0.417], 0.029);

    for (const side of [-1, 1]) {
        box(robot, [0.055, 0.26, 0.39], 0.024, trim, [side * 0.521, 0.684, -0.056]);
        for (let i = 0; i < 4; i += 1) {
            box(robot, [0.019, 0.025, 0.20], 0.007, slot, [side * 0.55, 0.608 + i * 0.047, -0.055]);
        }
    }
    box(robot, [0.05, 0.022, 0.029], 0.006, amber, [-0.26, 0.634, 0.482]);

    const neck = new THREE.Group();
    neck.name = 'Neck yaw';
    neck.position.y = 1.035;
    robot.add(neck);
    cylinder(robot, [0, 0.989, 0], 0.225, 0.078, trim);
    cylinder(neck, [0, 0.071, 0], 0.125, 0.19, joint);
    cylinder(neck, [0, 0.128, 0], 0.145, 0.034, magenta);

    const head = new THREE.Group();
    head.name = 'CRT tilt';
    head.position.y = 0.167;
    neck.add(head);
    box(head, [1.24, 0.94, 0.77], 0.18, navy, [0, 0.437, -0.04]);
    box(head, [1.16, 0.86, 0.16], 0.139, trim, [0, 0.43, 0.337]);
    box(head, [1.05, 0.75, 0.09], 0.125, rubber, [0, 0.439, 0.425]);
    box(head, [0.97, 0.65, 0.09], 0.118, glass, [0, 0.477, 0.453]);

    const setExpression = buildFace(head, cyan);

    box(head, [0.025, 0.45, 0.032], 0.011, cyan, [0.529, 0.481, 0.401]);
    box(head, [0.205, 0.023, 0.029], 0.01, cyan, [0.419, 0.724, 0.404]);
    for (let i = 0; i < 3; i += 1) box(head, [0.194, 0.013, 0.011], 0.005, slot, [0.118, 0.112 + i * 0.025, 0.419]);
    frontDisc(head, [0.376, 0.14, 0.423], 0.042, 0.025, slot);
    frontDisc(head, [0.376, 0.14, 0.443], 0.029, 0.012, amber);
    for (const x of [-0.439, 0.439]) fastener(head, [x, 0.158, 0.417], 0.022);

    for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i += 1) {
            box(head, [0.014, 0.021, 0.2], 0.005, slot, [side * 0.612, 0.392 + i * 0.063, -0.068]);
        }
    }

    const left = buildArm(-1);
    const right = buildArm(1);
    return { robot, neck, head, left, right, setExpression };

    function fastener(parent, position, radius) {
        const [x, y, z] = position;
        frontDisc(parent, position, radius, 0.019, joint);
        box(parent, [radius, 0.008, 0.008], 0.002, trim, [x, y, z + 0.012]).rotation.z = Math.PI / 4;
    }

    function buildTrack(side) {
        const x = side * 0.496;
        box(robot, [0.337, 0.425, 0.95], 0.145, rubber, [x, 0.232, 0]);

        for (const z of [-0.275, 0.266]) {
            const axle = cylinder(robot, [x + side * 0.14, 0.236, z], 0.148, 0.059, joint);
            axle.rotation.z = Math.PI / 2;
            const hub = cylinder(robot, [x + side * 0.174, 0.236, z], 0.077, 0.026, trim);
            hub.rotation.z = Math.PI / 2;
        }

        const tread = new RoundedBoxGeometry(0.36, 0.039, 0.082, 2, 0.011);
        for (const y of [0.033, 0.43]) {
            for (let i = -3; i <= 3; i += 1) mesh(robot, tread, joint, [x, y, i * 0.089]);
        }
        for (const end of [-1, 1]) {
            for (let i = 0; i < 7; i += 1) {
                const angle = -Math.PI / 2 + (i + 1) * Math.PI / 8;
                const pad = mesh(robot, tread, joint, [x, 0.232 + 0.198 * Math.sin(angle), end * (0.287 + 0.18 * Math.cos(angle))]);
                pad.rotation.x = end * (Math.PI / 2 - angle);
            }
        }
    }

    function buildArm(side) {
        const shoulder = pivot(robot, [side * 0.58, 0.858, 0.03], 'shoulder');
        const plate = cylinder(shoulder, [0, 0, 0], 0.136, 0.102, trim);
        plate.rotation.z = Math.PI / 2;
        box(shoulder, [0.166, 0.278, 0.156], 0.052, navy, [0, -0.158, 0]);
        box(shoulder, [0.022, 0.138, 0.018], 0.006, side === 1 ? magenta : cyan, [side * 0.055, -0.161, 0.081]);

        const cap = cylinder(shoulder, [side * 0.067, 0, 0], 0.083, 0.051, joint);
        cap.rotation.z = Math.PI / 2;
        cylinder(shoulder, [side * 0.096, 0, 0], 0.051, 0.017, trim).rotation.z = Math.PI / 2;

        const elbow = pivot(shoulder, [0, -0.3, 0], 'elbow');
        frontDisc(elbow, [0, 0, 0], 0.077, 0.164, joint);
        frontDisc(elbow, [0, 0, 0.091], 0.051, 0.025, trim);
        box(elbow, [0.158, 0.233, 0.145], 0.046, navy, [0, -0.153, 0]);
        for (let i = 0; i < 3; i += 1) box(elbow, [0.066, 0.012, 0.018], 0.005, slot, [0, -0.13 - i * 0.032, 0.074]);

        const wrist = pivot(elbow, [0, -0.292, 0], 'wrist');
        frontDisc(wrist, [0, 0, 0], 0.054, 0.11, joint);
        box(wrist, [0.174, 0.135, 0.089], 0.024, trim, [0, -0.079, 0.022]);
        const fingers = [];
        for (const x of [-0.061, -0.02, 0.021, 0.062]) {
            const finger = pivot(wrist, [x, -0.142, 0.025], 'finger');
            fingers.push(finger);
            box(finger, [0.031, 0.083, 0.036], 0.008, trim, [0, -0.041, 0]);
        }
        const thumb = pivot(wrist, [side * 0.083, -0.069, 0.027], 'thumb');
        thumb.rotation.z = side * 0.63;
        box(thumb, [0.034, 0.078, 0.038], 0.008, trim, [0, -0.038, 0]);
        return { shoulder, elbow, wrist, fingers };
    }
}

function buildFace(head, phosphor) {
    const happy = ['..##..', '.#..#.', '#....#'];
    const closed = ['......', '......', '######'];
    const round = ['..##..', '.#..#.', '.#..#.', '..##..'];
    const curious = ['.####.', '......', '..##..', '..##..'];
    const smile = ['#...#', '.###.'];
    const expressions = {
        happy: [happy, happy, smile],
        blink: [closed, closed, smile],
        wink: [closed, happy, smile],
        curious: [curious, round, ['.###.']],
        surprised: [round, round, ['.##.', '#..#', '.##.']]
    };

    const screen = new THREE.Group();
    screen.name = 'CRT expressions';
    head.add(screen);
    const pixel = new THREE.BoxGeometry(0.041, 0.036, 0.012);
    const faces = Object.entries(expressions).map(([name, [left, right, mouth]]) => {
        const face = new THREE.Group();
        face.name = name;
        screen.add(face);
        draw(face, left, -0.224, 0.555);
        draw(face, right, 0.223, 0.555);
        draw(face, mouth, 0, 0.374);
        return face;
    });

    function draw(face, pattern, centerX, centerY) {
        pattern.forEach((row, y) => Array.from(row).forEach((cell, x) => {
            if (cell !== '#') return;
            mesh(face, pixel, phosphor, [centerX + (x - (row.length - 1) / 2) * 0.042, centerY - (y - (pattern.length - 1) / 2) * 0.038, 0.501]);
        }));
    }

    let current;
    function setExpression(name) {
        if (name === current) return;
        for (const face of faces) face.visible = face.name === name;
        current = name;
    }

    setExpression('happy');
    return setExpression;
}

function metal(color, roughness, metalness) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function neon(color, emissive, emissiveIntensity) {
    return new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity, roughness: 0.38 });
}

function mesh(parent, geometry, material, position) {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(...position);
    parent.add(part);
    return part;
}

function box(parent, dimensions, radius, material, position) {
    return mesh(parent, new RoundedBoxGeometry(...dimensions, 3, radius), material, position);
}

function cylinder(parent, position, radius, height, material) {
    return mesh(parent, new THREE.CylinderGeometry(radius, radius, height, 24), material, position);
}

function frontDisc(parent, position, radius, thickness, material) {
    const disc = cylinder(parent, position, radius, thickness, material);
    disc.rotation.x = Math.PI / 2;
    return disc;
}

function pivot(parent, position, name) {
    const group = new THREE.Group();
    group.name = (position[0] < 0 ? 'Left ' : position[0] > 0 ? 'Right ' : '') + name;
    group.position.set(...position);
    parent.add(group);
    return group;
}
