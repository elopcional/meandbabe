
// OUR LOVE COUNTER ❤️

// Relationship start date:
// February 3, 2026
// JavaScript months: January = 0, February = 1

const relationshipStartDate = new Date(2026, 1, 3, 0, 0, 0);

function updateLoveCounter() {
    const daysElement = document.getElementById("days");
    const hoursElement = document.getElementById("hours");
    const minutesElement = document.getElementById("minutes");
    const secondsElement = document.getElementById("seconds");
    const messageElement = document.getElementById(
        "love-anniversary-message"
    );

    // Stop safely if the counter elements are missing
    if (
        !daysElement ||
        !hoursElement ||
        !minutesElement ||
        !secondsElement
    ) {
        console.error("Love counter elements are missing from first.html.");
        return;
    }

    const now = new Date();
    const difference = now - relationshipStartDate;

    if (difference < 0) {
        daysElement.textContent = "0";
        hoursElement.textContent = "0";
        minutesElement.textContent = "0";
        secondsElement.textContent = "0";
        return;
    }

    const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
        (difference / 1000) % 60
    );

    daysElement.textContent = days;
    hoursElement.textContent = hours;
    minutesElement.textContent = minutes;
    secondsElement.textContent = seconds;

    if (messageElement) {
        if (
            now.getMonth() === relationshipStartDate.getMonth() &&
            now.getDate() === relationshipStartDate.getDate()
        ) {
            messageElement.textContent =
                "Happy Anniversary, My Love! ❤️ Every year with you is a blessing.";
        } else {
            messageElement.textContent =
                "Our beautiful journey continues... Every second matters. 💕";
        }
    }
}

// Start the counter
updateLoveCounter();
setInterval(updateLoveCounter, 1000);
