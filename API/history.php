
<?php

// AUTOGUARD - VEHICLE HISTORY API

require_once __DIR__ . "/../includes/auth.php";

header("Content-Type: application/json; charset=utf-8");

function historyResponse($data, $status = 200) {
    http_response_code($status);
    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "owner"
) {
    historyResponse([
        "error" => "Please log in first."
    ], 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    header("Allow: GET");

    historyResponse([
        "error" => "Method not allowed."
    ], 405);
}

require_once __DIR__ . "/../includes/db.php";

$userId = (int) $_SESSION["user_id"];

$vehicleId = filter_var(
    $_GET["vehicle_id"] ?? null,
    FILTER_VALIDATE_INT
);

if (!$vehicleId || $vehicleId < 1) {
    historyResponse([
        "error" => "Invalid vehicle ID."
    ], 400);
}

try {

    // CHECK THAT THE CAR BELONGS TO THIS USER

    $stmt = $pdo->prepare(
        "SELECT
            id,
            make,
            model,
            year,
            configuration,
            plate
         FROM vehicles
         WHERE id = ?
           AND user_id = ?
         LIMIT 1"
    );

    $stmt->execute([
        $vehicleId,
        $userId
    ]);

    $vehicle = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$vehicle) {
        historyResponse([
            "error" => "Vehicle not found."
        ], 404);
    }

    // GET SAVED DIAGNOSES + SYMPTOM ANSWERS

    $stmt = $pdo->prepare(
        "SELECT
            d.id,
            d.diagnosis_date,
            d.possible_cause,
            d.recommended_action,
            d.safety_warning,
            r.title_en,
            r.title_ar,
            r.cause_en,
            r.cause_ar,
            r.action_en,
            r.action_ar,
            r.warning_en,
            r.warning_ar,
            r.is_dangerous,
            s.symptom_code,
            s.answer
         FROM diagnoses d
         INNER JOIN diagnostic_rules r
            ON r.id = d.rule_id
         LEFT JOIN diagnosis_symptoms s
            ON s.diagnosis_id = d.id
         WHERE d.vehicle_id = ?
         ORDER BY d.diagnosis_date DESC, d.id DESC"
    );

    $stmt->execute([$vehicleId]);

    $diagnoses = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // GET MAINTENANCE RECORDS

    $stmt = $pdo->prepare(
        "SELECT
            id,
            vehicle_id,
            service_type,
            service_date,
            cost,
            next_date,
            notes
         FROM maintenance_records
         WHERE vehicle_id = ?
         ORDER BY service_date DESC, id DESC"
    );

    $stmt->execute([$vehicleId]);

    $maintenance = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // TOTAL COST

    $totalCost = 0;

    foreach ($maintenance as $record) {
        $totalCost += (float) $record["cost"];
    }

    historyResponse([
        "success" => true,
        "vehicle" => $vehicle,
        "diagnoses" => $diagnoses,
        "maintenance" => $maintenance,
        "diagnosis_count" => count($diagnoses),
        "maintenance_count" => count($maintenance),
        "total_cost" => round($totalCost, 2)
    ]);

} catch (PDOException $e) {

    historyResponse([
        "error" => "Unable to load vehicle history."
    ], 500);
}
?>
