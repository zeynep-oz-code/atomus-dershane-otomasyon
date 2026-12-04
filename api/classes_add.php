<?php
header("Content-Type: application/json; charset=UTF-8");

//php kod yazarken hata yaprsak soylesin
error_reporting(E_ALL);
ini_set('display_errors', 1);


include "connect.php";


$data = json_decode(file_get_contents("php://input"), true);


if (!empty($data["sinif_adi"]) && !empty($data["kapasite"])) {
    try {

    //  Aynı isimde sınıf var mı?
        $checkSql = "SELECT COUNT(*) FROM siniflar WHERE sinif_adi = :ad";
        $checkStmt = $pdo->prepare($checkSql);
        $checkStmt->execute([":ad" => trim($data["sinif_adi"])]);
        
        if ($checkStmt->fetchColumn() > 0) {
            http_response_code(400); 
            echo json_encode(["status" => 400, "message" => "Hata: Bu isimde bir sınıf zaten mevcut!"]);
            exit;
        }
        
        $sql = "INSERT INTO siniflar (sinif_adi, kapasite) VALUES (:ad, :kap)";

        
        $stmt = $pdo->prepare($sql);

        
        $stmt->execute([
            ":ad" => $data["sinif_adi"],
            ":kap" => $data["kapasite"]
        ]);

        
        echo json_encode(["status" => 201, "message" => "Sınıf başarıyla oluşturuldu!"]);

        
    } catch (PDOException $e) {
        
        
        echo json_encode(["status" => 500, "message" => "Veritabanı Hatası: " . $e->getMessage()]);
    }
} else { 
    echo json_encode(["status" => 400, "message" => "Lütfen sınıf adı ve kapasite alanlarını doldurun!"]);
}
?>