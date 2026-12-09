
<?php

// ==========================================
// AUTOGUARD - GUIDED DIAGNOSIS API
// NO AI / NO MACHINE LEARNING
// ==========================================

require_once __DIR__ . "/../includes/auth.php";
require_once __DIR__ . "/../includes/db.php";

header("Content-Type: application/json; charset=utf-8");

// ==========================================
// JSON RESPONSE
// ==========================================

function diagnosisResponse($data, $status = 200) {

    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

// ==========================================
// AUTHENTICATION
// ==========================================

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "owner"
) {

    diagnosisResponse([
        "error" => "Please log in first."
    ], 401);
}

$userId = (int) $_SESSION["user_id"];

// ==========================================
// POST ONLY
// ==========================================

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    header("Allow: POST");

    diagnosisResponse([
        "error" => "Method not allowed."
    ], 405);
}

// ==========================================
// CSRF TOKEN
// ==========================================

$expectedToken =
    $_SESSION["csrf_token"] ?? "";

$receivedToken =
    $_POST["csrf_token"] ?? "";

if (
    !is_string($expectedToken) ||
    $expectedToken === "" ||
    !is_string($receivedToken) ||
    !hash_equals(
        $expectedToken,
        $receivedToken
    )
) {

    diagnosisResponse([
        "error" => "Invalid security token."
    ], 403);
}

// ==========================================
// VEHICLE ID
// ==========================================

$vehicleId = filter_var(
    $_POST["vehicle_id"] ?? null,
    FILTER_VALIDATE_INT
);

if (!$vehicleId || $vehicleId < 1) {

    diagnosisResponse([
        "error" => "Please select a valid vehicle."
    ], 400);
}

// ==========================================
// ALLOWED GUIDED QUESTIONS
// ==========================================

$guidedAnswers = [

    "start" => [
        "battery",
        "starter"
    ],

    "heat" => [
        "overheating",
        "smoke"
    ],

    "brakes" => [
        "brakes"
    ],

    "tire" => [
        "tire"
    ],

    "battery" => [
        "battery",
        "charging"
    ],

    "noise" => [
        "noise"
    ]

];

// ==========================================
// CREATE RESULT
// ==========================================

function createResult($rule) {

    return [

        "rule_id" => (int) $rule["id"],

        "title_en" => $rule["title_en"],
        "title_ar" => $rule["title_ar"],

        "cause_en" => $rule["cause_en"],
        "cause_ar" => $rule["cause_ar"],

        "reason_en" => $rule["reason_en"],
        "reason_ar" => $rule["reason_ar"],

        "action_en" => $rule["action_en"],
        "action_ar" => $rule["action_ar"],

        "warning_en" => $rule["warning_en"],
        "warning_ar" => $rule["warning_ar"],

        "is_dangerous" =>
            (bool) $rule["is_dangerous"],

        "guide_key" => $rule["guide_key"]

    ];
}

try {

    // ======================================
    // VERIFY VEHICLE OWNERSHIP
    // ======================================

    $stmt = $pdo->prepare(
        "SELECT id
         FROM vehicles
         WHERE id = ?
           AND user_id = ?"
    );

    $stmt->execute([
        $vehicleId,
        $userId
    ]);

    if (!$stmt->fetch()) {

        diagnosisResponse([
            "error" => "Vehicle not found."
        ], 404);
    }

    $action = $_POST["action"] ?? "";

    // ======================================
    // ANALYZE GUIDED ANSWERS
    // ======================================

    if ($action === "analyze") {

        // CLEAR PREVIOUS PENDING RESULT

        unset($_SESSION["pending_diagnosis"]);

        $mode = $_POST["mode"] ?? "";

        if ($mode !== "guided") {

            diagnosisResponse([
                "error" =>
                    "Only guided diagnosis is supported."
            ], 400);
        }

        $group =
            $_POST["symptom_group"] ?? "";

        $code =
            $_POST["symptom_code"] ?? "";

        if (
            !is_string($group) ||
            !is_string($code) ||
            !isset($guidedAnswers[$group]) ||
            !in_array(
                $code,
                $guidedAnswers[$group],
                true
            )
        ) {

            diagnosisResponse([
                "error" =>
                    "Please select valid symptoms."
            ], 400);
        }

        // ==================================
        // FIND RULE IN MYSQL
        // ==================================

        $stmt = $pdo->prepare(
            "SELECT *
             FROM diagnostic_rules
             WHERE code = ?
               AND is_active = 1
             LIMIT 1"
        );

        $stmt->execute([$code]);

        $rule = $stmt->fetch(PDO::FETCH_ASSOC);

        // NO MATCHING RULE

        if (!$rule) {

            diagnosisResponse([
                "matched" => false,
                "analysis_token" => ""
            ]);
        }

        // ==================================
        // BUILD PRELIMINARY RESULT
        // ==================================

        $result = createResult($rule);

        // TEMPORARY SERVER-SIDE TOKEN

        $analysisToken = bin2hex(
            random_bytes(32)
        );

        $_SESSION["pending_diagnosis"] = [

            "token" => $analysisToken,

            "user_id" => $userId,

            "vehicle_id" => $vehicleId,

            "symptom_group" => $group,

            "symptom_code" => $code,

            "result" => $result,

            "created_at" => time()

        ];

        // RETURN RESULT WITHOUT SAVING

        diagnosisResponse([

            "matched" => true,

            "result" => $result,

            "analysis_token" => $analysisToken

        ]);
    }

    // ======================================
    // SAVE DIAGNOSIS
    // ======================================

    if ($action === "save") {

        $pending =
            $_SESSION["pending_diagnosis"]
            ?? null;

        $token =
            $_POST["analysis_token"] ?? "";

        if (
            !is_array($pending) ||
            !is_string($token) ||
            !isset($pending["token"]) ||
            !hash_equals(
                $pending["token"],
                $token
            ) ||
            (int) ($pending["user_id"] ?? 0)
                !== $userId ||
            (int) ($pending["vehicle_id"] ?? 0)
                !== $vehicleId ||
            time() -
                (int) ($pending["created_at"] ?? 0)
                > 1800
        ) {

            diagnosisResponse([
                "error" =>
                    "Diagnosis expired. Analyze again."
            ], 400);
        }

        $result = $pending["result"];

        // BEGIN TRANSACTION

        $pdo->beginTransaction();

        // SAVE DIAGNOSIS

        $stmt = $pdo->prepare(
            "INSERT INTO diagnoses
             (
                vehicle_id,
                rule_id,
                possible_cause,
                recommended_action,
                safety_warning,
                diagnosis_date
             )
             VALUES (?, ?, ?, ?, ?, NOW())"
        );

        $stmt->execute([

            $vehicleId,

            $result["rule_id"],

            $result["cause_en"],

            $result["action_en"],

            $result["warning_en"]

        ]);

        $diagnosisId = (int) $pdo->lastInsertId();

        // SAVE GUIDED QUESTION ANSWERS

        $stmt = $pdo->prepare(
            "INSERT INTO diagnosis_symptoms
             (
                diagnosis_id,
                symptom_code,
                answer
             )
             VALUES (?, ?, ?)"
        );

        $stmt->execute([

            $diagnosisId,

            $pending["symptom_code"],

            $pending["symptom_group"] . ":" .
            $pending["symptom_code"]

        ]);

        // SAVE BOTH RECORDS TOGETHER

        $pdo->commit();

        // PREVENT DUPLICATE SAVING

        unset($_SESSION["pending_diagnosis"]);

        diagnosisResponse([

            "success" => true,

            "diagnosis_id" => $diagnosisId

        ]);
    }

    diagnosisResponse([
        "error" => "Invalid action."
    ], 400);

} catch (PDOException $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    diagnosisResponse([
        "error" => "Database operation failed."
    ], 500);
}
?>
