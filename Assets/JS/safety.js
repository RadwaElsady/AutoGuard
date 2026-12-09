
// ==========================================
// AUTOGUARD - SAFETY GUIDES JAVASCRIPT
// DATA FROM MYSQL THROUGH PHP API
// ==========================================

const safetyAPI = "API/safety.php";

// HTML ELEMENTS

const languageToggle =
    document.getElementById("languageToggle");

const languageLabel =
    document.getElementById("languageLabel");

const guideCards =
    document.querySelectorAll(".guide-card");

const guideResult =
    document.getElementById("guideResult");

const guideTitle =
    document.getElementById("guideTitle");

const guideWarning =
    document.getElementById("guideWarning");

const guideSteps =
    document.getElementById("guideSteps");

const closeGuideButton =
    document.getElementById("closeGuide");

// VARIABLES

let currentLanguage = "en";
let guides = [];
let selectedGuideKey = "";

// ==========================================
// TRANSLATION
// ==========================================

function translate(en, ar) {
    return currentLanguage === "ar" ? ar : en;
}

function localized(guide, field) {
    return guide[field + "_" + currentLanguage] ||
           guide[field + "_en"] ||
           "";
}

// ==========================================
// MESSAGE HELPERS
// ==========================================

function showGuideMessage(message) {
    guideTitle.textContent = message;
    guideWarning.textContent = "";
    guideSteps.replaceChildren();

    guideResult.hidden = false;
}

function setGuideButtonsDisabled(disabled) {
    guideCards.forEach(function(card) {
        card.disabled = disabled;
    });
}

// ==========================================
// LOAD GUIDES FROM MYSQL
// ==========================================

async function loadSafetyGuides() {
    setGuideButtonsDisabled(true);

    try {
        const response = await fetch(safetyAPI);

        if (response.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Unable to load safety guides."
            );
        }

        guides = Array.isArray(data.guides)
            ? data.guides
            : [];

        setGuideButtonsDisabled(false);

        // OPEN GUIDE FROM DIAGNOSIS LINK

        const params = new URLSearchParams(
            window.location.search
        );

        const requestedGuide = params.get("guide");

        if (requestedGuide) {
            openGuide(requestedGuide);
        }

    } catch (error) {
        guides = [];

        showGuideMessage(
            translate(
                "Safety guides could not be loaded. If you are in immediate danger, contact emergency services.",
                "تعذر تحميل إرشادات السلامة. لو فيه خطر فوري، اتصل بالطوارئ."
            )
        );
    }
}

// ==========================================
// FIND GUIDE BY KEY
// ==========================================

function findGuide(key) {
    return guides.find(function(guide) {
        return guide.guide_key === key;
    });
}

// ==========================================
// DISPLAY SELECTED GUIDE
// ==========================================

function displayGuide(guide) {
    guideTitle.textContent = localized(
        guide,
        "title"
    );

    guideWarning.textContent = localized(
        guide,
        "warning"
    );

    guideSteps.replaceChildren();

    const steps = guide[
        "steps_" + currentLanguage
    ];

    const englishSteps = guide.steps_en;

    const selectedSteps = Array.isArray(steps)
        ? steps
        : (
            Array.isArray(englishSteps)
                ? englishSteps
                : []
        );

    selectedSteps.forEach(function(step) {
        const item = document.createElement("li");

        item.textContent = step;

        guideSteps.appendChild(item);
    });

    guideResult.hidden = false;
}

// ==========================================
// OPEN GUIDE
// ==========================================

function openGuide(key) {
    const guide = findGuide(key);

    if (!guide) {
        selectedGuideKey = "";

        showGuideMessage(
            translate(
                "This safety guide is not available.",
                "دليل السلامة ده غير متاح."
            )
        );

        return;
    }

    selectedGuideKey = key;

    guideCards.forEach(function(card) {
        const active = card.dataset.guide === key;

        card.classList.toggle("active", active);

        card.setAttribute(
            "aria-pressed",
            String(active)
        );
    });

    displayGuide(guide);

    guideResult.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// GUIDE CARD BUTTONS
// ==========================================

guideCards.forEach(function(card) {
    card.addEventListener("click", function() {
        openGuide(card.dataset.guide);
    });
});

// ==========================================
// CLOSE GUIDE
// ==========================================

closeGuideButton.addEventListener(
    "click",
    function() {
        selectedGuideKey = "";

        guideResult.hidden = true;

        guideCards.forEach(function(card) {
            card.classList.remove("active");

            card.setAttribute(
                "aria-pressed",
                "false"
            );
        });
    }
);

// ==========================================
// CHANGE LANGUAGE
// ==========================================

languageToggle.addEventListener(
    "click",
    function() {
        currentLanguage =
            currentLanguage === "en"
                ? "ar"
                : "en";

        document.documentElement.lang =
            currentLanguage;

        document.documentElement.dir =
            currentLanguage === "ar"
                ? "rtl"
                : "ltr";

        languageLabel.textContent =
            currentLanguage === "ar"
                ? "EN"
                : "AR";

        // TRANSLATE STATIC HTML

        document.querySelectorAll(
            "[data-en][data-ar]"
        ).forEach(function(element) {
            element.textContent =
                element.getAttribute(
                    "data-" + currentLanguage
                );
        });

        // TRANSLATE SELECTED GUIDE

        if (selectedGuideKey !== "") {
            const selectedGuide = findGuide(
                selectedGuideKey
            );

            if (selectedGuide) {
                displayGuide(selectedGuide);
            }
        }
    }
);

// ==========================================
// INITIAL LOAD
// ==========================================

loadSafetyGuides();
