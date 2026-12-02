
/* --------------------------------
   READER TEST CONFIGURATION
-------------------------------- */

const book = {
    id: "rhealline",
    title: "Rhealline",
    chapters: [
        {
            title: "Chapter One",
            file: "../content/rhealline/chapter-01.md"
        },
        {
            title: "Chapter Two",
            file: "../content/rhealline/chapter-02.md"
        }
    ]
};

const progressKey = "starchaser-reading-progress";
const settingsKey = "starchaser-reader-settings";

let currentChapter = 0;
let hideTimer = null;

const $ = (id) => document.getElementById(id);

const toolbar = $("readerToolbar");
const controls = $("readerControls");
const menu = $("readerMenu");
const chapterPanel = $("chapterPanel");
const appearancePanel = $("appearancePanel");

const chapterContent = $("chapterContent");
const chapterTitle = $("chapterTitle");
const chapterList = $("chapterList");

const panels = [menu, chapterPanel, appearancePanel];

/* --------------------------------
   READING PROGRESS
-------------------------------- */

function getProgress() {
    try {
        return JSON.parse(localStorage.getItem(progressKey)) || {};
    } catch {
        return {};
    }
}

function saveProgress() {
    const progress = getProgress();

    progress[book.id] = {
        chapter: currentChapter,
        scroll: window.scrollY,
        lastRead: new Date().toISOString()
    };

    localStorage.setItem(progressKey, JSON.stringify(progress));
}

function restoreProgress() {
    const progress = getProgress();
    const saved = progress[book.id];

    if (saved && Number.isInteger(saved.chapter)) {
        currentChapter = Math.min(
            Math.max(saved.chapter, 0),
            book.chapters.length - 1
        );

        return saved.scroll || 0;
    }

    return 0;
}

/* --------------------------------
   CHAPTER LOADING
-------------------------------- */

async function loadChapter(index, restoreScroll = false) {
    if (index < 0 || index >= book.chapters.length) return;

    currentChapter = index;

    const chapter = book.chapters[currentChapter];

    $("bookTitle").textContent = book.title;
    chapterTitle.textContent = chapter.title;
    $("chapterIndicator").textContent =
        `Chapter ${index + 1} of ${book.chapters.length}`;

    chapterContent.innerHTML = "<p>Loading chapter...</p>";

    try {
        const response = await fetch(chapter.file);

        if (!response.ok) {
            throw new Error("Chapter file could not be loaded.");
        }

        const markdown = await response.text();

        if (window.marked) {
            chapterContent.innerHTML = marked.parse(markdown);
        } else {
            chapterContent.textContent = markdown;
        }

    } catch (error) {
        chapterContent.innerHTML = `
            <p>Unable to load this chapter.</p>
            <p>Check that the Markdown file exists at:</p>
            <p><code>${chapter.file}</code></p>
        `;

        console.error(error);
    }

    updateNavigation();
    renderChapterList();
    renderCompletionButton();

    window.scrollTo({
        top: restoreScroll,
        behavior: "instant"
    });

    saveProgress();
}

function updateNavigation() {
    $("previousChapter").disabled = currentChapter === 0;

    $("nextChapter").disabled =
        currentChapter === book.chapters.length - 1;

    const progress = ((currentChapter + 1) / book.chapters.length) * 100;

    $("progressBar").style.width = `${progress}%`;

    $("progressText").textContent =
        `Chapter ${currentChapter + 1} of ${book.chapters.length}`;
}

function renderChapterList() {
    chapterList.innerHTML = "";

    book.chapters.forEach((chapter, index) => {
        const button = document.createElement("button");

        button.textContent = `${String(index + 1).padStart(2, "0")} — ${chapter.title}`;

        if (index === currentChapter) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            closePanels();
            loadChapter(index);
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        chapterList.appendChild(button);
    });
}

/* --------------------------------
   BOOK COMPLETION
-------------------------------- */

function getCompletedBooks() {
    try {
        return JSON.parse(localStorage.getItem("starchaser-completed-books")) || [];
    } catch {
        return [];
    }
}

function renderCompletionButton() {
    const end = $("chapterEnd");
    end.innerHTML = "";

    const completed = getCompletedBooks().includes(book.id);
    const isLastChapter = currentChapter === book.chapters.length - 1;

    if (!isLastChapter) return;

    if (completed) {
        const message = document.createElement("p");
        message.className = "completion-message";
        message.textContent = "You have marked this book as finished.";

        const undo = document.createElement("button");
        undo.className = "reset-button";
        undo.textContent = "Undo completion";

        undo.addEventListener("click", () => {
            const updated = getCompletedBooks().filter(id => id !== book.id);
            localStorage.setItem(
                "starchaser-completed-books",
                JSON.stringify(updated)
            );

            renderCompletionButton();
        });

        end.append(message, undo);
        return;
    }

    const button = document.createElement("button");
    button.className = "completion-button";
    button.textContent = "Mark book as finished";

    button.addEventListener("click", () => {
        const completedBooks = getCompletedBooks();

        if (!completedBooks.includes(book.id)) {
            completedBooks.push(book.id);
        }

        localStorage.setItem(
            "starchaser-completed-books",
            JSON.stringify(completedBooks)
        );

        renderCompletionButton();
    });

    end.appendChild(button);
}

/* --------------------------------
   READER APPEARANCE
-------------------------------- */

const defaultSettings = {
    fontFamily: "serif",
    fontSize: 19,
    lineSpacing: "1.8",
    readingWidth: "760px",
    theme: "light"
};

function getSettings() {
    try {
        return {
            ...defaultSettings,
            ...JSON.parse(localStorage.getItem(settingsKey))
        };
    } catch {
        return { ...defaultSettings };
    }
}

function saveSettings(settings) {
    localStorage.setItem(settingsKey, JSON.stringify(settings));
}

function applySettings(settings) {
    document.documentElement.style.setProperty(
        "--reader-font",
        settings.fontFamily === "serif"
            ? 'Georgia, "Times New Roman", serif'
            : 'Arial, Helvetica, sans-serif'
    );

    document.documentElement.style.setProperty(
        "--reader-size",
        `${settings.fontSize}px`
    );

    document.documentElement.style.setProperty(
        "--reader-spacing",
        settings.lineSpacing
    );

    document.documentElement.style.setProperty(
        "--reader-width",
        settings.readingWidth
    );

    document.body.classList.toggle(
        "dark-theme",
        settings.theme === "dark"
    );

    $("fontFamily").value = settings.fontFamily;
    $("fontSize").value = settings.fontSize;
    $("fontSizeValue").textContent = `${settings.fontSize}px`;
    $("lineSpacing").value = settings.lineSpacing;
    $("readingWidth").value = settings.readingWidth;
    $("readerTheme").value = settings.theme;
}

function updateSettings() {
    const settings = {
        fontFamily: $("fontFamily").value,
        fontSize: Number($("fontSize").value),
        lineSpacing: $("lineSpacing").value,
        readingWidth: $("readingWidth").value,
        theme: $("readerTheme").value
    };

    $("fontSizeValue").textContent = `${settings.fontSize}px`;

    applySettings(settings);
    saveSettings(settings);
}

[
    "fontFamily",
    "fontSize",
    "lineSpacing",
    "readingWidth",
    "readerTheme"
].forEach(id => {
    $(id).addEventListener("input", updateSettings);
    $(id).addEventListener("change", updateSettings);
});

$("resetAppearance").addEventListener("click", () => {
    applySettings(defaultSettings);
    saveSettings(defaultSettings);
});

/* --------------------------------
   MENU AND PANELS
-------------------------------- */

function closePanels() {
    panels.forEach(panel => panel.hidden = true);
    scheduleHide();
}

function openPanel(panel) {
    panels.forEach(item => item.hidden = true);

    panel.hidden = false;
    showControls(false);
}

$("menuToggle").addEventListener("click", () => {
    if (!menu.hidden) {
        closePanels();
    } else {
        openPanel(menu);
    }
});

$("chapterIndexButton").addEventListener("click", () => {
    openPanel(chapterPanel);
});

$("appearanceButton").addEventListener("click", () => {
    openPanel(appearancePanel);
});

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        $(button.dataset.close).hidden = true;
        scheduleHide();
    });
});

$("bookInfoButton").addEventListener("click", () => {
    window.location.href = "../books/rhealline.html";
});

$("exitReaderButton").addEventListener("click", () => {
    saveProgress();
    window.location.href = "../books/rhealline.html";
});

$("feedbackButton").addEventListener("click", () => {
    alert("Your Feedback / Questions form link will be added here.");
});

/* --------------------------------
   CHAPTER NAVIGATION
-------------------------------- */

$("previousChapter").addEventListener("click", () => {
    if (currentChapter > 0) {
        loadChapter(currentChapter - 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
});

$("nextChapter").addEventListener("click", () => {
    if (currentChapter < book.chapters.length - 1) {
        loadChapter(currentChapter + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
});

/* --------------------------------
   AUTO-HIDING CONTROLS
-------------------------------- */


/* --------------------------------
   AUTO-HIDING CONTROLS
-------------------------------- */

function showControls(startTimer = true) {
    document.body.classList.remove("controls-hidden");

    clearTimeout(hideTimer);

    if (startTimer) {
        scheduleHide();
    }
}

function scheduleHide() {
    clearTimeout(hideTimer);

    if (panels.some(panel => !panel.hidden)) return;

    hideTimer = setTimeout(() => {
        document.body.classList.add("controls-hidden");
    }, 3000);
}

/* MOUSE AND PEN INTERACTION */

document.addEventListener("pointermove", event => {
    if (event.pointerType !== "touch") {
        showControls();
    }
});

document.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch") {
        showControls();
    }
});

/* TOUCH GESTURE DETECTION */

let touchStartX = 0;
let touchStartY = 0;
let touchStartTime = 0;
let touchMoved = false;

const TAP_MOVEMENT_THRESHOLD = 12;
const TAP_TIME_THRESHOLD = 350;

document.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) {
        touchMoved = true;
        return;
    }

    const touch = event.touches[0];

    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchStartTime = Date.now();
    touchMoved = false;
}, { passive: true });

document.addEventListener("touchmove", event => {
    if (event.touches.length !== 1) {
        touchMoved = true;
        return;
    }

    const touch = event.touches[0];

    const deltaX = Math.abs(touch.clientX - touchStartX);
    const deltaY = Math.abs(touch.clientY - touchStartY);

    if (
        deltaX > TAP_MOVEMENT_THRESHOLD ||
        deltaY > TAP_MOVEMENT_THRESHOLD
    ) {
        touchMoved = true;
    }
}, { passive: true });


document.addEventListener("touchend", event => {
    if (touchMoved || !event.changedTouches.length) return;

    const elapsed = Date.now() - touchStartTime;

    if (elapsed > TAP_TIME_THRESHOLD) return;

    // Don't toggle the interface when interacting with its buttons or panels.
    if (event.target.closest(
        "#readerToolbar, #readerControls, #readerMenu, #chapterPanel, #appearancePanel"
    )) {
        return;
    }

    if (document.body.classList.contains("controls-hidden")) {
        showControls();
    } else {
        clearTimeout(hideTimer);

        panels.forEach(panel => panel.hidden = true);

        document.body.classList.add("controls-hidden");
    }
}, { passive: true });


document.addEventListener("touchcancel", () => {
    touchMoved = true;
}, { passive: true });

/* KEYBOARD INTERACTION */

document.addEventListener("keydown", event => {
    showControls();

    if (event.key === "Escape") {
        closePanels();
    }

    if (
        event.key === "ArrowLeft" &&
        !event.target.matches("input, select, textarea")
    ) {
        if (currentChapter > 0) {
            loadChapter(currentChapter - 1);
        }
    }

    if (
        event.key === "ArrowRight" &&
        !event.target.matches("input, select, textarea")
    ) {
        if (currentChapter < book.chapters.length - 1) {
            loadChapter(currentChapter + 1);
        }
    }
});

/* --------------------------------
   SAVE SCROLL POSITION
-------------------------------- */

let scrollSaveTimer;

window.addEventListener("scroll", () => {
    clearTimeout(scrollSaveTimer);

    scrollSaveTimer = setTimeout(() => {
        saveProgress();
    }, 300);
});

window.addEventListener("beforeunload", saveProgress);

/* --------------------------------
   INITIALIZE READER
-------------------------------- */

const savedScroll = restoreProgress();

applySettings(getSettings());

loadChapter(currentChapter, savedScroll);

showControls();
