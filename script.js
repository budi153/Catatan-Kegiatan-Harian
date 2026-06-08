// script.js

// 1. Kumpulan Data Kata-Kata Motivasi (Racikan Utama Budi)
const daftarMotivasi = [
    "Fokus saja lakukan apa yang harus dilakukan hari ini dengan maksimal. Tentang hari esok, biar kita pikirkan nanti. Selesaikan hari ini dengan hebat!",
    "Hari esok adalah rahasia, hari ini adalah kesempatan. Maksimalkan apa yang ada di depan matamu sekarang tanpa perlu cemas berlebihan.",
    "Langkah terbaik untuk menyambut hari esok yang sukses adalah dengan menyelesaikan tanggung jawab hari ini dengan performa terbaikmu.",
    "Jangan biarkan kecemasan tentang hari esok mencuri fokus dan energi besarmu untuk menaklukkan hari ini. Tetap semangat!",
    "Tugasmu bukan mengendalikan masa depan, tapi melakukan yang terbaik di detik ini. Fokus, kerjakan, dan tuntaskan!"
];

// 2. Variabel Global Aplikasi
let jadwalKegiatan = [];
let kegiatanTerpilih = null;
let intervalStopwatch = null;
let intervalAlarmLoop = null; 
let sisaDetikCountdown = 0; 
let audioCtx = null; 

// --- 🔊 FUNGSI BUNYI NADA ALARM SINGKAT ---
function bunyikanSatuBip() {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        let oscillator = audioCtx.createOscillator();
        let gainNode = audioCtx.createGain();

        oscillator.type = 'sine'; 
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); 

        gainNode.gain.setValueAtTime(0.4, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
        console.log("Gagal membunyikan audio:", e);
    }
}

// --- 🔊 FUNGSI UTAMA: JALANKAN ALARM SELAMA 5 MENIT ---
function mulaiAlarmPanjang() {
    hentikanAlarmPanjang();
    bunyikanSatuBip();

    intervalAlarmLoop = setInterval(function() {
        bunyikanSatuBip();
    }, 2000);

    setTimeout(function() {
        hentikanAlarmPanjang();
    }, 300000); 
}

function hentikanAlarmPanjang() {
    if (intervalAlarmLoop) {
        clearInterval(intervalAlarmLoop);
        intervalAlarmLoop = null;
    }
}

// --- 💾 FUNGSI SIMPAN & AMBIL DATA PERMANEN (LOCALSTORAGE) ---
function simpanDataKeStorage() {
    localStorage.setItem("jadwalKegiatanApp", JSON.stringify(jadwalKegiatan));
}

function muatDataDariStorage() {
    const dataLokal = localStorage.getItem("jadwalKegiatanApp");
    if (dataLokal) {
        jadwalKegiatan = JSON.parse(dataLokal);
    }
}

// --- LOGIKA SISTEM LOGIN & REGISTRASI ---
const statusUser = localStorage.getItem("usernameApp");
const statusPass = localStorage.getItem("passwordApp");

if (!statusUser || !statusPass) {
    document.getElementById("judul-login").innerText = "Registrasi Akun Baru";
    document.getElementById("sub-login").innerText = "Aplikasi belum terdaftar. Silakan buat akun pertama Anda.";
    document.getElementById("btn-login").innerText = "DAFTAR & MASUK";
}

document.getElementById("form-login").addEventListener("submit", function(e) {
    e.preventDefault();
    const usernameInput = document.getElementById("login-username").value.trim();
    const passwordInput = document.getElementById("login-password").value;

    const currentU = localStorage.getItem("usernameApp");
    const currentP = localStorage.getItem("passwordApp");

    if (!currentU || !currentP) {
        localStorage.setItem("usernameApp", usernameInput);
        localStorage.setItem("passwordApp", passwordInput);
        alert("Akun berhasil dibuat! Selamat datang di aplikasi.");
        bukaAplikasi();
    } 
    else {
        if (usernameInput === currentU && passwordInput === currentP) {
            bukaAplikasi();
        } else {
            alert("Username atau Password salah! Silakan coba lagi.");
        }
    }
});

function bukaAplikasi() {
    document.getElementById("halaman-login").style.display = "none";
    document.getElementById("halaman-utama").style.display = "block";

    acakMotivasi(); 
    muatDataDariStorage(); 
    tampilkanTabel();
}

function logout() {
    document.getElementById("halaman-utama").style.display = "none";
    document.getElementById("halaman-login").style.display = "block";
    document.getElementById("form-login").reset();
    
    clearInterval(intervalStopwatch);
    intervalStopwatch = null;
    hentikanAlarmPanjang(); 
    kegiatanTerpilih = null;
    sisaDetikCountdown = 0;
    document.getElementById("jam-digital").innerText = "00:00:00";
}


// --- LOGIKA UTAMA TIMER & TABEL KEGIATAN ---

function tampilkanTabel() {
    const tbody = document.getElementById("konten-tabel");
    tbody.innerHTML = ""; 

    jadwalKegiatan.forEach((kegiatan, indeks) => {
        let teksKategori = "Rutinitas";
        if(kegiatan.kategori === "fokus") teksKategori = "Utama";
        if(kegiatan.kategori === "istirahat") teksKategori = "Istirahat";

        // Cek apakah status kegiatan sudah dicoret/selesai
        const statusCoret = kegiatan.isSelesai ? "tercoret" : "";
        const teksTombolSelesai = kegiatan.isSelesai ? "Batal" : "✓ Selesai";
        const kelasTombolSelesai = kegiatan.isSelesai ? "btn-selesai aktif" : "btn-selesai";

        const baris = document.createElement("tr");
        baris.className = `kegiatan-item ${statusCoret}`; // Tempel kelas coret di sini
        baris.innerHTML = `
            <td>
                <input type="radio" name="pilih-kegiatan" onchange="pilihKegiatan(${indeks})" style="cursor:pointer; width:18px; height:18px;">
            </td>
            <td class="kolom-waktu ${statusCoret}">${kegiatan.mulai} - ${kegiatan.selesai}</td>
            <td class="${statusCoret}">${kegiatan.nama}</td>
            <td><span class="badge ${kegiatan.kategori}">${teksKategori}</span></td>
            <td>
                <button class="${kelasTombolSelesai}" onclick="toggleCoretKegiatan(${indeks})">${teksTombolSelesai}</button>
                <button class="btn-hapus" onclick="hapusKegiatan(${indeks})">Hapus</button>
            </td>
        `;
        tbody.appendChild(baris);
    });
}

// 🌟 FUNGSI BARU: Saklar coret otomatis (Bisa dicoret / dikembalikan semula)
function toggleCoretKegiatan(indeks) {
    // Membalikkan status: yang tadinya true jadi false, yang false jadi true
    jadwalKegiatan[indeks].isSelesai = !jadwalKegiatan[indeks].isSelesai;
    
    simpanDataKeStorage(); // Simpan perubahan status ke memori HP
    tampilkanTabel();      // Gambar ulang tabelnya agar visualnya berubah langsung
}

function pilihKegiatan(indeks) {
    kegiatanTerpilih = jadwalKegiatan[indeks];
    
    hentikanAlarmPanjang();
    if (intervalStopwatch) {
        clearInterval(intervalStopwatch);
        intervalStopwatch = null;
    }

    const [jamMulai, menitMulai] = kegiatanTerpilih.mulai.split(":").map(Number);
    const [jamSelesai, menitSelesai] = kegiatanTerpilih.selesai.split(":").map(Number);
    
    const totalDetikMulai = (jamMulai * 3600) + (menitMulai * 60);
    const totalDetikSelesai = (jamSelesai * 3600) + (menitSelesai * 60);
    
    sisaDetikCountdown = totalDetikSelesai - totalDetikMulai;

    tampilkanFormatJam(sisaDetikCountdown);
    
    const btnMulai = document.getElementById("btn-mulai-jam");
    btnMulai.disabled = false;
    btnMulai.innerText = "▶ MULAI JALANKAN KEGIATAN";
    btnMulai.style.background = "#10b981";
    btnMulai.style.color = "white";
    btnMulai.style.cursor = "pointer";

    document.getElementById("info-kegiatan-sekarang").innerText = `TERPILIH: ${kegiatanTerpilih.nama.toUpperCase()}`;
    document.getElementById("info-kegiatan-sekarang").style.color = "#3b82f6";
}

document.getElementById("btn-mulai-jam").addEventListener("click", function() {
    const btnMulai = document.getElementById("btn-mulai-jam");

    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (intervalStopwatch) {
        clearInterval(intervalStopwatch);
        intervalStopwatch = null;
        btnMulai.innerText = "▶ LANJUTKAN KEGIATAN";
        btnMulai.style.background = "#10b981";
        document.getElementById("info-kegiatan-sekarang").innerText = `DIHENTIKAN: ${kegiatanTerpilih.nama.toUpperCase()}`;
        document.getElementById("info-kegiatan-sekarang").style.color = "#f87171";
    } 
    else {
        if (sisaDetikCountdown <= 0) {
            alert("Waktu untuk kegiatan ini sudah habis!");
            return;
        }

        hentikanAlarmPanjang();

        btnMulai.innerText = "⏸ BERHENTIKAN JAM";
        btnMulai.style.background = "#ef4444"; 
        document.getElementById("info-kegiatan-sekarang").innerText = `SEKARANG WAKTUNYA: ${kegiatanTerpilih.nama.toUpperCase()}!`;
        document.getElementById("info-kegiatan-sekarang").style.color = "#10b981";

        intervalStopwatch = setInterval(function() {
            sisaDetikCountdown--;
            
            tampilkanFormatJam(sisaDetikCountdown);

            if (sisaDetikCountdown <= 0) {
                clearInterval(intervalStopwatch);
                intervalStopwatch = null;
                
                // 🌟 OTOMATIS: Beri status selesai (coret teks) saat waktu countdown habis habis
                kegiatanTerpilih.isSelesai = true;
                simpanDataKeStorage();
                tampilkanTabel();

                mulaiAlarmPanjang(); 
                
                btnMulai.disabled = true;
                btnMulai.innerText = "Waktu Kegiatan Selesai";
                btnMulai.style.background = "#334155";
                btnMulai.style.color = "#94a3b8";
                btnMulai.style.cursor = "not-allowed";
                
                document.getElementById("info-kegiatan-sekarang").innerText = `WAKTU HABIS: ${kegiatanTerpilih.nama.toUpperCase()} TELAH SELESAI!`;
                document.getElementById("info-kegiatan-sekarang").style.color = "#ef4444";
            }
        }, 1000);
    }
});

function tampilkanFormatJam(totalDetik) {
    let jam = Math.floor(totalDetik / 3600);
    let menit = Math.floor((totalDetik % 3600) / 60);
    let detik = totalDetik % 60;

    let formatJam = jam.toString().padStart(2, '0');
    let formatMenit = menit.toString().padStart(2, '0');
    let formatDetik = detik.toString().padStart(2, '0');

    document.getElementById("jam-digital").innerText = `${formatJam}:${formatMenit}:${formatDetik}`;
}

function hapusKegiatan(indeks) {
    if (kegiatanTerpilih === jadwalKegiatan[indeks]) {
        clearInterval(intervalStopwatch);
        intervalStopwatch = null;
        hentikanAlarmPanjang(); 
        kegiatanTerpilih = null;
        sisaDetikCountdown = 0;
        document.getElementById("jam-digital").innerText = "00:00:00";
        
        const btnMulai = document.getElementById("btn-mulai-jam");
        btnMulai.disabled = true;
        btnMulai.innerText = "Pilih Kegiatan di Bawah Dulu";
        btnMulai.style.background = "#334155";
        btnMulai.style.color = "#94a3b8";
        btnMulai.style.cursor = "not-allowed";
        
        document.getElementById("info-kegiatan-sekarang").innerText = "BELUM ADA KEGIATAN YANG DIPILIH";
        document.getElementById("info-kegiatan-sekarang").style.color = "#3b82f6";
    }

    jadwalKegiatan.splice(indeks, 1);
    simpanDataKeStorage(); 
    tampilkanTabel();
}

document.getElementById("form-kegiatan").addEventListener("submit", function(e) {
    e.preventDefault(); 

    const nama = document.getElementById("input-nama").value;
    const mulai = document.getElementById("input-mulai").value; 
    const selesai = document.getElementById("input-selesai").value; 
    const kategori = document.getElementById("input-kategori").value;

    const totalMenitMulai = parseInt(mulai.split(":")[0]) * 60 + parseInt(mulai.split(":")[1]);
    const totalMenitSelesai = parseInt(selesai.split(":")[0]) * 60 + parseInt(selesai.split(":")[1]);

    if (totalMenitMulai >= totalMenitSelesai) {
        alert("Waktu mulai harus lebih awal daripada waktu selesai!");
        return;
    }

    // Default kegiatan baru adalah belum dicoret (isSelesai: false)
    jadwalKegiatan.push({ mulai, selesai, nama, kategori, isSelesai: false });
    simpanDataKeStorage(); 
    
    document.getElementById("form-kegiatan").reset();
    tampilkanTabel();
});

function acakMotivasi() {
    const indeksAcak = Math.floor(Math.random() * daftarMotivasi.length);
    document.getElementById("teks-motivasi").innerText = `"${daftarMotivasi[indeksAcak]}"`;
    document.getElementById("author-motivasi").innerText = `Developer: By I Gede Budi`;
}