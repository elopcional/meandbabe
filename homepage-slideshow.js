/* Our Little World — automatic homepage photo slideshow */

(() => {
    const photos = [
        "./pictures/first%20page.JPEG",
        "./pictures/met%20for%20the%20first%20time.jpg",
        "./pictures/first%20date.jpeg",
        "./pictures/visiting%20the%20world.jpg",
        "./pictures/20260912_213138.JPG",
        "./pictures/20261019_203018.JPG",
        "./pictures/new2.JPG",
        "./pictures/new3.JPG",
        "./pictures/new8.JPG",
        "./pictures/new9.JPG"
    ];

    const slideshow = document.getElementById("homepage-photo-slideshow");

    if (!slideshow || photos.length < 2) return;

    const slides = slideshow.querySelectorAll(".homepage-slide");

    if (slides.length !== 2) return;

    let activeIndex = 0;
    let currentPhoto = 0;
    const interval = 8500;

    function preloadPhoto(path) {
        return new Promise((resolve) => {
            const image = new Image();
            image.onload = () => resolve(true);
            image.onerror = () => resolve(false);
            image.src = path;
        });
    }

    async function showNextPhoto() {
        const nextPhoto = (currentPhoto + 1) % photos.length;
        const loaded = await preloadPhoto(photos[nextPhoto]);

        if (!loaded) {
            currentPhoto = nextPhoto;
            return;
        }

        const nextIndex = 1 - activeIndex;
        const nextSlide = slides[nextIndex];
        const previousSlide = slides[activeIndex];

        nextSlide.style.backgroundImage = `url("${photos[nextPhoto]}")`;
        nextSlide.classList.add("is-active");
        previousSlide.classList.remove("is-active");

        activeIndex = nextIndex;
        currentPhoto = nextPhoto;
    }

    slides[0].style.backgroundImage = `url("${photos[0]}")`;
    slides[0].classList.add("is-active");

    preloadPhoto(photos[1]);

    window.setInterval(showNextPhoto, interval);
})();
