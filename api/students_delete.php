<?php

header("Content-Type: application/json; charset=UTF-8");


include "connect.php";


$data = json_decode(file_get_contents("php://input"), true);


if (!empty($data["ogrenci_id"])) {
    try {
        
        $sql = "DELETE FROM ogrenciler WHERE ogrenci_id = :id";
        $stmt = $pdo->prepare($sql);

        
        $stmt->execute([
            ":id" => $data["ogrenci_id"]
        ]);

        
        if ($stmt->rowCount() > 0) {
            http_response_code(200);
            echo json_encode(["status" => 200, "message" => "Öğrenci başarıyla silindi."]);
        } else {
            http_response_code(404);
            echo json_encode(["status" => 404, "message" => "Öğrenci bulunamadı veya zaten silinmiş."]);
        }

    } catch (PDOException $e) {
      
        http_response_code(500);
        echo json_encode(["status" => 500, "message" => "Veritabanı hatası: " . $e->getMessage()]);
    }
} else {
    
    http_response_code(400);
    echo json_encode(["status" => 400, "message" => "Hata: Silinecek öğrencinin ID bilgisi eksik!"]);
}
?>