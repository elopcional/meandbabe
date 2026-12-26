/* Our Little World — homepage background music controls */

(() => {
    const player = document.getElementById("our-world-music-player");
    const audio = document.getElementById("our-world-audio");
    const toggle = document.getElementById("music-toggle");
    const volume = document.getElementById("music-volume");
    const icon = toggle?.querySelector(".music-icon");

    if (!player || !audio || !toggle || !volume || !icon) return;

    audio.volume = Number(volume.value);

    const updatePlayer = () => {
        const playing = !audio.paused;

        player.classList.toggle("is-playing", playing);
        toggle.setAttribute("aria-pressed", String(playing));
        toggle.setAttribute(
            "aria-label",
            playing ? "Pause background music" : "Play background music"
        );
        toggle.title = playing ? "Pause music" : "Play music";
        icon.textContent = playing ? "Ⅱ" : "♫";
    };

    toggle.addEventListener("click", async () => {
        if (audio.paused) {
            try {
                await audio.play();
            } catch (error) {
                console.error("Background music could not start:", error);
                toggle.title = "Music could not play. Check the audio file.";
            }
        } else {
            audio.pause();
        }

        updatePlayer();
    });

    volume.addEventListener("input", () => {
        audio.volume = Number(volume.value);
    });

    audio.addEventListener("play", updatePlayer);
    audio.addEventListener("pause", updatePlayer);
    audio.addEventListener("ended", updatePlayer);
    audio.addEventListener("error", () => {
        console.error("Could not load firstSong.m4a.");
        toggle.title = "Unable to load background music.";
    });

    updatePlayer();
})();
