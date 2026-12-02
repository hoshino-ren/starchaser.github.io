/* Character directory — uses character-profiles.json as its single source. */
const CHARACTER_DATA_PATH = "../data/character-profiles.json";
const characterGrid = document.getElementById("characterGrid");
const characterCount = document.getElementById("characterCount");

function escapeCharacterText(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[character]);
}

function createCharacterCard(character) {
    const name = escapeCharacterText(character.name || "Unnamed character");
    const category = escapeCharacterText(character.role || "Character record");
    const initials = (character.name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
    const portrait = character.portrait
        ? `<img src="../${escapeCharacterText(character.portrait)}" alt="Portrait of ${name}" loading="lazy" onerror="this.remove();">`
        : `<div class="character-portrait-placeholder">${escapeCharacterText(initials)}</div>`;
    return `<a class="character-card" href="view.html?id=${encodeURIComponent(character.id)}">
        <div class="character-portrait">${portrait}</div>
        <div class="character-card-meta"><h3>${name}</h3><span class="character-card-arrow" aria-hidden="true">↗</span></div>
        <p class="character-card-category">${category}</p>
    </a>`;
}

async function loadCharacters() {
    if (!characterGrid) return;
    try {
        const response = await fetch(CHARACTER_DATA_PATH);
        if (!response.ok) throw new Error("Unable to load character profiles.");
        const data = await response.json();
        const characters = Array.isArray(data.characters) ? data.characters : [];
        characterGrid.innerHTML = characters.map(createCharacterCard).join("");
        if (characterCount) characterCount.textContent = `${characters.length} indexed characters`;
    } catch (error) {
        console.error(error);
        characterGrid.innerHTML = '<p class="empty-state">Character records could not be retrieved. Please refresh the page.</p>';
        if (characterCount) characterCount.textContent = "Records unavailable";
    }
}
loadCharacters();
