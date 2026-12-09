
<?php

// ======================================
// AUTOGUARD - DIAGNOSIS PAGE
// ======================================

// LOAD AUTHENTICATION FUNCTIONS

require_once __DIR__ . "/includes/auth.php";

// ALLOW LOGGED-IN CAR OWNERS ONLY

requireLogin("owner");

// DISPLAY THE EXISTING DIAGNOSIS PAGE

readfile(__DIR__ . "/diagnosis.html");

?>
