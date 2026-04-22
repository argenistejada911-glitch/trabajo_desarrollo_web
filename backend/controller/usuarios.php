<?php
// controllers/usuarioController.php

function listarUsuarios($pdo) {
    try {
        $stmt = $pdo->query("SELECT * FROM usuarios");
        echo json_encode($stmt->fetchAll());
    } catch (Exception $e) {
        echo json_encode(['error' => $e->getMessage()]);
    }
}
?>