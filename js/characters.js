
const CHARACTER_DATA_PATH = "../data/characters.json";

const characterGrid = document.getElementById("characterGrid");
const characterCount = document.getElementById("characterCount");

function escapeCharacterText(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function createCharacterCard(character) {
    const name = escapeCharacterText(character.name);
    const category = escapeCharacterText(character.category || "Character record");
    const initial = escapeCharacterText(
        character.name.trim().charAt(0).toUpperCase()
    );

    const portrait = character.portrait
        ? `
            <img
                src="../${escapeCharacterText(character.portrait)}"
                alt="Portrait of ${name}"
                onerror="this.style.display='none'; this.nextElementSibling.hidden=false;"
            >
            <div class="character-portrait-placeholder" hidden>
                ${initial}
            </div>
        `
        : `
            <div class="character-portrait-placeholder">
                ${initial}
            </div>
        `;

    return `
        <a class="character-card" href="${encodeURIComponent(character.id)}.html">
            <div class="character-portrait">
                ${portrait}
            </div>

            <div class="character-card-meta">
                <h3>${name}</h3>
                <span class="character-card-arrow" aria-hidden="true">↗</span>
            </div>

            <p class="character-card-category">${category}</p>
        </a>
    `;
}

async function loadCharacters() {
    if (!characterGrid) return;

    try {
        const response = await fetch(CHARACTER_DATA_PATH);

        if (!response.ok) {
            throw new Error("Unable to load character records.");
        }

        const characters = await response.json();

        characterGrid.innerHTML = characters
            .map(createCharacterCard)
            .join("");

        if (characterCount) {
            characterCount.textContent =
                `${characters.length} indexed characters`;
        }

    } catch (error) {
        console.error(error);

        characterGrid.innerHTML = `
            <p class="empty-state">
                Character records could not be retrieved.
                Please refresh the page.
            </p>
        `;
    }
}

loadCharacters();
