
<?php

// ======================================
// AUTOGUARD - VEHICLES API
// ======================================

require_once __DIR__ . "/../includes/auth.php";

// RETURN JSON DATA

header("Content-Type: application/json; charset=utf-8");

// CHECK OWNER LOGIN

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "owner"
) {
    http_response_code(401);

    echo json_encode([
        "error" => "Please login first."
    ]);

    exit;
}

// CONNECT TO MYSQL

require_once __DIR__ . "/../includes/db.php";

$userId = (int) $_SESSION["user_id"];

// SEND RESPONSE

function sendResponse($data, $status = 200) {

    http_response_code($status);

    echo json_encode($data);

    exit;
}

// CREATE SECURITY TOKEN

if (empty($_SESSION["csrf_token"])) {

    $_SESSION["csrf_token"] = bin2hex(
        random_bytes(32)
    );
}

try {

    // ==================================
    // GET - DISPLAY USER VEHICLES
    // ==================================

    if ($_SERVER["REQUEST_METHOD"] === "GET") {

        $stmt = $pdo->prepare(
            "SELECT id, make, model, year,
                    configuration, plate
             FROM vehicles
             WHERE user_id = ?
             ORDER BY id DESC"
        );

        $stmt->execute([$userId]);

        sendResponse([
            "vehicles" => $stmt->fetchAll(),
            "csrf_token" => $_SESSION["csrf_token"]
        ]);
    }

    // ALLOW POST FOR CHANGES

    if ($_SERVER["REQUEST_METHOD"] !== "POST") {

        sendResponse([
            "error" => "Method not allowed."
        ], 405);
    }

    // CHECK SECURITY TOKEN

    $token = $_POST["csrf_token"] ?? "";

    if (!hash_equals($_SESSION["csrf_token"], $token)) {

        sendResponse([
            "error" => "Invalid security token."
        ], 403);
    }

    $action = $_POST["action"] ?? "";

    // ==================================
    // DELETE VEHICLE
    // ==================================

    if ($action === "delete") {

        $id = filter_var(
            $_POST["id"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {

            sendResponse([
                "error" => "Invalid vehicle ID."
            ], 400);
        }

        // DELETE ONLY OWNER'S VEHICLE

        $stmt = $pdo->prepare(
            "DELETE FROM vehicles
             WHERE id = ? AND user_id = ?"
        );

        $stmt->execute([$id, $userId]);

        if ($stmt->rowCount() === 0) {

            sendResponse([
                "error" => "Vehicle not found."
            ], 404);
        }

        sendResponse([
            "success" => true
        ]);
    }

    // ==================================
    // ADD OR UPDATE VEHICLE
    // ==================================

    if ($action !== "save") {

        sendResponse([
            "error" => "Invalid action."
        ], 400);
    }

    // READ FORM DATA

    $make = trim($_POST["make"] ?? "");
    $model = trim($_POST["model"] ?? "");

    $year = filter_var(
        $_POST["year"] ?? null,
        FILTER_VALIDATE_INT
    );

    $configuration = trim(
        $_POST["configuration"] ?? ""
    );

    $plate = trim($_POST["plate"] ?? "");

    // VALIDATE VEHICLE DATA

    $maxYear = (int) date("Y") + 1;

    if (
        $make === "" ||
        strlen($make) > 100 ||
        $model === "" ||
        strlen($model) > 100 ||
        $year === false ||
        $year < 1950 ||
        $year > $maxYear ||
        $configuration === "" ||
        strlen($configuration) > 150 ||
        strlen($plate) > 30
    ) {

        sendResponse([
            "error" => "Please check vehicle details."
        ], 400);
    }

    // CHECK IF EDITING EXISTING VEHICLE

    $id = $_POST["id"] ?? "";

    if ($id !== "") {

        $id = filter_var(
            $id,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {

            sendResponse([
                "error" => "Invalid vehicle ID."
            ], 400);
        }

        // VERIFY VEHICLE BELONGS TO OWNER

        $check = $pdo->prepare(
            "SELECT id FROM vehicles
             WHERE id = ? AND user_id = ?"
        );

        $check->execute([$id, $userId]);

        if (!$check->fetch()) {

            sendResponse([
                "error" => "Vehicle not found."
            ], 404);
        }

        // UPDATE VEHICLE

        $stmt = $pdo->prepare(
            "UPDATE vehicles
             SET make = ?,
                 model = ?,
                 year = ?,
                 configuration = ?,
                 plate = ?
             WHERE id = ? AND user_id = ?"
        );

        $stmt->execute([
            $make,
            $model,
            $year,
            $configuration,
            $plate,
            $id,
            $userId
        ]);

    } else {

        // INSERT NEW VEHICLE

        $stmt = $pdo->prepare(
            "INSERT INTO vehicles
             (user_id, make, model, year,
              configuration, plate)
             VALUES (?, ?, ?, ?, ?, ?)"
        );

        $stmt->execute([
            $userId,
            $make,
            $model,
            $year,
            $configuration,
            $plate
        ]);
    }

    sendResponse([
        "success" => true
    ]);

} catch (PDOException $e) {

    sendResponse([
        "error" => "Database operation failed."
    ], 500);
}

?>
