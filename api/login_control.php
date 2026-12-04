<?php
ob_clean(); // Önceki tüm çıktıları temizle
header('Content-Type: application/json; charset=utf-8');

// connect.php ile aynı klasörde olduğun için 
include_once 'connect.php'; 

//oturum yonetimini baslatma
session_start();

$json = file_get_contents('php://input');
$data = json_decode($json, true);

if ($data && isset($pdo)) {
    $kadi = $data['kullanici_adi'];
    $sifre = $data['sifre'];

    try {
        
        $sorgu = $pdo->prepare("SELECT * FROM kullanicilar WHERE kullanici_adi = ?");

        $sorgu->execute([$kadi]);
        $user = $sorgu->fetch(PDO::FETCH_ASSOC);

        if ($user) {//kullanici adini bulduysa bu bloga gelir
            //hashlenmis haliyle veya dumduz metin haliyle uyusuyorsa
            if (password_verify($sifre, $user['sifre']) || $sifre === $user['sifre']) {
                
            //session oturum hafızasina kaydetme
                $_SESSION['user_id'] = $user['kullanici_id'];
                
                
                echo json_encode(["status" => 200, "message" => "Giriş başarılı"]);
                exit();
            }
        }
        
       
        echo json_encode(["status" => 401, "message" => "Kullanıcı adı veya şifre hatalı"]);

    } catch (PDOException $e) {
        echo json_encode(["status" => 500, "message" => "Sorgu hatası"]);
    }
}
?>