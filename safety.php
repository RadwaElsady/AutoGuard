
<?php

// AUTOGUARD - SAFETY GUIDES PAGE

require_once __DIR__ . "/includes/auth.php";

// ONLY LOGGED-IN CAR OWNERS

requireLogin("owner");

// DISPLAY SAFETY GUIDES

readfile(__DIR__ . "/safety.html");

?>
