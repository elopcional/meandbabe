/* Our Little World — lightweight homepage fireworks signal */
(() => {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const canvas = document.getElementById("homepage-fireworks-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const palette = [
        "#ffd1dc", "#ffe599", "#ffb3c6", "#bde0fe", "#fff1b8", "#f4a261"
    ];

    const rockets = [];
    const sparks = [];

    function launchRocket() {
        rockets.push({
            x: width * (0.18 + Math.random() * 0.64),
            y: height + 10,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -(6.8 + Math.random() * 3.2),
            targetY: height * (0.18 + Math.random() * 0.32),
            color: palette[Math.floor(Math.random() * palette.length)],
            trail: []
        });
    }

    function burst(x, y, color) {
        const count = 34 + Math.floor(Math.random() * 18);
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
            const speed = 1.6 + Math.random() * 3.8;
            sparks.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                decay: 0.014 + Math.random() * 0.012,
                color: Math.random() < 0.25 ? "#fff7e6" : color,
                size: 1.5 + Math.random() * 1.8
            });
        }
    }

    let lastLaunch = 0;
    let paused = false;

    document.addEventListener("visibilitychange", () => {
        paused = document.hidden;
    });

    function tick(now) {
        requestAnimationFrame(tick);
        if (paused) return;

        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(0, 0, width, height);

        ctx.globalCompositeOperation = "lighter";

        if (now - lastLaunch > 1900 + Math.random() * 1600) {
            launchRocket();
            lastLaunch = now;
        }

        for (let i = rockets.length - 1; i >= 0; i--) {
            const r = rockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 7) r.trail.shift();

            r.x += r.vx;
            r.y += r.vy;
            r.vy += 0.085;

            ctx.beginPath();
            for (let t = 0; t < r.trail.length; t++) {
                const pt = r.trail[t];
                if (t === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = r.color;
            ctx.lineWidth = 2;
            ctx.stroke();

            if (r.vy >= -0.6 || r.y <= r.targetY) {
                burst(r.x, r.y, r.color);
                rockets.splice(i, 1);
            }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.x += s.vx;
            s.y += s.vy;
            s.vx *= 0.985;
            s.vy = s.vy * 0.985 + 0.055;
            s.alpha -= s.decay;

            if (s.alpha <= 0) {
                sparks.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = Math.max(0, s.alpha);
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    requestAnimationFrame(tick);
})();
