
/*
 * Neige sur le village — Guerre Tribale
 * V4 : décor enneigé + chute de neige animée.
 */
(() => {
    'use strict';

    const GLOBAL_KEY = '__GT_SNOW_VILLAGE__';
    const SNOW_BACKGROUND_URL =
        'https://cdn.jsdelivr.net/gh/grigriguerretribale-glitch/Grigri@main/back_snow.webp';

    // Second clic : désactivation.
    if (window[GLOBAL_KEY] && typeof window[GLOBAL_KEY].stop === 'function') {
        window[GLOBAL_KEY].stop();
        delete window[GLOBAL_KEY];
        return;
    }

    const target = document.querySelector('.visual.day');

    if (!target) {
        console.warn('[Neige GT] Conteneur introuvable.');
        alert('Neige GT : conteneur du village introuvable.');
        return;
    }

    const originalStyles = {
        backgroundImage: target.style.backgroundImage,
        backgroundSize: target.style.backgroundSize,
        backgroundPosition: target.style.backgroundPosition,
        backgroundRepeat: target.style.backgroundRepeat,
        position: target.style.position
    };

    if (getComputedStyle(target).position === 'static') {
        target.style.position = 'relative';
    }

    let stopped = false;
    let animationId = 0;
    let observer = null;
    let lastTime = 0;
    let width = 0;
    let height = 0;
    let flakes = [];

    // Chargement du nouveau décor enneigé.
    const snowBackground = new Image();

    snowBackground.onload = () => {
        if (stopped) return;

        target.style.backgroundImage = `url("${SNOW_BACKGROUND_URL}")`;
        target.style.backgroundSize = '100% 100%';
        target.style.backgroundPosition = 'center center';
        target.style.backgroundRepeat = 'no-repeat';

        console.info('[Neige GT] Décor enneigé chargé.');
    };

    snowBackground.onerror = () => {
        console.warn('[Neige GT] Impossible de charger back_snow.webp.');
    };

    snowBackground.src = SNOW_BACKGROUND_URL;

    // Couche transparente pour les flocons.
    const canvas = document.createElement('canvas');

    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        pointer-events: none;
        z-index: 9999;
    `;

    target.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    if (!ctx) {
        canvas.remove();
        target.style.backgroundImage = originalStyles.backgroundImage;
        target.style.backgroundSize = originalStyles.backgroundSize;
        target.style.backgroundPosition = originalStyles.backgroundPosition;
        target.style.backgroundRepeat = originalStyles.backgroundRepeat;
        target.style.position = originalStyles.position;
        return;
    }

    function createFlake(randomY = false) {
        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -10,
            radius: 1 + Math.random() * 2.8,
            speed: 0.8 + Math.random() * 1.8,
            drift: (Math.random() - 0.5) * 0.75,
            opacity: 0.55 + Math.random() * 0.45,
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
            160,
            Math.min(250, Math.round(width * height / 1250))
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
        ctx.shadowColor = 'rgba(190, 215, 235, 0.6)';

        for (const flake of flakes) {
            flake.y += flake.speed * delta;

            flake.x += (
                flake.drift +
                Math.sin(time / 1000 + flake.phase) * 0.3
            ) * delta;

            if (flake.y > height + 8) {
                Object.assign(flake, createFlake());
            }

            if (flake.x < -8) flake.x = width + 8;
            if (flake.x > width + 8) flake.x = -8;

            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${flake.opacity})`;
            ctx.fill();
        }

        ctx.shadowBlur = 0;
        animationId = requestAnimationFrame(animate);
    }

    function stop() {
        if (stopped) return;

        stopped = true;

        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resize);

        if (observer) observer.disconnect();

        canvas.remove();

        target.style.backgroundImage = originalStyles.backgroundImage;
        target.style.backgroundSize = originalStyles.backgroundSize;
        target.style.backgroundPosition = originalStyles.backgroundPosition;
        target.style.backgroundRepeat = originalStyles.backgroundRepeat;
        target.style.position = originalStyles.position;

        console.info('[Neige GT] Effet désactivé.');
    }

    if ('ResizeObserver' in window) {
        observer = new ResizeObserver(resize);
        observer.observe(target);
    }

    window.addEventListener('resize', resize, { passive: true });

    resize();

    window[GLOBAL_KEY] = { stop };

    animationId = requestAnimationFrame(animate);

    console.info('[Neige GT] V4 activée : décor enneigé et flocons.');
})();
