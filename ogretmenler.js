
let editTeacherId = null;

// 1. ÖĞRETMENLERİ SUNUCUDAN ÇEKİP LİSTELEME FONKSİYONU
async function getTeachers() {
    const tableBody = document.querySelector(".liste-tablosu tbody");
    const totalCounter = document.getElementById("toplam_sayi");

    try {
        const response = await fetch("api/teachers_get.php?t=" + new Date().getTime());
        const result = await response.json();
        const teachersArray = result.data || [];

        if (totalCounter) {
            totalCounter.innerText = teachersArray.length;
        }

        if (tableBody) {
            tableBody.innerHTML = ""; 

            if (teachersArray.length === 0) {
                tableBody.innerHTML = "<tr><td colspan='5' style='text-align:center;'>Sistemde henüz kayıtlı bir öğretmen bulunmuyor.</td></tr>";
            } else {
                teachersArray.forEach(teacher => {
                    
                    const teacherData = JSON.stringify(teacher).replace(/"/g, '&quot;');
                    
                    const row = `
                        <tr>
                            <td>#${teacher.ogretmen_id}</td>
                            <td><strong>${teacher.ad} ${teacher.soyad}</strong></td>
                            <td>${teacher.brans_adi ? teacher.brans_adi : 'Belirtilmemiş'}</td>
                            <td>${teacher.telefon ? teacher.telefon : '-'}</td>
                            <td style="text-align: center; display: flex; justify-content: center; gap: 15px;">
                                <button onclick="openEditMode(${teacherData})" class="duzenle-butonu" style="background:none; border:none; color:#38bdf8; cursor:pointer; font-weight:600;">
                                    <i class="fas fa-edit"></i> Düzenle
                                </button>
                                <button onclick="deleteTeacher(${teacher.ogretmen_id})" class="sil-butonu" style="background:none; border:none; color:#f43f5e; cursor:pointer; font-weight:600;">
                                    <i class="fas fa-trash-alt"></i> Sil
                                </button>
                            </td>
                        </tr>`;
                    tableBody.insertAdjacentHTML('beforeend', row);
                });
            }
        }
    } catch (error) {
        if (tableBody) {
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#f43f5e;">Veriler çekilirken sunucu hatası oluştu.</td></tr>';
        }
    }
}

// 2. FORM MODUNU GÜNCELLEMEYE ALMA FONKSİYONU
function openEditMode(teacher) {
    editTeacherId = teacher.ogretmen_id;
    
    
    document.getElementById("inputAd").value = teacher.ad;
    document.getElementById("inputSoyad").value = teacher.soyad;
    document.getElementById("inputBrans").value = teacher.brans_id || "";
    document.getElementById("inputTel").value = teacher.telefon || "";

    
    document.getElementById("formTitle").innerHTML = `<i class="fas fa-user-edit"></i> Öğretmen Bilgilerini Güncelle (#${editTeacherId})`;
    document.getElementById("submitBtn").innerHTML = `<i class="fas fa-sync-alt"></i> Değişiklikleri Güncelle`;
    document.getElementById("cancelBtn").style.display = "block"; 
    
    
    document.getElementById("teacherForm").scrollIntoView({ behavior: 'smooth' });
}

// 3. FORMU SIFIRLAMA / EKLEME MODUNA DÖNME FONKSİYONU
function resetForm() {
    editTeacherId = null;
    document.getElementById("teacherForm").reset();
    
    
    document.getElementById("formTitle").innerHTML = `<i class="fas fa-user-plus"></i> Yeni Öğretmen Ekle`;
    document.getElementById("submitBtn").innerHTML = `<i class="fas fa-save"></i> Değişiklikleri Kaydet`;
    document.getElementById("cancelBtn").style.display = "none"; 
}

// 4. FORM GÖNDERME (HEM EKLEME HEM GÜNCELLEME İÇİN)
document.getElementById("teacherForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    
    const teacherData = {
        ad: document.getElementById("inputAd").value.trim(),
        soyad: document.getElementById("inputSoyad").value.trim(),
        brans_id: document.getElementById("inputBrans").value,
        telefon: document.getElementById("inputTel").value.trim()
    };

    let apiUrl = "api/teachers_add.php"; // 
    
    
    if (editTeacherId !== null) {
        teacherData.ogretmen_id = editTeacherId;
        apiUrl = "api/teachers_update.php";
    }

    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(teacherData)
        });

        const result = await response.json();

        if (response.ok || result.status === 200 || result.status === 201) {
            alert(result.message || "İşlem başarıyla gerçekleştirildi.");
            resetForm();
            getTeachers(); 
        } else {
            alert("Hata: " + result.message);
        }
    } catch (error) {
        alert("Sunucu ile iletişim kurulurken bir hata oluştu.");
    }
});


document.addEventListener("DOMContentLoaded", getTeachers);