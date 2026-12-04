<?php
header("Content-Type: application/json; charset=UTF-8");
include "connect.php"; 

$data = json_decode(file_get_contents("php://input"), true); 

if (!empty($data["ad"]) && !empty($data["soyad"])) { 
    try {
        // ayni telefon nosuna ait baska kayıt var mı
        if (!empty($data["telefon"])) {
            $checkTelSql = "SELECT COUNT(*) FROM ogretmenler WHERE telefon = :tel";
            $checkTelStmt = $pdo->prepare($checkTelSql);
            $checkTelStmt->execute([":tel" => $data["telefon"]]);
            
            if ($checkTelStmt->fetchColumn() > 0) {
                http_response_code(400); 
                echo json_encode(["status" => 400, "message" => "Hata: Bu telefon numarası ile kayıtlı bir öğretmen zaten var!"]);
                exit;
            }
        }

        // ayni ad soyad baska ogretmen var mi kontrol
        $checkNameSql = "SELECT COUNT(*) FROM ogretmenler WHERE ad = :ad AND soyad = :soyad";
        $checkNameStmt = $pdo->prepare($checkNameSql);
        $checkNameStmt->execute([
            ":ad"    => $data["ad"],
            ":soyad" => $data["soyad"]
        ]);

        if ($checkNameStmt->fetchColumn() > 0) {
            http_response_code(400);
            echo json_encode(["status" => 400, "message" => "Hata: Bu isim ve soyisimde bir öğretmen zaten mevcut!"]);
            exit;
        }

        
        $sql = "INSERT INTO ogretmenler (ad, soyad, brans_id, telefon) 
                VALUES (:ad, :soyad, :brans, :tel)"; 
        
        $stmt = $pdo->prepare($sql); 
        $result = $stmt->execute([ 
            ":ad"    => $data["ad"], 
            ":soyad" => $data["soyad"], 
            ":brans" => $data["brans_id"], 
            ":tel"   => $data["telefon"] 
        ]); 

        echo json_encode(["status" => 201, "message" => "Öğretmen başarıyla eklendi!"]); 

    } catch (PDOException $e) { 
        http_response_code(500); 
        echo json_encode(["status" => 500, "message" => "Hata: " . $e->getMessage()]); 
    }
}
?>