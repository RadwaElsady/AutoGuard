
<?php

// AUTOGUARD - CAR OWNER LOGIN

require_once "includes/db.php";
require_once "includes/auth.php";

// ALLOW POST REQUESTS ONLY

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: login.html");
    exit;
}

// READ LOGIN DATA

$email = trim($_POST["email"] ?? "");
$password = $_POST["password"] ?? "";

// VALIDATE INPUT

if (
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    $password === ""
) {
    header("Location: login.html?error=invalid");
    exit;
}

try {

    // FIND OWNER BY EMAIL

    $statement = $pdo->prepare(
        "SELECT id, name, password_hash, role
         FROM users
         WHERE email = ? AND role = ?"
    );

    $statement->execute([$email, "owner"]);

    $user = $statement->fetch();

    // CHECK EMAIL AND PASSWORD

    if (
        !$user ||
        !password_verify(
            $password,
            $user["password_hash"]
        )
    ) {
        header("Location: login.html?error=invalid");
        exit;
    }

    // CREATE NEW SESSION

    session_regenerate_id(true);

    $_SESSION["user_id"] = $user["id"];
    $_SESSION["name"] = $user["name"];
    $_SESSION["role"] = "owner";

    // OPEN OWNER DASHBOARD

    header("Location: owner_dashboard.php");
    exit;

} catch (PDOException $e) {

    header("Location: login.html?error=server");
    exit;
}

?>
