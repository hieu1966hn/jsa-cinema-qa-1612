// scripts/movies-loader.js - Chuẩn hóa dữ liệu phim (hỗ trợ học viên tự thêm phim dễ dàng), lọc độ tuổi và tải API (v2.2)

function suyRaTuoiToiThieu(ageRating, minAge) {
  if (typeof minAge === "number") {
    return minAge;
  }
  if (ageRating === "T13") {
    return 13;
  }
  if (ageRating === "K") {
    return 10;
  }
  return 0;
}

function chuanHoaMotTap(tap, chiSo) {
  const soTap = tap && tap.ep !== undefined ? tap.ep : (chiSo + 1);
  const yt = tap && typeof tap.youtubeKey === "string" ? tap.youtubeKey.trim() : "";
  const ar = tap && typeof tap.archiveId === "string" ? tap.archiveId.trim() : "";
  let embed = tap && typeof tap.embedUrl === "string" ? tap.embedUrl.trim() : "";
  if (embed === "") {
    if (yt !== "") {
      embed = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(yt) + "?rel=0";
    } else if (ar !== "") {
      embed = "https://archive.org/embed/" + encodeURIComponent(ar);
    }
  }
  let nguon = tap && typeof tap.sourceUrl === "string" ? tap.sourceUrl.trim() : "";
  if (nguon === "") {
    if (yt !== "") {
      nguon = "https://www.youtube.com/watch?v=" + encodeURIComponent(yt);
    } else if (ar !== "") {
      nguon = "https://archive.org/details/" + encodeURIComponent(ar);
    }
  }
  return {
    ep: soTap,
    title: tap && tap.title ? String(tap.title) : ("Tập " + String(soTap)),
    youtubeKey: yt,
    archiveId: ar,
    embedUrl: embed,
    sourceUrl: nguon
  };
}

function chuanHoaPhim(phim) {
  if (!phim) {
    return null;
  }
  const copy = {};
  const keys = Object.keys(phim);
  for (let i = 0; i < keys.length; i = i + 1) {
    copy[keys[i]] = phim[keys[i]];
  }

  const dsTap = [];
  if (Array.isArray(copy.episodes) && copy.episodes.length > 0) {
    for (let t = 0; t < copy.episodes.length; t = t + 1) {
      dsTap.push(chuanHoaMotTap(copy.episodes[t], t));
    }
  }
  copy.episodes = dsTap;
  copy.laPhimBo = dsTap.length > 1;

  if (dsTap.length > 0) {
    if (!copy.youtubeKey && dsTap[0].youtubeKey) {
      copy.youtubeKey = dsTap[0].youtubeKey;
    }
    if (!copy.archiveId && dsTap[0].archiveId) {
      copy.archiveId = dsTap[0].archiveId;
    }
    if (!copy.embedUrl && dsTap[0].embedUrl) {
      copy.embedUrl = dsTap[0].embedUrl;
    }
  }

  copy.id = String(copy.id || "");
  copy.title = String(copy.title || "Chưa rõ tên phim");
  copy.year = copy.year || "";
  copy.runtime = copy.runtime || "";
  copy.category = String(copy.category || "Phim tổng hợp");
  copy.genres = Array.isArray(copy.genres) && copy.genres.length > 0 ? copy.genres : [copy.category];

  copy.minAge = suyRaTuoiToiThieu(copy.ageRating, copy.minAge);
  if (!copy.ageRating) {
    if (copy.minAge >= 13) {
      copy.ageRating = "T13";
    } else if (copy.minAge >= 10) {
      copy.ageRating = "K";
    } else {
      copy.ageRating = "P";
    }
  }

  const yt = typeof copy.youtubeKey === "string" ? copy.youtubeKey.trim() : "";
  const ar = typeof copy.archiveId === "string" ? copy.archiveId.trim() : "";
  copy.youtubeKey = yt;
  copy.archiveId = ar;

  if (!copy.embedUrl || String(copy.embedUrl).trim() === "") {
    if (yt !== "") {
      copy.embedUrl = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(yt) + "?rel=0";
    } else if (ar !== "") {
      copy.embedUrl = "https://archive.org/embed/" + encodeURIComponent(ar);
    } else {
      copy.embedUrl = "";
    }
  }

  if (!copy.poster_url || String(copy.poster_url).trim() === "") {
    if (yt !== "") {
      copy.poster_url = "https://i.ytimg.com/vi/" + encodeURIComponent(yt) + "/maxresdefault.jpg";
    } else if (ar !== "") {
      copy.poster_url = "https://archive.org/services/img/" + encodeURIComponent(ar);
    } else if (typeof copy.poster_path === "string" && copy.poster_path.trim() !== "") {
      copy.poster_url = "./" + copy.poster_path.trim();
    } else {
      copy.poster_url = "./images/default-poster.svg";
    }
  }

  if (yt !== "") {
    copy.poster_fallback = "https://i.ytimg.com/vi/" + encodeURIComponent(yt) + "/hqdefault.jpg";
  } else if (typeof copy.poster_path === "string" && copy.poster_path.trim() !== "") {
    copy.poster_fallback = "./" + copy.poster_path.trim();
  } else {
    copy.poster_fallback = "./images/default-poster.svg";
  }

  if (!copy.backdrop_url || String(copy.backdrop_url).trim() === "") {
    copy.backdrop_url = copy.poster_url;
  }

  if (!copy.sourceUrl || String(copy.sourceUrl).trim() === "") {
    if (yt !== "") {
      copy.sourceUrl = "https://www.youtube.com/watch?v=" + encodeURIComponent(yt);
    } else if (ar !== "") {
      copy.sourceUrl = "https://archive.org/details/" + encodeURIComponent(ar);
    } else {
      copy.sourceUrl = "#";
    }
  }

  copy.credit = copy.credit || (ar !== "" ? "Internet Archive · Public Domain" : "Nguồn mở / Chính thức");
  copy.license = copy.license || (ar !== "" ? "Public Domain" : "Official Free Stream");
  copy.licenseUrl = copy.licenseUrl || copy.sourceUrl;
  copy.overview = copy.overview || "Nội dung phim được cung cấp phục vụ học tập trên MindX Cinema.";

  if (Array.isArray(copy.casts) && copy.casts.length > 0) {
    const dsCast = [];
    for (let j = 0; j < copy.casts.length; j = j + 1) {
      const c = copy.casts[j];
      dsCast.push({
        name: c.name || "Thành viên",
        role: c.role || c.character || "Tham gia"
      });
    }
    copy.casts = dsCast;
  } else {
    copy.casts = [{ name: copy.credit, role: "Nhà phát hành" }];
  }

  return copy;
}

function locPhimHopLeTheoTuoi(danhSach) {
  const ketQua = [];
  if (!Array.isArray(danhSach)) {
    return ketQua;
  }
  const gioiHan = typeof MAX_ALLOWED_AGE === "number" ? MAX_ALLOWED_AGE : 13;
  for (let i = 0; i < danhSach.length; i = i + 1) {
    const chuan = chuanHoaPhim(danhSach[i]);
    if (chuan && chuan.minAge <= gioiHan) {
      ketQua.push(chuan);
    }
  }
  return ketQua;
}

function laDanhMucV22(duLieu) {
  if (!Array.isArray(duLieu) || duLieu.length === 0) {
    return false;
  }
  return duLieu[0].catalogVersion === "v2.2" || typeof duLieu[0].category === "string";
}

function taiDanhSachPhimChuan(hamThanhCong, hamLoi) {
  function goiDuPhong() {
    fetch(FALLBACK_MOVIES_URL)
      .then(function (res) {
        if (!res.ok) {
          throw new Error("HTTP " + String(res.status));
        }
        return res.json();
      })
      .then(function (duLieu) {
        hamThanhCong(locPhimHopLeTheoTuoi(duLieu), true);
      })
      .catch(function (loi) {
        if (typeof hamLoi === "function") {
          hamLoi(loi);
        } else {
          hamThanhCong([], true);
        }
      });
  }

  if (MOVIES_API_URL.indexOf("<to-chuc-mindx>") !== -1 && DUNG_DU_PHONG) {
    goiDuPhong();
    return;
  }

  fetch(MOVIES_API_URL)
    .then(function (res) {
      if (!res.ok) {
        throw new Error("HTTP " + String(res.status));
      }
      return res.json();
    })
    .then(function (duLieu) {
      if (laDanhMucV22(duLieu)) {
        hamThanhCong(locPhimHopLeTheoTuoi(duLieu), false);
      } else if (DUNG_DU_PHONG) {
        goiDuPhong();
      } else {
        hamThanhCong(locPhimHopLeTheoTuoi(duLieu), false);
      }
    })
    .catch(function (loi) {
      if (DUNG_DU_PHONG) {
        goiDuPhong();
      } else if (typeof hamLoi === "function") {
        hamLoi(loi);
      } else {
        hamThanhCong([], false);
      }
    });
}

function taiPhimRoiXuLy(hamXuLy) {
  taiDanhSachPhimChuan(function (danhSach) {
    hamXuLy(danhSach);
  }, function () {
    hamXuLy([]);
  });
}

function timTapPhim(phim, soTapCanTim) {
  if (!phim || !Array.isArray(phim.episodes) || phim.episodes.length === 0) {
    return null;
  }
  if (soTapCanTim !== null && soTapCanTim !== undefined && String(soTapCanTim) !== "") {
    for (let i = 0; i < phim.episodes.length; i = i + 1) {
      if (String(phim.episodes[i].ep) === String(soTapCanTim)) {
        return { tap: phim.episodes[i], viTri: i };
      }
    }
  }
  return { tap: phim.episodes[0], viTri: 0 };
}

function timPhimTheoId(danhSach, idCanTim) {
  for (let i = 0; i < danhSach.length; i = i + 1) {
    if (String(danhSach[i].id) === String(idCanTim)) {
      return danhSach[i];
    }
  }
  return null;
}

function layPhimTuongTu(danhSach, phimHienTai) {
  const ketQua = [];
  const daThem = {};
  daThem[String(phimHienTai.id)] = true;

  for (let i = 0; i < danhSach.length; i = i + 1) {
    const item = danhSach[i];
    if (daThem[String(item.id)]) {
      continue;
    }
    if (item.category === phimHienTai.category) {
      ketQua.push(item);
      daThem[String(item.id)] = true;
      if (ketQua.length === 6) {
        return ketQua;
      }
    }
  }

  for (let i = 0; i < danhSach.length; i = i + 1) {
    const item = danhSach[i];
    if (daThem[String(item.id)]) {
      continue;
    }
    const g1 = Array.isArray(phimHienTai.genres) ? phimHienTai.genres : [];
    const g2 = Array.isArray(item.genres) ? item.genres : [];
    for (let j = 0; j < g1.length; j = j + 1) {
      if (g2.indexOf(g1[j]) !== -1) {
        ketQua.push(item);
        daThem[String(item.id)] = true;
        break;
      }
    }
    if (ketQua.length === 6) {
      return ketQua;
    }
  }

  return ketQua;
}

function ganAnhCoDuPhong(theImg, phim) {
  if (!theImg || !phim) {
    return;
  }
  let daThuDuPhong = false;
  theImg.src = phim.poster_url || "./images/default-poster.svg";
  theImg.addEventListener("error", function () {
    if (!daThuDuPhong && phim.poster_fallback) {
      daThuDuPhong = true;
      theImg.src = phim.poster_fallback;
    } else {
      theImg.src = "./images/default-poster.svg";
    }
  });
}

function lopNhanDoTuoi(ageRating) {
  if (ageRating === "T13") {
    return "age-t13";
  }
  if (ageRating === "K") {
    return "age-k";
  }
  return "age-p";
}

function taoThePhimChuan(phim) {
  const theLink = document.createElement("a");
  theLink.href = "./info.html?id=" + encodeURIComponent(String(phim.id));
  theLink.className = "movie-card";

  const khungAnh = document.createElement("div");
  khungAnh.className = "movie-poster-wrap";

  const nhanTuoi = document.createElement("span");
  nhanTuoi.className = "age-badge " + lopNhanDoTuoi(phim.ageRating);
  nhanTuoi.textContent = phim.ageRating || "P";

  const anhBia = document.createElement("img");
  anhBia.className = "movie-poster";
  anhBia.alt = "Khung hình phim " + String(phim.title);
  ganAnhCoDuPhong(anhBia, phim);

  khungAnh.appendChild(nhanTuoi);
  khungAnh.appendChild(anhBia);

  const thanThe = document.createElement("div");
  thanThe.className = "movie-card-body";

  const tieuDe = document.createElement("h3");
  tieuDe.className = "movie-title";
  tieuDe.textContent = phim.title;

  const thongTinPhu = document.createElement("p");
  thongTinPhu.className = "movie-meta";
  const chuoiTheLoai = phim.genres.join(", ");
  let thoiLuong = "";
  if (phim.laPhimBo) {
    thoiLuong = " · " + String(phim.episodes.length) + " tập";
  } else if (phim.runtime) {
    thoiLuong = " · " + phim.runtime;
  }
  thongTinPhu.textContent = String(phim.year) + thoiLuong + (chuoiTheLoai ? (" · " + chuoiTheLoai) : "");

  const nhanGiayPhep = document.createElement("span");
  nhanGiayPhep.className = "movie-license-tag";
  nhanGiayPhep.textContent = phim.license;

  thanThe.appendChild(tieuDe);
  thanThe.appendChild(thongTinPhu);
  thanThe.appendChild(nhanGiayPhep);

  theLink.appendChild(khungAnh);
  theLink.appendChild(thanThe);
  return theLink;
}
