<?php
header("Content-Type: application/json; charset=UTF-8");
include "connect.php";

$method = $_SERVER['REQUEST_METHOD'];
$islem = isset($_GET['islem']) ? $_GET['islem'] : '';

if ($method === 'POST') {

    
    $data = json_decode(file_get_contents("php://input"), true);

    
    $action = isset($data['islem']) ? $data['islem'] : '';

    if ($action === 'ekle') {
        try {
            
            $checkSql = "SELECT COUNT(*) FROM notlar WHERE ogrenci_id = ? AND sinav_id = ?";
            $checkStmt = $pdo->prepare($checkSql);
            $checkStmt->execute([$data['ogrenci_id'], $data['sinav_id']]);

            if ($checkStmt->fetchColumn() > 0) {
                
                http_response_code(400); 
                echo json_encode([
                    "status" => 400, 
                    "message" => "Hata: Bu öğrenciye bu sınav için zaten bir not girişi yapılmış!"
                ]);
                exit;
            }

            
            $sql = "INSERT INTO notlar (ogrenci_id, sinav_id, puan) VALUES (?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['ogrenci_id'], $data['sinav_id'], $data['puan']]);
            
            http_response_code(201); 
            echo json_encode(["status" => 201, "message" => "Not başarıyla kaydedildi."]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["status" => 500, "message" => "Hata: " . $e->getMessage()]);
        }
        exit;
    }

    
    elseif ($action === 'guncelle') {
        try {
            $sql = "UPDATE notlar SET ogrenci_id = ?, sinav_id = ?, puan = ? WHERE not_id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['ogrenci_id'], $data['sinav_id'], $data['puan'], $data['not_id']]);
            echo json_encode(["status" => 200, "message" => "Not başarıyla güncellendi."]);
        } catch (PDOException $e) {
            echo json_encode(["status" => 500, "message" => "Hata: " . $e->getMessage()]);
        }
    } 
    elseif ($action === 'sil') {
        try {
            $sql = "DELETE FROM notlar WHERE not_id = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$data['not_id']]);
            echo json_encode(["status" => 200, "message" => "Not silindi."]);
        } catch (PDOException $e) {
            echo json_encode(["status" => 500, "message" => "Hata: " . $e->getMessage()]);
        }
    }
} 
elseif ($method === 'GET' && $islem === 'listele') {
    try {
        
        $sql = "SELECT n.*, CONCAT(o.ad, ' ', o.soyad) AS ogrenci_ad_soyad, s.sinav_adi, s.sinav_tarihi 
                FROM notlar n 
                JOIN ogrenciler o ON n.ogrenci_id = o.ogrenci_id 
                JOIN sinavlar s ON n.sinav_id = s.sinav_id 
                ORDER BY n.not_id DESC";
        $stmt = $pdo->query($sql);
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(["status" => 200, "data" => $data]);
    } catch (PDOException $e) {
        echo json_encode(["status" => 500, "message" => $e->getMessage()]);
    }
}
?>