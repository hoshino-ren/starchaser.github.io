
const CHARACTER_DATA_PATH = "../data/characters.json";

const characterId = document.body.dataset.characterId;
const profileRoot = document.getElementById("characterProfileContent");

function escapeProfileText(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function renderProfilePortrait(character) {
    const initial = escapeProfileText(
        character.name.trim().charAt(0).toUpperCase()
    );

    if (!character.portrait) {
        return `
            <div class="character-profile-placeholder">
                ${initial}
            </div>
        `;
    }

    return `
        <img
            src="../${escapeProfileText(character.portrait)}"
            alt="Portrait of ${escapeProfileText(character.name)}"
            onerror="this.style.display='none'; this.nextElementSibling.hidden=false;"
        >
        <div class="character-profile-placeholder" hidden>
            ${initial}
        </div>
    `;
}

function renderProfileDetails(details = []) {
    if (!details.length) return "";

    return `
        <div class="character-profile-details">
            ${details.map(detail => `
                <div class="character-detail">
                    <p class="character-detail-label">
                        ${escapeProfileText(detail.label)}
                    </p>
                    <p class="character-detail-value">
                        ${escapeProfileText(detail.value)}
                    </p>
                </div>
            `).join("")}
        </div>
    `;
}

function renderAffiliations(affiliations = []) {
    if (!affiliations.length) return "";

    return `
        <div class="character-affiliations">
            ${affiliations.map(item => `
                <span class="character-affiliation">
                    ${escapeProfileText(item)}
                </span>
            `).join("")}
        </div>
    `;
}

function renderCharacterProfile(character) {
    document.title =
        `${character.name} | Character Directory | Starchaser Archives`;

    profileRoot.innerHTML = `
        <div class="character-profile-breadcrumb">
            <a href="../index.html">Home</a>
            <span>/</span>
            <a href="index.html">Characters</a>
            <span>/</span>
            <span>${escapeProfileText(character.name)}</span>
        </div>

        <section class="character-profile-header">

            <div class="character-profile-portrait">
                ${renderProfilePortrait(character)}
            </div>

            <div class="character-profile-heading">

                <p class="character-profile-category">
                    ${escapeProfileText(character.category)}
                </p>

                <h1>${escapeProfileText(character.name)}</h1>

                <p class="character-profile-subtitle">
                    ${escapeProfileText(character.subtitle || "")}
                </p>

                <div class="character-profile-divider"></div>

                <p class="character-profile-summary">
                    ${escapeProfileText(character.summary || "")}
                </p>

                ${renderProfileDetails(character.details)}

            </div>
        </section>

        <section class="character-profile-section">
            <h2>Background</h2>
            <p>${escapeProfileText(character.background || "Further information will be added.")}</p>
        </section>

        <section class="character-profile-section">
            <h2>Personality</h2>
            <p>${escapeProfileText(character.personality || "Further information will be added.")}</p>
        </section>

        ${character.affiliations?.length ? `
            <section class="character-profile-section">
                <h2>Affiliations</h2>
                ${renderAffiliations(character.affiliations)}
            </section>
        ` : ""}

        <div class="character-profile-note">
            This record contains currently available character information.
            Additional entries may be added as the corresponding publications
            become available.
        </div>

        <a class="character-profile-back" href="index.html">
            ← Return to Character Directory
        </a>
    `;
}

async function initializeCharacterProfile() {
    if (!profileRoot || !characterId) return;

    try {
        const response = await fetch(CHARACTER_DATA_PATH);

        if (!response.ok) {
            throw new Error("Unable to retrieve character records.");
        }

        const characters = await response.json();

        const character = characters.find(item => item.id === characterId);

        if (!character) {
            profileRoot.innerHTML = `
                <section class="book-locked">
                    <h1>Character record not found</h1>
                    <p>This individual is not currently indexed.</p>
                    <a class="button button-primary" href="index.html">
                        Return to Directory
                    </a>
                </section>
            `;
            return;
        }

        renderCharacterProfile(character);

    } catch (error) {
        console.error(error);

        profileRoot.innerHTML = `
            <section class="book-locked">
                <h1>Unable to retrieve character record</h1>
                <p>Please refresh the page or return to the directory.</p>
                <a class="button button-primary" href="index.html">
                    Return to Directory
                </a>
            </section>
        `;
    }
}

initializeCharacterProfile();
