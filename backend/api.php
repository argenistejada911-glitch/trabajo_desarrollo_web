<?php
// api.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config/conexion.php';
require_once 'controller/productos.php';
require_once 'controller/auth.php';

$action = $_GET['action'] ?? '';
$cat    = $_GET['cat']    ?? 'all';

// Leer body JSON para las peticiones POST
$data = json_decode(file_get_contents("php://input"), true) ?? [];

// UN SOLO switch con todos los casos
switch ($action) {

    // ── PRODUCTOS ──────────────────────────────
    case 'listar':
        listarProductos($pdo, $cat);
        break;

    case 'crear':
        crearProducto($pdo, $data);
        break;

    case 'eliminar':
        eliminarProducto($pdo, $data);
        break;

    // ── AUTH ───────────────────────────────────
    case 'register':
        registrarUsuario($pdo, $data);
        break;

    case 'login':
        loginUsuario($pdo, $data);
        break;

    case 'logout':
        session_start();
        session_destroy();
        echo json_encode(['ok' => true]);
        break;

    // ── PEDIDOS ────────────────────────────────
    case 'guardarPedido':
        guardarPedido($pdo, $data);
        break;

    default:
        http_response_code(404);
        echo json_encode(['ok' => false, 'msg' => 'Acción no encontrada: ' . $action]);
        break;
}
?>
