const POPUP_DELAY_MS = 60000;

function initWelcomePopup() {
    const popup = document.getElementById("welcomePopup");
    const closeBtn = document.getElementById("closeWelcome");
    const enterBtn = document.getElementById("enterWebsite");

    if (!popup || popup.dataset.popupBound === "1") return;
    popup.dataset.popupBound = "1";

    let timerId = null;

    const setVisible = (visible) => {
        popup.classList.toggle("is-open", visible);
        popup.classList.toggle("show", visible);
        popup.classList.toggle("active", visible);
        popup.hidden = !visible;
        popup.setAttribute("aria-hidden", String(!visible));

        if (visible) {
            popup.style.setProperty("display", "flex", "important");
            popup.style.setProperty("opacity", "1", "important");
            popup.style.setProperty("visibility", "visible", "important");
            popup.style.setProperty("pointer-events", "auto", "important");
        } else {
            popup.style.setProperty("display", "none", "important");
            popup.style.setProperty("opacity", "0", "important");
            popup.style.setProperty("visibility", "hidden", "important");
            popup.style.setProperty("pointer-events", "none", "important");
        }
    };

    const scheduleNext = () => {
        if (timerId !== null) {
            window.clearTimeout(timerId);
        }
        timerId = window.setTimeout(() => {
            setVisible(true);
        }, POPUP_DELAY_MS);
    };

    const hideAndWaitOneMinute = (event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        setVisible(false);
        scheduleNext();
    };

    // Start hidden and wait 1 full minute before first appearance
    setVisible(false);
    scheduleNext();

    closeBtn?.addEventListener("click", hideAndWaitOneMinute, true);
    enterBtn?.addEventListener("click", hideAndWaitOneMinute, true);

    // Clicking the backdrop also hides it and restarts the 60s timer
    popup.addEventListener("click", (event) => {
        if (event.target === popup) {
            hideAndWaitOneMinute(event);
        }
    });

    // Optional: clicking anywhere inside the card except links/inputs can also dismiss if desired
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && popup.getAttribute("aria-hidden") === "false") {
            hideAndWaitOneMinute(event);
        }
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWelcomePopup, { once: true });
} else {
    initWelcomePopup();
}
