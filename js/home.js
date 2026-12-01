
const homeProgressKey = "starchaser-reading-progress";
const homeCompletedKey = "starchaser-completed-books";

async function getBookData() {
    const response = await fetch("data/books.json");

    if (!response.ok) {
        throw new Error("Unable to load book catalogue.");
    }

    return response.json();
}

function getHomeCompleted() {
    try {
        return JSON.parse(localStorage.getItem(homeCompletedKey)) || [];
    } catch {
        return [];
    }
}

function getHomeProgress() {
    try {
        return JSON.parse(localStorage.getItem(homeProgressKey)) || {};
    } catch {
        return {};
    }
}

function createFeaturedCard(book) {
    const card = document.createElement("a");
    card.className = "featured-card";
    card.href = book.page;

    const cover = document.createElement("div");
    cover.className = "book-cover";

    if (book.cover) {
        const image = document.createElement("img");
        image.src = book.cover;
        image.alt = `${book.title} cover`;
        cover.appendChild(image);
    } else {
        const placeholder = document.createElement("span");
        placeholder.className = "cover-placeholder";
        placeholder.textContent = "✦";
        cover.appendChild(placeholder);
    }

    const category = document.createElement("p");
    category.className = "book-category";
    category.textContent = book.category;

    const title = document.createElement("h3");
    title.textContent = book.title;

    const description = document.createElement("p");
    description.textContent = book.synopsis;

    card.append(cover, category, title, description);

    return card;
}

function renderFeaturedBooks(books) {
    const container = document.getElementById("featuredBooks");
    container.innerHTML = "";

    const featured = books.filter(book => book.featured);

    featured.forEach(book => {
        container.appendChild(createFeaturedCard(book));
    });
}

function renderContinueReading(books) {
    const container = document.getElementById("continueReading");

    const completed = getHomeCompleted();
    const progress = getHomeProgress();

    const availableBooks = books.filter(book => !book.lockedUntilAllComplete);

    const nextBook = availableBooks.find(book => !completed.includes(book.id));

    if (!nextBook) {
        container.innerHTML = `
            <div class="continue-placeholder">
                <span class="continue-symbol">✧</span>
                <div>
                    <h3>You've completed the collection.</h3>
                    <p>All currently available books have been marked as finished.</p>
                </div>
                <a href="books/index.html" class="button button-outline">
                    Browse the catalogue
                </a>
            </div>
        `;
        return;
    }

    const savedProgress = progress[nextBook.id];
    const hasStarted = savedProgress !== undefined;

    const chapterNumber = hasStarted
        ? Number(savedProgress.chapter || 0) + 1
        : 1;

    container.innerHTML = `
        <div class="continue-active">
            <div class="continue-cover">✦</div>

            <div>
                <p class="continue-meta">
                    ${hasStarted ? "YOUR READING PROGRESS" : "SUGGESTED NEXT BOOK"}
                </p>

                <h3>${nextBook.title}</h3>

                <p>
                    ${hasStarted
                        ? `Last opened at chapter ${chapterNumber}.`
                        : "Begin the next book in the suggested reading order."}
                </p>
            </div>

            <div class="continue-actions">
                <a href="${nextBook.page}" class="button">
                    ${hasStarted ? "Continue" : "View book"} →
                </a>
                <a href="books/index.html" class="text-link">
                    View catalogue
                </a>
            </div>
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", async () => {
    try {
        const books = await getBookData();

        renderFeaturedBooks(books);
        renderContinueReading(books);

    } catch (error) {
        console.error(error);

        document.getElementById("featuredBooks").innerHTML =
            '<p class="empty-state">Publications could not be loaded.</p>';

        document.getElementById("continueReading").innerHTML =
            '<p class="empty-state">Reading information could not be loaded.</p>';
    }
});
