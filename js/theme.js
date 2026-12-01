
const themeKey = "starchaser-site-theme";

function applySiteTheme(theme) {
    document.documentElement.dataset.theme = theme;

    const toggle = document.getElementById("themeToggle");

    if (toggle) {
        toggle.textContent = theme === "dark" ? "☀" : "☾";
        toggle.setAttribute(
            "aria-label",
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        );
    }
}

const savedTheme = localStorage.getItem(themeKey) || "light";
applySiteTheme(savedTheme);

document.addEventListener("DOMContentLoaded", () => {
    const toggle = document.getElementById("themeToggle");

    if (!toggle) return;

    toggle.addEventListener("click", () => {
        const nextTheme =
            document.documentElement.dataset.theme === "dark"
                ? "light"
                : "dark";

        localStorage.setItem(themeKey, nextTheme);
        applySiteTheme(nextTheme);
    });
});
