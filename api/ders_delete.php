<?php
header("Content-Type: application/json; charset=UTF-8");
include "connect.php"; 


$data = json_decode(file_get_contents("php://input"), true);


if (isset($data['ders_id']) && is_numeric($data['ders_id']) && !empty($data['ders_id'])) {
    try {
        
        $sql = "DELETE FROM dersler WHERE ders_id = :id";
        $stmt = $pdo->prepare($sql);
        
        
        $stmt->execute([
            ':id' => $data['ders_id']
        ]);

        
        if ($stmt->rowCount() > 0) {
            echo json_encode(["status" => 200, "message" => "Ders başarıyla silindi."]);
        } else {
            echo json_encode(["status" => 404, "message" => "Ders bulunamadı veya zaten silinmiş."]);
        }
    } catch (PDOException $e) {
        
        echo json_encode(["status" => 500, "message" => "Sistemde teknik bir hata oluştu."]);
    }
} else {
    echo json_encode(["status" => 400, "message" => "Geçersiz veya eksik parametre."]);
}
?>