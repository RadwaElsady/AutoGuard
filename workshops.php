
<?php

require_once __DIR__ . "/includes/auth.php";

requireLogin("owner");

readfile(__DIR__ . "/workshops.html");

?>

