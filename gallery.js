<<<<<<< HEAD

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
=======
document.addEventListener("DOMContentLoaded", async () => {
    const gallery = document.getElementById("galleryGrid");
    if (!gallery) return;

    const lightbox = document.getElementById("lightbox");
    const lightboxContent = document.getElementById("lightboxContent");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const closeButton = document.getElementById("closeLightbox");
    const previousButton = document.getElementById("previousImage");
    const nextButton = document.getElementById("nextImage");
    const emptyMessage = document.getElementById("emptyMessage");
    const uploadInput = document.getElementById("imageUpload");
    const categorySelect = document.getElementById("memoryCategory");
    const uploadStatus = document.getElementById("uploadStatus");
    const filterButtons = document.querySelectorAll(".filter-btn");

    const DB_NAME = "OurLittleWorldMemories";
    const STORE_NAME = "photos";

    let items = Array.from(gallery.querySelectorAll(".gallery-item"));
    let visibleItems = [...items];
    let currentIndex = 0;
    let activeFilter = "all";

    // Open the browser's local database.
    function openDatabase() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, 1);

            request.onupgradeneeded = () => {
                const db = request.result;

                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, {
                        keyPath: "id",
                        autoIncrement: true
                    });
                }
            };

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Save one photo permanently in this browser.
    function savePhoto(db, photo) {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORE_NAME, "readwrite");
            transaction.objectStore(STORE_NAME).add(photo);

            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(transaction.error);
            transaction.onabort = () => reject(transaction.error);
        });
    }

    // Retrieve previously saved photos.
    function getSavedPhotos(db) {
        return new Promise((resolve, reject) => {
            const request = db
                .transaction(STORE_NAME, "readonly")
                .objectStore(STORE_NAME)
                .getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
    function getMedia(item) {
        return item.querySelector("img, video");
    }

<<<<<<< HEAD
    // Return the text caption of a gallery item.
=======
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
    function getCaption(item) {
        const heading = item.querySelector(".image-caption h3");
        const paragraph = item.querySelector(".image-caption p");

        return [
            heading?.textContent.trim(),
            paragraph?.textContent.trim()
        ].filter(Boolean).join(" — ");
    }

<<<<<<< HEAD
    // Open an item in the lightbox.
=======
    function updateEmptyMessage() {
        if (emptyMessage) {
            emptyMessage.hidden = visibleItems.length > 0;
        }
    }

    function applyFilter(filter = activeFilter) {
        activeFilter = filter;

        items.forEach(item => {
            const matches =
                filter === "all" || item.dataset.category === filter;

            item.hidden = !matches;
        });

        visibleItems = items.filter(item => !item.hidden);

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );
        });

        updateEmptyMessage();
    }

>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
    function openLightbox(index) {
        if (!lightbox || !lightboxContent || !lightboxCaption) return;
        if (!visibleItems.length) return;

        currentIndex = index;

<<<<<<< HEAD
        const item = visibleItems[currentIndex];
        const originalMedia = getMedia(item);

=======
        const originalMedia = getMedia(visibleItems[currentIndex]);
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
        if (!originalMedia) return;

        lightboxContent.replaceChildren();

        const media = originalMedia.cloneNode(true);
<<<<<<< HEAD
        media.removeAttribute("controls");
=======
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)

        if (media.tagName === "VIDEO") {
            media.controls = true;
            media.autoplay = true;
        }

        lightboxContent.appendChild(media);
<<<<<<< HEAD
        lightboxCaption.textContent = getCaption(item);
=======
        lightboxCaption.textContent = getCaption(
            visibleItems[currentIndex]
        );
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)

        lightbox.classList.add("show");
        document.body.style.overflow = "hidden";
    }

<<<<<<< HEAD
    // Close the lightbox.
=======
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
    function closeLightbox() {
        if (!lightbox) return;

        const video = lightboxContent?.querySelector("video");
        if (video) video.pause();

        lightbox.classList.remove("show");
<<<<<<< HEAD

        if (lightboxContent) {
            lightboxContent.replaceChildren();
        }

        document.body.style.overflow = "";
    }

    // Navigate through visible items.
=======
        lightboxContent?.replaceChildren();
        document.body.style.overflow = "";
    }

>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
    function navigate(direction) {
        if (!visibleItems.length) return;

        currentIndex =
            (currentIndex + direction + visibleItems.length)
            % visibleItems.length;

        openLightbox(currentIndex);
    }

<<<<<<< HEAD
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
=======
    // Create a gallery card from a saved photo.
    function createPhotoCard(photo) {
        const card = document.createElement("article");
        card.className = "gallery-item";
        card.dataset.category = photo.category;

        const image = document.createElement("img");
        image.src = URL.createObjectURL(photo.blob);
        image.alt = photo.title;
        image.loading = "lazy";

        const caption = document.createElement("div");
        caption.className = "image-caption";

        const heading = document.createElement("h3");
        heading.textContent = photo.title;

        const description = document.createElement("p");
        description.textContent = "A new memory ❤️";

        caption.append(heading, description);
        card.append(image, caption);
        gallery.appendChild(card);

        items.push(card);
        return card;
    }

    // Open a database and restore saved memories.
    let db;

    try {
        db = await openDatabase();

        const savedPhotos = await getSavedPhotos(db);

        savedPhotos.forEach(createPhotoCard);

        if (savedPhotos.length && uploadStatus) {
            uploadStatus.textContent =
                `${savedPhotos.length} saved memories restored ❤️`;
        }
    } catch (error) {
        console.error("Could not open local photo storage:", error);

        if (uploadStatus) {
            uploadStatus.textContent =
                "Local photo storage is unavailable in this browser.";
        }
    }

    // Gallery image clicks, including newly uploaded photos.
    gallery.addEventListener("click", event => {
        if (event.target.closest("button, a")) return;

        const card = event.target.closest(".gallery-item");
        const index = visibleItems.indexOf(card);

        if (index !== -1) openLightbox(index);
    });

    closeButton?.addEventListener("click", closeLightbox);
    previousButton?.addEventListener("click", () => navigate(-1));
    nextButton?.addEventListener("click", () => navigate(1));

    lightbox?.addEventListener("click", event => {
        if (event.target === lightbox) closeLightbox();
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
    });

    document.addEventListener("keydown", event => {
        if (!lightbox?.classList.contains("show")) return;

        if (event.key === "Escape") closeLightbox();
        if (event.key === "ArrowLeft") navigate(-1);
        if (event.key === "ArrowRight") navigate(1);
    });

<<<<<<< HEAD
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
=======
    // Category filters.
    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            const filter = button.dataset.filter;
            if (filter) {
                applyFilter(filter);
                closeLightbox();
            }
        });
    });

    // Upload and save photos from the user's device.
    uploadInput?.addEventListener("change", async () => {
        const files = Array.from(uploadInput.files || []);
        if (!files.length) return;

        if (!db) {
            if (uploadStatus) {
                uploadStatus.textContent =
                    "Cannot save photos because local storage is unavailable.";
            }
            uploadInput.value = "";
            return;
        }

        const category = categorySelect?.value || "everyday";
        let savedCount = 0;

        if (uploadStatus) {
            uploadStatus.textContent = "Saving your memories...";
        }

        for (const file of files) {
            if (!file.type.startsWith("image/")) continue;

            try {
                const photo = {
                    title: file.name.replace(/\.[^/.]+$/, ""),
                    category,
                    blob: file,
                    uploadedAt: new Date().toISOString()
                };

                await savePhoto(db, photo);
                createPhotoCard(photo);
                savedCount++;
            } catch (error) {
                console.error("Photo could not be saved:", file.name, error);
            }
        }

        applyFilter("all");
        closeLightbox();

        if (uploadStatus) {
            uploadStatus.textContent = savedCount
                ? `${savedCount} new ${savedCount === 1 ? "memory has" : "memories have"} been saved ❤️`
                : "No photos could be saved. Please check your browser storage.";
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
        }

        uploadInput.value = "";
    });
<<<<<<< HEAD
=======

    applyFilter("all");
>>>>>>> 37dc409 (Add puzzle styling, local audio tracks, and track switcher)
});
