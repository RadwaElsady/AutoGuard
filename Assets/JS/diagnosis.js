
// ==========================================
// AUTOGUARD - GUIDED DIAGNOSIS
// ARABIC / ENGLISH SUPPORT
// ==========================================

const vehiclesAPI = "API/vehicles.php";
const diagnosisAPI = "API/diagnosis.php";

// ELEMENTS

const diagnosisForm = document.getElementById("diagnosisForm");
const diagnosisVehicle = document.getElementById("diagnosisVehicle");
const symptom = document.getElementById("symptom");
const detail = document.getElementById("detail");

const vehicleMessage = document.getElementById("vehicleMessage");
const diagnosisMessage = document.getElementById("diagnosisMessage");
const analyzeButton = document.getElementById("analyzeButton");

const resultSection = document.getElementById("resultSection");
const resultSafety = document.getElementById("resultSafety");
const warningText = document.getElementById("warningText");
const safetyLink = document.getElementById("safetyLink");

const resultTitle = document.getElementById("resultTitle");
const causeText = document.getElementById("causeText");
const reasonText = document.getElementById("reasonText");
const actionText = document.getElementById("actionText");

const saveDiagnosisButton =
    document.getElementById("saveDiagnosisButton");

const saveMessage = document.getElementById("saveMessage");
const resetButton = document.getElementById("resetButton");

const languageToggle = document.getElementById("languageToggle");
const languageLabel = document.getElementById("languageLabel");

// STATE

let currentLanguage = "en";
let csrfToken = "";
let lastResult = null;
let analysisToken = "";
let analyzedVehicleId = "";
let isAnalyzing = false;
let isSaving = false;
let unknownResult = false;
let vehicles = [];

// ==========================================
// GUIDED QUESTIONS
// ==========================================

const questions = {

    start: [
        {
            code: "battery",
            en: "Rapid clicking and weak dashboard lights",
            ar: "تكتكة سريعة ونور التابلوه ضعيف"
        },
        {
            code: "starter",
            en: "One click and engine does not crank",
            ar: "تكة واحدة والمحرك مش بيلف"
        }
    ],

    heat: [
        {
            code: "overheating",
            en: "Temperature gauge is very high",
            ar: "مؤشر الحرارة مرتفع جدًا"
        },
        {
            code: "smoke",
            en: "Smoke or burning smell",
            ar: "دخان أو رائحة حريق"
        }
    ],

    brakes: [
        {
            code: "brakes",
            en: "Weak brakes or soft brake pedal",
            ar: "الفرامل ضعيفة أو الدواسة طرية"
        }
    ],

    tire: [
        {
            code: "tire",
            en: "Flat or damaged tire",
            ar: "كاوتش نايم أو تالف"
        }
    ],

    battery: [
        {
            code: "battery",
            en: "Weak battery and difficulty starting",
            ar: "البطارية ضعيفة والعربية صعب تدور"
        },
        {
            code: "charging",
            en: "Battery warning while engine is running",
            ar: "لمبة البطارية منورة والمحرك شغال"
        }
    ],

    noise: [
        {
            code: "noise",
            en: "Unusual knocking or rattling",
            ar: "صوت خبط أو طقطقة غير طبيعي"
        }
    ]
};

// ==========================================
// HELPERS
// ==========================================

function tr(en, ar) {
    return currentLanguage === "ar" ? ar : en;
}

function localized(object, field) {
    if (!object) return "";

    return object[field + "_" + currentLanguage] ||
           object[field + "_en"] ||
           "";
}

function setMessage(element, message) {
    element.textContent = message;
}

function addOption(select, value, label) {
    const option = document.createElement("option");

    option.value = value;
    option.textContent = label;

    select.appendChild(option);
}

async function readJSON(response) {

    if (response.status === 401) {
        window.location.href = "login.html";
        throw new Error("Please log in again.");
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Request failed.");
    }

    return data;
}

// ==========================================
// TRANSLATE THE WHOLE PAGE
// ==========================================

function translatePage(language) {

    currentLanguage = language;

    // SET PAGE LANGUAGE AND DIRECTION

    document.documentElement.setAttribute(
        "lang",
        language
    );

    document.documentElement.setAttribute(
        "dir",
        language === "ar" ? "rtl" : "ltr"
    );

    document.body.classList.toggle(
        "arabic-mode",
        language === "ar"
    );

    // TRANSLATE ALL STATIC ELEMENTS

    document.querySelectorAll(
        "[data-en][data-ar]"
    ).forEach(function(element) {

        element.textContent =
            element.getAttribute(
                "data-" + language
            );
    });

    // TRANSLATE PLACEHOLDERS IF PRESENT

    document.querySelectorAll(
        "[data-placeholder-en][data-placeholder-ar]"
    ).forEach(function(element) {

        element.placeholder =
            element.getAttribute(
                "data-placeholder-" + language
            );
    });

    // LANGUAGE BUTTON

    languageLabel.textContent =
        language === "ar" ? "EN" : "AR";

    // TRANSLATE VEHICLE PLACEHOLDER

    if (diagnosisVehicle.options.length > 0) {
        diagnosisVehicle.options[0].textContent = tr(
            "Choose your vehicle",
            "اختار عربيتك"
        );
    }

    // TRANSLATE GUIDED QUESTIONS

    updateDetails(true);

    // TRANSLATE RESULT

    if (lastResult) {
        displayResult();
    } else if (unknownResult) {
        showUnknownResult();
    }

    // TRANSLATE LOADING / ERROR MESSAGES

    if (vehicles.length === 0 && csrfToken !== "") {
        setMessage(
            vehicleMessage,
            tr(
                "Please add a vehicle first.",
                "ضيف عربية الأول قبل التشخيص."
            )
        );
    }
}

// ==========================================
// LANGUAGE BUTTON
// ==========================================

languageToggle.addEventListener(
    "click",
    function() {

        const nextLanguage =
            currentLanguage === "en" ? "ar" : "en";

        translatePage(nextLanguage);
    }
);

// ==========================================
// LOAD SAVED VEHICLES
// ==========================================

async function loadVehicles() {

    try {

        const response = await fetch(vehiclesAPI);
        const data = await readJSON(response);

        csrfToken = data.csrf_token || "";
        vehicles = data.vehicles || [];

        diagnosisVehicle.replaceChildren();

        addOption(
            diagnosisVehicle,
            "",
            tr("Choose your vehicle", "اختار عربيتك")
        );

        vehicles.forEach(function(vehicle) {

            addOption(
                diagnosisVehicle,
                String(vehicle.id),
                vehicle.make + " " +
                vehicle.model + " (" +
                vehicle.year + ")"
            );
        });

        const params = new URLSearchParams(
            window.location.search
        );

        const vehicleId = params.get("vehicle_id");

        if (
            vehicleId &&
            vehicles.some(function(vehicle) {
                return String(vehicle.id) === vehicleId;
            })
        ) {
            diagnosisVehicle.value = vehicleId;
        }

        setMessage(
            vehicleMessage,
            vehicles.length === 0
                ? tr(
                    "Please add a vehicle first.",
                    "ضيف عربية الأول قبل التشخيص."
                )
                : ""
        );

    } catch (error) {

        setMessage(vehicleMessage, error.message);
    }
}

// ==========================================
// SECOND QUESTION OPTIONS
// ==========================================

function updateDetails(keepSelection = false) {

    const oldValue =
        keepSelection ? detail.value : "";

    detail.replaceChildren();

    addOption(
        detail,
        "",
        tr(
            "Choose what you noticed",
            "اختار العرض اللي لاحظته"
        )
    );

    const choices = questions[symptom.value] || [];

    choices.forEach(function(choice) {

        addOption(
            detail,
            choice.code,
            currentLanguage === "ar"
                ? choice.ar
                : choice.en
        );
    });

    detail.disabled = choices.length === 0;

    if (keepSelection) {
        detail.value = oldValue;
    }
}

// ==========================================
// CLEAR PREVIOUS DIAGNOSIS
// ==========================================

function clearResult() {

    lastResult = null;
    analysisToken = "";
    analyzedVehicleId = "";
    unknownResult = false;

    resultSection.hidden = true;
    resultSafety.hidden = true;
    safetyLink.hidden = true;

    saveDiagnosisButton.disabled = true;
    setMessage(saveMessage, "");
}

// ==========================================
// ANSWER CHANGE EVENTS
// ==========================================

symptom.addEventListener("change", function() {
    updateDetails();
    clearResult();
    setMessage(diagnosisMessage, "");
});

detail.addEventListener("change", function() {
    clearResult();
    setMessage(diagnosisMessage, "");
});

diagnosisVehicle.addEventListener("change", function() {
    clearResult();
    setMessage(vehicleMessage, "");
});

// ==========================================
// UNKNOWN DIAGNOSIS
// ==========================================

function showUnknownResult() {

    unknownResult = true;

    resultTitle.textContent = tr(
        "NO RELIABLE MATCH FOUND",
        "لا توجد نتيجة موثوقة"
    );

    causeText.textContent = tr(
        "The answers do not match an available rule.",
        "الإجابات لا تطابق أي قاعدة تشخيص متاحة."
    );

    reasonText.textContent = tr(
        "The system cannot determine a possible cause.",
        "النظام لا يستطيع تحديد سبب محتمل من القواعد المتاحة."
    );

    actionText.textContent = tr(
        "Consult a qualified mechanic. If there is immediate danger, stop safely.",
        "استشر فني متخصص. ولو فيه خطر فوري، توقف بأمان."
    );

    resultSafety.hidden = true;
    safetyLink.hidden = true;

    saveDiagnosisButton.disabled = true;
    resultSection.hidden = false;
}

// ==========================================
// DISPLAY MATCHED RESULT
// ==========================================

function displayResult() {

    if (!lastResult) return;

    unknownResult = false;

    resultTitle.textContent =
        localized(lastResult, "title");

    causeText.textContent =
        localized(lastResult, "cause");

    reasonText.textContent =
        localized(lastResult, "reason");

    actionText.textContent =
        localized(lastResult, "action");

    if (lastResult.is_dangerous) {

        resultSafety.hidden = false;

        warningText.textContent =
            localized(lastResult, "warning");

        if (lastResult.guide_key) {

            safetyLink.href =
                "safety.php?guide=" +
                encodeURIComponent(lastResult.guide_key);

            safetyLink.hidden = false;

        } else {
            safetyLink.hidden = true;
        }

    } else {

        resultSafety.hidden = true;
        safetyLink.hidden = true;
    }

    saveDiagnosisButton.disabled =
        analysisToken === "";

    resultSection.hidden = false;
}

// ==========================================
// ANALYZE QUESTIONS
// ==========================================

diagnosisForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        if (isAnalyzing || isSaving) return;

        clearResult();

        if (!diagnosisVehicle.value) {

            setMessage(
                vehicleMessage,
                tr(
                    "Select a vehicle first.",
                    "اختار العربية الأول."
                )
            );

            return;
        }

        if (!symptom.value || !detail.value) {

            setMessage(
                diagnosisMessage,
                tr(
                    "Please answer both questions.",
                    "جاوب على السؤالين الأول."
                )
            );

            return;
        }

        const selectedVehicle = diagnosisVehicle.value;
        const selectedGroup = symptom.value;
        const selectedCode = detail.value;

        const formData = new FormData();

        formData.append("action", "analyze");
        formData.append("mode", "guided");
        formData.append("vehicle_id", selectedVehicle);
        formData.append("symptom_group", selectedGroup);
        formData.append("symptom_code", selectedCode);
        formData.append("csrf_token", csrfToken);

        isAnalyzing = true;
        analyzeButton.disabled = true;

        setMessage(
            diagnosisMessage,
            tr(
                "Analyzing symptoms...",
                "جاري تحليل الأعراض..."
            )
        );

        try {

            const response = await fetch(
                diagnosisAPI,
                {
                    method: "POST",
                    body: formData
                }
            );

            const data = await readJSON(response);

            setMessage(diagnosisMessage, "");

            // IGNORE STALE RESULTS

            if (
                diagnosisVehicle.value !== selectedVehicle ||
                symptom.value !== selectedGroup ||
                detail.value !== selectedCode
            ) {
                return;
            }

            if (!data.matched) {

                showUnknownResult();

            } else {

                if (!data.result) {
                    throw new Error(
                        "No diagnosis result returned."
                    );
                }

                lastResult = data.result;
                analysisToken = data.analysis_token || "";
                analyzedVehicleId = selectedVehicle;

                displayResult();
            }

            resultSection.scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {

            setMessage(diagnosisMessage, error.message);

        } finally {

            isAnalyzing = false;
            analyzeButton.disabled = false;
        }
    }
);

// ==========================================
// SAVE DIAGNOSIS
// ==========================================

saveDiagnosisButton.addEventListener(
    "click",
    async function() {

        if (
            !lastResult ||
            !analysisToken ||
            !analyzedVehicleId ||
            isSaving
        ) {
            return;
        }

        isSaving = true;
        saveDiagnosisButton.disabled = true;

        const tokenToSave = analysisToken;
        const vehicleToSave = analyzedVehicleId;

        setMessage(
            saveMessage,
            tr(
                "Saving diagnosis...",
                "جاري حفظ التشخيص..."
            )
        );

        const formData = new FormData();

        formData.append("action", "save");
        formData.append("vehicle_id", vehicleToSave);
        formData.append("analysis_token", tokenToSave);
        formData.append("csrf_token", csrfToken);

        try {

            const response = await fetch(
                diagnosisAPI,
                {
                    method: "POST",
                    body: formData
                }
            );

            const data = await readJSON(response);

            if (!data.success) {
                throw new Error(
                    "Unable to save diagnosis."
                );
            }

            analysisToken = "";

            setMessage(
                saveMessage,
                tr(
                    "Diagnosis saved successfully.",
                    "تم حفظ التشخيص بنجاح."
                )
            );

        } catch (error) {

            setMessage(saveMessage, error.message);

            if (analysisToken === tokenToSave) {
                saveDiagnosisButton.disabled = false;
            }

        } finally {

            isSaving = false;
        }
    }
);

// ==========================================
// RESET
// ==========================================

resetButton.addEventListener(
    "click",
    function() {

        symptom.value = "";
        updateDetails();

        clearResult();

        setMessage(diagnosisMessage, "");

        diagnosisForm.scrollIntoView({
            behavior: "smooth"
        });
    }
);

// ==========================================
// START
// ==========================================

updateDetails();
clearResult();
loadVehicles();
