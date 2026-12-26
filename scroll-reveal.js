/* Our Little World — scroll reveal + romantic animated background */

(() => {
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* Romantic animated background */
    function createRomanticBackground() {
        if (document.querySelector(".romantic-background")) return;

        const background = document.createElement("div");
        background.className = "romantic-background";
        background.setAttribute("aria-hidden", "true");

        const hearts = ["♥", "♡", "❤"];
        const heartCount = 12;
        const particleCount = 18;

        for (let i = 0; i < heartCount + particleCount; i++) {
            const element = document.createElement("span");
            const isHeart = i < heartCount;

            element.className = isHeart
                ? "floating-heart"
                : "floating-particle";

            if (isHeart) {
                element.textContent =
                    hearts[Math.floor(Math.random() * hearts.length)];
                element.style.setProperty(
                    "--size",
                    `${12 + Math.random() * 19}px`
                );
            } else {
                element.style.setProperty(
                    "--size",
                    `${3 + Math.random() * 5}px`
                );
            }

            element.style.setProperty(
                "--left",
                `${Math.random() * 100}%`
            );

            element.style.setProperty(
                "--duration",
                `${18 + Math.random() * 22}s`
            );

            element.style.setProperty(
                "--delay",
                `${-Math.random() * 35}s`
            );

            element.style.setProperty(
                "--drift",
                `${-70 + Math.random() * 140}px`
            );

            background.appendChild(element);
        }

        document.body.prepend(background);
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            createRomanticBackground,
            { once: true }
        );
    } else {
        createRomanticBackground();
    }

    /* Respect reduced-motion preferences */
    if (reduceMotion || !("IntersectionObserver" in window)) {
        return;
    }

    /* Existing scroll-triggered text animation */
    const textElements = [
        "h1", "h2", "h3", "h4", "h5", "h6",
        "p", "blockquote", "figcaption",
        "main li",
        ".welcome-eyebrow",
        ".signature",
        ".gallery-closing"
    ].join(",");

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                currentObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
    });

    document.documentElement.classList.add("scroll-reveal-enabled");

    document.querySelectorAll(textElements).forEach(element => {
        if (element.closest("script, style, noscript, .romantic-background")) {
            return;
        }

        element.classList.add("scroll-reveal-item");
        observer.observe(element);
    });
})();
