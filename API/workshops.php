
<?php

// ==========================================
// AUTOGUARD - WORKSHOP DIRECTORY API
// ==========================================

require_once __DIR__ . "/../includes/auth.php";

header("Content-Type: application/json; charset=utf-8");

function workshopResponse($data, $status = 200) {
    http_response_code($status);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}

// OWNER AUTHENTICATION

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "owner"
) {
    workshopResponse([
        "error" => "Please log in first."
    ], 401);
}

// GET REQUESTS ONLY

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    header("Allow: GET");

    workshopResponse([
        "error" => "Method not allowed."
    ], 405);
}

require_once __DIR__ . "/../includes/db.php";

// READ FILTERS

$governorate = $_GET["governorate"] ?? "";
$service = $_GET["service"] ?? "";
$search = trim($_GET["search"] ?? "");

// VALIDATE TYPES

if (
    !is_string($governorate) ||
    !is_string($service) ||
    !is_string($search)
) {
    workshopResponse([
        "error" => "Invalid filters."
    ], 400);
}

// ALLOWED SERVICES

$allowedServices = [
    "",
    "general",
    "brakes",
    "tires",
    "electrical"
];

if (!in_array($service, $allowedServices, true)) {
    workshopResponse([
        "error" => "Invalid service."
    ], 400);
}

if (
    mb_strlen($governorate) > 50 ||
    mb_strlen($search) > 100
) {
    workshopResponse([
        "error" => "Search is too long."
    ], 400);
}

try {

    $sql = "
        SELECT
            id,
            name_en,
            name_ar,
            governorate,
            service,
            description_en,
            description_ar,
            phone,
            listing_type
        FROM sample_workshops
        WHERE is_active = 1
    ";

    $params = [];

    // GOVERNORATE FILTER

    if ($governorate !== "") {

        $sql .= " AND governorate = ?";

        $params[] = $governorate;
    }

    // MULTIPLE SERVICE SUPPORT

    if ($service !== "") {

        $sql .= " AND FIND_IN_SET(?, service) > 0";

        $params[] = $service;
    }

    // SEARCH BY NAME OR DESCRIPTION

    if ($search !== "") {

        $sql .= "
            AND (
                name_en LIKE ?
                OR name_ar LIKE ?
                OR description_en LIKE ?
                OR description_ar LIKE ?
            )
        ";

        $term = "%" . $search . "%";

        for ($i = 0; $i < 4; $i++) {
            $params[] = $term;
        }
    }

    $sql .= "
        ORDER BY governorate, name_en
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute($params);

    $workshops = $stmt->fetchAll(
        PDO::FETCH_ASSOC
    );

    workshopResponse([
        "success" => true,
        "count" => count($workshops),
        "workshops" => $workshops,
        "notice" => "Public listing data; confirm details before visiting."
    ]);

} catch (PDOException $e) {

    workshopResponse([
        "error" => "Unable to load workshop data."
    ], 500);
}

?>
