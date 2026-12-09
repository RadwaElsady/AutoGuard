
<?php

// ======================================
// AUTOGUARD - OWNER DASHBOARD
// ======================================

// CHECK USER SESSION
require_once __DIR__ . "/includes/auth.php";

// ONLY CAR OWNERS CAN OPEN THIS PAGE
requireLogin("owner");

// GET USER NAME SAFELY
$userName = safeText(
    $_SESSION["name"] ?? "Car Owner"
);

?>

<!DOCTYPE html>
<html lang="en" dir="ltr">

<head>
    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Owner Dashboard | AutoGuard</title>

    <!-- Bootstrap -->
    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">

    <!-- Bootstrap Icons -->
    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">

    

    <!-- Page-specific styles -->
    <link rel="stylesheet" href="Assets/CSS/owner_dashboard.css">
</head>

<body>

    <!-- ======================================
         HEADER
    ====================================== -->

    <header class="dashboard-header">

        <div class="container header-content">

            <a href="index.html">

                <img src="images/logo.png"
                     alt="AutoGuard Logo"
                     class="dashboard-logo">

            </a>

            <a href="logout.php"
               class="logout-btn">

                <i class="bi bi-box-arrow-right"></i>

                LOGOUT

            </a>

        </div>

    </header>


    <!-- ======================================
         HERO SECTION
    ====================================== -->

    <main>

        <section class="dashboard-hero">

            <div class="container">

                <div class="small-label">

                    <span class="accent-line"></span>

                    <span>
                        AUTOGUARD / OWNER DASHBOARD
                    </span>

                </div>

                <h1>

                    WELCOME BACK,<br>

                    <span class="accent-text welcome-name">
                        <?php echo $userName; ?>
                    </span>

                </h1>

                <p>
                    Your vehicle management workspace.
                    Access diagnosis, maintenance history,
                    safety guides, and workshop information
                    from one place.
                </p>

                <div class="account-type">

                    <i class="bi bi-person-check-fill"></i>

                    <span>
                        ACCOUNT TYPE: CAR OWNER
                    </span>

                </div>

            </div>

        </section>


        <!-- ======================================
             SERVICES SECTION
        ====================================== -->

        <section class="services-section">

            <div class="container">

                <div class="section-kicker">

                    <span class="accent-line"></span>

                    <span>YOUR WORKSPACE</span>

                </div>

                <h2>

                    MANAGE YOUR

                    <span class="accent-text">
                        VEHICLE.
                    </span>

                </h2>

                <p class="section-description">
                    Choose the service you want to use.
                </p>

                <div class="row g-4">


                    <!-- ==================================
                         01 - MY VEHICLES
                    ================================== -->

                    <div class="col-md-6 col-lg-4">

                        <a href="vehicles.php"
                           class="service-card">

                            <div class="card-top">

                                <i class="bi bi-car-front-fill"></i>

                                <span class="card-number">
                                    01
                                </span>

                            </div>

                            <h3>MY VEHICLES</h3>

                            <p>
                                Add, edit, and manage
                                your saved vehicles.
                            </p>

                            <div class="card-bottom">

                                <span>OPEN GARAGE</span>

                                <i class="bi bi-arrow-up-right"></i>

                            </div>

                        </a>

                    </div>


                    <!-- ==================================
                         02 - DIAGNOSIS
                    ================================== -->

                    <div class="col-md-6 col-lg-4">

                        <a href="diagnosis.php"
                           class="service-card">

                            <div class="card-top">

                                <i class="bi bi-activity"></i>

                                <span class="card-number">
                                    02
                                </span>

                            </div>

                            <h3>CAR DIAGNOSIS</h3>

                            <p>
                                Check possible vehicle problems
                                using symptoms and guided questions.
                                Save preliminary diagnosis results
                                to your vehicle history.
                            </p>

                            <div class="card-bottom">

                                <span>START DIAGNOSIS</span>

                                <i class="bi bi-arrow-up-right"></i>

                            </div>

                        </a>

                    </div>


                    <!-- ==================================
                         03 - MAINTENANCE
                    ================================== -->

                    <div class="col-md-6 col-lg-4">

                        <a href="maintenance.php"
                           class="service-card">

                            <div class="card-top">

                                <i class="bi bi-gear-wide-connected"></i>

                                <span class="card-number">
                                    03
                                </span>

                            </div>

                            <h3>MAINTENANCE</h3>

                            <p>
                                Track maintenance records,
                                service costs, upcoming service
                                dates, and vehicle maintenance history.
                            </p>

                            <div class="card-bottom">

                                <span>VIEW MAINTENANCE</span>

                                <i class="bi bi-arrow-up-right"></i>

                            </div>

                        </a>

                    </div>


                    <!-- ==================================
                         04 - SAFETY GUIDES
                    ================================== -->

                    <div class="col-md-6 col-lg-4">

                        <a href="safety.php"
                           class="service-card">

                            <div class="card-top">

                                <i class="bi bi-shield-exclamation"></i>

                                <span class="card-number">
                                    04
                                </span>

                            </div>

                            <h3>SAFETY GUIDES</h3>

                            <p>
                                Access emergency safety
                                instructions and important
                                contact numbers.
                            </p>

                            <div class="card-bottom">

                                <span>OPEN SAFETY GUIDES</span>

                                <i class="bi bi-arrow-up-right"></i>

                            </div>

                        </a>

                    </div>


                    <!-- ==================================
                         05 - WORKSHOP DIRECTORY
                    ================================== -->

                    <div class="col-md-6 col-lg-4">

                        <a href="workshops.php"
                           class="service-card">

                            <div class="card-top">

                                <i class="bi bi-tools"></i>

                                <span class="card-number">
                                    05
                                </span>

                            </div>

                            <h3>WORKSHOP DIRECTORY</h3>

                            <p>
                                Explore sample workshop
                                listings and filter by
                                Egyptian governorate
                                and service type.
                            </p>

                            <div class="card-bottom">

                                <span>FIND WORKSHOPS</span>

                                <i class="bi bi-arrow-up-right"></i>

                            </div>

                        </a>

                    </div>

                </div>


                <!-- ==================================
                     PROJECT NOTICE
                ================================== -->

                <div class="dashboard-notice">

                    <i class="bi bi-info-circle"></i>

                    <span>
                        AutoGuard is a student prototype.
                        Diagnosis results are preliminary
                        and do not replace professional inspection.
                        Workshop listings are fictional
                        demonstration data only.
                    </span>

                </div>

            </div>

        </section>

    </main>


    <!-- ======================================
         FOOTER
    ====================================== -->

    <footer class="dashboard-footer">

        <div class="container footer-content">

            <span>
                © 2026 AUTOGUARD
            </span>

            <span>
                OWNER DASHBOARD
            </span>

        </div>

    </footer>

</body>
</html>
