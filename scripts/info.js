// scripts/info.js - Trang thông tin chi tiết phim (info.html): Poster 16:9, Casts, Phim tương tự, nút Xem ngay & Lưu Xem sau

const thamSoInfo = new URLSearchParams(window.location.search);
const maPhimInfo = thamSoInfo.get("id");

if (!maPhimInfo) {
  window.location.href = "./index.html";
}

function hienTrangThaiInfo(noiDung, loai) {
  const hop = document.getElementById("infoStatusBanner");
  if (!hop) {
    return;
  }
  if (!noiDung) {
    hop.textContent = "";
    hop.className = "status-banner hidden";
    return;
  }
  hop.textContent = noiDung;
  hop.className = loai === "error" ? "status-banner status-error" : "status-banner status-fallback";
}

function batTatXemSau(email, idPhim) {
  const danhSach = docDanhSachXemSau(email);
  const danhSachMoi = [];
  let daCo = false;
  for (let i = 0; i < danhSach.length; i = i + 1) {
    if (danhSach[i] === String(idPhim)) {
      daCo = true;
    } else {
      danhSachMoi.push(danhSach[i]);
    }
  }
  if (!daCo) {
    danhSachMoi.push(String(idPhim));
  }
  luuDanhSachXemSau(email, danhSachMoi);
  return !daCo;
}

function khoiTaoNutXemSauInfo(idPhim) {
  const nut = document.getElementById("btnWatchlist");
  const chu = document.getElementById("watchlistMsg");
  if (!nut || !chu || typeof docDanhSachXemSau !== "function") {
    if (nut) {
      nut.className = "hidden";
    }
    return;
  }

  function capNhatNut() {
    const nguoiDung = docNguoiDungHienTai();
    if (nguoiDung && docDanhSachXemSau(nguoiDung.email).indexOf(String(idPhim)) !== -1) {
      nut.textContent = "✓ Đã lưu Xem sau";
    } else {
      nut.textContent = "+ Lưu vào Xem sau";
    }
  }

  nut.addEventListener("click", function () {
    const nguoiDung = docNguoiDungHienTai();
    if (!nguoiDung) {
      window.location.href = duongDanDangNhap();
      return;
    }
    if (batTatXemSau(nguoiDung.email, idPhim)) {
      chu.textContent = "Đã thêm vào danh sách Xem sau.";
    } else {
      chu.textContent = "Đã bỏ khỏi danh sách Xem sau.";
    }
    capNhatNut();
    capNhatThanhDieuHuong();
  });
  capNhatNut();
}

// TODO 5 (Bài 7) — Mục tiêu: từ id trên đường dẫn, tìm ra ĐÚNG MỘT phim trong danh sách.
function timPhimTrongDanhSach(danhSach, idCanTim) {
  for (let i = 0; i < danhSach.length; i = i + 1) {
    if (String(danhSach[i].id) === String(idCanTim)) {
      return danhSach[i];
    }
  }
  return null;
}

// TODO 6 (Bài 7) — Mục tiêu: đổ tên phim, mô tả, thể loại vào các thẻ có sẵn trong info.html.
function hienThiThongTinCoBan(phim) {
  document.getElementById("infoTitle").textContent = phim.title;
  document.getElementById("infoOverview").textContent = phim.overview;

  const khungTheLoai = document.getElementById("infoGenres");
  khungTheLoai.textContent = "";
  for (let i = 0; i < phim.genres.length; i = i + 1) {
    const the = document.createElement("span");
    the.className = "genre-badge";
    the.textContent = phim.genres[i];
    khungTheLoai.appendChild(the);
  }
}

function taoChuCaiDau(ten) {
  const cat = String(ten || "M").trim();
  if (cat.length === 0) {
    return "M";
  }
  return cat.charAt(0).toUpperCase();
}

function hienThiThongTinPhim(phim, tatCaPhim) {
  document.title = phim.title + " – MindX Cinema";

  const anhPoster = document.getElementById("infoPoster");
  if (anhPoster) {
    anhPoster.alt = "Khung hình phim " + phim.title;
    ganAnhCoDuPhong(anhPoster, phim);
  }

  hienThiThongTinCoBan(phim);

  const hopMeta = document.getElementById("infoMeta");
  hopMeta.textContent = "";
  const thoiLuong = phim.runtime ? (" · Thời lượng: " + phim.runtime) : "";
  hopMeta.appendChild(document.createTextNode(phim.category + " · Năm " + String(phim.year) + thoiLuong + " · Độ tuổi: "));
  const nhanTuoi = document.createElement("span");
  nhanTuoi.className = "age-badge-inline " + lopNhanDoTuoi(phim.ageRating);
  nhanTuoi.textContent = phim.ageRating;
  hopMeta.appendChild(nhanTuoi);


  const btnWatch = document.getElementById("btnWatchNow");
  if (btnWatch) {
    btnWatch.href = "./watch.html?id=" + encodeURIComponent(phim.id);
    if (phim.laPhimBo) {
      const nguoiDung = docNguoiDungHienTai();
      const tapDaLuu = nguoiDung ? localStorage.getItem("last-ep-" + nguoiDung.email + "-" + String(phim.id)) : null;
      const tapInfo = tapDaLuu ? timTapPhim(phim, tapDaLuu) : null;
      if (tapInfo) {
        btnWatch.textContent = "▶ Tiếp tục xem " + tapInfo.tap.title;
        btnWatch.href = "./watch.html?id=" + encodeURIComponent(phim.id) + "&ep=" + encodeURIComponent(String(tapInfo.tap.ep));
      } else {
        btnWatch.textContent = "▶ Xem " + phim.episodes[0].title;
        btnWatch.href = "./watch.html?id=" + encodeURIComponent(phim.id) + "&ep=" + encodeURIComponent(String(phim.episodes[0].ep));
      }
    }
  }

  // Danh sách tập (nếu là phim bộ)
  const mucTap = document.getElementById("episodesSection");
  const dsTapBox = document.getElementById("episodeList");
  const nhanTap = document.getElementById("episodeCountLabel");
  if (mucTap && dsTapBox) {
    dsTapBox.textContent = "";
    if (phim.laPhimBo) {
      mucTap.className = "casts-section";
      if (nhanTap) {
        nhanTap.textContent = String(phim.episodes.length) + " tập";
      }
      for (let i = 0; i < phim.episodes.length; i = i + 1) {
        const tap = phim.episodes[i];
        const linkTap = document.createElement("a");
        linkTap.href = "./watch.html?id=" + encodeURIComponent(phim.id) + "&ep=" + encodeURIComponent(String(tap.ep));
        linkTap.className = "episode-btn";
        linkTap.textContent = tap.title;
        dsTapBox.appendChild(linkTap);
      }
    } else {
      mucTap.className = "casts-section hidden";
    }
  }

  // Đội ngũ & Diễn viên
  const khungCast = document.getElementById("castsGrid");
  if (khungCast) {
    khungCast.textContent = "";
    for (let i = 0; i < phim.casts.length; i = i + 1) {
      const c = phim.casts[i];
      const the = document.createElement("div");
      the.className = "cast-card";

      const av = document.createElement("div");
      av.className = "cast-avatar";
      av.textContent = taoChuCaiDau(c.name);

      const info = document.createElement("div");
      const ten = document.createElement("div");
      ten.className = "cast-name";
      ten.textContent = c.name;
      const vai = document.createElement("div");
      vai.className = "cast-role";
      vai.textContent = c.role;

      info.appendChild(ten);
      info.appendChild(vai);
      the.appendChild(av);
      the.appendChild(info);
      khungCast.appendChild(the);
    }
  }

  // Phim tương tự
  const khungTuongTu = document.getElementById("similarGrid");
  if (khungTuongTu) {
    khungTuongTu.textContent = "";
    const dsTuongTu = layPhimTuongTu(tatCaPhim, phim);
    if (dsTuongTu.length === 0) {
      const p = document.createElement("p");
      p.className = "count-label";
      p.textContent = "Chưa có phim tương tự phù hợp.";
      khungTuongTu.appendChild(p);
    } else {
      for (let i = 0; i < dsTuongTu.length; i = i + 1) {
        khungTuongTu.appendChild(taoThePhimChuan(dsTuongTu[i]));
      }
    }
  }
}

taiDanhSachPhimChuan(function (danhSach, dangDungDuPhong) {
  if (dangDungDuPhong) {
    hienTrangThaiInfo("Đang dùng dữ liệu nội bộ (27 phim v2.2)", "fallback");
  } else {
    hienTrangThaiInfo("", "");
  }
  const phim = timPhimTrongDanhSach(danhSach, maPhimInfo);
  if (!phim) {
    hienTrangThaiInfo("Phim không tồn tại hoặc bị ẩn bởi bộ lọc độ tuổi (MAX_ALLOWED_AGE = " + String(MAX_ALLOWED_AGE) + ").", "error");
    document.getElementById("infoTitle").textContent = "Không khả dụng";
    const btnWatch = document.getElementById("btnWatchNow");
    if (btnWatch) {
      btnWatch.className = "hidden";
    }
    const btnWl = document.getElementById("btnWatchlist");
    if (btnWl) {
      btnWl.className = "hidden";
    }
    return;
  }
  hienThiThongTinPhim(phim, danhSach);
  khoiTaoNutXemSauInfo(maPhimInfo);
}, function () {
  hienTrangThaiInfo("Không tải được thông tin phim.", "error");
});
