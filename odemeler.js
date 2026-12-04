document.addEventListener("DOMContentLoaded", function() {
    getOdemeler();   
    getOgrenciler();  
    
    const tarihInput = document.getElementById("odeme_tarihi");
    if(tarihInput) {
        tarihInput.value = new Date().toISOString().split('T')[0];
    }

    const odemeForm = document.getElementById("odemeForm");
    if (odemeForm) {
        odemeForm.addEventListener("submit", async function(e) {
            e.preventDefault();
            
            const data = {
                islem: "ekle",
                ogrenci_id: document.getElementById("ogrenci_select").value,
                miktar: document.getElementById("miktar").value,
                odeme_turu: document.getElementById("odeme_turu").value,
                odeme_tarihi: document.getElementById("odeme_tarihi").value
            };

            try {
                const response = await fetch("api/odeme_islem.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if(result.status === 201) {
                    alert(result.message);
                    this.reset();
                    if(tarihInput) tarihInput.value = new Date().toISOString().split('T')[0];
                    getOdemeler(); 
                } else {
                    alert("Hata: " + result.message);
                }
            } catch (error) {
                alert("Bağlantı kesildi, ödeme eklenemedi!");
            }
        });
    }
});

// 1. FORM İÇİNDEKİ ÖĞRENCİLERİ GETİRME
async function getOgrenciler() {
    const select = document.getElementById("ogrenci_select");
    if(!select) return;
    try {
        
        const response = await fetch("api/students_get.php?t=" + new Date().getTime());
        
        const result = await response.json();
        if(result.status === 200 && result.data) {
            
            select.innerHTML = '<option value="">Öğrenci Seçiniz...</option>';
            
            result.data.forEach(o => {
                select.innerHTML += `<option value="${o.ogrenci_id}">${o.ad} ${o.soyad}</option>`;
            });
        }
    } catch(e) {
        console.error("Öğrenciler getirilemedi:", e);
    }
}

// 2. ÖDEMELERİ LİSTELEME VE KASA HESAPLAMA
async function getOdemeler() {
    const tablo = document.getElementById("odemeTabloBody");
    const kasaSpan = document.getElementById("toplamKasa");
    if(!tablo) return;

    tablo.innerHTML = '<tr><td colspan="6" style="text-align:center;"><i class="fas fa-spinner fa-spin"></i> İşlemler yükleniyor...</td></tr>';

    try {
        const response = await fetch("api/odeme_islem.php?islem=listele");
        const result = await response.json();

        if(result.status === 200 && result.data) {
            tablo.innerHTML = "";
            let toplamKasa = 0;

            if(result.data.length === 0) {
                tablo.innerHTML = '<tr><td colspan="6" style="text-align:center;">Henüz bir tahsilat kaydı girilmemiş.</td></tr>';
                if(kasaSpan) kasaSpan.textContent = "0 ₺";
                return;
            }

            result.data.forEach(o => {
                toplamKasa += parseFloat(o.miktar); 
                
                
                let gosterilecekTur = o.odeme_turu;
                
                
                tablo.innerHTML += `
                    <tr>
                        <td>#${o.odeme_id}</td>
                        <td style="font-weight: 600; color: #fff;">${o.ad} ${o.soyad}</td>
                        <td style="font-weight: 700; color: #22d3ee;">${parseFloat(o.miktar).toLocaleString('tr-TR')} ₺</td>
                        <td><span style="background: rgba(56,189,248,0.1); color:#38bdf8; padding:3px 8px; border-radius:5px; font-size:0.85rem;">${gosterilecekTur}</span></td>
                        <td>${o.odeme_tarihi}</td>
                        <td style="text-align: center;">
                            <button onclick="iptalEt(${o.odeme_id})" 
                                    style="color: #f43f5e; background: none; border: none; font-weight: 600; cursor: pointer;">
                                <i class="fas fa-times-circle"></i> İptal Et
                            </button>
                        </td>
                    </tr>`;
            });
            
            if (kasaSpan) {
                kasaSpan.textContent = toplamKasa.toLocaleString('tr-TR') + " ₺";
            }
        }
    } catch (error) {
        tablo.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#f43f5e;">Finansal veriler çekilirken bir hata oluştu.</td></tr>';
    }
}

// 3. ÖDEME İPTALİ (SİLME)
async function iptalEt(id) {
    if(confirm("Bu ödeme kaydını listeden silmek/iptal etmek istediğinize emin misiniz? Kasa miktarı düşecektir.")) {
        try {
            const response = await fetch("api/odeme_islem.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ islem: "sil", odeme_id: id })
            });
            const result = await response.json();
            if(result.status === 200) {
                getOdemeler(); 
            } else {
                alert(result.message);
            }
        } catch (error) {
            alert("İptal işlemi sırasında sistemsel bir hata oluştu!");
        }
    }
}