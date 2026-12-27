document.addEventListener("DOMContentLoaded", function () {
  const currentPage = decodeURIComponent(
    (window.location.pathname.split("/").pop() || "first.html").toLowerCase()
  );

  const navLinks = document.querySelectorAll("#mainNavigation .nav-link:not(.disabled), nav a");
  navLinks.forEach((link) => {
    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref === "#" || rawHref.startsWith("javascript:")) {
      return;
    }

    let linkURL;
    try {
      linkURL = new URL(rawHref, window.location.href);
    } catch {
      return;
    }

    const linkPage = decodeURIComponent(
      (linkURL.pathname.split("/").pop() || "").toLowerCase()
    );
    const isMatch = linkPage !== "" && linkPage === currentPage;

    link.classList.toggle("active", isMatch);
    if (isMatch) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
});
