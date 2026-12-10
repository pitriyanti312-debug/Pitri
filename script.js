
// Mengambil data dari LocalStorage
let dataAbsensi = JSON.parse(
    localStorage.getItem("dataAbsensi") || "[]"
);

// Mengatur tanggal hari ini
const hariIni = new Date();
const tanggalLokal = 
    hariIni.getFullYear() + "-" +
    String(hariIni.getMonth() + 1).padStart(2, "0") + "-" +
    String(hariIni.getDate()).padStart(2, "0");

document.getElementById("tanggalHariIni").textContent =
    hariIni.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

document.getElementById("tanggal").value = tanggalLokal;

// Fungsi membuka halaman
function bukaHalaman(namaHalaman) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(namaHalaman).classList.remove("hidden");

    document.querySelectorAll(".menu").forEach(menu => {
        menu.classList.remove("active");
    });

    const menuAktif = document.querySelector(
        `.menu[data-page="${namaHalaman}"]`
    );

    if (menuAktif) {
        menuAktif.classList.add("active");
    }

    tampilkanData();
}

// Navigasi menu
document.querySelectorAll(".menu").forEach(menu => {
    menu.addEventListener("click", function(e) {
        e.preventDefault();
        bukaHalaman(this.dataset.page);
    });
});

// Menyimpan data
function simpanData() {
    localStorage.setItem(
        "dataAbsensi",
        JSON.stringify(dataAbsensi)
    );
}

// Menghindari teks input menjadi HTML
function aman(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[karakter]);
}

// Form tambah absensi
document.getElementById("formAbsensi").addEventListener(
    "submit",
    function(e) {

        e.preventDefault();

        const nama = document.getElementById("nama").value.trim();
        const kelas = document.getElementById("kelas").value.trim();
        const tanggal = document.getElementById("tanggal").value;
        const status = document.getElementById("status").value;
        const keterangan =
            document.getElementById("keterangan").value.trim();

        if (!nama || !kelas || !tanggal || !status) {
            alert("Mohon lengkapi data absensi!");
            return;
        }

        const dataBaru = {
            id: Date.now(),
            nama,
            kelas,
            tanggal,
            status,
            keterangan
        };

        dataAbsensi.unshift(dataBaru);

        simpanData();

        this.reset();
        document.getElementById("tanggal").value = tanggalLokal;

        alert("Data absensi berhasil disimpan!");

        bukaHalaman("absensi");
    }
);

// Menampilkan seluruh data
function tampilkanData() {

    const tabel = document.getElementById("tabelAbsensi");
    const terbaru = document.getElementById("dataTerbaru");

    const pencarian =
        document.getElementById("cariData").value.toLowerCase();

    const hasil = dataAbsensi.filter(item =>
        item.nama.toLowerCase().includes(pencarian) ||
        item.kelas.toLowerCase().includes(pencarian)
    );

    if (hasil.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center">
                    Belum ada data absensi.
                </td>
            </tr>
        `;
    } else {
        tabel.innerHTML = hasil.map((item, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${aman(item.nama)}</td>
                <td>${aman(item.kelas)}</td>
                <td>${aman(item.tanggal)}</td>
                <td>
                    <span class="status ${aman(item.status)}">
                        ${aman(item.status)}
                    </span>
                </td>
                <td>${aman(item.keterangan || "-")}</td>
                <td>
                    <button class="delete-btn"
                        onclick="hapusData(${Number(item.id)})">
                        Hapus
                    </button>
                </td>
            </tr>
        `).join("");
    }

    // Aktivitas terbaru
    if (dataAbsensi.length === 0) {
        terbaru.innerHTML = `
            <tr>
                <td colspan="4" style="text-align:center">
                    Belum ada data absensi terbaru.
                </td>
            </tr>
        `;
    } else {
        terbaru.innerHTML = dataAbsensi.slice(0, 5).map(item => `
            <tr>
                <td>${aman(item.nama)}</td>
                <td>${aman(item.kelas)}</td>
                <td>${aman(item.tanggal)}</td>
                <td>
                    <span class="status ${aman(item.status)}">
                        ${aman(item.status)}
                    </span>
                </td>
            </tr>
        `).join("");
    }

    hitungStatistik();
}

// Menghapus data
function hapusData(id) {

    if (confirm("Apakah kamu yakin ingin menghapus data ini?")) {

        dataAbsensi = dataAbsensi.filter(item => item.id !== id);

        simpanData();
        tampilkanData();

        alert("Data berhasil dihapus!");
    }
}

// Menghitung statistik
function hitungStatistik() {

    const total = dataAbsensi.length;

    const hadir = dataAbsensi.filter(
        item => item.status === "Hadir"
    ).length;

    const izin = dataAbsensi.filter(
        item => item.status === "Izin"
    ).length;

    const sakit = dataAbsensi.filter(
        item => item.status === "Sakit"
    ).length;

    const persen = total > 0
        ? Math.round((hadir / total) * 100)
        : 0;

    document.getElementById("totalAbsensi").textContent = total;
    document.getElementById("totalHadir").textContent = hadir;
    document.getElementById("totalIzin").textContent = izin;
    document.getElementById("totalSakit").textContent = sakit;

    document.getElementById("angkaPersen").textContent =
        persen + "%";

    document.getElementById("legendHadir").textContent = hadir;
    document.getElementById("legendIzin").textContent = izin;
    document.getElementById("legendSakit").textContent = sakit;

    document.getElementById("persentaseHadir").style.background =
        `conic-gradient(#10b981 ${persen}%, #e2e8f0 ${persen}%)`;

    buatGrafik();
}

// Membuat grafik berdasarkan 7 tanggal terakhir
function buatGrafik() {

    const grafik = document.getElementById("grafik");

    const daftarTanggal = [];

    for (let i = 6; i >= 0; i--) {
        const tanggal = new Date();
        tanggal.setDate(tanggal.getDate() - i);

        const format =
            tanggal.getFullYear() + "-" +
            String(tanggal.getMonth() + 1).padStart(2, "0") + "-" +
            String(tanggal.getDate()).padStart(2, "0");

        daftarTanggal.push(format);
    }

    const jumlah = daftarTanggal.map(tanggal =>
        dataAbsensi.filter(item =>
            item.tanggal === tanggal &&
            item.status === "Hadir"
        ).length
    );

    const maksimal = Math.max(...jumlah, 1);

    grafik.innerHTML = daftarTanggal.map((tanggal, index) => {

        const tinggi = (jumlah[index] / maksimal) * 140;

        return `
            <div class="bar-item">
                <div class="bar" style="height:${Math.max(tinggi, 5)}px"></div>
                <small>${tanggal.slice(8, 10)}</small>
                <small>${jumlah[index]}</small>
            </div>
        `;
    }).join("");
}

// Fitur pencarian
document.getElementById("cariData").addEventListener(
    "input",
    tampilkanData
);

// Menjalankan aplikasi pertama kali
tampilkanData();
