
/* =================================
   STARCHASER ARCHIVES
   BOOK CATALOGUE
================================= */

const BOOK_PROGRESS_KEY = "starchaser-reading-progress";
const BOOK_COMPLETION_KEY = "starchaser-completed-books";

let catalogueBooks = [];
let activeFilter = "all";

const collectionOrder = [
    "Primary Books",
    "Character Stories",
    "Corporate History"
];

function readLocalArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function getCompletedBookIds() {
    return readLocalArray(BOOK_COMPLETION_KEY);
}

function isFinalBookUnlocked() {
    const completed = getCompletedBookIds();

    const firstEleven = catalogueBooks.filter(
        book => !book.lockedUntilAllComplete
    );

    return firstEleven.every(book => completed.includes(book.id));
}

/* --------------------------------
   LOAD BOOK DATA
-------------------------------- */

async function loadCatalogue() {
    const response = await fetch("../data/books.json");

    if (!response.ok) {
        throw new Error("Unable to load books.json");
    }

    catalogueBooks = await response.json();

    renderStatistics();
    renderReadingOrder();
    renderCollections();
}

/* --------------------------------
   STATISTICS
-------------------------------- */

function renderStatistics() {
    const completed = getCompletedBookIds();

    const availableBooks = catalogueBooks.filter(
        book => !book.lockedUntilAllComplete
    );

    const completedCount = availableBooks.filter(
        book => completed.includes(book.id)
    ).length;

    document.getElementById("availableCount").textContent =
        availableBooks.length;

    document.getElementById("completedCount").textContent =
        completedCount;

    document.getElementById("remainingCount").textContent =
        availableBooks.length - completedCount;
}

/* --------------------------------
   SUGGESTED READING ORDER
-------------------------------- */

function renderReadingOrder() {
    const container = document.getElementById("readingOrderList");
    const completed = getCompletedBookIds();
    const unlocked = isFinalBookUnlocked();

    container.innerHTML = "";

    catalogueBooks
        .slice()
        .sort((a, b) => a.order - b.order)
        .forEach(book => {
            const isLocked = book.lockedUntilAllComplete && !unlocked;
            const isCompleted = completed.includes(book.id);

            const entry = document.createElement(
                isLocked ? "div" : "a"
            );

            entry.className = "order-entry";

            if (isCompleted) entry.classList.add("completed");
            if (isLocked) entry.classList.add("locked");

            if (!isLocked) {
                entry.href = `../${book.page}`;
            }

            const number = document.createElement("span");
            number.className = "order-number";
            number.textContent = String(book.order).padStart(2, "0");

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = isLocked
                ? " "
                : book.title;

            const description = document.createElement("p");
            description.textContent = isLocked
                ? "Complete the first eleven books to reveal this publication."
                : book.category;

            details.append(title, description);

            const status = document.createElement("span");
            status.className = "order-status";
            status.textContent = isLocked
                ? "—"
                : isCompleted
                    ? "✓"
                    : "→";

            entry.append(number, details, status);
            container.appendChild(entry);
        });
}

/* --------------------------------
   BOOK CARDS
-------------------------------- */

function createBookCard(book, completed, unlocked) {
    const isLocked = book.lockedUntilAllComplete && !unlocked;
    const isCompleted = completed.includes(book.id);

    const article = document.createElement("article");

    article.className = "catalogue-book";

    if (isCompleted) article.classList.add("completed");
    if (isLocked) article.classList.add("locked-book");

    const link = document.createElement(isLocked ? "div" : "a");

    link.className = "catalogue-book-link";

    if (!isLocked) {
        link.href = `../${book.page}`;
    }

    const cover = document.createElement("div");
    cover.className = "catalogue-cover";

    if (isLocked) {
        cover.classList.add("locked-cover");
    }

    if (isCompleted) {
        cover.classList.add("completed-cover");
    }

    if (book.cover && !isLocked) {
        const image = document.createElement("img");
        image.src = `../${book.cover}`;
        image.alt = `${book.title} cover`;
        cover.appendChild(image);
    } else {
        const placeholder = document.createElement("span");
        placeholder.className = "catalogue-cover-placeholder";
        placeholder.textContent = isLocked ? "?" : "✦";
        cover.appendChild(placeholder);
    }

    link.appendChild(cover);

    const category = document.createElement("span");
    category.className = "book-category-label";
    category.textContent = isLocked
        ? " "
        : book.category.toUpperCase();

    const title = document.createElement("h4");
    title.textContent = isLocked
        ? " "
        : book.title;

    const description = document.createElement("p");

    if (isLocked) {
        description.textContent =
            "Complete all eleven other books to reveal this publication.";
    } else {
        description.textContent = book.synopsis;
    }

    article.append(link, category, title, description);

    if (isCompleted && !isLocked) {
        const completion = document.createElement("span");
        completion.className = "book-completion-label";
        completion.textContent = "✓ Completed";
        article.appendChild(completion);
    }

    return article;
}

/* --------------------------------
   COLLECTION GROUPS AND FILTERS
-------------------------------- */

function renderCollections() {
    const container = document.getElementById("bookCollections");

    const completed = getCompletedBookIds();
    const unlocked = isFinalBookUnlocked();

    container.innerHTML = "";

    collectionOrder.forEach(category => {
        const groupBooks = catalogueBooks.filter(
            book => book.category === category
        );

        const visibleBooks = groupBooks.filter(book => {
            const isLocked = book.lockedUntilAllComplete && !unlocked;

            // The reserved publication remains visible regardless of filter.
            if (isLocked) return true;

            const isCompleted = completed.includes(book.id);

            if (activeFilter === "read") return isCompleted;
            if (activeFilter === "unread") return !isCompleted;

            return true;
        });

        if (visibleBooks.length === 0) return;

        const group = document.createElement("section");
        group.className = "collection-group";

        const heading = document.createElement("div");
        heading.className = "collection-heading";

        const title = document.createElement("h3");
        title.textContent = category;

        const count = document.createElement("span");
        count.textContent = `${visibleBooks.length} PUBLICATION${visibleBooks.length === 1 ? "" : "S"}`;

        heading.append(title, count);

        const grid = document.createElement("div");
        grid.className = "book-grid";

        visibleBooks
            .sort((a, b) => a.order - b.order)
            .forEach(book => {
                grid.appendChild(
                    createBookCard(book, completed, unlocked)
                );
            });

        group.append(heading, grid);
        container.appendChild(group);
    });

    if (container.children.length === 0) {
        const empty = document.createElement("div");
        empty.className = "filter-empty";
        empty.textContent = activeFilter === "read"
            ? "You haven't completed any books yet."
            : "There are no unread books in this collection.";

        container.appendChild(empty);
    }
}

/* --------------------------------
   FILTER BUTTONS
-------------------------------- */

document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;

        document.querySelectorAll(".filter-button").forEach(item => {
            item.classList.toggle("active", item === button);
        });

        renderCollections();
    });
});

/* --------------------------------
   INITIALIZE
-------------------------------- */

document.addEventListener("DOMContentLoaded", async () => {
    try {
        await loadCatalogue();
    } catch (error) {
        console.error(error);

        document.getElementById("bookCollections").innerHTML =
            '<div class="empty-state">The catalogue could not be loaded.</div>';

        document.getElementById("readingOrderList").innerHTML =
            '<div class="empty-state">The reading order could not be loaded.</div>';
    }
});
