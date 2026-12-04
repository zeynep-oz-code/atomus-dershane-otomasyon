<?php
header("Content-Type: application/json; charset=UTF-8");

// yaptigimz hatalari gormek icin
error_reporting(E_ALL);
ini_set('display_errors', 1);

include "connect.php";


$data = json_decode(file_get_contents("php://input"), true);

// Gerekli alanların dolu olup olmadığını kontrol ediyoruz
if (!empty($data["sinif_id"]) && !empty($data["sinif_adi"]) && !empty($data["kapasite"])) {
    try {
        $checkSql = "SELECT COUNT(*) FROM siniflar WHERE sinif_adi = :ad AND sinif_id != :id";
        $checkStmt = $pdo->prepare($checkSql);
        $checkStmt->execute([
            ":ad" => trim($data["sinif_adi"]),
            ":id" => $data["sinif_id"]
        ]);
        
        if ($checkStmt->fetchColumn() > 0) {
            http_response_code(400); 
            echo json_encode(["status" => 400, "message" => "Hata: Bu sınıf ismi başka bir sınıf tarafından kullanılıyor!"]);
            exit;
        }
        
        $sql = "UPDATE siniflar SET 
                sinif_adi = :ad, 
                kapasite = :kap 
                WHERE sinif_id = :id";
        
       
        $stmt = $pdo->prepare($sql);
        
        
        $result = $stmt->execute([
            ":ad" => $data["sinif_adi"],
            ":kap" => $data["kapasite"],
            ":id" => $data["sinif_id"]
        ]);

        if ($result) {
            echo json_encode([
                "status" => 200, 
                "message" => "Sınıf bilgileri başarıyla güncellendi!"
            ]);
        } else {
            echo json_encode([
                "status" => 500, 
                "message" => "Güncelleme işlemi yapılamadı."
            ]);
        }

    } catch (PDOException $e) {
       
        echo json_encode([
            "status" => 500, 
            "message" => "Veritabanı Hatası: " . $e->getMessage()
        ]);
    }
} else {
    
    echo json_encode([
        "status" => 400, 
        "message" => "Eksik veri gönderildi. Lütfen tüm alanları doldurun."
    ]);
}
?>