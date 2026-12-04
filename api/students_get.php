<?php

header("Content-Type: application/json; charset=UTF-8");


include "connect.php";

try {
    
    $sql = "SELECT ogrenci_id, ad, soyad, telefon, kayit_tarihi FROM ogrenciler ORDER BY ogrenci_id DESC";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    
    $students = $stmt->fetchAll(PDO::FETCH_ASSOC);

   
    http_response_code(200);
    echo json_encode([
        "status" => 200,
        "data" => $students
    ]);

} catch (PDOException $e) {

    http_response_code(500); 
    echo json_encode([
        "status" => 500,
        "message" => "Verileri çekerken hata oluştu: " . $e->getMessage()
    ]);
}
?>