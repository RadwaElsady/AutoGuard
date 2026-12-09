
<?php

// ======================================
// AUTOGUARD - MY VEHICLES PAGE
// ======================================

// LOAD AUTHENTICATION FUNCTIONS

require_once __DIR__ . "/includes/auth.php";

// ALLOW LOGGED-IN CAR OWNERS ONLY

requireLogin("owner");

// LOAD THE EXISTING VEHICLES PAGE

readfile(__DIR__ . "/vehicles.html");

?>
