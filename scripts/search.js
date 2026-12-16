// scripts/search.js - Trang tìm kiếm chuyên biệt (search.html?q=...)

const thamSoSearch = new URLSearchParams(window.location.search);
const tuKhoaRaw = thamSoSearch.get("q");
const tuKhoa = tuKhoaRaw ? tuKhoaRaw.trim() : "";

const oNhapSearch = document.getElementById("searchQueryInput");
if (oNhapSearch && tuKhoa !== "") {
  oNhapSearch.value = tuKhoa;
}

function timKiemPhimNoiBo(danhSach, khoa) {
  const khoaThuong = khoa.toLowerCase();
  const ketQua = [];

  for (let i = 0; i < danhSach.length; i = i + 1) {
    const p = danhSach[i];
    const ten = String(p.title || "").toLowerCase();
    const moTa = String(p.overview || "").toLowerCase();
    const danhMuc = String(p.category || "").toLowerCase();
    const nguon = String(p.credit || "").toLowerCase();
    const theLoai = Array.isArray(p.genres) ? p.genres.join(" ").toLowerCase() : "";

    let dienVien = "";
    if (Array.isArray(p.casts)) {
      for (let j = 0; j < p.casts.length; j = j + 1) {
        dienVien = dienVien + " " + String(p.casts[j].name || "").toLowerCase();
      }
    }

    if (
      ten.indexOf(khoaThuong) !== -1 ||
      moTa.indexOf(khoaThuong) !== -1 ||
      danhMuc.indexOf(khoaThuong) !== -1 ||
      nguon.indexOf(khoaThuong) !== -1 ||
      theLoai.indexOf(khoaThuong) !== -1 ||
      dienVien.indexOf(khoaThuong) !== -1
    ) {
      ketQua.push(p);
    }
  }

  return ketQua;
}

function hienThiKetQuaSearch(danhSach) {
  const luoi = document.getElementById("searchResultGrid");
  const nhan = document.getElementById("searchCountLabel");
  if (!luoi) {
    return;
  }
  luoi.textContent = "";

  if (tuKhoa === "") {
    if (nhan) {
      nhan.textContent = "Đang hiển thị toàn bộ " + String(danhSach.length) + " phim an toàn";
    }
  } else if (nhan) {
    nhan.textContent = "Tìm thấy " + String(danhSach.length) + " phim khớp với \"" + tuKhoa + "\"";
  }

  if (danhSach.length === 0) {
    const hop = document.createElement("div");
    hop.className = "empty-state";
    hop.textContent = "Không tìm thấy phim nào khớp với từ khóa: " + tuKhoa;
    luoi.appendChild(hop);
    return;
  }

  for (let i = 0; i < danhSach.length; i = i + 1) {
    luoi.appendChild(taoThePhimChuan(danhSach[i]));
  }
}

taiDanhSachPhimChuan(function (danhSach) {
  if (tuKhoa === "") {
    hienThiKetQuaSearch(danhSach);
  } else {
    hienThiKetQuaSearch(timKiemPhimNoiBo(danhSach, tuKhoa));
  }
}, function () {
  hienThiKetQuaSearch([]);
});
