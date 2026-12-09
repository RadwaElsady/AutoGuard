
// ==========================================
// AUTOGUARD - MAINTENANCE JAVASCRIPT
// ==========================================

const vehiclesAPI = "API/vehicles.php";
const maintenanceAPI = "API/maintenance.php";

// FORM ELEMENTS

const serviceForm = document.getElementById("serviceForm");
const vehicleName = document.getElementById("vehicleName");
const serviceType = document.getElementById("serviceType");
const serviceDate = document.getElementById("serviceDate");
const cost = document.getElementById("cost");
const nextDate = document.getElementById("nextDate");
const serviceNotes = document.getElementById("serviceNotes");

const editRecordId = document.getElementById("editRecordId");
const maintenanceFormTitle =
    document.getElementById("maintenanceFormTitle");

const saveServiceButton =
    document.getElementById("saveServiceButton");

const saveServiceText =
    document.getElementById("saveServiceText");

const cancelEditButton =
    document.getElementById("cancelEditButton");

const formMessage =
    document.getElementById("formMessage");

// HISTORY ELEMENTS

const historyVehicleFilter =
    document.getElementById("historyVehicleFilter");

const recordsList =
    document.getElementById("recordsList");

const recordCount =
    document.getElementById("recordCount");

const totalCost =
    document.getElementById("totalCost");

const emptyState =
    document.getElementById("emptyState");

const historyMessage =
    document.getElementById("historyMessage");

// LANGUAGE

const languageToggle =
    document.getElementById("languageToggle");

const languageLabel =
    document.getElementById("languageLabel");

// DATA

let currentLanguage = "en";
let csrfToken = "";
let vehicles = [];
let records = [];
let isSaving = false;

// ==========================================
// HELPERS
// ==========================================

function tr(en, ar) {
    return currentLanguage === "ar" ? ar : en;
}

function showMessage(element, message) {
    element.textContent = message;
}

function makeElement(tag, className, text = "") {

    const element = document.createElement(tag);

    element.className = className;
    element.textContent = text;

    return element;
}

function addOption(select, value, text) {

    const option = document.createElement("option");

    option.value = value;
    option.textContent = text;

    select.appendChild(option);
}

function vehicleLabel(vehicle) {

    return (
        vehicle.make + " " +
        vehicle.model + " (" +
        vehicle.year + ")"
    );
}

function getVehicleLabel(id) {

    const vehicle = vehicles.find(function(item) {
        return String(item.id) === String(id);
    });

    return vehicle
        ? vehicleLabel(vehicle)
        : tr("Unknown vehicle", "عربية غير معروفة");
}

function getServiceLabel(type) {

    const names = {
        oil: ["Oil Change", "تغيير زيت"],
        brakes: ["Brake Service", "صيانة الفرامل"],
        tires: ["Tire Service", "صيانة الكاوتش"],
        battery: ["Battery Service", "صيانة البطارية"],
        other: ["Other Service", "صيانة أخرى"]
    };

    const selected = names[type] || names.other;

    return currentLanguage === "ar"
        ? selected[1]
        : selected[0];
}

function formatCost(value) {

    return Number(value || 0).toLocaleString(
        currentLanguage === "ar" ? "ar-EG" : "en-EG",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );
}

async function readJSON(response) {

    if (response.status === 401) {

        window.location.href = "login.html";

        throw new Error("Please login again.");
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
// LOAD SAVED VEHICLES
// ==========================================

async function loadVehicles() {

    const response = await fetch(vehiclesAPI);

    const data = await readJSON(response);

    vehicles = data.vehicles || [];

    vehicleName.replaceChildren();
    historyVehicleFilter.replaceChildren();

    addOption(
        vehicleName,
        "",
        tr("Choose a vehicle", "اختار العربية")
    );

    addOption(
        historyVehicleFilter,
        "",
        tr("All vehicles", "كل العربيات")
    );

    vehicles.forEach(function(vehicle) {

        const label = vehicleLabel(vehicle);

        addOption(
            vehicleName,
            String(vehicle.id),
            label
        );

        addOption(
            historyVehicleFilter,
            String(vehicle.id),
            label
        );
    });

    // IF USER CAME FROM MY VEHICLES PAGE

    const params = new URLSearchParams(
        window.location.search
    );

    const selectedVehicle = params.get("vehicle_id");

    if (
        selectedVehicle &&
        vehicles.some(function(vehicle) {
            return String(vehicle.id) === selectedVehicle;
        })
    ) {

        vehicleName.value = selectedVehicle;
        historyVehicleFilter.value = selectedVehicle;
    }

    if (vehicles.length === 0) {

        showMessage(
            formMessage,
            tr(
                "Please add a vehicle before recording maintenance.",
                "ضيف عربية الأول قبل تسجيل الصيانة."
            )
        );
    }
}

// ==========================================
// LOAD MAINTENANCE RECORDS
// ==========================================

async function loadRecords() {

    const response = await fetch(maintenanceAPI);

    const data = await readJSON(response);

    records = data.records || [];

    csrfToken = data.csrf_token || "";

    displayRecords();
}

// ==========================================
// DISPLAY RECORDS
// ==========================================

function displayRecords() {

    recordsList.replaceChildren();

    const selectedVehicle =
        historyVehicleFilter.value;

    const filteredRecords = records.filter(
        function(record) {

            return (
                selectedVehicle === "" ||
                String(record.vehicle_id) === selectedVehicle
            );
        }
    );

    recordCount.textContent =
        filteredRecords.length;

    const sum = filteredRecords.reduce(
        function(total, record) {

            return total + Number(record.cost || 0);
        },
        0
    );

    totalCost.textContent = formatCost(sum);

    emptyState.hidden =
        filteredRecords.length > 0;

    filteredRecords.forEach(function(record) {

        const column = makeElement(
            "div",
            "col-md-6 col-lg-4"
        );

        const card = makeElement(
            "article",
            "form-panel h-100"
        );

        const title = makeElement(
            "h3",
            "fs-5 mb-3",
            getServiceLabel(record.service_type)
        );

        const vehicleText = makeElement(
            "p",
            "",
            tr("Vehicle: ", "العربية: ") +
            getVehicleLabel(record.vehicle_id)
        );

        const dateText = makeElement(
            "p",
            "",
            tr("Service date: ", "تاريخ الصيانة: ") +
            record.service_date
        );

        const costText = makeElement(
            "p",
            "",
            tr("Cost: ", "التكلفة: ") +
            formatCost(record.cost) + " EGP"
        );

        card.appendChild(title);
        card.appendChild(vehicleText);
        card.appendChild(dateText);
        card.appendChild(costText);

        // NEXT SERVICE REMINDER

        if (record.next_date) {

            const reminder = makeElement(
                "p",
                "fw-bold mt-3",
                tr("Next service: ", "الصيانة القادمة: ") +
                record.next_date
            );

            const today = new Date();
            const todayString =
                today.getFullYear() + "-" +
                String(today.getMonth() + 1).padStart(2, "0") + "-" +
                String(today.getDate()).padStart(2, "0");

            if (record.next_date <= todayString) {

                reminder.classList.add("text-danger");

                reminder.textContent += tr(
                    " (Due / Overdue)",
                    " (حان موعدها أو متأخرة)"
                );
            }

            card.appendChild(reminder);
        }

        // NOTES

        if (record.notes) {

            const notesText = makeElement(
                "p",
                "mt-3",
                tr("Notes: ", "ملاحظات: ") +
                record.notes
            );

            card.appendChild(notesText);
        }

        // BUTTONS

        const buttons = makeElement(
            "div",
            "d-flex flex-wrap gap-2 mt-4"
        );

        const editButton = makeElement(
            "button",
            "btn btn-outline-light btn-sm",
            tr("Edit", "تعديل")
        );

        editButton.type = "button";

        editButton.addEventListener("click", function() {
            editRecord(record);
        });

        const deleteButton = makeElement(
            "button",
            "btn btn-outline-danger btn-sm",
            tr("Delete", "حذف")
        );

        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteRecord(record.id);
        });

        buttons.appendChild(editButton);
        buttons.appendChild(deleteButton);

        card.appendChild(buttons);
        column.appendChild(card);

        recordsList.appendChild(column);
    });
}

// ==========================================
// RESET FORM
// ==========================================

function resetForm() {

    const selectedVehicle = vehicleName.value;

    serviceForm.reset();

    editRecordId.value = "";

    // KEEP USER'S SELECTED VEHICLE

    vehicleName.value = selectedVehicle;

    maintenanceFormTitle.textContent = tr(
        "ADD SERVICE RECORD",
        "إضافة سجل صيانة"
    );

    saveServiceText.textContent = tr(
        "SAVE SERVICE RECORD",
        "حفظ سجل الصيانة"
    );

    cancelEditButton.hidden = true;

    showMessage(formMessage, "");
}

// ==========================================
// EDIT RECORD
// ==========================================

function editRecord(record) {

    editRecordId.value = record.id;

    vehicleName.value =
        String(record.vehicle_id);

    serviceType.value = record.service_type;
    serviceDate.value = record.service_date;
    cost.value = record.cost;
    nextDate.value = record.next_date || "";
    serviceNotes.value = record.notes || "";

    maintenanceFormTitle.textContent = tr(
        "EDIT SERVICE RECORD",
        "تعديل سجل الصيانة"
    );

    saveServiceText.textContent = tr(
        "UPDATE SERVICE RECORD",
        "تحديث سجل الصيانة"
    );

    cancelEditButton.hidden = false;

    document.getElementById(
        "maintenanceForm"
    ).scrollIntoView({
        behavior: "smooth"
    });
}

// CANCEL EDIT

cancelEditButton.addEventListener(
    "click",
    resetForm
);

// ==========================================
// SEND DATA TO PHP
// ==========================================

async function sendData(formData) {

    const response = await fetch(
        maintenanceAPI,
        {
            method: "POST",
            body: formData
        }
    );

    const data = await readJSON(response);

    if (!data.success) {

        throw new Error(
            data.error || "Operation failed."
        );
    }

    return data;
}

// ==========================================
// SAVE SERVICE RECORD
// ==========================================

serviceForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        if (isSaving) {
            return;
        }

        if (!serviceForm.reportValidity()) {
            return;
        }

        if (vehicleName.value === "") {

            showMessage(
                formMessage,
                tr(
                    "Please select a vehicle.",
                    "اختار العربية الأول."
                )
            );

            return;
        }

        if (
            nextDate.value &&
            nextDate.value < serviceDate.value
        ) {

            showMessage(
                formMessage,
                tr(
                    "Next service date cannot be before the service date.",
                    "ميعاد الصيانة القادمة مينفعش يكون قبل تاريخ الصيانة."
                )
            );

            return;
        }

        const formData = new FormData();

        formData.append("action", "save");
        formData.append("id", editRecordId.value);
        formData.append("vehicle_id", vehicleName.value);
        formData.append("service_type", serviceType.value);
        formData.append("service_date", serviceDate.value);
        formData.append("cost", cost.value);
        formData.append("next_date", nextDate.value);
        formData.append("notes", serviceNotes.value.trim());
        formData.append("csrf_token", csrfToken);

        isSaving = true;
        saveServiceButton.disabled = true;

        try {

            await sendData(formData);

            resetForm();

            await loadRecords();

            showMessage(
                historyMessage,
                tr(
                    "Service record saved successfully.",
                    "تم حفظ سجل الصيانة بنجاح."
                )
            );

            document.getElementById(
                "history"
            ).scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {

            showMessage(formMessage, error.message);

        } finally {

            isSaving = false;
            saveServiceButton.disabled = false;
        }
    }
);

// ==========================================
// DELETE SERVICE RECORD
// ==========================================

async function deleteRecord(id) {

    const confirmed = confirm(
        tr(
            "Are you sure you want to delete this service record?",
            "متأكدة إنك عايزة تحذفي سجل الصيانة ده؟"
        )
    );

    if (!confirmed) {
        return;
    }

    const formData = new FormData();

    formData.append("action", "delete");
    formData.append("id", id);
    formData.append("csrf_token", csrfToken);

    try {

        await sendData(formData);

        await loadRecords();

        showMessage(
            historyMessage,
            tr(
                "Service record deleted successfully.",
                "تم حذف سجل الصيانة بنجاح."
            )
        );

    } catch (error) {

        showMessage(historyMessage, error.message);
    }
}

// ==========================================
// FILTER RECORDS BY VEHICLE
// ==========================================

historyVehicleFilter.addEventListener(
    "change",
    displayRecords
);

// ==========================================
// LANGUAGE SWITCH
// ==========================================

languageToggle.addEventListener(
    "click",
    function() {

        const selectedVehicle = vehicleName.value;
        const selectedFilter =
            historyVehicleFilter.value;

        currentLanguage =
            currentLanguage === "en" ? "ar" : "en";

        document.documentElement.lang =
            currentLanguage;

        document.documentElement.dir =
            currentLanguage === "ar" ? "rtl" : "ltr";

        languageLabel.textContent =
            currentLanguage === "ar" ? "EN" : "AR";

        document.querySelectorAll(
            "[data-en][data-ar]"
        ).forEach(function(element) {

            element.textContent =
                element.getAttribute(
                    "data-" + currentLanguage
                );
        });

        document.querySelectorAll(
            "[data-placeholder-en][data-placeholder-ar]"
        ).forEach(function(element) {

            element.placeholder =
                element.getAttribute(
                    "data-placeholder-" + currentLanguage
                );
        });

        // UPDATE VEHICLE PLACEHOLDERS

        vehicleName.options[0].textContent = tr(
            "Choose a vehicle",
            "اختار العربية"
        );

        historyVehicleFilter.options[0].textContent = tr(
            "All vehicles",
            "كل العربيات"
        );

        vehicleName.value = selectedVehicle;
        historyVehicleFilter.value = selectedFilter;

        // UPDATE FORM TITLE IF EDITING

        if (editRecordId.value !== "") {

            maintenanceFormTitle.textContent = tr(
                "EDIT SERVICE RECORD",
                "تعديل سجل الصيانة"
            );

            saveServiceText.textContent = tr(
                "UPDATE SERVICE RECORD",
                "تحديث سجل الصيانة"
            );
        }

        displayRecords();
    }
);

// ==========================================
// INITIAL LOAD
// ==========================================

async function startMaintenance() {

    try {

        await loadVehicles();
        await loadRecords();

    } catch (error) {

        showMessage(
            historyMessage,
            error.message
        );
    }
}

startMaintenance();
