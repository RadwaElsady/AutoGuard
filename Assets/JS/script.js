
// ======================================
// AUTOGUARD - HOME PAGE JAVASCRIPT
// LANGUAGE + PROTECTED NAVIGATION
// ======================================

// ======================================
// LANGUAGE ELEMENTS
// ======================================

const languageButton =
    document.getElementById("languageToggle");

const languageLabel =
    document.getElementById("languageLabel");

let currentLanguage = "en";

// ======================================
// LANGUAGE TRANSLATION
// ======================================

function changeLanguage(language) {

    currentLanguage = language;

    document.documentElement.lang = language;

    document.documentElement.dir =
        language === "ar" ? "rtl" : "ltr";

    document.querySelectorAll(
        "[data-en][data-ar]"
    ).forEach(function(element) {

        element.textContent =
            element.getAttribute(
                "data-" + language
            );

    });

    document.querySelectorAll(
        "[data-placeholder-en][data-placeholder-ar]"
    ).forEach(function(element) {

        element.placeholder =
            element.getAttribute(
                "data-placeholder-" + language
            );

    });

    if (languageLabel) {

        languageLabel.textContent =
            language === "ar" ? "EN" : "AR";

    }

}

// ======================================
// LANGUAGE BUTTON
// ======================================

if (languageButton) {

    languageButton.addEventListener(
        "click",
        function() {

            const nextLanguage =
                currentLanguage === "en"
                    ? "ar"
                    : "en";

            changeLanguage(nextLanguage);

        }
    );

}

// ======================================
// PROTECTED SERVICE LINKS
// ======================================

// ALL SERVICES MUST GO THROUGH PHP.
// PHP CHECKS IF THE OWNER IS LOGGED IN.
//
// NOT LOGGED IN -> LOGIN PAGE
// LOGGED IN     -> REQUESTED SERVICE

const protectedPages = {

    "vehicles.html": "vehicles.php",

    "diagnosis.html": "diagnosis.php",

    "maintenance.html": "maintenance.php",

    "safety.html": "safety.php",

    "workshops.html": "workshops.php"

};

// UPDATE ALL SERVICE LINKS ON HOME PAGE

document.querySelectorAll("a[href]").forEach(
    function(link) {

        const originalHref =
            link.getAttribute("href");

        if (
            Object.prototype.hasOwnProperty.call(
                protectedPages,
                originalHref
            )
        ) {

            link.setAttribute(
                "href",
                protectedPages[originalHref]
            );

        }

    }
);

// ======================================
// MOBILE NAVBAR
// ======================================

const navLinks = document.querySelectorAll(
    "#navbarContent .nav-link"
);

navLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        const navbarMenu =
            document.getElementById("navbarContent");

        if (
            navbarMenu &&
            navbarMenu.classList.contains("show") &&
            typeof bootstrap !== "undefined"
        ) {

            const menu =
                bootstrap.Collapse.getOrCreateInstance(
                    navbarMenu
                );

            menu.hide();

        }

    });

});

// ======================================
// INITIAL LANGUAGE
// ======================================

changeLanguage("en");
