// scripts/watch.js - Trang xem phim (watch.html) Showcase: Trình phát thật, Clip MP4 dự phòng, Credit, Rating sao đỏ, Comment (Thêm/Sửa/Xóa), Watchlist & Phim tương tự

const thamSoUrl = new URLSearchParams(window.location.search);
const maPhimHienTai = thamSoUrl.get("id");
const soTapUrl = thamSoUrl.get("ep");

if (!maPhimHienTai) {
  window.location.href = "./index.html";
}

function hienTrangThaiDetail(noiDung, loai) {
  const hop = document.getElementById("detailStatusBanner");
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

function hienThiChonTap(phim, tapInfo) {
  const hop = document.getElementById("episodePickerBox");
  if (!hop) {
    return;
  }
  if (!phim.laPhimBo || !tapInfo) {
    hop.textContent = "";
    hop.className = "episode-panel hidden";
    return;
  }

  hop.textContent = "";
  hop.className = "episode-panel";

  const hangTieuDe = document.createElement("div");
  hangTieuDe.className = "episode-header-row";

  const tieuDe = document.createElement("h3");
  tieuDe.textContent = "Chọn tập (" + String(phim.episodes.length) + " tập)";
  hangTieuDe.appendChild(tieuDe);

  const nhomDieuHuong = document.createElement("div");
  nhomDieuHuong.className = "episode-nav-group";

  if (tapInfo.viTri > 0) {
    const tapTruoc = phim.episodes[tapInfo.viTri - 1];
    const linkTruoc = document.createElement("a");
    linkTruoc.href = "./watch.html?id=" + encodeURIComponent(phim.id) + "&ep=" + encodeURIComponent(String(tapTruoc.ep));
    linkTruoc.className = "btn btn-secondary btn-small";
    linkTruoc.textContent = "← Tập trước";
    nhomDieuHuong.appendChild(linkTruoc);
  }
  if (tapInfo.viTri < phim.episodes.length - 1) {
    const tapSau = phim.episodes[tapInfo.viTri + 1];
    const linkSau = document.createElement("a");
    linkSau.href = "./watch.html?id=" + encodeURIComponent(phim.id) + "&ep=" + encodeURIComponent(String(tapSau.ep));
    linkSau.className = "btn btn-primary btn-small";
    linkSau.textContent = "Tập sau →";
    nhomDieuHuong.appendChild(linkSau);
  }

  hangTieuDe.appendChild(nhomDieuHuong);
  hop.appendChild(hangTieuDe);

  const dsNut = document.createElement("div");
  dsNut.className = "episode-list";
  for (let i = 0; i < phim.episodes.length; i = i + 1) {
    const tap = phim.episodes[i];
    const a = document.createElement("a");
    a.href = "./watch.html?id=" + encodeURIComponent(phim.id) + "&ep=" + encodeURIComponent(String(tap.ep));
    a.className = i === tapInfo.viTri ? "episode-btn active" : "episode-btn";
    a.textContent = tap.title;
    dsNut.appendChild(a);
  }
  hop.appendChild(dsNut);
}

function hienThiTrinhPhatVaThongTin(phim, tatCaPhim) {
  const tapInfo = phim.laPhimBo ? timTapPhim(phim, soTapUrl) : null;
  const tapDangXem = tapInfo ? tapInfo.tap : null;

  document.title = tapDangXem ? ("Xem " + phim.title + " – " + tapDangXem.title + " – MindX Cinema") : ("Xem " + phim.title + " – MindX Cinema");
  document.getElementById("detailTitle").textContent = tapDangXem ? (phim.title + " – " + tapDangXem.title) : phim.title;

  if (tapDangXem) {
    const nguoiDung = docNguoiDungHienTai();
    if (nguoiDung) {
      localStorage.setItem("last-ep-" + nguoiDung.email + "-" + String(phim.id), String(tapDangXem.ep));
    }
  }

  const backLink = document.getElementById("backToInfoLink");
  if (backLink) {
    backLink.href = "./info.html?id=" + encodeURIComponent(phim.id);
  }

  const hopMeta = document.getElementById("detailYear");
  hopMeta.textContent = "";
  const thoiLuong = phim.laPhimBo ? (" · " + String(phim.episodes.length) + " tập") : (phim.runtime ? (" · " + phim.runtime) : "");
  hopMeta.appendChild(document.createTextNode(phim.category + " · Năm " + String(phim.year) + thoiLuong + " · Giấy phép: " + phim.license + " "));
  const nhanTuoi = document.createElement("span");
  nhanTuoi.className = "age-badge-inline " + lopNhanDoTuoi(phim.ageRating);
  nhanTuoi.textContent = phim.ageRating;
  hopMeta.appendChild(nhanTuoi);

  document.getElementById("detailOverview").textContent = phim.overview;

  const khungIframe = document.getElementById("youtubeIframe");
  const embedDangXem = (tapDangXem && tapDangXem.embedUrl) ? tapDangXem.embedUrl : phim.embedUrl;
  if (khungIframe && embedDangXem) {
    khungIframe.src = embedDangXem;
    khungIframe.title = "Trình phát phim " + phim.title;
  }

  hienThiChonTap(phim, tapInfo);

  const hopCredit = document.getElementById("creditBox");
  hopCredit.textContent = "";
  const dong1 = document.createElement("p");
  dong1.textContent = "Ghi nhận nguồn (Credit): " + phim.credit + " — Giấy phép: ";
  const linkGiayPhep = document.createElement("a");
  linkGiayPhep.href = phim.licenseUrl;
  linkGiayPhep.target = "_blank";
  linkGiayPhep.rel = "noopener noreferrer";
  linkGiayPhep.textContent = phim.license;
  dong1.appendChild(linkGiayPhep);

  const vachNgan = document.createElement("span");
  vachNgan.textContent = " · ";
  dong1.appendChild(vachNgan);

  const linkNguon = document.createElement("a");
  linkNguon.href = (tapDangXem && tapDangXem.sourceUrl) ? tapDangXem.sourceUrl : phim.sourceUrl;
  linkNguon.target = "_blank";
  linkNguon.rel = "noopener noreferrer";
  linkNguon.textContent = "Trang nguồn chính thức";
  dong1.appendChild(linkNguon);

  const dong2 = document.createElement("p");
  dong2.textContent = "Nếu trình phát không tải được do mạng phòng máy chặn YouTube, em có thể mở trực tiếp tại Trang nguồn chính thức ở trên.";

  hopCredit.appendChild(dong1);
  hopCredit.appendChild(dong2);

  // Sidebar Phim tương tự
  const khungSidebar = document.getElementById("similarSidebarList");
  if (khungSidebar) {
    khungSidebar.textContent = "";
    const dsTuongTu = layPhimTuongTu(tatCaPhim, phim);
    for (let i = 0; i < dsTuongTu.length; i = i + 1) {
      const p = dsTuongTu[i];
      const a = document.createElement("a");
      a.href = "./info.html?id=" + encodeURIComponent(p.id);
      a.className = "similar-sidebar-card";

      const img = document.createElement("img");
      img.className = "similar-sidebar-thumb";
      img.alt = p.title;
      ganAnhCoDuPhong(img, p);

      const box = document.createElement("div");
      const t = document.createElement("div");
      t.className = "similar-sidebar-title";
      t.textContent = p.title;
      const m = document.createElement("div");
      m.className = "similar-sidebar-meta";
      m.textContent = String(p.year) + (p.runtime ? (" · " + p.runtime) : "") + " · " + p.ageRating;

      box.appendChild(t);
      box.appendChild(m);
      a.appendChild(img);
      a.appendChild(box);
      khungSidebar.appendChild(a);
    }
  }
}

// --- CHẤM SAO THEO TÀI KHOẢN ---
function docDiemTheoPhim(idPhim) {
  const chuoi = localStorage.getItem("ratings-" + String(idPhim));
  if (!chuoi) {
    return {};
  }
  try {
    const obj = JSON.parse(chuoi);
    return (obj && !Array.isArray(obj)) ? obj : {};
  } catch (loi) {
    return {};
  }
}

function tinhDiemTrungBinh(bangDiem) {
  const cacEmail = Object.keys(bangDiem);
  if (cacEmail.length === 0) {
    return { trungBinh: 0, soLuot: 0 };
  }
  let tong = 0;
  for (let i = 0; i < cacEmail.length; i = i + 1) {
    tong = tong + Number(bangDiem[cacEmail[i]]);
  }
  return { trungBinh: Math.round((tong / cacEmail.length) * 10) / 10, soLuot: cacEmail.length };
}

function khoiTaoRating(idPhim) {
  const hangSao = document.getElementById("starRow");
  const chuTrangThaiSao = document.getElementById("ratingStatusText");
  const chuTrungBinh = document.getElementById("ratingAverage");
  const nguoiDung = docNguoiDungHienTai();

  function capNhatGiaoDienSao() {
    const bangDiem = docDiemTheoPhim(idPhim);
    const ketQua = tinhDiemTrungBinh(bangDiem);
    chuTrungBinh.textContent = ketQua.soLuot === 0 ? "Chưa có lượt chấm" : ("★ " + String(ketQua.trungBinh) + " / 5 · " + String(ketQua.soLuot) + " lượt chấm");

    const diemCuaToi = (nguoiDung && bangDiem[nguoiDung.email]) ? Number(bangDiem[nguoiDung.email]) : 0;
    const cacNutSao = hangSao.querySelectorAll(".star-btn");
    for (let i = 0; i < cacNutSao.length; i = i + 1) {
      cacNutSao[i].className = i + 1 <= diemCuaToi ? "star-btn active" : "star-btn";
    }

    chuTrangThaiSao.textContent = "";
    if (!nguoiDung) {
      chuTrangThaiSao.textContent = "Em cần ";
      const link = document.createElement("a");
      link.href = duongDanDangNhap();
      link.textContent = "đăng nhập";
      chuTrangThaiSao.appendChild(link);
      chuTrangThaiSao.appendChild(document.createTextNode(" để chấm sao."));
    } else if (diemCuaToi > 0) {
      chuTrangThaiSao.textContent = "Em đã chấm " + String(diemCuaToi) + " / 5 sao. Bấm sao khác để đổi điểm.";
    } else {
      chuTrangThaiSao.textContent = "Em chưa chấm phim này. Chọn từ 1 đến 5 sao.";
    }
  }

  hangSao.textContent = "";
  for (let sao = 1; sao <= 5; sao = sao + 1) {
    const nut = document.createElement("button");
    nut.type = "button";
    nut.className = "star-btn";
    nut.textContent = "★";
    nut.setAttribute("aria-label", "Chấm " + String(sao) + " sao");
    if (!nguoiDung) {
      nut.disabled = true;
    }
    nut.addEventListener("click", function () {
      if (!nguoiDung) {
        return;
      }
      const bangDiem = docDiemTheoPhim(idPhim);
      bangDiem[nguoiDung.email] = sao;
      localStorage.setItem("ratings-" + String(idPhim), JSON.stringify(bangDiem));
      capNhatGiaoDienSao();
    });
    hangSao.appendChild(nut);
  }
  capNhatGiaoDienSao();
}

// --- BÌNH LUẬN: PHẢI ĐĂNG NHẬP, CÓ SỬA VÀ XÓA CỦA CHÍNH MÌNH ---
function docBinhLuanTheoPhim(idPhim) {
  return docMangJson("comments-" + String(idPhim));
}

function xoaBinhLuan(idPhim, idBinhLuan) {
  const nguoiDung = docNguoiDungHienTai();
  const danhSach = docBinhLuanTheoPhim(idPhim);
  const danhSachMoi = [];
  for (let i = 0; i < danhSach.length; i = i + 1) {
    const laCuaToi = nguoiDung && danhSach[i].email === nguoiDung.email;
    if (danhSach[i].id === idBinhLuan && laCuaToi) {
      continue;
    }
    danhSachMoi.push(danhSach[i]);
  }
  localStorage.setItem("comments-" + String(idPhim), JSON.stringify(danhSachMoi));
  hienThiBinhLuan(idPhim);
}

function moOSuaBinhLuan(idPhim, bl, theChu) {
  const oSua = document.createElement("input");
  oSua.className = "input-dark";
  oSua.value = bl.content;
  const nutLuu = document.createElement("button");
  nutLuu.type = "button";
  nutLuu.className = "btn btn-primary btn-small";
  nutLuu.textContent = "Lưu";
  const nutHuy = document.createElement("button");
  nutHuy.type = "button";
  nutHuy.className = "btn btn-secondary btn-small";
  nutHuy.textContent = "Hủy";
  const hop = document.createElement("div");
  hop.className = "sc-edit-row";
  hop.appendChild(oSua);
  hop.appendChild(nutLuu);
  hop.appendChild(nutHuy);
  theChu.replaceWith(hop);
  oSua.focus();

  nutHuy.addEventListener("click", function () {
    hienThiBinhLuan(idPhim);
  });
  nutLuu.addEventListener("click", function () {
    const noiDungMoi = oSua.value.trim();
    const nguoiDung = docNguoiDungHienTai();
    if (noiDungMoi === "" || !nguoiDung) {
      return;
    }
    const danhSach = docBinhLuanTheoPhim(idPhim);
    for (let i = 0; i < danhSach.length; i = i + 1) {
      if (danhSach[i].id === bl.id && danhSach[i].email === nguoiDung.email) {
        danhSach[i].content = noiDungMoi;
        danhSach[i].edited = true;
      }
    }
    localStorage.setItem("comments-" + String(idPhim), JSON.stringify(danhSach));
    hienThiBinhLuan(idPhim);
  });
}

function hienThiBinhLuan(idPhim) {
  const khungDanhSach = document.getElementById("commentList");
  khungDanhSach.textContent = "";
  const nguoiDung = docNguoiDungHienTai();

  const danhSach = docBinhLuanTheoPhim(idPhim);
  if (danhSach.length === 0) {
    const p = document.createElement("p");
    p.className = "comment-text";
    p.textContent = "Chưa có bình luận nào cho phim này. Em hãy viết cảm nhận đầu tiên nhé!";
    khungDanhSach.appendChild(p);
    return;
  }

  for (let i = danhSach.length - 1; i >= 0; i = i - 1) {
    const bl = danhSach[i];
    const muc = document.createElement("div");
    muc.className = "comment-item";

    const avatar = document.createElement("img");
    avatar.src = typeof anhDaiDienCua === "function" ? anhDaiDienCua(bl.email) : "./images/default-avatar.svg";
    avatar.alt = "Ảnh đại diện";

    const noiDung = document.createElement("div");
    noiDung.className = "sc-comment-body";
    const ten = document.createElement("div");
    ten.className = "comment-author";
    ten.textContent = bl.username || "Học viên";
    const thoiGian = document.createElement("div");
    thoiGian.className = "comment-time";
    thoiGian.textContent = (bl.timeText || "") + (bl.edited ? " · đã sửa" : "");
    const loiBinh = document.createElement("p");
    loiBinh.className = "comment-text";
    loiBinh.textContent = bl.content || "";
    noiDung.appendChild(ten);
    noiDung.appendChild(thoiGian);
    noiDung.appendChild(loiBinh);

    muc.appendChild(avatar);
    muc.appendChild(noiDung);

    if (nguoiDung && bl.email === nguoiDung.email) {
      const nutSua = document.createElement("button");
      nutSua.type = "button";
      nutSua.className = "sc-del-btn sc-edit";
      nutSua.textContent = "Sửa";
      nutSua.addEventListener("click", function () {
        moOSuaBinhLuan(idPhim, bl, loiBinh);
      });
      muc.appendChild(nutSua);

      const nutXoa = document.createElement("button");
      nutXoa.type = "button";
      nutXoa.className = "sc-del-btn sc-del";
      nutXoa.textContent = "Xóa";
      nutXoa.addEventListener("click", function () {
        xoaBinhLuan(idPhim, bl.id);
      });
      muc.appendChild(nutXoa);
    }
    khungDanhSach.appendChild(muc);
  }
}

function khoiTaoFormBinhLuan(idPhim) {
  const form = document.getElementById("commentForm");
  const oNhap = document.getElementById("commentInput");
  const ghiChu = document.getElementById("commentLoginNote");
  const nguoiDung = docNguoiDungHienTai();

  if (!nguoiDung) {
    form.classList.add("hidden");
    ghiChu.classList.remove("hidden");
    document.getElementById("commentLoginLink").href = duongDanDangNhap();
    return;
  }

  oNhap.placeholder = "Viết cảm nhận về bộ phim dưới tên " + nguoiDung.username + "...";
  form.addEventListener("submit", function (suKien) {
    suKien.preventDefault();
    const noiDung = oNhap.value.trim();
    if (noiDung === "") {
      return;
    }
    const danhSach = docBinhLuanTheoPhim(idPhim);
    const bayGio = new Date();
    danhSach.push({
      id: Date.now(),
      email: nguoiDung.email,
      username: nguoiDung.username,
      content: noiDung,
      timeText: bayGio.toLocaleDateString("vi-VN") + " " + bayGio.toLocaleTimeString("vi-VN")
    });
    localStorage.setItem("comments-" + String(idPhim), JSON.stringify(danhSach));
    oNhap.value = "";
    hienThiBinhLuan(idPhim);
  });
}

// --- XEM SAU (WATCHLIST) ---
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

function khoiTaoNutXemSau(idPhim) {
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

taiDanhSachPhimChuan(function (danhSach, dangDungDuPhong) {
  if (dangDungDuPhong) {
    hienTrangThaiDetail("Đang dùng dữ liệu nội bộ (27 phim v2.2)", "fallback");
  } else {
    hienTrangThaiDetail("", "");
  }
  const phim = timPhimTheoId(danhSach, maPhimHienTai);
  if (!phim) {
    hienTrangThaiDetail("Phim không tồn tại hoặc bị ẩn bởi bộ lọc độ tuổi (MAX_ALLOWED_AGE = " + String(MAX_ALLOWED_AGE) + ").", "error");
    document.getElementById("detailTitle").textContent = "Không khả dụng";
    const box = document.getElementById("playerFrameBox");
    if (box) {
      box.className = "hidden";
    }
    return;
  }
  hienThiTrinhPhatVaThongTin(phim, danhSach);
  khoiTaoNutXemSau(maPhimHienTai);
  khoiTaoRating(maPhimHienTai);
  khoiTaoFormBinhLuan(maPhimHienTai);
  hienThiBinhLuan(maPhimHienTai);
}, function () {
  hienTrangThaiDetail("Không tải được dữ liệu chi tiết phim.", "error");
});
