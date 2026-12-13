// js/scene3d.js — Интерактивная 3D-сцена в стиле «Матовая керамика»
// Реагирует на курсор и перетаскивание; подготовлена к замене на Blender .glb через Three.js
(function () {
    let rafId = null;
    let cleanupListeners = null;

    function hexToRgb(hex) {
        const clean = hex.replace('#', '');
        return [
            parseInt(clean.slice(0, 2), 16),
            parseInt(clean.slice(2, 4), 16),
            parseInt(clean.slice(4, 6), 16)
        ];
    }

    function shade(rgb, factor, alpha = 1) {
        const r = Math.min(255, Math.max(0, Math.round(rgb[0] * factor)));
        const g = Math.min(255, Math.max(0, Math.round(rgb[1] * factor)));
        const b = Math.min(255, Math.max(0, Math.round(rgb[2] * factor)));
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function rotatePoint(p, rx, ry, rz) {
        let [x, y, z] = p;
        // Rotate Y
        const cy = Math.cos(ry), sy = Math.sin(ry);
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        // Rotate X
        const cx = Math.cos(rx), sx = Math.sin(rx);
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        // Rotate Z
        const cz = Math.cos(rz), sz = Math.sin(rz);
        return [
            x1 * cz - y2 * sz,
            x1 * sz + y2 * cz,
            z2
        ];
    }

    function createBox(px, py, pz, sx, sy, sz, mat) {
        const hx = sx / 2, hy = sy / 2, hz = sz / 2;
        const v = [
            [px - hx, py - hy, pz - hz], [px + hx, py - hy, pz - hz],
            [px + hx, py + hy, pz - hz], [px - hx, py + hy, pz - hz],
            [px - hx, py - hy, pz + hz], [px + hx, py - hy, pz + hz],
            [px + hx, py + hy, pz + hz], [px - hx, py + hy, pz + hz]
        ];
        const faces = [
            [4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3],
            [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4]
        ];
        return faces.map(f => ({ pts: f.map(i => v[i]), mat }));
    }

    function createSculptedTorus(R, tube, segs, sides, mat) {
        const grid = [];
        for (let i = 0; i < segs; i++) {
            const u = (i / segs) * Math.PI * 2;
            const row = [];
            for (let j = 0; j < sides; j++) {
                const v = (j / sides) * Math.PI * 2;
                const rr = R + tube * Math.cos(v);
                row.push([
                    rr * Math.cos(u),
                    tube * Math.sin(v) + 0.08 * Math.sin(u * 2),
                    rr * Math.sin(u)
                ]);
            }
            grid.push(row);
        }
        const faces = [];
        for (let i = 0; i < segs; i++) {
            const ni = (i + 1) % segs;
            for (let j = 0; j < sides; j++) {
                const nj = (j + 1) % sides;
                faces.push({
                    pts: [grid[i][j], grid[ni][j], grid[ni][nj], grid[i][nj]],
                    mat: (i % 9 === 0) ? 'plum' : mat
                });
            }
        }
        return faces;
    }

    function getThemePalette() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
            return {
                ceramic: hexToRgb('#595E75'),
                accent: hexToRgb('#8B9BE3'),
                plum: hexToRgb('#B891B5'),
                stroke: 'rgba(236, 237, 244, 0.14)',
                shadow: 'rgba(4, 5, 10, 0.42)',
                glow: 'rgba(139, 155, 227, 0.22)',
                nodeLine: 'rgba(177, 181, 199, 0.28)'
            };
        }
        return {
            ceramic: hexToRgb('#9B9AA8'),
            accent: hexToRgb('#3C4B8C'),
            plum: hexToRgb('#785274'),
            stroke: 'rgba(255, 255, 255, 0.22)',
            shadow: 'rgba(72, 71, 90, 0.20)',
            glow: 'rgba(60, 75, 140, 0.16)',
            nodeLine: 'rgba(60, 75, 140, 0.24)'
        };
    }

    function destroyHero3D() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (cleanupListeners) {
            cleanupListeners();
            cleanupListeners = null;
        }
    }

    function initHero3D(canvasId) {
        destroyHero3D();

        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const hero = canvas.closest('.home-hero') || canvas.parentElement;

        // Композиция: матовое керамическое кольцо + анодированное ядро + 3D-узлы графа
        const torusMesh = createSculptedTorus(1.12, 0.26, 30, 10, 'ceramic');
        const coreMesh = [
            ...createBox(0, 0, 0, 0.62, 0.62, 0.62, 'accent'),
            ...createBox(0, 0.42, 0, 0.28, 0.14, 0.28, 'plum')
        ];
        const graphNodes = [
            [1.45, 0.72, 0.35],
            [-1.38, -0.58, 0.42],
            [0.25, -1.25, -0.55],
            [-0.45, 1.18, -0.45]
        ];
        const graphEdges = [[0, 3], [1, 2], [0, 2], [1, 3]];

        let palette = getThemePalette();
        let targetRx = 0.48, targetRy = -0.52;
        let rx = targetRx, ry = targetRy;
        let dragOffsetX = 0, dragOffsetY = 0;
        let isDragging = false, dragStartX = 0, dragStartY = 0;
        let pointerActive = false;
        let t = 0;

        const onMouseMove = (e) => {
            const rect = hero.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            pointerActive = true;
            if (isDragging) {
                dragOffsetY += (e.clientX - dragStartX) * 0.01;
                dragOffsetX += (e.clientY - dragStartY) * 0.01;
                dragStartX = e.clientX;
                dragStartY = e.clientY;
            } else {
                targetRy = nx * 1.1 + dragOffsetY;
                targetRx = -ny * 0.78 + 0.45 + dragOffsetX;
            }
        };

        const onMouseLeave = () => {
            pointerActive = false;
            isDragging = false;
        };

        const onMouseDown = (e) => {
            isDragging = true;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
        };

        const onMouseUp = () => {
            isDragging = false;
        };

        const onThemeChange = () => {
            palette = getThemePalette();
        };

        hero.addEventListener('mousemove', onMouseMove);
        hero.addEventListener('mouseleave', onMouseLeave);
        canvas.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mouseup', onMouseUp);
        document.addEventListener('inbook:themechange', onThemeChange);

        cleanupListeners = () => {
            hero.removeEventListener('mousemove', onMouseMove);
            hero.removeEventListener('mouseleave', onMouseLeave);
            canvas.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('inbook:themechange', onThemeChange);
        };

        function draw() {
            if (!document.body.contains(canvas)) {
                destroyHero3D();
                return;
            }

            t += 0.012;
            if (!pointerActive && !isDragging) {
                targetRy = Math.sin(t * 0.55) * 0.65 - 0.35 + dragOffsetY;
                targetRx = 0.46 + Math.cos(t * 0.42) * 0.14 + dragOffsetX;
            }

            rx += (targetRx - rx) * 0.08;
            ry += (targetRy - ry) * 0.08;

            const rect = canvas.getBoundingClientRect();
            const w = Math.max(220, rect.width);
            const h = Math.max(220, rect.height);
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
            }

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const cx = w / 2;
            const cy = h / 2 - 8 + Math.sin(t * 1.4) * 5;
            const scale = Math.min(w, h) * 1.18;

            // Мягкое студийное свечение
            const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, scale * 0.48);
            glow.addColorStop(0, palette.glow);
            glow.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(cx, cy, scale * 0.48, 0, Math.PI * 2);
            ctx.fill();

            // Мягкая контактная тень на керамической поверхности
            const shadowScale = 1 - Math.sin(t * 1.4) * 0.04;
            ctx.save();
            ctx.fillStyle = palette.shadow;
            ctx.beginPath();
            ctx.ellipse(cx, h - 22, 68 * shadowScale, 13 * shadowScale, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // Проекция узлов и рёбер графа вокруг кольца
            const projNodes = graphNodes.map(pt => {
                const rp = rotatePoint(pt, rx * 0.85, ry * 0.85 + t * 0.25, 0.12);
                const fov = scale / (4.8 - rp[2]);
                return { x: cx + rp[0] * fov, y: cy - rp[1] * fov, z: rp[2] };
            });

            ctx.save();
            ctx.strokeStyle = palette.nodeLine;
            ctx.lineWidth = 1.25;
            graphEdges.forEach(([i, j]) => {
                ctx.beginPath();
                ctx.moveTo(projNodes[i].x, projNodes[i].y);
                ctx.lineTo(projNodes[j].x, projNodes[j].y);
                ctx.stroke();
            });
            ctx.restore();

            // Объединяем кольцо и вращающееся ядро
            const allFaces = [];
            const light = [0.52, 0.78, 0.68];
            const lLen = Math.hypot(...light) || 1;
            const lx = light[0] / lLen, ly = light[1] / lLen, lz = light[2] / lLen;

            const pushMesh = (mesh, rotX, rotY, rotZ) => {
                mesh.forEach(face => {
                    const rpts = face.pts.map(p => rotatePoint(p, rotX, rotY, rotZ));
                    const a = rpts[0], b = rpts[1], c = rpts[2];
                    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
                    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
                    let nx = uy * vz - uz * vy;
                    let ny = uz * vx - ux * vz;
                    let nz = ux * vy - uy * vx;
                    const nLen = Math.hypot(nx, ny, nz) || 1;
                    nx /= nLen; ny /= nLen; nz /= nLen;

                    const avgZ = rpts.reduce((sum, p) => sum + p[2], 0) / rpts.length;
                    const diff = Math.max(0.28, nx * lx + ny * ly + nz * lz);
                    const spec = Math.pow(Math.max(0, diff * 0.72 + nz * 0.34), 6) * 0.38;
                    const screen = rpts.map(([x, y, z]) => {
                        const fov = scale / (4.6 - z);
                        return [cx + x * fov, cy - y * fov];
                    });

                    allFaces.push({ screen, avgZ, diff, spec, mat: face.mat });
                });
            };

            pushMesh(torusMesh, rx, ry + t * 0.22, Math.sin(t * 0.35) * 0.14);
            pushMesh(coreMesh, -rx * 0.8 + t * 0.35, -ry * 0.9 - t * 0.45, 0.25);

            allFaces.sort((a, b) => a.avgZ - b.avgZ);

            allFaces.forEach(f => {
                ctx.beginPath();
                f.screen.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
                ctx.closePath();

                const baseRgb = f.mat === 'accent'
                    ? palette.accent
                    : (f.mat === 'plum' ? palette.plum : palette.ceramic);

                ctx.fillStyle = shade(baseRgb, 0.56 + f.diff * 0.58 + f.spec, 0.98);
                ctx.fill();
                ctx.lineWidth = 0.65;
                ctx.strokeStyle = palette.stroke;
                ctx.stroke();
            });

            // Керамические сферы-узлы графа
            projNodes.forEach((n, idx) => {
                const rad = 6.5 + (n.z + 1.5) * 1.4;
                const grad = ctx.createRadialGradient(n.x - rad * 0.32, n.y - rad * 0.32, 1, n.x, n.y, rad);
                const col = idx % 2 === 0 ? palette.accent : palette.plum;
                grad.addColorStop(0, shade(col, 1.32));
                grad.addColorStop(1, shade(col, 0.72));
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(n.x, n.y, rad, 0, Math.PI * 2);
                ctx.fill();
            });

            rafId = requestAnimationFrame(draw);
        }

        draw();
    }

    window.initHero3D = initHero3D;
    window.destroyHero3D = destroyHero3D;
})();
