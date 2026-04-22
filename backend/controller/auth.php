<?php

function registrarUsuario($pdo, $data) {
    try {
        // Verificar si el correo ya existe
        $check = $pdo->prepare("SELECT id FROM usuarios WHERE email = ?");
        $check->execute([$data['email']]);
        
        if ($check->rowCount() > 0) {
            echo json_encode(['ok' => false, 'msg' => 'El correo ya está registrado']);
            return;
        }

        // Hashear la contraseña
        $passwordHash = password_hash($data['password'], PASSWORD_DEFAULT);

        $sql = "INSERT INTO usuarios (name, email, password) VALUES (?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$data['name'], $data['email'], $passwordHash]);

        $userId = $pdo->lastInsertId();

        echo json_encode([
            'ok'   => true,
            'msg'  => 'Usuario registrado',
            'user' => [
                'id'    => $userId,
                'name'  => $data['name'],
                'email' => $data['email'],
                'role'  => 'user'
            ]
        ]);
    } catch (Exception $e) {
        echo json_encode(['ok' => false, 'msg' => 'Error: ' . $e->getMessage()]);
    }
}

function loginUsuario($pdo, $data) {
    try {
        if (empty($data['email']) || empty($data['password'])) {
            echo json_encode(['ok' => false, 'msg' => 'Correo y contraseña requeridos']);
            return;
        }

        $stmt = $pdo->prepare("SELECT id, name, email, password, role FROM usuarios WHERE email = ?");
        $stmt->execute([$data['email']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($data['password'], $user['password'])) {
            echo json_encode(['ok' => false, 'msg' => 'Correo o contraseña incorrectos']);
            return;
        }

        echo json_encode([
            'ok'   => true,
            'msg'  => 'Login exitoso',
            'user' => [
                'id'    => $user['id'],
                'name'  => $user['name'],
                'email' => $user['email'],
                'role'  => $user['role']
            ]
        ]);
    } catch (Exception $e) {
        echo json_encode(['ok' => false, 'msg' => 'Error: ' . $e->getMessage()]);
    }
}
?>