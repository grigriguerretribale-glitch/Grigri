
/*
 * NEIGE GT - VERSION 5
 * Fond enneige + batiments enneiges + flocons
 */
(() => {
    'use strict';

    const KEY = '__GT_SNOW_VILLAGE__';
    const CDN = 'https://cdn.jsdelivr.net/gh/grigriguerretribale-glitch/Grigri@main/';

    // Deuxieme clic : desactivation
    if (window[KEY] && typeof window[KEY].stop === 'function') {
        window[KEY].stop();
        delete window[KEY];
        return;
    }

    const target = document.querySelector('.visual.day');

    if (!target) {
        alert('Neige GT : village introuvable.');
        return;
    }

    const backgroundURL = CDN + 'back_snow_full.webp';
    const buildingsURL = CDN + 'visual-building-snow-exact.png';

    const buildingElements = [
        ...target.querySelectorAll('.visual-building')
    ].filter(el =>
        getComputedStyle(el).backgroundImage.includes('visual-building.webp')
    );

    const originalBackground = {
        image: target.style.backgroundImage,
        size: target.style.backgroundSize,
        position: target.style.backgroundPosition,
        repeat: target.style.backgroundRepeat
    };

    const originalBuildings = new Map(
        buildingElements.map(el => [el, el.style.backgroundImage])
    );

    let stopped = false;
    let animationId = 0;
    let observer = null;
    let lastTime = 0;
    let width = 0;
    let height = 0;
    let flakes = [];

    function stop() {
        if (stopped) return;
        stopped = true;

        cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resize);

        if (observer) observer.disconnect();

        canvas.remove();

        target.style.backgroundImage = originalBackground.image;
        target.style.backgroundSize = originalBackground.size;
        target.style.backgroundPosition = originalBackground.position;
        target.style.backgroundRepeat = originalBackground.repeat;

        originalBuildings.forEach((value, element) => {
            if (element.isConnected) {
                element.style.backgroundImage = value;
            }
        });

        console.info('[Neige GT] V5 désactivée.');
    }

    // Prechargement des deux images
    function loadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(url));
            img.src = url;
        });
    }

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

        width = rect.width;
        height = rect.height;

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
        animationId = requestAnimationFrame(animate);
    }

    window[KEY] = { stop };

    Promise.all([
        loadImage(backgroundURL),
        loadImage(buildingsURL)
    ]).then(() => {
        if (stopped) return;

        // Nouveau tapis de neige
        target.style.backgroundImage = `url("${backgroundURL}")`;
        target.style.backgroundSize = '100% 100%';
        target.style.backgroundPosition = 'center';
        target.style.backgroundRepeat = 'no-repeat';

        // Nouveaux sprites enneiges
        buildingElements.forEach(el => {
            el.style.backgroundImage = `url("${buildingsURL}")`;
        });

        console.info(
            '[Neige GT] Fond et sprites enneiges charges :',
            buildingElements.length,
            'elements.'
        );

        if ('ResizeObserver' in window) {
            observer = new ResizeObserver(resize);
            observer.observe(target);
        }

        window.addEventListener('resize', resize, { passive: true });

        resize();
        animationId = requestAnimationFrame(animate);

    }).catch(error => {
        console.error('[Neige GT] Erreur de chargement :', error);
        alert('Neige GT : impossible de charger une des textures.');
        stop();
        delete window[KEY];
    });

})();
