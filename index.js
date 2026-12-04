document.addEventListener("DOMContentLoaded", function() {
    getStats();          
    getSonOgrenciler();  
});

// 1. İSTATİSTİK SAYILARINI ÇEKEN FONKSİYON
async function getStats() {
    try {
        
        const [ogrRes, ogrtRes, sinifRes, odemeRes] = await Promise.all([
            fetch("api/students_get.php"),
            fetch("api/teachers_get.php"),
            fetch("api/classes_get.php"),
            fetch("api/odeme_islem.php?islem=listele")
        ]);

        const students = await ogrRes.json();
        const teachers = await ogrtRes.json();
        const classes = await sinifRes.json();
        const payments = await odemeRes.json();

        
        document.getElementById("toplam_ogrenci").textContent = students.data ? students.data.length : 0;
        document.getElementById("toplam_ogretmen").textContent = teachers.data ? teachers.data.length : 0;
        document.getElementById("toplam_sinif").textContent = classes.data ? classes.data.length : 0;

        ı
        let toplamGelir = 0;
        if(payments.status === 200 && payments.data) {
            payments.data.forEach(p => {
                toplamGelir += parseFloat(p.miktar);
            });
        }
        
        
        document.getElementById("toplam_gelir").textContent = toplamGelir.toLocaleString('tr-TR') + " TL";

    } catch (error) {
        console.error("İstatistikler gelirken hata oluştu:", error);
    }
}

// 2. SON EKLENEN ÖĞRENCİLERİ TABLOYA BASAN FONKSİYON
async function getSonOgrenciler() {
    const tablo = document.getElementById("index_ogrenci_tablo");
    if (!tablo) return;

    try {
        const response = await fetch("api/students_get.php");
        const result = await response.json();
        
        if(result.status === 200 && result.data) {
            tablo.innerHTML = ""; 
            
            
            result.data.slice(0, 5).forEach(o => {
                tablo.innerHTML += `
                    <tr>
                        <td>${o.ogrenci_id}</td>
                        <td style="font-weight: 600; color: #fff;">${o.ad}</td>
                        <td>${o.soyad}</td>
                        <td><i class="fas fa-phone-alt" style="color: #38bdf8; font-size: 0.85rem; margin-right: 6px;"></i>${o.telefon}</td>
                    </tr>`;
            });
            
            if (result.data.length === 0) {
                tablo.innerHTML = `<tr><td colspan="4" style="text-align:center;">Henüz kayıtlı öğrenci yok.</td></tr>`;
            }
        }
    } catch (error) {
        tablo.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#f43f5e;">Veriler listelenirken hata çıktı!</td></tr>`;
        console.error("Öğrenci listesi çekilemedi:", error);
    }
}