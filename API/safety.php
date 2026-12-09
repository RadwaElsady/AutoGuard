
<?php

// =====================================
// AUTOGUARD - SAFETY GUIDES API
// =====================================

require_once __DIR__ . "/../includes/auth.php";

header("Content-Type: application/json; charset=utf-8");

// RETURN JSON

function safetyResponse($data, $status = 200) {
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
    safetyResponse([
        "error" => "Please login first."
    ], 401);
}

// READ-ONLY API

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    header("Allow: GET");

    safetyResponse([
        "error" => "Method not allowed."
    ], 405);
}

require_once __DIR__ . "/../includes/db.php";

try {

    $stmt = $pdo->prepare(
        "SELECT
            guide_key,
            title_en,
            title_ar,
            warning_en,
            warning_ar,
            steps_en,
            steps_ar
         FROM rescue_guides
         WHERE is_active = 1
         ORDER BY display_order ASC, id ASC"
    );

    $stmt->execute();

    $guides = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // CONVERT JSON STEPS INTO ARRAYS

    foreach ($guides as &$guide) {

        $englishSteps = json_decode(
            $guide["steps_en"],
            true
        );

        $arabicSteps = json_decode(
            $guide["steps_ar"],
            true
        );

        $guide["steps_en"] =
            is_array($englishSteps) ? $englishSteps : [];

        $guide["steps_ar"] =
            is_array($arabicSteps) ? $arabicSteps : [];
    }

    unset($guide);

    safetyResponse([
        "success" => true,
        "guides" => $guides
    ]);

} catch (PDOException $e) {

    safetyResponse([
        "error" => "Unable to load safety guides."
    ], 500);
}
?>
