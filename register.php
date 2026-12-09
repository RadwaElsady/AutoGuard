
<?php

// AUTOGUARD - CAR OWNER REGISTRATION

require_once "includes/db.php";
require_once "includes/auth.php";

// ALLOW POST REQUESTS ONLY

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: register.html");
    exit;
}

// READ USER DATA

$name = trim($_POST["name"] ?? "");
$email = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";
$role = $_POST["role"] ?? "owner";

// VALIDATE USER DATA

if (
    $name === "" ||
    strlen($name) > 100 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 150 ||
    strlen($password) < 8 ||
    $role !== "owner"
) {
    header("Location: register.html?error=invalid");
    exit;
}

try {

    // CHECK IF EMAIL ALREADY EXISTS

    $check = $pdo->prepare(
        "SELECT id FROM users WHERE email = ?"
    );

    $check->execute([$email]);

    if ($check->fetch()) {
        header("Location: register.html?error=email");
        exit;
    }

    // HASH PASSWORD BEFORE SAVING

    $hashedPassword = password_hash(
        $password,
        PASSWORD_DEFAULT
    );

    // INSERT NEW CAR OWNER

    $insert = $pdo->prepare(
        "INSERT INTO users
        (name, email, password_hash, role)
        VALUES (?, ?, ?, ?)"
    );

    $insert->execute([
        $name,
        $email,
        $hashedPassword,
        "owner"
    ]);

    // GET NEW USER ID

    $userId = $pdo->lastInsertId();

    // CREATE LOGIN SESSION

    session_regenerate_id(true);

    $_SESSION["user_id"] = $userId;
    $_SESSION["name"] = $name;
    $_SESSION["role"] = "owner";

    // OPEN OWNER DASHBOARD

    header("Location: owner_dashboard.php");
    exit;

} catch (PDOException $e) {

    if ($e->getCode() == "23000") {
        header("Location: register.html?error=email");
    } else {
        header("Location: register.html?error=server");
    }

    exit;
}

?>
