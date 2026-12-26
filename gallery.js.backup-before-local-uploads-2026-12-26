
document.addEventListener("DOMContentLoaded", () => {
    const gallery = document.getElementById("galleryGrid");

    if (!gallery) return;

    const items = Array.from(
        gallery.querySelectorAll(".gallery-item")
    );

    const lightbox = document.getElementById("lightbox");
    const lightboxContent = document.getElementById("lightboxContent");
    const lightboxCaption = document.getElementById("lightboxCaption");

    const closeButton = document.getElementById("closeLightbox");
    const previousButton = document.getElementById("previousImage");
    const nextButton = document.getElementById("nextImage");

    const emptyMessage = document.getElementById("emptyMessage");

    let visibleItems = [...items];
    let currentIndex = 0;

    // Return the visible image or video in a gallery item.
    function getMedia(item) {
        return item.querySelector("img, video");
    }

    // Return the text caption of a gallery item.
    function getCaption(item) {
        const heading = item.querySelector(".image-caption h3");
        const paragraph = item.querySelector(".image-caption p");

        return [
            heading?.textContent.trim(),
            paragraph?.textContent.trim()
        ].filter(Boolean).join(" — ");
    }

    // Open an item in the lightbox.
    function openLightbox(index) {
        if (!lightbox || !lightboxContent || !lightboxCaption) return;
        if (!visibleItems.length) return;

        currentIndex = index;

        const item = visibleItems[currentIndex];
        const originalMedia = getMedia(item);

        if (!originalMedia) return;

        lightboxContent.replaceChildren();

        const media = originalMedia.cloneNode(true);
        media.removeAttribute("controls");

        if (media.tagName === "VIDEO") {
            media.controls = true;
            media.autoplay = true;
        }

        lightboxContent.appendChild(media);
        lightboxCaption.textContent = getCaption(item);

        lightbox.classList.add("show");
        document.body.style.overflow = "hidden";
    }

    // Close the lightbox.
    function closeLightbox() {
        if (!lightbox) return;

        const video = lightboxContent?.querySelector("video");
        if (video) video.pause();

        lightbox.classList.remove("show");

        if (lightboxContent) {
            lightboxContent.replaceChildren();
        }

        document.body.style.overflow = "";
    }

    // Navigate through visible items.
    function navigate(direction) {
        if (!visibleItems.length) return;

        currentIndex =
            (currentIndex + direction + visibleItems.length)
            % visibleItems.length;

        openLightbox(currentIndex);
    }

    // Open a gallery image when clicked.
    items.forEach(item => {
        item.addEventListener("click", event => {
            if (event.target.closest("button, a")) return;

            const index = visibleItems.indexOf(item);

            if (index !== -1) {
                openLightbox(index);
            }
        });
    });

    // Lightbox controls.
    closeButton?.addEventListener("click", closeLightbox);

    previousButton?.addEventListener("click", () => {
        navigate(-1);
    });

    nextButton?.addEventListener("click", () => {
        navigate(1);
    });

    lightbox?.addEventListener("click", event => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", event => {
        if (!lightbox?.classList.contains("show")) return;

        if (event.key === "Escape") closeLightbox();
        if (event.key === "ArrowLeft") navigate(-1);
        if (event.key === "ArrowRight") navigate(1);
    });

    // Category filters (used by Adventures).
    const filterButtons = document.querySelectorAll(".filter-btn");

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;

            if (!filter) return;

            filterButtons.forEach(btn => {
                btn.classList.toggle("active", btn === button);
            });

            items.forEach(item => {
                const matches =
                    filter === "all" ||
                    item.dataset.category === filter ||
                    (filter === "videos" &&
                     getMedia(item)?.tagName === "VIDEO");

                item.hidden = !matches;
            });

            visibleItems = items.filter(item => !item.hidden);

            if (emptyMessage) {
                emptyMessage.hidden = visibleItems.length !== 0;
            }

            closeLightbox();
        });
    });

    // Local preview for uploaded images and videos.
    // These previews are temporary and are not permanently saved.
    const uploadInput = document.getElementById("imageUpload");

    uploadInput?.addEventListener("change", () => {
        const files = Array.from(uploadInput.files || []);

        files.forEach(file => {
            if (!file.type.startsWith("image/") &&
                !file.type.startsWith("video/")) {
                return;
            }

            const item = document.createElement("article");
            item.className = "gallery-item";
            item.dataset.category =
                file.type.startsWith("video/") ? "videos" : "everyday";

            const media = document.createElement(
                file.type.startsWith("video/") ? "video" : "img"
            );

            media.src = URL.createObjectURL(file);

            if (media.tagName === "VIDEO") {
                media.controls = false;
                media.muted = true;
                media.playsInline = true;
            } else {
                media.alt = file.name;
            }

            const caption = document.createElement("div");
            caption.className = "image-caption";

            const heading = document.createElement("h3");
            heading.textContent = file.name;

            const description = document.createElement("p");
            description.textContent = "A new memory ❤️";

            caption.append(heading, description);
            item.append(media, caption);
            gallery.appendChild(item);

            item.addEventListener("click", () => {
                visibleItems = items.filter(entry => !entry.hidden);
                visibleItems.push(item);
                openLightbox(visibleItems.indexOf(item));
            });

            items.push(item);
        });

        visibleItems = items.filter(item => !item.hidden);

        if (emptyMessage) {
            emptyMessage.hidden = visibleItems.length !== 0;
        }

        uploadInput.value = "";
    });
});
