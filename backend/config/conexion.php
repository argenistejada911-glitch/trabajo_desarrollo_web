<?php
// conexion.php

$host = 'localhost';
$db   = 'fitstore'; // <-- Asegúrate que este sea EXACTAMENTE el nombre de tu BD en phpMyAdmin
$user = 'root';
$pass = '';         // <-- ¡Faltaba definir esta variable! Aunque esté vacía, debe existir.
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // Si hay error, lo mostramos para que sepas qué falla
    die("Error de conexión a la BD: " . $e->getMessage());
}
?>