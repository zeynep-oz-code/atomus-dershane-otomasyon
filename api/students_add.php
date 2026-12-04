<?php

header("Content-Type: application/json; charset=UTF-8");


include "connect.php";


$data = json_decode(file_get_contents("php://input"), true);


if (!empty($data["ogrenci_ad"]) && !empty($data["ogrenci_soyad"])) {
    try {
        //aynı tel nosuna sahip  baska biri var mi
        if (!empty($data["ogrenci_tel"])) {
            $checkTelSql = "SELECT COUNT(*) FROM ogrenciler WHERE telefon = :tel";
            $checkTelStmt = $pdo->prepare($checkTelSql);
            $checkTelStmt->execute([":tel" => $data["ogrenci_tel"]]);
            
            if ($checkTelStmt->fetchColumn() > 0) {
                http_response_code(400);
                echo json_encode(["status" => 400, "message" => "Hata: Bu telefon numarası başka bir öğrenciye ait!"]);
                exit;
            }
        }
        
        $sql = "INSERT INTO ogrenciler (ad, soyad, telefon) VALUES (:ad, :soyad, :tel)";
        $stmt = $pdo->prepare($sql);

        
        $result = $stmt->execute([
            ":ad"    => $data["ogrenci_ad"],
            ":soyad" => $data["ogrenci_soyad"],
            ":tel"   => $data["ogrenci_tel"] ?? null 
        ]);

        if ($result) {
            
            http_response_code(201);
            echo json_encode(["status" => 201, "message" => "Öğrenci başarıyla kaydedildi!"]);
        } else {
            http_response_code(400);
            echo json_encode(["status" => 400, "message" => "Kayıt sırasında bir sorun oluştu."]);
        }

    } catch (PDOException $e) {
        
        http_response_code(500);
        echo json_encode(["status" => 500, "message" => "Veritabanı hatası: " . $e->getMessage()]);
    }
} else {
   
    http_response_code(400);
    echo json_encode(["status" => 400, "message" => "Eksik veri: Ad ve Soyad zorunludur!"]);
}
?>