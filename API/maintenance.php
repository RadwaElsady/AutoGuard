
<?php

// ==========================================
// AUTOGUARD - MAINTENANCE API
// ==========================================

require_once __DIR__ . "/../includes/auth.php";
require_once __DIR__ . "/../includes/db.php";

header("Content-Type: application/json; charset=utf-8");

// SEND JSON RESPONSE

function maintenanceResponse($data, $status = 200) {
    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

// REQUIRE OWNER LOGIN

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "owner"
) {
    maintenanceResponse([
        "error" => "Please log in first."
    ], 401);
}

$userId = (int) $_SESSION["user_id"];

// CREATE CSRF TOKEN

if (empty($_SESSION["csrf_token"])) {
    $_SESSION["csrf_token"] = bin2hex(
        random_bytes(32)
    );
}

// CHECK VEHICLE OWNERSHIP

function ownsVehicle($pdo, $vehicleId, $userId) {
    $stmt = $pdo->prepare(
        "SELECT id FROM vehicles
         WHERE id = ? AND user_id = ?"
    );

    $stmt->execute([$vehicleId, $userId]);

    return (bool) $stmt->fetch();
}

// VALIDATE DATE

function validDate($value) {
    if (!is_string($value)) {
        return false;
    }

    $date = DateTimeImmutable::createFromFormat(
        "!Y-m-d",
        $value
    );

    return $date !== false &&
           $date->format("Y-m-d") === $value;
}

try {

    // ======================================
    // GET MAINTENANCE RECORDS
    // ======================================

    if ($_SERVER["REQUEST_METHOD"] === "GET") {

        $stmt = $pdo->prepare(
            "SELECT
                m.id,
                m.vehicle_id,
                m.service_type,
                m.service_date,
                m.cost,
                m.next_date,
                m.notes
             FROM maintenance_records m
             INNER JOIN vehicles v
                ON v.id = m.vehicle_id
             WHERE v.user_id = ?
             ORDER BY m.service_date DESC, m.id DESC"
        );

        $stmt->execute([$userId]);

        maintenanceResponse([
            "records" => $stmt->fetchAll(
                PDO::FETCH_ASSOC
            ),
            "csrf_token" => $_SESSION["csrf_token"]
        ]);
    }

    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        maintenanceResponse([
            "error" => "Method not allowed."
        ], 405);
    }

    // ======================================
    // SECURITY TOKEN
    // ======================================

    $token = $_POST["csrf_token"] ?? "";

    if (
        !is_string($token) ||
        !hash_equals(
            $_SESSION["csrf_token"],
            $token
        )
    ) {
        maintenanceResponse([
            "error" => "Invalid security token."
        ], 403);
    }

    $action = $_POST["action"] ?? "";

    // ======================================
    // DELETE RECORD
    // ======================================

    if ($action === "delete") {

        $id = filter_var(
            $_POST["id"] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {
            maintenanceResponse([
                "error" => "Invalid record ID."
            ], 400);
        }

        // DELETE ONLY A RECORD OWNED BY USER

        $stmt = $pdo->prepare(
            "DELETE m
             FROM maintenance_records m
             INNER JOIN vehicles v
                ON v.id = m.vehicle_id
             WHERE m.id = ?
               AND v.user_id = ?"
        );

        $stmt->execute([$id, $userId]);

        if ($stmt->rowCount() === 0) {
            maintenanceResponse([
                "error" => "Record not found."
            ], 404);
        }

        maintenanceResponse([
            "success" => true
        ]);
    }

    // ======================================
    // SAVE OR UPDATE RECORD
    // ======================================

    if ($action !== "save") {
        maintenanceResponse([
            "error" => "Invalid action."
        ], 400);
    }

    $vehicleId = filter_var(
        $_POST["vehicle_id"] ?? null,
        FILTER_VALIDATE_INT
    );

    $serviceType = $_POST["service_type"] ?? "";
    $serviceDate = $_POST["service_date"] ?? "";
    $costInput = $_POST["cost"] ?? "";
    $nextDate = $_POST["next_date"] ?? "";
    $notes = trim($_POST["notes"] ?? "");

    // CHECK VEHICLE OWNERSHIP

    if (
        !$vehicleId ||
        $vehicleId < 1 ||
        !ownsVehicle($pdo, $vehicleId, $userId)
    ) {
        maintenanceResponse([
            "error" => "Vehicle not found."
        ], 404);
    }

    // VALIDATE SERVICE TYPE

    $allowedTypes = [
        "oil",
        "brakes",
        "tires",
        "battery",
        "other"
    ];

    if (!in_array(
        $serviceType,
        $allowedTypes,
        true
    )) {
        maintenanceResponse([
            "error" => "Invalid service type."
        ], 400);
    }

    // VALIDATE DATES

    if (!validDate($serviceDate)) {
        maintenanceResponse([
            "error" => "Invalid service date."
        ], 400);
    }

    if (
        $nextDate !== "" &&
        (
            !validDate($nextDate) ||
            $nextDate < $serviceDate
        )
    ) {
        maintenanceResponse([
            "error" => "Invalid next service date."
        ], 400);
    }

    // VALIDATE COST

    if (
        !is_numeric($costInput) ||
        !is_finite((float) $costInput) ||
        (float) $costInput < 0 ||
        (float) $costInput > 99999999.99
    ) {
        maintenanceResponse([
            "error" => "Invalid service cost."
        ], 400);
    }

    $cost = number_format(
        (float) $costInput,
        2,
        ".",
        ""
    );

    // VALIDATE NOTES

    if (mb_strlen($notes, "UTF-8") > 500) {
        maintenanceResponse([
            "error" => "Notes are too long."
        ], 400);
    }

    $nextDate = $nextDate === ""
        ? null
        : $nextDate;

    $notes = $notes === ""
        ? null
        : $notes;

    // ======================================
    // UPDATE EXISTING RECORD
    // ======================================

    $id = $_POST["id"] ?? "";

    if ($id !== "") {

        $id = filter_var(
            $id,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id < 1) {
            maintenanceResponse([
                "error" => "Invalid record ID."
            ], 400);
        }

        // VERIFY EXISTING RECORD OWNERSHIP

        $check = $pdo->prepare(
            "SELECT m.id
             FROM maintenance_records m
             INNER JOIN vehicles v
                ON v.id = m.vehicle_id
             WHERE m.id = ?
               AND v.user_id = ?"
        );

        $check->execute([$id, $userId]);

        if (!$check->fetch()) {
            maintenanceResponse([
                "error" => "Record not found."
            ], 404);
        }

        $stmt = $pdo->prepare(
            "UPDATE maintenance_records
             SET vehicle_id = ?,
                 service_type = ?,
                 service_date = ?,
                 cost = ?,
                 next_date = ?,
                 notes = ?
             WHERE id = ?"
        );

        $stmt->execute([
            $vehicleId,
            $serviceType,
            $serviceDate,
            $cost,
            $nextDate,
            $notes,
            $id
        ]);

    } else {

        // ==================================
        // INSERT NEW RECORD
        // ==================================

        $stmt = $pdo->prepare(
            "INSERT INTO maintenance_records
             (
                vehicle_id,
                service_type,
                service_date,
                cost,
                next_date,
                notes
             )
             VALUES (?, ?, ?, ?, ?, ?)"
        );

        $stmt->execute([
            $vehicleId,
            $serviceType,
            $serviceDate,
            $cost,
            $nextDate,
            $notes
        ]);
    }

    maintenanceResponse([
        "success" => true
    ]);

} catch (PDOException $e) {

    maintenanceResponse([
        "error" => "Database operation failed."
    ], 500);
}

?>
