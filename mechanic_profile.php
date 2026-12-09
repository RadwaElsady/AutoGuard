
<?php

// AUTOGUARD - MECHANIC PROFILE

require_once "includes/auth.php";
requireLogin("mechanic");

require_once "includes/db.php";

$userId = $_SESSION["user_id"];
$userName = $_SESSION["name"] ?? "Mechanic";

$message = "";
$error = "";

// CSRF TOKEN
if (empty($_SESSION["csrf_token"])) {
    $_SESSION["csrf_token"] = bin2hex(random_bytes(32));
}

// GET WORKSHOP DATA
function getWorkshop($pdo, $userId) {
    $sql = "SELECT * FROM workshops WHERE user_id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$userId]);
    return $stmt->fetch();
}

try {

    // SAVE PROFILE CHANGES
    if ($_SERVER["REQUEST_METHOD"] === "POST") {

        $token = $_POST["csrf_token"] ?? "";

        if (!hash_equals($_SESSION["csrf_token"], $token)) {
            $error = "Invalid request. Please refresh the page.";
        } else {

            $name = trim($_POST["workshop_name"] ?? "");
            $governorate = $_POST["governorate"] ?? "";
            $service = $_POST["service"] ?? "";
            $phone = trim($_POST["phone"] ?? "");

            $validGovernorates = [
                "cairo",
                "giza",
                "sharqia",
                "alexandria"
            ];

            $validServices = [
                "general",
                "brakes",
                "tires",
                "electrical"
            ];

            if (
                $name === "" ||
                strlen($name) > 150 ||
                !in_array($governorate, $validGovernorates, true) ||
                !in_array($service, $validServices, true) ||
                !preg_match('/^[0-9+() -]{7,20}$/', $phone)
            ) {

                $error = "Please check your workshop details.";

            } else {

                $sql = "UPDATE workshops
                        SET name = ?,
                            governorate = ?,
                            service = ?,
                            phone = ?
                        WHERE user_id = ?";

                $stmt = $pdo->prepare($sql);

                $stmt->execute([
                    $name,
                    $governorate,
                    $service,
                    $phone,
                    $userId
                ]);

                $message = "Workshop updated successfully.";
            }
        }
    }

    $workshop = getWorkshop($pdo, $userId);

} catch (PDOException $e) {
    $error = "Database operation failed.";
    $workshop = false;
}

?>

<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>Mechanic Profile | AutoGuard</title>

    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">

    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">

    <link rel="stylesheet"
          href="Assets/CSS/mechanic_profile.css">
</head>

<body>

    <!-- HEADER -->
    <header class="profile-header">

        <div class="container header-content">

            <a href="index.html">
                <img src="images/logo.png"
                     alt="AutoGuard"
                     class="profile-logo">
            </a>

            <a href="logout.php" class="logout-btn">
                <i class="bi bi-box-arrow-right"></i>
                LOGOUT
            </a>

        </div>
    </header>

    <main>

        <!-- INTRO -->
        <section class="profile-hero">

            <div class="container">

                <div class="small-label">
                    <span class="accent-line"></span>
                    AUTOGUARD / MECHANIC ACCOUNT
                </div>

                <h1>
                    WELCOME BACK,<br>

                    <span class="accent-text">
                        <?php echo safeText($userName); ?>
                    </span>
                </h1>

                <p>
                    Manage your workshop information
                    and keep your contact details updated.
                </p>

                <div class="account-badge">
                    <i class="bi bi-tools"></i>
                    ACCOUNT TYPE: MECHANIC
                </div>

            </div>
        </section>

        <!-- WORKSHOP PROFILE -->
        <section class="profile-section">

            <div class="container">

                <div class="row g-4">

                    <!-- EDIT FORM -->
                    <div class="col-lg-7">

                        <div class="profile-card">

                            <div class="card-top">
                                <span>WORKSHOP / PROFILE</span>
                                <i class="bi bi-gear"></i>
                            </div>

                            <h2>YOUR WORKSHOP</h2>

                            <p class="card-description">
                                Edit the workshop details below.
                            </p>

                            <?php if ($message !== ""): ?>
                                <div class="success-message">
                                    <?php echo safeText($message); ?>
                                </div>
                            <?php endif; ?>

                            <?php if ($error !== ""): ?>
                                <div class="error-message">
                                    <?php echo safeText($error); ?>
                                </div>
                            <?php endif; ?>

                            <?php if ($workshop): ?>

                                <form method="POST"
                                      action="mechanic_profile.php">

                                    <input type="hidden"
                                           name="csrf_token"
                                           value="<?php echo safeText($_SESSION["csrf_token"]); ?>">

                                    <!-- WORKSHOP NAME -->
                                    <div class="mb-4">

                                        <label for="workshopName"
                                               class="form-label">
                                            WORKSHOP NAME
                                        </label>

                                        <input type="text"
                                               id="workshopName"
                                               name="workshop_name"
                                               class="form-control"
                                               maxlength="150"
                                               value="<?php echo safeText($workshop["name"]); ?>"
                                               required>
                                    </div>

                                    <!-- GOVERNORATE -->
                                    <div class="mb-4">

                                        <label for="governorate"
                                               class="form-label">
                                            GOVERNORATE
                                        </label>

                                        <select id="governorate"
                                                name="governorate"
                                                class="form-select"
                                                required>

                                            <?php
                                            $governorates = [
                                                "cairo" => "Cairo",
                                                "giza" => "Giza",
                                                "sharqia" => "Sharqia",
                                                "alexandria" => "Alexandria"
                                            ];

                                            foreach ($governorates as $value => $label):
                                            ?>

                                            <option value="<?php echo safeText($value); ?>"
                                                <?php
                                                if ($workshop["governorate"] === $value) {
                                                    echo "selected";
                                                }
                                                ?>>
                                                <?php echo safeText($label); ?>
                                            </option>

                                            <?php endforeach; ?>

                                        </select>
                                    </div>

                                    <!-- SERVICE -->
                                    <div class="mb-4">

                                        <label for="service"
                                               class="form-label">
                                            SERVICE TYPE
                                        </label>

                                        <select id="service"
                                                name="service"
                                                class="form-select"
                                                required>

                                            <?php
                                            $services = [
                                                "general" => "General Maintenance",
                                                "brakes" => "Brake Service",
                                                "tires" => "Tire Service",
                                                "electrical" => "Electrical Service"
                                            ];

                                            foreach ($services as $value => $label):
                                            ?>

                                            <option value="<?php echo safeText($value); ?>"
                                                <?php
                                                if ($workshop["service"] === $value) {
                                                    echo "selected";
                                                }
                                                ?>>
                                                <?php echo safeText($label); ?>
                                            </option>

                                            <?php endforeach; ?>

                                        </select>
                                    </div>

                                    <!-- PHONE -->
                                    <div class="mb-4">

                                        <label for="phone"
                                               class="form-label">
                                            WORKSHOP PHONE
                                        </label>

                                        <input type="tel"
                                               id="phone"
                                               name="phone"
                                               class="form-control"
                                               maxlength="20"
                                               value="<?php echo safeText($workshop["phone"]); ?>"
                                               required>

                                        <small class="field-note">
                                            This number is intended
                                            for workshop contact.
                                        </small>
                                    </div>

                                    <button type="submit"
                                            class="save-btn">

                                        SAVE CHANGES

                                        <i class="bi bi-arrow-up-right"></i>
                                    </button>

                                </form>

                            <?php else: ?>

                                <p class="error-message">
                                    No workshop record was found
                                    for this account.
                                </p>

                            <?php endif; ?>

                        </div>
                    </div>

                    <!-- SIDE PANEL -->
                    <div class="col-lg-5">

                        <div class="info-card">

                            <div class="card-top">
                                <span>ACCOUNT INFORMATION</span>
                                <i class="bi bi-person-badge"></i>
                            </div>

                            <h2>MECHANIC ACCOUNT</h2>

                            <p>
                                Your workshop profile is linked
                                to your AutoGuard account.
                            </p>

                            <div class="info-line">
                                <span>ACCOUNT NAME</span>

                                <strong>
                                    <?php echo safeText($userName); ?>
                                </strong>
                            </div>

                            <div class="info-line">
                                <span>ACCOUNT ROLE</span>
                                <strong>Mechanic</strong>
                            </div>

                            <div class="info-line">
                                <span>WORKSHOP STATUS</span>

                                <strong>
                                    <?php
                                    echo $workshop
                                        ? "Profile created"
                                        : "No profile";
                                    ?>
                                </strong>
                            </div>

                            <a href="workshops.html"
                               class="directory-link">

                                OPEN WORKSHOP DIRECTORY

                                <i class="bi bi-arrow-up-right"></i>
                            </a>

                        </div>

                        <div class="future-note">

                            <i class="bi bi-info-circle"></i>

                            <p>
                                Online service requests,
                                quotations and appointment
                                booking are Future Work.
                            </p>

                        </div>

                    </div>

                </div>

            </div>
        </section>

    </main>

    <footer class="profile-footer">
        <div class="container footer-content">
            <span>© 2026 AUTOGUARD</span>
            <span>MECHANIC PROFILE</span>
        </div>
    </footer>

</body>
</html>
