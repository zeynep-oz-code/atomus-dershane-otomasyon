document.addEventListener("DOMContentLoaded", function() {
    getDersler();  
    getSinavlar(); 

    const sinavForm = document.getElementById("sinavForm");
    
    if (sinavForm) {
        sinavForm.addEventListener("submit", async function(e) {
            e.preventDefault(); 

            const submitBtn = document.getElementById("submitBtn");
            const isUpdate = submitBtn.dataset.mode === "update";

            
            const data = {
                islem: isUpdate ? 'guncelle' : 'ekle',
                sinav_adi: document.getElementById('sinav_adi').value,
                ders_id: document.getElementById('ders_id').value,
                sinav_tarihi: document.getElementById('sinav_tarihi').value
            };

            if (isUpdate) {
                data.sinav_id = submitBtn.dataset.id;
            }

            try {
                const response = await fetch("api/sinav_islem.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });

                const result = await response.json();
                
                if (result.status === 200 || result.status === 201) {
                    sinavForm.reset();
                    resetSubmitButton(); 
                    getSinavlar();       
                } else {
                    alert("Hata Oluştu: " + result.message);
                }
            } catch (error) {
                alert("İşlem yapılırken internet bağlantısı hatası oluştu!");
            }
        });
    }
});

// 1. DERS SEÇENEKLERİNİ VERİTABANINDAN ALIP KUTUYA YAZMA
async function getDersler() {
    const dersSelect = document.getElementById("ders_id");
    if (!dersSelect) return;
    try {
        const response = await fetch("api/ders_get.php"); 
        const result = await response.json();

        if (result.status === 200) {
            dersSelect.innerHTML = '<option value="">İlgili Dersi Seçiniz...</option>';
            result.data.forEach(ders => {
                dersSelect.innerHTML += `<option value="${ders.ders_id}">${ders.ders_adi}</option>`;
            });
        }
    } catch (error) {
        console.error("Ders listesi yüklenemedi!");
    }
}

// 2. SINAV LİSTESİNİ EKRENA BASMA
async function getSinavlar() {
    const tableBody = document.getElementById("sinavTablo");
    if(!tableBody) return;

    try {
        const response = await fetch("api/sinav_islem.php?islem=listele"); 
        const result = await response.json();

        if (result.status === 200) {
            tableBody.innerHTML = "";
            
            if(result.data.length === 0){
                tableBody.innerHTML = "<tr><td colspan='5' style='text-align:center;'>Henüz planlanan bir sınav yok.</td></tr>";
                return;
            }

            result.data.forEach(sinav => {
                tableBody.innerHTML += `
                    <tr>
                        <td>#${sinav.sinav_id}</td>
                        <td style="font-weight: 600; color:#fff;">${sinav.sinav_adi}</td>
                        <td><span style="color:#38bdf8;">${sinav.ders_adi}</span></td>
                        <td>${sinav.sinav_tarihi}</td>
                        <td>
                            <div style="display: flex; gap: 15px;">
                                <button onclick="editSinav(${sinav.sinav_id}, '${sinav.sinav_adi}', ${sinav.ders_id}, '${sinav.sinav_tarihi}')" 
                                        style="background:none; border:none; color:#fbbf24; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px;">
                                    <i class="fas fa-edit"></i> Düzenle
                                </button>
                                <button onclick="deleteSinav(${sinav.sinav_id})" 
                                        style="background:none; border:none; color:#f43f5e; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px;">
                                    <i class="fas fa-trash-alt"></i> Kaldır
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });
        }
    } catch (error) {
        tableBody.innerHTML = "<tr><td colspan='5' style='text-align:center; color:#f43f5e;'>Sınav listesi yüklenirken veri okuma hatası oluştu.</td></tr>";
    }
}

// 3. DÜZENLEME MODUNA GEÇİŞ (VERİLERİ INPUTLARA BASAR)
function editSinav(id, ad, dersId, tarih) {
    document.getElementById('sinav_adi').value = ad;
    document.getElementById('ders_id').value = dersId;
    document.getElementById('sinav_tarihi').value = tarih;

    const submitBtn = document.getElementById("submitBtn");
    submitBtn.innerText = "Sınavı Güncelle";
    submitBtn.dataset.mode = "update";
    submitBtn.dataset.id = id;
    
    document.getElementById('sinavForm').scrollIntoView({ behavior: 'smooth' });
}

// Butonu eski haline alan minik yardımcı fonksiyon
function resetSubmitButton() {
    const submitBtn = document.getElementById("submitBtn");
    submitBtn.innerText = "Sınavı Kaydet";
    delete submitBtn.dataset.mode;
    delete submitBtn.dataset.id;
}

// 4. PLANLANAN SINAVI SİLME FONKSİYONU
async function deleteSinav(id) {
    if (confirm("Bu sınav kaydını silmek istediğinize emin misiniz? Sınava ait notlar etkilenebilir!")) {
        try {
            const response = await fetch("api/sinav_islem.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ islem: 'sil', sinav_id: id })
            });
            const result = await response.json();
            if (result.status === 200) {
                getSinavlar(); 
            } else {
                alert("Silme hatası: " + result.message);
            }
        } catch (error) {
            alert("Silme talebi gönderilirken bağlantı koptu!");
        }
    }
}