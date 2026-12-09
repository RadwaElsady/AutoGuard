
<?php

// ======================================
// AUTOGUARD - MAINTENANCE PAGE
// ======================================

// LOAD AUTHENTICATION FUNCTIONS

require_once __DIR__ . "/includes/auth.php";

// ONLY LOGGED-IN CAR OWNERS CAN ACCESS

requireLogin("owner");

// DISPLAY THE MAINTENANCE PAGE

readfile(__DIR__ . "/maintenance.html");

?>
