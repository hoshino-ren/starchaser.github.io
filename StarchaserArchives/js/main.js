
// =========================================
// STARCHASER ARCHIVES
// Main JavaScript
// =========================================

// Theme controls

const themeToggle = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("starchaser-theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
}

function updateThemeButton() {
    if (!themeToggle) return;

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark ? "☀ LIGHT" : "☾ DARK";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );
}

if (themeToggle) {
    updateThemeButton();

    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");

        const isDark = document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "starchaser-theme",
            isDark ? "dark" : "light"
        );

        updateThemeButton();
    });
}
