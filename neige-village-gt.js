
/*
 * Neige sur le village — Guerre Tribale
 * Effet décoratif uniquement.
 * Relancer le raccourci désactive la neige.
 */
(() => {
    'use strict';

    const GLOBAL_KEY = '__GT_SNOW_VILLAGE__';

    if (window[GLOBAL_KEY] && typeof window[GLOBAL_KEY].stop === 'function') {
        window[GLOBAL_KEY].stop();
        delete window[GLOBAL_KEY];
        return;
    }

    const selectors = [
        '#village_map',
        '#village-map',
        '.village_map',
        '.village-map'
    ];

    let target = selectors
        .map(selector => document.querySelector(selector))
        .find(Boolean);

    if (!target) {
        console.warn('[Neige GT] Zone du village introuvable.');
        window.alert('Neige GT : zone du village introuvable.');
        return;
    }

    if (target.matches('img, canvas')) {
        target = target.parentElement;
    }

    if (!target) return;

    const originalPosition = target.style.position;

    if (getComputedStyle(target).position === 'static') {
        target.style.position = 'relative';
    }

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `
        position:absolute;
        inset:0;
        width:100%;
        height:100%;
        display:block;
        pointer-events:none;
        z-index:9999;
    `;

    target.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    if (!ctx) {
        canvas.remove();
        target.style.position = originalPosition;
        return;
    }

    let width = 0;
    let height = 0;
    let flakes = [];
    let frameId = 0;
    let lastTime = 0;
    let observer = null;
    let stopped = false;

    function createFlake(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -8,
            radius: 0.65 + Math.random() * 2.15,
            speed: 0.55 + Math.random() * 1.35,
            drift: (Math.random() - 0.5) * 0.55,
            opacity: 0.48 + Math.random() * 0.48,
            phase: Math.random() * Math.PI * 2
        };
    }

    function resize() {
        if (stopped) return;

        const rect = target.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.max(
            55,
            Math.min(125, Math.round(width * height / 2800))
        );

        while (flakes.length < count) {
            flakes.push(createFlake(true));
        }

        flakes.length = Math.min(flakes.length, count);
    }

    function animate(time) {
        if (stopped) return;

        if (!target.isConnected) {
            stop();
            return;
        }

        const delta = lastTime
            ? Math.min((time - lastTime) / 16.67, 2)
            : 1;

        lastTime = time;

        ctx.clearRect(0, 0, width, height);
        ctx.shadowBlur = 2.5;
        ctx.shadowColor = 'rgba(190, 215, 235, 0.55)';

        for (const flake of flakes) {
            flake.y += flake.speed * delta;

            flake.x += (
                flake.drift +
                Math.sin(time / 1100 + flake.phase) * 0.25
            ) * delta;

            if (flake.y > height + 6) {
                Object.assign(flake, createFlake());
            }

            if (flake.x < -6) flake.x = width + 6;
            if (flake.x > width + 6) flake.x = -6;

            ctx.beginPath();
            ctx.arc(
                flake.x,
                flake.y,
                flake.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = `rgba(255,255,255,${flake.opacity})`;
            ctx.fill();
        }

        ctx.shadowBlur = 0;
        frameId = requestAnimationFrame(animate);
    }

    function stop() {
        if (stopped) return;

        stopped = true;
        cancelAnimationFrame(frameId);
        window.removeEventListener('resize', resize);

        if (observer) observer.disconnect();

        canvas.remove();
        target.style.position = originalPosition;
    }

    if ('ResizeObserver' in window) {
        observer = new ResizeObserver(resize);
        observer.observe(target);
    }

    window.addEventListener('resize', resize, { passive: true });

    resize();

    window[GLOBAL_KEY] = { stop };

    frameId = requestAnimationFrame(animate);

    console.info('[Neige GT] Effet activé.');
})();
