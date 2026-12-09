
// ==========================================
// AUTOGUARD - VEHICLES + HISTORY
// ==========================================

const vehiclesAPI = "API/vehicles.php";

const vehicleForm = document.getElementById("vehicleForm");
const formSection = document.getElementById("vehicleFormSection");
const showFormButton = document.getElementById("showFormButton");
const closeFormButton = document.getElementById("closeFormButton");

const brand = document.getElementById("brand");
const model = document.getElementById("model");
const year = document.getElementById("year");
const configuration = document.getElementById("configuration");
const plate = document.getElementById("plate");

const editVehicleId = document.getElementById("editVehicleId");
const vehicleFormTitle = document.getElementById("vehicleFormTitle");
const saveVehicleText = document.getElementById("saveVehicleText");
const saveVehicleButton = document.getElementById("saveVehicleButton");

const vehicleList = document.getElementById("vehicleList");
const vehicleCount = document.getElementById("vehicleCount");
const emptyState = document.getElementById("emptyState");

const formMessage = document.getElementById("formMessage");
const garageMessage = document.getElementById("garageMessage");

const languageToggle = document.getElementById("languageToggle");
const languageLabel = document.getElementById("languageLabel");

let vehicles = [];
let csrfToken = "";
let language = "en";
let busy = false;

// ==========================================
// TRANSLATION
// ==========================================

function tr(en, ar) {
    return language === "ar" ? ar : en;
}

// CREATE ELEMENT SAFELY

function element(tag, className = "", value = "") {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = value;
    return node;
}

// ==========================================
// FORM CONTROLS
// ==========================================

function showForm() {
    formSection.hidden = false;
    formSection.style.display = "";

    formSection.scrollIntoView({
        behavior: "smooth"
    });
}

function resetForm() {
    vehicleForm.reset();
    editVehicleId.value = "";
    formMessage.textContent = "";

    vehicleFormTitle.textContent = tr(
        "ADD A VEHICLE",
        "إضافة عربية"
    );

    saveVehicleText.textContent = tr(
        "SAVE VEHICLE",
        "حفظ العربية"
    );
}

function closeForm() {
    resetForm();
    formSection.hidden = true;
    formSection.style.display = "none";
}

showFormButton.addEventListener("click", function() {
    resetForm();
    showForm();
});

closeFormButton.addEventListener("click", closeForm);

// ==========================================
// API RESPONSE
// ==========================================

async function parseResponse(response) {

    if (response.status === 401) {
        window.location.href = "login.html";
        throw new Error("Please login first.");
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error || "Request failed."
        );
    }

    return data;
}

// ==========================================
// LOAD VEHICLES FROM MYSQL
// ==========================================

async function loadVehicles() {

    try {
        const response = await fetch(vehiclesAPI);
        const data = await parseResponse(response);

        csrfToken = data.csrf_token || "";
        vehicles = data.vehicles || [];

        displayVehicles();

    } catch (error) {
        garageMessage.textContent = error.message;
    }
}

// ==========================================
// DISPLAY VEHICLE CARDS
// ==========================================

function displayVehicles() {

    vehicleList.replaceChildren();

    vehicleCount.textContent = vehicles.length;
    emptyState.hidden = vehicles.length > 0;

    vehicles.forEach(function(vehicle) {

        const column = element(
            "div",
            "col-md-6 col-lg-4"
        );

        const card = element(
            "article",
            "vehicle-card h-100 p-4"
        );

        // VEHICLE ICON
        // Stock car photos belong to index.html.

        const icon = element(
            "div",
            "fs-2 mb-2",
            "🚘"
        );

        // VEHICLE NAME

        const title = element(
            "h3",
            "fs-4",
            vehicle.make + " " + vehicle.model
        );

        const details = element(
            "div",
            "vehicle-details"
        );

        // YEAR

        details.appendChild(
            element(
                "p",
                "",
                tr("Year: ", "السنة: ") + vehicle.year
            )
        );

        // CONFIGURATION

        details.appendChild(
            element(
                "p",
                "",
                tr("Configuration: ", "المواصفات: ") +
                vehicle.configuration
            )
        );

        // PLATE

        details.appendChild(
            element(
                "p",
                "",
                tr("Plate: ", "اللوحة: ") +
                (
                    vehicle.plate ||
                    tr("Not added", "غير مضافة")
                )
            )
        );

        // ==================================
        // ACTION BUTTONS
        // ==================================

        const buttons = element(
            "div",
            "d-flex flex-wrap gap-2 mt-3"
        );

        // EDIT

        const editButton = element(
            "button",
            "btn btn-outline-light btn-sm",
            tr("Edit", "تعديل")
        );

        editButton.type = "button";

        editButton.addEventListener("click", function() {
            editVehicle(vehicle);
        });

        // DELETE

        const deleteButton = element(
            "button",
            "btn btn-outline-danger btn-sm",
            tr("Delete", "حذف")
        );

        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteVehicle(vehicle.id);
        });

        // VIEW HISTORY

        const historyLink = element(
            "a",
            "btn btn-danger btn-sm",
            tr("View History", "عرض السجل")
        );

        historyLink.href =
            "history.php?vehicle_id=" +
            encodeURIComponent(vehicle.id);

        // DIAGNOSIS

        const diagnosisLink = element(
            "a",
            "btn btn-outline-light btn-sm",
            tr("Diagnosis", "تشخيص")
        );

        diagnosisLink.href =
            "diagnosis.php?vehicle_id=" +
            encodeURIComponent(vehicle.id);

        // MAINTENANCE

        const maintenanceLink = element(
            "a",
            "btn btn-outline-light btn-sm",
            tr("Maintenance", "صيانة")
        );

        maintenanceLink.href =
            "maintenance.php?vehicle_id=" +
            encodeURIComponent(vehicle.id);

        // ADD ACTIONS

        buttons.appendChild(editButton);
        buttons.appendChild(deleteButton);
        buttons.appendChild(historyLink);
        buttons.appendChild(diagnosisLink);
        buttons.appendChild(maintenanceLink);

        // BUILD CARD

        card.appendChild(icon);
        card.appendChild(title);
        card.appendChild(details);
        card.appendChild(buttons);

        column.appendChild(card);
        vehicleList.appendChild(column);
    });
}

// ==========================================
// EDIT VEHICLE
// ==========================================

function editVehicle(vehicle) {

    resetForm();

    editVehicleId.value = vehicle.id;

    brand.value = vehicle.make;
    model.value = vehicle.model;
    year.value = vehicle.year;
    configuration.value = vehicle.configuration;
    plate.value = vehicle.plate || "";

    vehicleFormTitle.textContent = tr(
        "EDIT VEHICLE",
        "تعديل العربية"
    );

    saveVehicleText.textContent = tr(
        "UPDATE VEHICLE",
        "تحديث العربية"
    );

    showForm();
}

// ==========================================
// SEND DATA TO PHP API
// ==========================================

async function sendData(data) {

    const response = await fetch(
        vehiclesAPI,
        {
            method: "POST",
            body: data
        }
    );

    const result = await parseResponse(response);

    if (!result.success) {
        throw new Error(
            result.error || "Operation failed."
        );
    }

    return result;
}

// ==========================================
// SAVE OR UPDATE VEHICLE
// ==========================================

vehicleForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        if (
            busy ||
            !vehicleForm.reportValidity()
        ) {
            return;
        }

        const maxYear =
            new Date().getFullYear() + 1;

        const chosenYear = Number(year.value);

        if (
            chosenYear < 1950 ||
            chosenYear > maxYear
        ) {
            formMessage.textContent = tr(
                "Please enter a valid model year.",
                "اكتب سنة موديل صحيحة."
            );

            return;
        }

        const data = new FormData();

        data.append("action", "save");
        data.append("id", editVehicleId.value);
        data.append("make", brand.value.trim());
        data.append("model", model.value.trim());
        data.append("year", year.value);
        data.append(
            "configuration",
            configuration.value.trim()
        );
        data.append("plate", plate.value.trim());
        data.append("csrf_token", csrfToken);

        busy = true;
        saveVehicleButton.disabled = true;

        try {

            await sendData(data);

            closeForm();

            await loadVehicles();

            garageMessage.textContent = tr(
                "Vehicle saved successfully.",
                "تم حفظ العربية بنجاح."
            );

        } catch (error) {

            formMessage.textContent = error.message;

        } finally {

            busy = false;
            saveVehicleButton.disabled = false;
        }
    }
);

// ==========================================
// DELETE VEHICLE
// ==========================================

async function deleteVehicle(id) {

    if (busy) return;

    const confirmed = confirm(
        tr(
            "Delete this vehicle and its saved diagnosis and maintenance history?",
            "حذف العربية وكل سجلات تشخيصها وصيانتها؟"
        )
    );

    if (!confirmed) {
        return;
    }

    const data = new FormData();

    data.append("action", "delete");
    data.append("id", id);
    data.append("csrf_token", csrfToken);

    busy = true;

    try {

        await sendData(data);

        await loadVehicles();

        garageMessage.textContent = tr(
            "Vehicle deleted successfully.",
            "تم حذف العربية بنجاح."
        );

    } catch (error) {

        garageMessage.textContent = error.message;

    } finally {

        busy = false;
    }
}

// ==========================================
// ARABIC / ENGLISH
// ==========================================

languageToggle.addEventListener(
    "click",
    function() {

        language =
            language === "en" ? "ar" : "en";

        document.documentElement.lang = language;

        document.documentElement.dir =
            language === "ar" ? "rtl" : "ltr";

        languageLabel.textContent =
            language === "ar" ? "EN" : "AR";

        document.querySelectorAll(
            "[data-en][data-ar]"
        ).forEach(function(node) {

            node.textContent =
                node.getAttribute(
                    "data-" + language
                );

        });

        document.querySelectorAll(
            "[data-placeholder-en][data-placeholder-ar]"
        ).forEach(function(node) {

            node.placeholder =
                node.getAttribute(
                    "data-placeholder-" + language
                );

        });

        if (editVehicleId.value !== "") {

            vehicleFormTitle.textContent = tr(
                "EDIT VEHICLE",
                "تعديل العربية"
            );

            saveVehicleText.textContent = tr(
                "UPDATE VEHICLE",
                "تحديث العربية"
            );
        }

        displayVehicles();
    }
);

// ==========================================
// INITIALIZE
// ==========================================

formSection.hidden = true;
formSection.style.display = "none";

loadVehicles();
