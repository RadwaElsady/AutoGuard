
<?php

// ======================================
// AUTOGUARD - AUTHENTICATION
// ======================================

// START SESSION

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// CHECK IF USER IS LOGGED IN

function requireLogin($requiredRole = null) {

    // USER HAS NOT LOGGED IN

    if (!isset($_SESSION["user_id"])) {

        header("Location: login.html");
        exit;
    }

    // CHECK ACCOUNT ROLE

    if ($requiredRole !== null) {

        if (
            !isset($_SESSION["role"]) ||
            $_SESSION["role"] !== $requiredRole
        ) {

            header("Location: index.html");
            exit;
        }
    }
}

// DISPLAY USER DATA SAFELY

function safeText($value) {

    return htmlspecialchars(
        (string) $value,
        ENT_QUOTES,
        "UTF-8"
    );
}

?>
