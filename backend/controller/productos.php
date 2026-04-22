<?php
// controller/productos.php

function listarProductos($pdo, $cat) {
    if ($cat === 'all') {
        $stmt = $pdo->query("SELECT * FROM producto");
    } else {
        $stmt = $pdo->prepare("SELECT * FROM producto WHERE category = ?");
        $stmt->execute([$cat]);
    }
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function crearProducto($pdo, $data) {
    try {
        $sql = "INSERT INTO producto (name, category, titulo, descripcion, precio) VALUES (?, ?, ?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $data['name']        ?? '',
            $data['category']    ?? '',
            $data['titulo']      ?? $data['name'] ?? '',
            $data['descripcion'] ?? '',
            $data['price']       ?? $data['precio'] ?? 0
        ]);
        echo json_encode(['ok' => true, 'msg' => 'Producto creado', 'id' => $pdo->lastInsertId()]);
    } catch (Exception $e) {
        echo json_encode(['ok' => false, 'msg' => 'Error: ' . $e->getMessage()]);
    }
}

function eliminarProducto($pdo, $data) {
    $id = $data['id'] ?? null;
    if (!$id) {
        echo json_encode(['ok' => false, 'msg' => 'ID no proporcionado']);
        return;
    }
    try {
        $stmt = $pdo->prepare("DELETE FROM producto WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['ok' => true, 'msg' => 'Producto eliminado']);
    } catch (Exception $e) {
        echo json_encode(['ok' => false, 'msg' => 'Error: ' . $e->getMessage()]);
    }
}
?>