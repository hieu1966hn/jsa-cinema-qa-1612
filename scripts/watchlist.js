// scripts/watchlist.js - Trang "Danh sách của tôi" (phim lưu Xem sau) (watchlist.html): chỉ xem được khi đã đăng nhập
const nguoiDungXemSau = yeuCauDangNhap();

function taoTheXemSau(phim) {
  const the = document.createElement("div");
  the.className = "movie-card sc-wl-card";

  const link = document.createElement("a");
  link.href = "./info.html?id=" + encodeURIComponent(String(phim.id));
  const khungAnh = document.createElement("div");
  khungAnh.className = "movie-poster-wrap";
  const anh = document.createElement("img");
  anh.className = "movie-poster";
  anh.alt = "Khung hình phim " + String(phim.title);
  ganAnhCoDuPhong(anh, phim);
  khungAnh.appendChild(anh);
  link.appendChild(khungAnh);

  const than = document.createElement("div");
  than.className = "movie-card-body";
  const ten = document.createElement("h3");
  ten.className = "movie-title";
  ten.textContent = phim.title;
  const phu = document.createElement("p");
  phu.className = "movie-meta";
  phu.textContent = String(phim.year) + " · " + phim.genres.join(", ");
  const nutBo = document.createElement("button");
  nutBo.type = "button";
  nutBo.className = "btn btn-secondary btn-small";
  nutBo.textContent = "Bỏ khỏi danh sách";
  nutBo.addEventListener("click", function () {
    boKhoiXemSau(String(phim.id));
  });
  than.appendChild(ten);
  than.appendChild(phu);
  than.appendChild(nutBo);

  the.appendChild(link);
  the.appendChild(than);
  return the;
}

let tatCaPhim = [];

function boKhoiXemSau(idPhim) {
  const ds = docDanhSachXemSau(nguoiDungXemSau.email);
  const dsMoi = [];
  for (let i = 0; i < ds.length; i = i + 1) {
    if (ds[i] !== idPhim) {
      dsMoi.push(ds[i]);
    }
  }
  luuDanhSachXemSau(nguoiDungXemSau.email, dsMoi);
  hienDanhSachXemSau();
  capNhatThanhDieuHuong();
}

function hienDanhSachXemSau() {
  const khung = document.getElementById("watchlistGrid");
  const dem = document.getElementById("watchlistCount");
  khung.textContent = "";
  const dsId = docDanhSachXemSau(nguoiDungXemSau.email);
  dem.textContent = String(dsId.length) + " phim";

  if (dsId.length === 0) {
    const hop = document.createElement("div");
    hop.className = "empty-state";
    hop.textContent = "Danh sách đang trống. Mở một phim và bấm \"Lưu vào Xem sau\".";
    khung.appendChild(hop);
    return;
  }
  for (let i = 0; i < dsId.length; i = i + 1) {
    for (let j = 0; j < tatCaPhim.length; j = j + 1) {
      if (String(tatCaPhim[j].id) === dsId[i]) {
        khung.appendChild(taoTheXemSau(tatCaPhim[j]));
      }
    }
  }
}

if (nguoiDungXemSau) {
  document.getElementById("btnClearWatchlist").addEventListener("click", function () {
    localStorage.removeItem("watchlist_" + nguoiDungXemSau.email);
    hienDanhSachXemSau();
    capNhatThanhDieuHuong();
  });
  taiPhimRoiXuLy(function (duLieu) {
    tatCaPhim = duLieu;
    hienDanhSachXemSau();
  });
}
