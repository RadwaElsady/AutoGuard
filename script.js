
// Get language buttons
const languageButtons =
    document.querySelectorAll(".language-btn");

// Change language function
function changeLanguage(language) {

    const elements =
        document.querySelectorAll("[data-en][data-ar]");

    elements.forEach(function(element) {

        const translation =
            element.getAttribute("data-" + language);

        element.textContent = translation;

    });

    // Page language and direction
    document.documentElement.lang = language;

    if (language === "ar") {
        document.documentElement.dir = "rtl";
    } else {
        document.documentElement.dir = "ltr";
    }

    // Active button
    languageButtons.forEach(function(button) {

        if (button.getAttribute("data-lang") === language) {
            button.classList.add("active");
        } else {
            button.classList.remove("active");
        }

    });
}

// Button events
languageButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const language = button.getAttribute("data-lang");

        changeLanguage(language);

    });
});

// Default language
changeLanguage("en");
