
// ======================================
// AUTOGUARD - LOGIN JAVASCRIPT
// ======================================

// LANGUAGE

let currentLanguage = "en";

const languageButton =
    document.getElementById("languageToggle");

const languageLabel =
    document.getElementById("languageLabel");


// CHANGE LANGUAGE

function changeLanguage(language) {

    currentLanguage = language;

    document.documentElement.lang = language;

    if (language === "ar") {

        document.documentElement.dir = "rtl";

    } else {

        document.documentElement.dir = "ltr";

    }

    const elements =
        document.querySelectorAll("[data-en][data-ar]");

    elements.forEach(function(element) {

        element.textContent =
            element.getAttribute("data-" + language);

    });

    if (language === "en") {

        languageLabel.textContent = "AR";

    } else {

        languageLabel.textContent = "EN";

    }
}


// LANGUAGE BUTTON

languageButton.addEventListener("click", function() {

    if (currentLanguage === "en") {

        changeLanguage("ar");

    } else {

        changeLanguage("en");

    }

});


// ======================================
// SHOW / HIDE PASSWORD
// ======================================

const passwordInput =
    document.getElementById("password");

const showPasswordButton =
    document.getElementById("showPassword");

const passwordIcon =
    document.getElementById("passwordIcon");


showPasswordButton.addEventListener("click", function() {

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        passwordIcon.className = "bi bi-eye-slash";

        showPasswordButton.setAttribute(
            "aria-label",
            "Hide password"
        );

    } else {

        passwordInput.type = "password";

        passwordIcon.className = "bi bi-eye";

        showPasswordButton.setAttribute(
            "aria-label",
            "Show password"
        );

    }

});


// ======================================
// PHP ERROR MESSAGE
// ======================================

const params = new URLSearchParams(
    window.location.search
);

const errorCode = params.get("error");

const errorMessage =
    document.getElementById("errorMessage");


if (errorCode) {

    errorMessage.hidden = false;

    if (errorCode === "invalid") {

        errorMessage.textContent =
            "Invalid email or password / البريد الإلكتروني أو كلمة المرور غير صحيحة.";

    } else {

        errorMessage.textContent =
            "Login failed / تعذر تسجيل الدخول.";

    }

}


// INITIAL LANGUAGE

changeLanguage("en");
