<?php
header("Content-Type: application/json; charset=UTF-8");
include "connect.php"; 

try {
    
    $sql = "SELECT 
                d.ders_id, 
                d.ders_adi, 
                d.ogretmen_id,
                o.ad AS ogretmen_ad, 
                o.soyad AS ogretmen_soyad
            FROM dersler d
            LEFT JOIN ogretmenler o ON d.ogretmen_id = o.ogretmen_id
            ORDER BY d.ders_id DESC";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute();
    $lessons = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(["status" => 200, "data" => $lessons]);

} catch (PDOException $e) {
    echo json_encode(["status" => 500, "message" => "Hata: " . $e->getMessage()]);
}
?>