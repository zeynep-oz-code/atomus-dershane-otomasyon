document.addEventListener("DOMContentLoaded", function() {
    getLessons(); 

    const bransFiltre = document.getElementById("bransFiltre");
    const dersForm = document.getElementById("dersForm");
    const ogretmenSelect = document.getElementById("ogretmenSelect");

    // Branş seçildiğinde öğretmenleri getiren fonksiyon
    if (bransFiltre) {
        bransFiltre.addEventListener("change", function() {
            const bransId = this.value;
            if (bransId) {
                getTeachersByBrans(bransId);
            } else {
                ogretmenSelect.innerHTML = '<option value="">Önce Branş Seçiniz</option>';
            }
        });
    }

    // Yeni ders kaydetme formu gönderildiğinde
    if (dersForm) {
        dersForm.addEventListener("submit", async function(e) {
            e.preventDefault();
            
            if (!bransFiltre.value || !ogretmenSelect.value) {
                alert("Lütfen branş ve öğretmen seçimini eksiksiz yapın!");
                return;
            }

            const data = {
                
                ders_adi: bransFiltre.options[bransFiltre.selectedIndex].text,
                ogretmen_id: parseInt(ogretmenSelect.value)
            };

            try {
                const response = await fetch("api/ders_add.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });
                const result = await response.json();
                
                if (result.status === 201 || result.status === 200) {
                    alert("Ders başarıyla tanımlandı!");
                    dersForm.reset(); 
                    ogretmenSelect.innerHTML = '<option value="">Önce Branş Seçiniz</option>';
                    getLessons(); 
                } else {
                    alert("Hata: " + result.message);
                }
            } catch (error) {
                alert("Bağlantı hatası oluştu!");
            }
        });
    }
});

// 1. DERSLERİ ÇEKİP TABLOYA YAZAN FONKSİYON
async function getLessons() {
    const tabloBody = document.getElementById("ders-tablosu-body");
    const badge = document.getElementById("toplam_ders_badge");
    if (!tabloBody) return;

    try {
        const response = await fetch("api/ders_get.php");
        const result = await response.json();

        if (result.status === 200 && result.data) {
            tabloBody.innerHTML = "";
            if (badge) badge.textContent = `(Toplam: ${result.data.length})`;

            result.data.forEach(d => {
               
                let ogretmenGosterim = "Atanmamış";
                if (d.ogretmen_ad || d.ogretmen_soyad) {
                    ogretmenGosterim = `${d.ogretmen_ad || ""} ${d.ogretmen_soyad || ""}`.trim();
                } else if (d.ad_soyad) {
                    ogretmenGosterim = d.ad_soyad;
                }

                tabloBody.innerHTML += `
                    <tr>
                        <td>#${d.ders_id}</td>
                        <td style="font-weight: 600; color: #fff;">${d.ders_adi}</td>
                        <td><i class="fas fa-user-tie" style="color: #38bdf8; margin-right: 8px;"></i>${ogretmenGosterim}</td>
                        <td style="text-align: center;">
                            <button onclick="dersSil(${d.ders_id})" style="background: rgba(244, 63, 94, 0.1); color: var(--kirmizi); border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 0.85rem; transition: 0.2s;">
                                <i class="fas fa-trash-alt"></i> Sil
                            </button>
                        </td>
                    </tr>`;
            });

            if (result.data.length === 0) {
                tabloBody.innerHTML = `<tr><td colspan=\"4\" style=\"text-align:center; color: var(--gri-yazi); padding: 20px;\">Henüz tanımlanmış bir ders bulunmuyor.</td></tr>`;
            }
        }
    } catch (error) {
        tabloBody.innerHTML = `<tr><td colspan=\"4\" style=\"text-align:center; color: var(--kirmizi); padding: 20px;\">Veriler listelenirken hata oluştu!</td></tr>`;
    }
}

// 2. DERS SİLME FONKSİYONU
async function dersSil(id) {
    if (!confirm("Bu ders tanımını silmek istediğinize emin misiniz?")) return;
    try {
        const response = await fetch("api/ders_delete.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ders_id: id })
        });
        const result = await response.json();
        if (result.status === 200) {
            getLessons(); 
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert("Silme işlemi sırasında hata oluştu!");
    }
}

// 3. BRANŞA GÖRE ÖĞRETMENLERİ SEÇİM KUTUSUNA DOLDURMA
async function getTeachersByBrans(bransId) {
    const ogretmenSelect = document.getElementById("ogretmenSelect");
    ogretmenSelect.innerHTML = '<option value="">Yükleniyor...</option>';

    try {
        const response = await fetch(`api/teachers_get.php?brans_id=${bransId}`);
        const result = await response.json();

        if (result.status === 200 && result.data) {
            let options = '<option value="">Öğretmen Seçiniz</option>';
            
           
            const filtrelenmis = result.data.filter(t => t.brans_id == bransId);
            
            if (filtrelenmis.length === 0) {
                ogretmenSelect.innerHTML = '<option value="">Bu branşta kayıtlı öğretmen bulunamadı!</option>';
                return;
            }

            filtrelenmis.forEach(t => {
                options += `<option value="${t.ogretmen_id}">${t.ad} ${t.soyad}</option>`;
            });
            
            ogretmenSelect.innerHTML = options;
        } else {
            ogretmenSelect.innerHTML = '<option value="">Öğretmenler yüklenemedi</option>';
        }
    } catch (error) {
        ogretmenSelect.innerHTML = '<option value="">Sunucu hatası oluştu</option>';
    }
}