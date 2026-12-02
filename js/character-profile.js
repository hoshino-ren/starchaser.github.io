/* Data-driven character profiles. Completion IDs match reader/reader.js. */
const CHARACTER_DATA_URL = "../data/character-profiles.json";
const COMPLETION_STORAGE_KEY = "starchaser-completed-books";
const $ = id => document.getElementById(id);
const el = {
    name: $("character-name"), subtitle: $("character-subtitle"), tags: $("character-tags"),
    breadcrumb: $("breadcrumb-name"), kicker: $("profile-kicker"), portrait: $("portrait"),
    portraitInitial: $("portrait-initial"), portraitCaption: $("portrait-caption"),
    tabs: $("period-tabs"), description: $("period-description"),
    information: $("information-groups"), article: $("profile-article")
};
function completedBooks() {
    try { const value = JSON.parse(localStorage.getItem(COMPLETION_STORAGE_KEY)); return Array.isArray(value) ? value : []; }
    catch { return []; }
}
function unlocked(requirements, completed) {
    return !Array.isArray(requirements) || requirements.length === 0 || requirements.every(id => completed.includes(id));
}
function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined && text !== null) item.textContent = text;
    return item;
}
function renderTags(tags = []) {
    el.tags.replaceChildren();
    tags.forEach(tag => el.tags.appendChild(node("span", "meta-chip", tag)));
}
function renderPortrait(character) {
    el.portrait.style.backgroundImage = "";
    el.portrait.classList.remove("has-portrait");
    el.portraitInitial.hidden = false;
    el.portraitCaption.hidden = false;
    if (character.portrait) {
        const image = new Image();
        image.onload = () => {
            el.portrait.style.backgroundImage = `url("${character.portrait.replace(/["\\]/g, "")}")`;
            el.portrait.classList.add("has-portrait");
            el.portraitInitial.hidden = true;
            el.portraitCaption.hidden = true;
        };
        image.src = new URL(`../${character.portrait.replace(/^\/+/, "")}`, window.location.href).href;
    }
    el.portraitInitial.textContent = (character.name || "?").trim().split(/\s+/).slice(0, 2).map(x => x[0]).join("").toUpperCase();
}
function renderInfo(character, period) {
    el.information.replaceChildren();
    const groups = (character.permanentInfo || []).map(group => ({ heading: group.heading, fields: [...(group.fields || [])] }));
    (period.fields || []).forEach(group => {
        let target = groups.find(item => item.heading === group.heading);
        if (!target) { target = { heading: group.heading, fields: [] }; groups.push(target); }
        // Period fields replace permanent fields with the same label, allowing time-dependent values.
        (group.fields || []).forEach(field => {
            target.fields = target.fields.filter(existing => existing.label !== field.label);
            target.fields.push(field);
        });
    });
    groups.forEach(group => {
        const valid = (group.fields || []).filter(field => field.value !== "" && field.value !== null && field.value !== undefined);
        if (!valid.length) return;
        el.information.appendChild(node("div", "info-group-title", group.heading));
        const table = node("table", "info-table");
        const body = document.createElement("tbody");
        valid.forEach(field => {
            const row = document.createElement("tr");
            row.append(node("th", "", field.label), node("td", "", field.value));
            body.appendChild(row);
        });
        table.appendChild(body); el.information.appendChild(table);
    });
}
function renderSection(section, period) {
    const sectionNode = node("section", "article-section");
    sectionNode.appendChild(node("h2", "", section.title));
    const variant = section.usePeriodVariant ? period.articleVariants?.[section.id] : null;
    (variant || section.paragraphs || []).forEach(text => sectionNode.appendChild(node("p", "", text)));
    if (section.facts?.length) {
        const grid = node("div", "appearance-grid");
        section.facts.forEach(fact => {
            const item = node("div", "appearance-item");
            item.append(node("span", "", fact.label), node("strong", "", fact.value)); grid.appendChild(item);
        });
        sectionNode.appendChild(grid);
    }
    (section.items || []).forEach((text, index) => {
        if (index === 0) sectionNode.appendChild(document.createElement("ul"));
        sectionNode.querySelector("ul:last-of-type")?.appendChild(node("li", "", text));
    });
    (section.subsections || []).forEach(sub => {
        sectionNode.appendChild(node("h3", "", sub.title));
        (sub.paragraphs || []).forEach(text => sectionNode.appendChild(node("p", "", text)));
        if (sub.items?.length) {
            const list = document.createElement("ul"); sub.items.forEach(text => list.appendChild(node("li", "", text)));
            sectionNode.appendChild(list);
        }
    });
    return sectionNode;
}
function renderArticle(character, period) {
    el.article.replaceChildren();
    const completed = completedBooks();
    (character.sections || []).forEach(section => {
        if (unlocked(section.unlockAfter, completed)) el.article.appendChild(renderSection(section, period));
    });
}
function renderPeriod(character, period, availablePeriods) {
    el.tabs.replaceChildren();
    availablePeriods.forEach(item => {
        const button = node("button", "period-tab", item.label);
        button.type = "button"; button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", String(item.id === period.id));
        button.addEventListener("click", () => renderPeriod(character, item, availablePeriods));
        el.tabs.appendChild(button);
    });
    el.description.textContent = period.description || "";
    renderInfo(character, period); renderArticle(character, period);
}
function profileError(message) {
    el.name.textContent = "Profile unavailable"; el.subtitle.textContent = message;
    el.article.replaceChildren(node("p", "profile-error", message));
    el.tabs.replaceChildren(); el.information.replaceChildren();
}
async function initializeProfile() {
    const id = new URLSearchParams(location.search).get("id");
    if (!id) return profileError("No character was specified.");
    try {
        const response = await fetch(CHARACTER_DATA_URL);
        if (!response.ok) throw new Error("Character database could not be loaded.");
        const data = await response.json();
        const character = data.characters?.find(item => item.id === id);
        if (!character) throw new Error("The requested character profile could not be found.");
        const completed = completedBooks();
        const periods = (character.periods || []).filter(period => unlocked(period.unlockAfter, completed));
        if (!periods.length) throw new Error("No profile information is currently available.");
        const firstAppearance = character.firstAppearance ? ` · First appearance: ${character.firstAppearance}` : "";
        document.title = `${character.name} | Starchaser Archives`;
        el.name.textContent = character.name;
        el.subtitle.textContent = `${character.role || "Character"}${firstAppearance}`;
        el.breadcrumb.textContent = character.name.toUpperCase();
        el.kicker.textContent = `CHARACTER PROFILE / ${String(data.characters.indexOf(character) + 1).padStart(3, "0")}`;
        renderTags(character.tags); renderPortrait(character);
        renderPeriod(character, periods[periods.length - 1], periods);
    } catch (error) { console.error(error); profileError(error.message || "An unexpected error occurred."); }
}
initializeProfile();
