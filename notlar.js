document.addEventListener("DOMContentLoaded", function() {
    getNotlar();      
    getOgrenciler();  
    getSinavlar();    

    const notForm = document.getElementById("notForm");
    if (notForm) {
        notForm.addEventListener("submit", async function(e) {
            e.preventDefault();
            
            const notId = document.getElementById("not_id").value;
            // Ekleme mi güncelleme mi yapacağımızı id'ye bakarak belirliyoruz
            const data = {
                islem: notId ? "guncelle" : "ekle",
                not_id: notId ? notId : null,
                ogrenci_id: document.getElementById("ogrenci_select").value,
                sinav_id: document.getElementById("sinav_select").value,
                puan: document.getElementById("puan").value
            };

            if (!data.ogrenci_id || !data.sinav_id || data.puan === "") {
                alert("Lütfen tüm alanları eksiksiz doldurun!");
                return;
            }

            try {
                const response = await fetch("api/not_islem.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data)
                });
                const result = await response.json();
                
                if(result.status === 200 || result.status === 201) {
                    alert(result.message);
                    this.reset();
                    document.getElementById("not_id").value = "";
                    document.querySelector("#notForm button").innerHTML = '<i class="fas fa-save"></i> Notu Kaydet';
                    getNotlar(); 
                }
            } catch (error) {
                alert("İşlem yapılırken bağlantı hatası çıktı!");
            }
        });
    }
});

// 1. ÖĞRENCİ SEÇİM KUTUSUNU DOLDURMA
async function getOgrenciler() {
    const select = document.getElementById("ogrenci_select");
    if(!select) return;
    try {
        const response = await fetch("api/students_get.php");
        const result = await response.json();
        if(result.status === 200) {
            result.data.forEach(o => {
                select.innerHTML += `<option value="${o.ogrenci_id}">${o.ad} ${o.soyad}</option>`;
            });
        }
    } catch(e) {
        console.error("Öğrenciler getirilemedi");
    }
}

// 2. SINAV SEÇİM KUTUSUNU DOLDURMA
async function getSinavlar() {
    const select = document.getElementById("sinav_select");
    if(!select) return;
    try {
        const response = await fetch("api/sinav_islem.php?islem=listele");
        const result = await response.json();
        if(result.status === 200) {
            result.data.forEach(s => {
                select.innerHTML += `<option value="${s.sinav_id}">${s.sinav_adi}</option>`;
            });
        }
    } catch(e) {
        console.error("Sınavlar getirilemedi");
    }
}

// 3. MEVCUT NOTLARI LİSTELEME
async function getNotlar() {
    const tableBody = document.getElementById("notTabloBody");
    if(!tableBody) return;

    try {
        const response = await fetch("api/not_islem.php?islem=listele");
        const result = await response.json();

        if(result.status === 200 && result.data) {
            tableBody.innerHTML = "";
            
            if(result.data.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Henüz girilmiş not bulunmuyor.</td></tr>';
                return;
            }


result.data.forEach(n => {
    tableBody.innerHTML += `
        <tr>
            <td style="font-weight: 600; color: #fff;">${n.ogrenci_ad_soyad}</td>
            <td><span style="color:#38bdf8;">${n.sinav_adi}</span></td>
            <td style="font-weight:700; color:#22d3ee;">${n.puan}</td>
            <td style="text-align: center;">
                <div style="display:flex; justify-content:center; gap:15px;">
                    <button onclick="editNot(${n.not_id}, ${n.ogrenci_id}, ${n.sinav_id}, ${n.puan})" 
                            style="background:none; border:none; color:#fbbf24; cursor:pointer; font-weight:600;">
                        <i class="fas fa-edit"></i> Düzenle
                    </button>
                    <button onclick="deleteNot(${n.not_id})" 
                            style="background:none; border:none; color:#f43f5e; cursor:pointer; font-weight:600;">
                        <i class="fas fa-trash"></i> Sil
                    </button>
                </div>
            </td>
        </tr>`; 
});
            
        }
    } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#f43f5e;">Not listesi çekilirken hata oluştu!</td></tr>';
    }
}

// 4. NOT SİLME
async function deleteNot(id) {
    if(confirm("Bu öğrenci notunu silmek istediğinize emin misiniz?")) {
        try {
            await fetch("api/not_islem.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ islem: "sil", not_id: id })
            });
            getNotlar(); // Silindiyse listeyi yenile
        } catch(e) {
            alert("Silme işlemi başarısız!");
        }
    }
}

// 5. NOT DÜZENLEME MODUNU AÇMA
function editNot(id, ogrenci, sinav, puan) {
    document.getElementById("not_id").value = id;
    document.getElementById("ogrenci_select").value = ogrenci;
    document.getElementById("sinav_select").value = sinav;
    document.getElementById("puan").value = puan;
    
    // Buton metnini değiştiriyoruz ki kullanıcı güncelleyeceğini anlasın
    document.querySelector("#notForm button").innerHTML = '<i class="fas fa-edit"></i> Notu Güncelle';
    document.getElementById("notForm").scrollIntoView({ behavior: 'smooth' });
}