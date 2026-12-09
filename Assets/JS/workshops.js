
// ==========================================
// AUTOGUARD - WORKSHOPS DIRECTORY
// LOCATION + SERVICE + PHONE
// ==========================================

const workshopsAPI = "API/workshops.php";

const languageToggle =
    document.getElementById("languageToggle");

const languageLabel =
    document.getElementById("languageLabel");

const filterForm =
    document.getElementById("filterForm");

const searchInput =
    document.getElementById("searchInput");

const cityFilter =
    document.getElementById("cityFilter");

const serviceFilter =
    document.getElementById("serviceFilter");

const workshopsList =
    document.getElementById("workshopsList");

const workshopCount =
    document.getElementById("workshopCount");

const emptyState =
    document.getElementById("emptyState");

let currentLanguage = "en";
let workshops = [];
let latestRequest = 0;
let loadError = "";

// ==========================================
// GOVERNORATES
// ==========================================

const governorates = [
    ["cairo", "Cairo", "القاهرة"],
    ["giza", "Giza", "الجيزة"],
    ["alexandria", "Alexandria", "الإسكندرية"],
    ["dakahlia", "Dakahlia", "الدقهلية"],
    ["red_sea", "Red Sea", "البحر الأحمر"],
    ["beheira", "Beheira", "البحيرة"],
    ["fayoum", "Fayoum", "الفيوم"],
    ["gharbia", "Gharbia", "الغربية"],
    ["ismailia", "Ismailia", "الإسماعيلية"],
    ["monufia", "Monufia", "المنوفية"],
    ["minya", "Minya", "المنيا"],
    ["qalyubia", "Qalyubia", "القليوبية"],
    ["new_valley", "New Valley", "الوادي الجديد"],
    ["suez", "Suez", "السويس"],
    ["aswan", "Aswan", "أسوان"],
    ["asyut", "Asyut", "أسيوط"],
    ["beni_suef", "Beni Suef", "بني سويف"],
    ["port_said", "Port Said", "بورسعيد"],
    ["damietta", "Damietta", "دمياط"],
    ["sharqia", "Sharqia", "الشرقية"],
    ["south_sinai", "South Sinai", "جنوب سيناء"],
    ["kafr_el_sheikh", "Kafr El Sheikh", "كفر الشيخ"],
    ["matrouh", "Matrouh", "مطروح"],
    ["luxor", "Luxor", "الأقصر"],
    ["qena", "Qena", "قنا"],
    ["north_sinai", "North Sinai", "شمال سيناء"],
    ["sohag", "Sohag", "سوهاج"]
];

const services = {
    general: ["General Maintenance", "صيانة عامة"],
    brakes: ["Brake Service", "صيانة فرامل"],
    tires: ["Tire Service", "صيانة إطارات"],
    electrical: ["Electrical Service", "كهرباء سيارات"]
};

// ==========================================
// TRANSLATION
// ==========================================

function tr(en, ar) {
    return currentLanguage === "ar" ? ar : en;
}

function localized(item, field) {
    return item[field + "_" + currentLanguage] ||
           item[field + "_en"] ||
           "";
}

function governorateName(code) {
    const item = governorates.find(function(gov) {
        return gov[0] === code;
    });

    if (!item) return code;

    return currentLanguage === "ar"
        ? item[2]
        : item[1];
}

function serviceName(code) {
    const item = services[code];

    if (!item) return code;

    return currentLanguage === "ar"
        ? item[1]
        : item[0];
}

// ==========================================
// SAFE HTML ELEMENTS
// ==========================================

function createElement(tag, className, text = "") {
    const element = document.createElement(tag);

    element.className = className;
    element.textContent = text;

    return element;
}

function addOption(select, value, en, ar) {
    const option = document.createElement("option");

    option.value = value;
    option.textContent = tr(en, ar);

    select.appendChild(option);
}

// ==========================================
// GOVERNORATE OPTIONS
// ==========================================

function buildGovernorates() {
    const previousValue = cityFilter.value || "all";

    cityFilter.replaceChildren();

    addOption(
        cityFilter,
        "all",
        "All governorates",
        "كل المحافظات"
    );

    governorates.forEach(function(gov) {
        addOption(
            cityFilter,
            gov[0],
            gov[1],
            gov[2]
        );
    });

    cityFilter.value = previousValue;
}

// ==========================================
// UPDATE PUBLIC DATA NOTICE
// ==========================================

function updateDirectoryNotice() {
    const notice = document.querySelector(
        ".demo-banner span"
    );

    if (notice) {
        notice.textContent = tr(
            "PUBLIC DIRECTORY SAMPLE: Contact numbers come from publicly listed business information. Confirm the service, phone number and address before visiting. AutoGuard does not verify or book workshops.",
            "عينة من دليل ورش منشور: أرقام التواصل مأخوذة من بيانات أعمال متاحة للعامة. تأكد من الخدمة والرقم والعنوان قبل الزيارة. أوتو جارد لا يتحقق من الورش أو يوفر حجزًا."
        );
    }

    const heroDescription = document.querySelector(
        ".directory-hero p"
    );

    if (heroDescription) {
        heroDescription.textContent = tr(
            "Search publicly listed service centers by Egyptian governorate and service type. Initial data covers five governorates.",
            "ابحث عن مراكز الصيانة المدرجة في الأدلة العامة حسب المحافظة ونوع الخدمة. البيانات الحالية تغطي خمس محافظات."
        );
    }

    const footerLabel = document.querySelector(
        ".site-footer .footer-content span:last-child"
    );

    if (footerLabel) {
        footerLabel.textContent = tr(
            "WORKSHOP CONTACT DIRECTORY",
            "دليل التواصل مع الورش"
        );
    }
}

// ==========================================
// WORKSHOP CARD
// ==========================================

function createWorkshopCard(workshop) {

    const column = createElement(
        "div",
        "col-md-6 col-xl-4"
    );

    const card = createElement(
        "article",
        "workshop-card h-100"
    );

    const top = createElement(
        "div",
        "workshop-top"
    );

    const icon = createElement(
        "i",
        "bi bi-tools"
    );

    const badge = createElement(
        "span",
        "workshop-demo-tag",
        workshop.listing_type === "public"
            ? tr("PUBLIC LISTING", "بيانات منشورة")
            : tr("SAMPLE ONLY", "بيانات تجريبية")
    );

    top.appendChild(icon);
    top.appendChild(badge);

    // NAME

    const name = createElement(
        "h3",
        "",
        localized(workshop, "name")
    );

    // GOVERNORATE

    const location = createElement(
        "p",
        "workshop-location",
        governorateName(workshop.governorate)
    );

    // DESCRIPTION

    const description = createElement(
        "p",
        "workshop-description",
        localized(workshop, "description")
    );

    // SERVICE TYPES

    const serviceCodes =
        workshop.service.split(",");

    const serviceLabels = serviceCodes.map(
        function(code) {
            return serviceName(code.trim());
        }
    );

    const service = createElement(
        "p",
        "workshop-service",
        serviceLabels.join(" / ")
    );

    card.appendChild(top);
    card.appendChild(name);
    card.appendChild(location);
    card.appendChild(description);
    card.appendChild(service);

    // PHONE NUMBER

    const phone = typeof workshop.phone === "string"
        ? workshop.phone.trim()
        : "";

    const cleanPhone = phone.replace(
        /[^+0-9]/g,
        ""
    );

    const phoneContainer = createElement(
        "div",
        "workshop-phone mt-3"
    );

    if (
        cleanPhone !== "" &&
        /^\+?[0-9]{7,15}$/.test(cleanPhone)
    ) {

        const phoneLabel = createElement(
            "p",
            "mb-1",
            tr("PHONE NUMBER", "رقم التليفون")
        );

        const phoneNumber = createElement(
            "strong",
            "d-block mb-3",
            phone
        );

        phoneNumber.dir = "ltr";

        const callButton = createElement(
            "a",
            "btn btn-danger w-100",
            tr("CALL NOW", "اتصل الآن")
        );

        callButton.href = "tel:" + cleanPhone;

        phoneContainer.appendChild(phoneLabel);
        phoneContainer.appendChild(phoneNumber);
        phoneContainer.appendChild(callButton);

    } else {

        phoneContainer.appendChild(
            createElement(
                "p",
                "",
                tr(
                    "Phone number unavailable",
                    "رقم التليفون غير متاح"
                )
            )
        );
    }

    card.appendChild(phoneContainer);

    const note = createElement(
        "p",
        "small mt-3",
        tr(
            "Please confirm availability before visiting.",
            "يرجى التأكد من الخدمة قبل الزيارة."
        )
    );

    card.appendChild(note);

    column.appendChild(card);

    return column;
}

// ==========================================
// DISPLAY RESULTS
// ==========================================

function displayWorkshops() {

    workshopsList.replaceChildren();

    workshops.forEach(function(workshop) {
        workshopsList.appendChild(
            createWorkshopCard(workshop)
        );
    });

    workshopCount.textContent = workshops.length;

    emptyState.hidden = workshops.length > 0;

    const heading = emptyState.querySelector("h3");
    const paragraph = emptyState.querySelector("p");

    if (heading) {
        heading.textContent = tr(
            "NO MATCHING WORKSHOPS",
            "مفيش ورش مطابقة"
        );
    }

    if (paragraph) {
        paragraph.textContent = loadError || tr(
            "No matching listing is available for these filters. Try another service or governorate.",
            "مفيش ورش مسجلة بالاختيارات دي. جرّب نوع صيانة أو محافظة مختلفة."
        );
    }
}

// ==========================================
// FETCH FROM MYSQL
// ==========================================

async function loadWorkshops() {

    const requestId = ++latestRequest;

    const params = new URLSearchParams();

    if (
        cityFilter.value &&
        cityFilter.value !== "all"
    ) {
        params.set(
            "governorate",
            cityFilter.value
        );
    }

    if (
        serviceFilter.value &&
        serviceFilter.value !== "all"
    ) {
        params.set(
            "service",
            serviceFilter.value
        );
    }

    if (searchInput.value.trim() !== "") {
        params.set(
            "search",
            searchInput.value.trim()
        );
    }

    try {

        const response = await fetch(
            workshopsAPI + "?" + params.toString()
        );

        if (response.status === 401) {
            window.location.href = "login.html";
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Unable to load workshops."
            );
        }

        if (requestId !== latestRequest) {
            return;
        }

        loadError = "";

        workshops = Array.isArray(data.workshops)
            ? data.workshops
            : [];

        displayWorkshops();

    } catch (error) {

        if (requestId !== latestRequest) {
            return;
        }

        workshops = [];
        loadError = error.message;

        displayWorkshops();
    }
}

// ==========================================
// LANGUAGE SWITCH
// ==========================================

function changeLanguage(language) {

    currentLanguage = language;

    document.documentElement.lang = language;

    document.documentElement.dir =
        language === "ar" ? "rtl" : "ltr";

    document.querySelectorAll(
        "[data-en][data-ar]"
    ).forEach(function(element) {
        element.textContent =
            element.getAttribute("data-" + language);
    });

    document.querySelectorAll(
        "[data-placeholder-en][data-placeholder-ar]"
    ).forEach(function(element) {
        element.placeholder =
            element.getAttribute(
                "data-placeholder-" + language
            );
    });

    buildGovernorates();

    languageLabel.textContent =
        language === "ar" ? "EN" : "AR";

    updateDirectoryNotice();
    displayWorkshops();
}

// ==========================================
// EVENTS
// ==========================================

cityFilter.addEventListener(
    "change",
    loadWorkshops
);

serviceFilter.addEventListener(
    "change",
    loadWorkshops
);

searchInput.addEventListener(
    "input",
    loadWorkshops
);

filterForm.addEventListener(
    "reset",
    function(event) {

        event.preventDefault();

        searchInput.value = "";
        cityFilter.value = "all";
        serviceFilter.value = "all";

        loadWorkshops();
    }
);

languageToggle.addEventListener(
    "click",
    function() {

        changeLanguage(
            currentLanguage === "en"
                ? "ar"
                : "en"
        );
    }
);

// ==========================================
// INITIALIZE
// ==========================================

changeLanguage("en");
loadWorkshops();
