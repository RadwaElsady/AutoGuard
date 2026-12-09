
// ======================================
// AUTOGUARD - REGISTER JAVASCRIPT
// CAR OWNER ONLY
// ======================================

// GET HTML ELEMENTS

const registerForm = document.getElementById("registerForm");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const errorMessage = document.getElementById("errorMessage");

const languageToggle = document.getElementById("languageToggle");
const languageLabel = document.getElementById("languageLabel");

// CURRENT LANGUAGE

let currentLanguage = "en";

// TRANSLATE MESSAGES

function translate(english, arabic) {

    if (currentLanguage === "ar") {
        return arabic;
    }

    return english;
}

// SHOW ERROR MESSAGE

function showError(message) {

    errorMessage.textContent = message;
    errorMessage.hidden = false;
}

// HIDE ERROR MESSAGE

function hideError() {

    errorMessage.textContent = "";
    errorMessage.hidden = true;
}

// VALIDATE REGISTRATION FORM

registerForm.addEventListener("submit", function(event) {

    hideError();

    // CHECK FULL NAME

    if (fullName.value.trim() === "") {

        event.preventDefault();

        showError(
            translate(
                "Please enter your full name.",
                "من فضلك اكتب اسمك بالكامل."
            )
        );

        fullName.focus();
        return;
    }

    // CHECK EMAIL

    if (!email.validity.valid) {

        event.preventDefault();

        showError(
            translate(
                "Please enter a valid email address.",
                "من فضلك اكتب بريد إلكتروني صحيح."
            )
        );

        email.focus();
        return;
    }

    // CHECK PASSWORD LENGTH

    if (password.value.length < 8) {

        event.preventDefault();

        showError(
            translate(
                "Password must contain at least 8 characters.",
                "كلمة المرور لازم تكون 8 أحرف على الأقل."
            )
        );

        password.focus();
        return;
    }

    // CHECK CONFIRM PASSWORD

    if (password.value !== confirmPassword.value) {

        event.preventDefault();

        showError(
            translate(
                "Passwords do not match.",
                "كلمتا المرور غير متطابقتين."
            )
        );

        confirmPassword.focus();
        return;
    }

    // VALID DATA:
    // THE FORM WILL BE SENT TO register.php
});

// SHOW ERRORS RETURNED BY PHP

const urlParams = new URLSearchParams(window.location.search);
const error = urlParams.get("error");

function showServerError() {

    if (error === "email") {

        showError(
            translate(
                "This email is already registered.",
                "البريد الإلكتروني ده مسجل بالفعل."
            )
        );

    } else if (error === "invalid") {

        showError(
            translate(
                "Invalid registration details. Please check your information.",
                "بيانات التسجيل غير صحيحة. راجعي البيانات."
            )
        );

    } else if (error === "server") {

        showError(
            translate(
                "Something went wrong. Please try again.",
                "حصلت مشكلة أثناء التسجيل. حاولي تاني."
            )
        );
    }
}

// CHANGE LANGUAGE

languageToggle.addEventListener("click", function() {

    if (currentLanguage === "en") {

        currentLanguage = "ar";

    } else {

        currentLanguage = "en";
    }

    // UPDATE DOCUMENT LANGUAGE

    document.documentElement.lang = currentLanguage;

    if (currentLanguage === "ar") {

        document.documentElement.dir = "rtl";
        languageLabel.textContent = "EN";

    } else {

        document.documentElement.dir = "ltr";
        languageLabel.textContent = "AR";
    }

    // TRANSLATE PAGE TEXT

    const elements = document.querySelectorAll(
        "[data-en][data-ar]"
    );

    elements.forEach(function(element) {

        element.textContent = element.getAttribute(
            "data-" + currentLanguage
        );
    });

    // TRANSLATE SERVER ERROR IF PRESENT

    if (error) {
        showServerError();
    } else {
        hideError();
    }
});

// INITIAL STATE

hideError();
showServerError();
