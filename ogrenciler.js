document.addEventListener("DOMContentLoaded", function() {
    getStudents(); 
});

// 1. ÖĞRENCİLERİ SUNUCUDAN ÇEKİP LİSTELEME FONKSİYONU
async function getStudents() {
    const studentTableBody = document.getElementById("index_ogrenci_tablo");
    const totalCounter = document.getElementById("toplam_ogrenci");

    try {
        
        const response = await fetch("api/students_get.php?t=" + new Date().getTime());
        const result = await response.json();
        const studentsArray = result.data || [];

        
        if (totalCounter) {
            totalCounter.innerText = studentsArray.length;
        }

        
        if (studentTableBody) {
            studentTableBody.innerHTML = ""; 
            
            if (studentsArray.length === 0) {
                studentTableBody.innerHTML = "<tr><td colspan='4' style='text-align:center;'>Sistemde henüz kayıtlı bir öğrenci bulunmuyor.</td></tr>";
            } else {
                studentsArray.forEach(student => {
                    const row = `
                        <tr>
                            <td>#${student.ogrenci_id}</td>
                            <td>
                                <span style="font-weight: 600; color:#fff;">${student.ad}</span> 
                                <span style="text-transform: uppercase; color:#38bdf8;">${student.soyad}</span>
                            </td>
                            <td><i class="fas fa-phone" style="font-size:12px; color:#94a3b8; margin-right:5px;"></i> ${student.telefon}</td>
                            <td>
                                <div style="display: flex; justify-content: flex-start;">
                                    <button onclick="deleteStudent(${student.ogrenci_id})" 
                                            style="background:none; border:none; color:#f43f5e; cursor:pointer; font-weight:600; display:flex; align-items:center; gap:5px; font-family: 'Poppins', sans-serif;">
                                        <i class="fas fa-trash-alt"></i> Bu Öğrenciyi Sil
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                    studentTableBody.innerHTML += row;
                });
            }
        }
    } catch (error) {
        if(studentTableBody) {
            studentTableBody.innerHTML = "<tr><td colspan='4' style='text-align:center; color:#f43f5e;'>Veriler çekilirken bir hata oluştu!</td></tr>";
        }
    }
}

// 2. YENİ ÖĞRENCİ EKLEME FORMU SUBMIT İŞLEMİ
const studentForm = document.querySelector("form");
if (studentForm) {
    studentForm.addEventListener("submit", async function(e) {
        e.preventDefault(); 
        
        
        const studentData = {
            ogrenci_ad: document.getElementsByName("ad")[0].value,
            ogrenci_soyad: document.getElementsByName("soyad")[0].value,
            ogrenci_tel: document.getElementsByName("telefon")[0].value
        };

        try {
            const response = await fetch("api/students_add.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(studentData)
            });
            
            const result = await response.json();
            if (result.status === 201 || result.status === 200) {
                alert("Öğrenci kaydı başarıyla tamamlandı!");
                studentForm.reset(); 
                await getStudents(); 
            } else {
                alert("Hata Oluştu: " + result.message);
            }
        } catch (error) {
            alert("Sunucuyla bağlantı kurulamadı!");
        }
    });
}

// 3. ÖĞRENCİ KAYDI SİLME FONKSİYONU
async function deleteStudent(id) {
    if (confirm("Seçilen öğrenciyi sistemden tamamen silmek istediğinize emin misiniz?")) {
        try {
            const response = await fetch("api/students_delete.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ogrenci_id: id })
            });
            const result = await response.json();
            if (result.status === 200) {
                await getStudents(); 
            } else {
                alert("Silme hatası: " + result.message);
            }
        } catch (error) {
            alert("Silme isteği gönderilirken bağlantı hatası oluştu!");
        }
    }
}