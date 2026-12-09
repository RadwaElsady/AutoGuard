
<?php

// AUTOGUARD - VEHICLE HISTORY PAGE

require_once __DIR__ . "/includes/auth.php";

requireLogin("owner");

?>
<!DOCTYPE html>
<html lang="en" dir="ltr">

<head>
    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Vehicle History | AutoGuard</title>

    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">

    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">

    

    <!-- Page-specific styles -->
    <link rel="stylesheet" href="Assets/CSS/history.css">
</head>

<body>

    <!-- NAVIGATION -->

    <nav class="navbar navbar-expand-lg navbar-dark">

        <div class="container">

            <a class="navbar-brand"
               href="owner_dashboard.php">
                AUTOGUARD
            </a>

            <button class="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#historyNavbar">

                <span class="navbar-toggler-icon"></span>
            </button>

            <div class="collapse navbar-collapse"
                 id="historyNavbar">

                <div class="navbar-nav ms-auto align-items-lg-center gap-lg-3">

                    <a href="owner_dashboard.php"
                       class="nav-link"
                       data-en="Dashboard"
                       data-ar="لوحة التحكم">
                        Dashboard
                    </a>

                    <a href="vehicles.php"
                       class="nav-link"
                       data-en="My Vehicles"
                       data-ar="عربياتي">
                        My Vehicles
                    </a>

                    <a href="diagnosis.php"
                       class="nav-link"
                       data-en="Diagnosis"
                       data-ar="التشخيص">
                        Diagnosis
                    </a>

                    <a href="maintenance.php"
                       class="nav-link"
                       data-en="Maintenance"
                       data-ar="الصيانة">
                        Maintenance
                    </a>

                    <button id="languageToggle"
                            type="button"
                            class="language-btn">
                        AR
                    </button>

                    <a href="logout.php"
                       class="nav-link"
                       data-en="Logout"
                       data-ar="تسجيل الخروج">
                        Logout
                    </a>

                </div>
            </div>
        </div>
    </nav>

    <!-- HEADER -->

    <section class="history-hero">

        <div class="container">

            <div class="eyebrow">
                AUTOGUARD / VEHICLE HISTORY
            </div>

            <h1>
                <span data-en="YOUR VEHICLE"
                      data-ar="سجل">
                    YOUR VEHICLE
                </span>

                <span class="accent"
                      data-en="HISTORY."
                      data-ar="عربيتك.">
                    HISTORY.
                </span>
            </h1>

            <h2 id="vehicleTitle">Loading...</h2>

            <p id="vehicleDetails" class="muted"></p>

            <a href="vehicles.php"
               class="action-link">

                <i class="bi bi-arrow-left"></i>

                <span data-en="BACK TO MY VEHICLES"
                      data-ar="الرجوع لعربياتي">
                    BACK TO MY VEHICLES
                </span>
            </a>

        </div>
    </section>

    <!-- HISTORY CONTENT -->

    <main class="history-main">

        <div class="container">

            <p id="historyMessage"
               role="status"
               aria-live="polite"
               class="muted"></p>

            <!-- SUMMARY -->

            <div id="historyContent" hidden>

                <div class="row g-3">

                    <div class="col-md-4">
                        <div class="stat-card">

                            <span class="stat-label"
                                  data-en="SAVED DIAGNOSES"
                                  data-ar="التشخيصات المحفوظة">
                                SAVED DIAGNOSES
                            </span>

                            <strong id="diagnosisCount">0</strong>
                        </div>
                    </div>

                    <div class="col-md-4">
                        <div class="stat-card">

                            <span class="stat-label"
                                  data-en="MAINTENANCE RECORDS"
                                  data-ar="سجلات الصيانة">
                                MAINTENANCE RECORDS
                            </span>

                            <strong id="maintenanceCount">0</strong>
                        </div>
                    </div>

                    <div class="col-md-4">
                        <div class="stat-card">

                            <span class="stat-label"
                                  data-en="TOTAL MAINTENANCE COST"
                                  data-ar="إجمالي تكاليف الصيانة">
                                TOTAL MAINTENANCE COST
                            </span>

                            <strong>
                                <span id="totalCost">0.00</span>
                                <small>EGP</small>
                            </strong>
                        </div>
                    </div>

                </div>

                <!-- TIMELINE -->

                <h2 class="section-heading"
                    data-en="COMPLETE HISTORY"
                    data-ar="السجل الكامل">
                    COMPLETE HISTORY
                </h2>

                <p class="muted"
                   data-en="Saved diagnoses and maintenance records are shown together, newest first."
                   data-ar="التشخيصات والصيانات المحفوظة مع بعض، من الأحدث للأقدم.">
                    Saved diagnoses and maintenance records
                    are shown together, newest first.
                </p>

                <div id="historyList"></div>

                <div id="emptyHistory"
                     class="empty-state"
                     hidden>

                    <span data-en="No history saved for this vehicle yet."
                          data-ar="مفيش تشخيصات أو صيانات محفوظة للعربية دي لسه.">
                        No history saved for this vehicle yet.
                    </span>

                </div>

                <div class="d-flex flex-wrap gap-3 mt-4">

                    <a id="newDiagnosisLink"
                       href="diagnosis.php"
                       class="action-link">

                        <span data-en="NEW DIAGNOSIS"
                              data-ar="تشخيص جديد">
                            NEW DIAGNOSIS
                        </span>
                    </a>

                    <a id="newMaintenanceLink"
                       href="maintenance.php"
                       class="action-link">

                        <span data-en="ADD MAINTENANCE"
                              data-ar="إضافة صيانة">
                            ADD MAINTENANCE
                        </span>
                    </a>

                </div>

            </div>

        </div>
    </main>

    <footer class="footer">

        <div class="container">
            © 2026 AUTOGUARD
        </div>

    </footer>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

    <script>

        // ==================================
        // VEHICLE HISTORY JAVASCRIPT
        // ==================================

        const params = new URLSearchParams(
            window.location.search
        );

        const vehicleId = params.get("vehicle_id");

        const historyMessage =
            document.getElementById("historyMessage");

        const historyContent =
            document.getElementById("historyContent");

        const historyList =
            document.getElementById("historyList");

        const emptyHistory =
            document.getElementById("emptyHistory");

        let currentLanguage = "en";
        let historyData = null;

        function tr(en, ar) {
            return currentLanguage === "ar" ? ar : en;
        }

        function localized(item, field) {
            return item[field + "_" + currentLanguage] ||
                   item[field + "_en"] ||
                   "";
        }

        function make(tag, className, value = "") {
            const element = document.createElement(tag);
            element.className = className;
            element.textContent = value;
            return element;
        }

        function money(value) {
            return Number(value || 0).toLocaleString(
                "en-EG",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            );
        }

        function serviceLabel(type) {

            const names = {
                oil: ["Oil Change", "تغيير زيت"],
                brakes: ["Brake Service", "صيانة فرامل"],
                tires: ["Tire Service", "صيانة كاوتش"],
                battery: ["Battery Service", "صيانة بطارية"],
                other: ["Other Service", "صيانة أخرى"]
            };

            const item = names[type] || names.other;

            return currentLanguage === "ar"
                ? item[1]
                : item[0];
        }

        function addParagraph(card, title, value) {

            if (!value) return;

            const paragraph = make(
                "p",
                "",
                title + value
            );

            card.appendChild(paragraph);
        }

        // ==================================
        // BUILD COMBINED TIMELINE
        // ==================================

        function displayHistory() {

            if (!historyData) return;

            const vehicle = historyData.vehicle;

            document.getElementById(
                "vehicleTitle"
            ).textContent =
                vehicle.make + " " + vehicle.model;

            document.getElementById(
                "vehicleDetails"
            ).textContent =
                vehicle.year + " • " +
                vehicle.configuration +
                (vehicle.plate ? " • " + vehicle.plate : "");

            document.getElementById(
                "diagnosisCount"
            ).textContent = historyData.diagnosis_count;

            document.getElementById(
                "maintenanceCount"
            ).textContent = historyData.maintenance_count;

            document.getElementById(
                "totalCost"
            ).textContent = money(historyData.total_cost);

            historyList.replaceChildren();

            const timeline = [];

            historyData.diagnoses.forEach(function(item) {

                timeline.push({
                    type: "diagnosis",
                    date: item.diagnosis_date,
                    id: Number(item.id),
                    data: item
                });
            });

            historyData.maintenance.forEach(function(item) {

                timeline.push({
                    type: "maintenance",
                    date: item.service_date,
                    id: Number(item.id),
                    data: item
                });
            });

            timeline.sort(function(a, b) {

                const dateA = String(a.date || "");
                const dateB = String(b.date || "");

                const comparison = dateB.localeCompare(dateA);

                if (comparison !== 0) {
                    return comparison;
                }

                return b.id - a.id;
            });

            emptyHistory.hidden = timeline.length > 0;

            timeline.forEach(function(entry) {

                const card = make(
                    "article",
                    "history-card"
                );

                const type = make(
                    "div",
                    "history-type",
                    entry.type === "diagnosis"
                        ? tr("DIAGNOSIS", "تشخيص")
                        : tr("MAINTENANCE", "صيانة")
                );

                const date = make(
                    "div",
                    "history-date mt-2",
                    entry.date
                );

                card.appendChild(type);
                card.appendChild(date);

                const item = entry.data;

                if (entry.type === "diagnosis") {

                    card.appendChild(
                        make(
                            "h3",
                            "",
                            localized(item, "title")
                        )
                    );

                    addParagraph(
                        card,
                        tr("Selected symptom: ", "العرض المختار: "),
                        item.symptom_code
                    );

                    addParagraph(
                        card,
                        tr("Possible cause: ", "السبب المحتمل: "),
                        localized(item, "cause") ||
                        item.possible_cause
                    );

                    addParagraph(
                        card,
                        tr("Recommended action: ", "الخطوة المقترحة: "),
                        localized(item, "action") ||
                        item.recommended_action
                    );

                    if (Number(item.is_dangerous) === 1) {

                        const warning = make(
                            "p",
                            "danger-note",
                            localized(item, "warning") ||
                            item.safety_warning
                        );

                        card.appendChild(warning);
                    }

                    const notice = make(
                        "p",
                        "muted small",
                        tr(
                            "Preliminary result, not a confirmed diagnosis.",
                            "نتيجة مبدئية وليست تشخيصًا مؤكدًا."
                        )
                    );

                    card.appendChild(notice);

                } else {

                    card.appendChild(
                        make(
                            "h3",
                            "",
                            serviceLabel(item.service_type)
                        )
                    );

                    addParagraph(
                        card,
                        tr("Cost: ", "التكلفة: "),
                        money(item.cost) + " EGP"
                    );

                    addParagraph(
                        card,
                        tr("Next service: ", "الصيانة القادمة: "),
                        item.next_date
                    );

                    addParagraph(
                        card,
                        tr("Notes: ", "ملاحظات: "),
                        item.notes
                    );
                }

                historyList.appendChild(card);
            });
        }

        // ==================================
        // LOAD HISTORY FROM MYSQL
        // ==================================

        async function loadHistory() {

            if (
                !vehicleId ||
                !/^[1-9]\d*$/.test(vehicleId)
            ) {
                historyMessage.textContent =
                    "Invalid vehicle ID.";
                return;
            }

            historyMessage.textContent =
                tr("Loading history...", "جاري تحميل السجل...");

            try {

                const response = await fetch(
                    "API/history.php?vehicle_id=" +
                    encodeURIComponent(vehicleId)
                );

                if (response.status === 401) {
                    window.location.href = "login.html";
                    return;
                }

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.error || "Unable to load history."
                    );
                }

                historyData = data;

                document.getElementById(
                    "newDiagnosisLink"
                ).href =
                    "diagnosis.php?vehicle_id=" +
                    encodeURIComponent(vehicleId);

                document.getElementById(
                    "newMaintenanceLink"
                ).href =
                    "maintenance.php?vehicle_id=" +
                    encodeURIComponent(vehicleId);

                historyMessage.textContent = "";
                historyContent.hidden = false;

                displayHistory();

            } catch (error) {

                historyMessage.textContent = error.message;
                historyContent.hidden = true;
            }
        }

        // ==================================
        // LANGUAGE SWITCH
        // ==================================

        document.getElementById(
            "languageToggle"
        ).addEventListener("click", function() {

            currentLanguage =
                currentLanguage === "en" ? "ar" : "en";

            document.documentElement.lang = currentLanguage;

            document.documentElement.dir =
                currentLanguage === "ar" ? "rtl" : "ltr";

            this.textContent =
                currentLanguage === "ar" ? "EN" : "AR";

            document.querySelectorAll(
                "[data-en][data-ar]"
            ).forEach(function(element) {

                element.textContent =
                    element.getAttribute(
                        "data-" + currentLanguage
                    );
            });

            displayHistory();
        });

        loadHistory();

    </script>

</body>
</html>
