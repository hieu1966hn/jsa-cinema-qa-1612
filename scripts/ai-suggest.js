// scripts/ai-suggest.js - Tính năng AI "Gợi ý phim theo tâm trạng" (JSA Buổi 8 - Bản Answer)
// Bảo mật:
// 1) Khóa nhập ở <input type="password" autocomplete="off">, chỉ giữ trong biến cục bộ (RAM), không lưu localStorage/cookie.
// 2) Gửi khóa qua HTTP Header "x-goog-api-key", TUYỆT ĐỐI KHÔNG gắn ?key= lên URL.
// 3) Có Chế độ Demo tự bật khi ô khóa trống, kể cả trên GitHub Pages.

const THONG_BAO_DU_PHONG_AI = "Chưa gợi ý được, mời chọn thể loại";

// [GV cho sẵn] Hàm làm sạch chuỗi JSON phòng trường hợp AI bọc kết quả trong dấu ```json ... ```
function lamSachJson(chuoiTho) {
  if (typeof chuoiTho !== "string") {
    return "";
  }
  let daCat = chuoiTho.trim();
  if (daCat.indexOf("```json") === 0) {
    daCat = daCat.substring(7);
  } else if (daCat.indexOf("```") === 0) {
    daCat = daCat.substring(3);
  }
  if (daCat.length >= 3 && daCat.substring(daCat.length - 3) === "```") {
    daCat = daCat.substring(0, daCat.length - 3);
  }
  return daCat.trim();
}

function hienPhanHoiAi(noiDung) {
  const hopPhanHoi = document.getElementById("aiFeedbackMsg");
  if (!hopPhanHoi) {
    return;
  }
  hopPhanHoi.textContent = noiDung;
  hopPhanHoi.className = "ai-feedback-msg";
}

function capNhatNhanCheDoAi() {
  const nhanCheDo = document.getElementById("aiModeBadge");
  const oKhoa = document.getElementById("aiPasswordInput");
  if (!nhanCheDo) {
    return;
  }
  const trenGithubPages = window.location.hostname.indexOf(".github.io") !== -1;
  const coKhoaNhapVao = oKhoa && oKhoa.value.trim() !== "";

  if (coKhoaNhapVao) {
    nhanCheDo.textContent = "Chế độ: Gọi Gemini API trực tiếp (RAM)";
  } else if (trenGithubPages) {
    nhanCheDo.textContent = "Chế độ Demo (Tự bật mặc định trên *.github.io)";
  } else {
    nhanCheDo.textContent = "Chế độ Demo (Tự bật khi ô khóa trống)";
  }
}

// So khớp mảng tên phim AI trả về với danh sách phim ĐANG HIỆN TRÊN TRANG bằng trim().toLowerCase()
function locPhimTuKetQuaAi(mangTenPhimAi, nguonPhimDangHien) {
  if (!Array.isArray(mangTenPhimAi) || mangTenPhimAi.length === 0) {
    return [];
  }

  const ketQuaKhop = [];
  for (let i = 0; i < mangTenPhimAi.length; i = i + 1) {
    const tenAi = String(mangTenPhimAi[i] || "").trim().toLowerCase();
    if (tenAi === "") {
      continue;
    }

    for (let j = 0; j < nguonPhimDangHien.length; j = j + 1) {
      const phim = nguonPhimDangHien[j];
      const tenGoc = String(phim.title || "").trim().toLowerCase();
      if (tenGoc === tenAi) {
        // Tránh thêm trùng 1 phim 2 lần
        let daCo = false;
        for (let k = 0; k < ketQuaKhop.length; k = k + 1) {
          if (ketQuaKhop[k].id === phim.id) {
            daCo = true;
            break;
          }
        }
        if (!daCo) {
          ketQuaKhop.push(phim);
        }
      }
    }
  }

  return ketQuaKhop;
}

// Phản hồi mẫu cho Chế độ Demo (không cần khóa API)
function taoChuoiJsonDemoTheoTamTrang(tamTrang, nguonPhimDangHien) {
  const chuThuong = tamTrang.toLowerCase();

  // Kiểm tra các câu hỏi lạc đề phổ biến để học viên thử được ca "lạc đề" ngay cả trong Chế độ Demo
  const tuKhoaLacDe = ["giải bài toán", "toán", "phương trình", "1+1", "code hộ", "viết văn", "thời tiết"];
  for (let i = 0; i < tuKhoaLacDe.length; i = i + 1) {
    if (chuThuong.indexOf(tuKhoaLacDe[i]) !== -1) {
      return JSON.stringify({ phim: [] });
    }
  }

  let tuKhoaTim = [];
  if (chuThuong.indexOf("vui") !== -1 || chuThuong.indexOf("hài") !== -1 || chuThuong.indexOf("cười") !== -1) {
    tuKhoaTim = ["hài hước", "gia đình"];
  } else if (chuThuong.indexOf("hồi hộp") !== -1 || chuThuong.indexOf("kịch tính") !== -1 || chuThuong.indexOf("hành động") !== -1 || chuThuong.indexOf("thể thao") !== -1) {
    tuKhoaTim = ["hành động", "thể thao", "phiêu lưu"];
  } else if (chuThuong.indexOf("thư giãn") !== -1 || chuThuong.indexOf("nhẹ nhàng") !== -1 || chuThuong.indexOf("bình yên") !== -1) {
    tuKhoaTim = ["thiên nhiên", "đời thường", "nghệ thuật"];
  } else if (chuThuong.indexOf("cảm hứng") !== -1 || chuThuong.indexOf("động lực") !== -1 || chuThuong.indexOf("sáng tạo") !== -1 || chuThuong.indexOf("khoa học") !== -1) {
    tuKhoaTim = ["truyền cảm hứng", "khoa học", "vũ trụ", "học đường"];
  }

  let tenGoiY = [];
  if (tuKhoaTim.length > 0) {
    for (let i = 0; i < nguonPhimDangHien.length; i = i + 1) {
      const phim = nguonPhimDangHien[i];
      const chuoi = (phim.category + " " + phim.genres.join(" ") + " " + phim.title).toLowerCase();
      for (let j = 0; j < tuKhoaTim.length; j = j + 1) {
        if (chuoi.indexOf(tuKhoaTim[j]) !== -1) {
          tenGoiY.push(phim.title);
          break;
        }
      }
      if (tenGoiY.length >= 3) {
        break;
      }
    }
  }

  if (tenGoiY.length === 0) {
    for (let m = 0; m < nguonPhimDangHien.length && m < 3; m = m + 1) {
      tenGoiY.push(nguonPhimDangHien[m].title);
    }
  }

  return JSON.stringify({ phim: tenGoiY });
}

function xuLyChuoiJsonTraVe(chuoiTho, nguonPhimDangHien, laCheDoDemo) {
  try {
    const daLamSach = lamSachJson(chuoiTho);
    const doiTuong = JSON.parse(daLamSach);

    if (!doiTuong || !Array.isArray(doiTuong.phim)) {
      hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
      return;
    }

    const danhSachDaLoc = locPhimTuKetQuaAi(doiTuong.phim, nguonPhimDangHien);
    if (danhSachDaLoc.length === 0) {
      hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
      return;
    }

    const nhanNguon = laCheDoDemo ? "Gợi ý theo tâm trạng (Chế độ Demo)" : "Gợi ý theo tâm trạng từ AI";
    hienThiDanhSachPhim(danhSachDaLoc, nhanNguon);
    hienPhanHoiAi(nhanNguon + ": Đã lọc " + String(danhSachDaLoc.length) + " phim khớp trong danh sách trên trang.");
  } catch (loiParse) {
    console.log("Lỗi phân tích JSON từ AI:", loiParse);
    hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
  }
}

function layDanhSachPhimDeGuiAi() {
  if (Array.isArray(danhSachPhimDangHien) && danhSachPhimDangHien.length > 0) {
    return danhSachPhimDangHien;
  }
  return danhSachPhimGoc;
}

function chayGoiYDemo() {
  const oTamTrang = document.getElementById("moodInput");
  const tamTrang = oTamTrang ? oTamTrang.value.trim() : "";

  if (tamTrang === "") {
    hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
    return;
  }

  const nguonPhim = layDanhSachPhimDeGuiAi();
  if (!nguonPhim || nguonPhim.length === 0) {
    hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
    return;
  }

  const chuoiDemo = taoChuoiJsonDemoTheoTamTrang(tamTrang, nguonPhim);
  xuLyChuoiJsonTraVe(chuoiDemo, nguonPhim, true);
}

function goiAiTheoTamTrang() {
  const oTamTrang = document.getElementById("moodInput");
  const oKhoa = document.getElementById("aiPasswordInput");

  const tamTrang = oTamTrang ? oTamTrang.value.trim() : "";
  // Khóa chỉ đọc vào biến cục bộ trong RAM của hàm, đóng trang là mất, tuyệt đối không lưu localStorage/cookie
  const khoaTamThoi = oKhoa ? oKhoa.value.trim() : "";

  if (tamTrang === "") {
    hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
    return;
  }

  if (khoaTamThoi === "") {
    chayGoiYDemo();
    return;
  }

  const nguonPhim = layDanhSachPhimDeGuiAi();
  if (!nguonPhim || nguonPhim.length === 0) {
    hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
    return;
  }

  const mangTenPhim = [];
  for (let i = 0; i < nguonPhim.length; i = i + 1) {
    mangTenPhim.push(nguonPhim[i].title);
  }

  const promptGuiAi =
    "Bạn là trợ lý chọn phim của MindX Cinema. " +
    "Chỉ được chọn tối đa 3 phim có tên chính xác trong danh sách đang hiển thị trên trang sau đây: " +
    JSON.stringify(mangTenPhim) + ". " +
    "Tâm trạng hoặc yêu cầu người dùng nhập: " + JSON.stringify(tamTrang) + ". " +
    "Nếu yêu cầu của người dùng lạc đề, không liên quan tới tâm trạng hoặc chọn phim (ví dụ nhờ giải toán, hỏi kiến thức khác), hãy trả về {\"phim\": []}. " +
    "Trả về đúng định dạng JSON {\"phim\": [\"tên phim 1\", \"tên phim 2\"]}, không thêm văn bản giải thích bên ngoài.";

  hienPhanHoiAi("Đang hỏi dịch vụ AI gợi ý phim phù hợp...");

  fetch(GEMINI_GENERATE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": khoaTamThoi
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: promptGuiAi }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    })
  })
    .then(function (phanHoi) {
      if (!phanHoi.ok) {
        let thongBao = THONG_BAO_DU_PHONG_AI;
        if (phanHoi.status === 400 || phanHoi.status === 401 || phanHoi.status === 403) {
          thongBao = thongBao + ". Khóa AI không hợp lệ, kiểm tra lại khóa trong Google AI Studio";
        } else if (phanHoi.status === 429) {
          thongBao = thongBao + ". Đã hết lượt gọi AI, thử lại sau ít phút";
        }
        hienPhanHoiAi(thongBao);
        return;
      }
      return phanHoi.json();
    }, function () {
      hienPhanHoiAi(THONG_BAO_DU_PHONG_AI + ". Không kết nối được AI, kiểm tra mạng");
    })
    .then(function (duLieuJson) {
      if (duLieuJson === undefined) {
        return;
      }
      let chuoiNoiDung = "";
      if (
        duLieuJson &&
        Array.isArray(duLieuJson.candidates) &&
        duLieuJson.candidates.length > 0 &&
        duLieuJson.candidates[0].content &&
        Array.isArray(duLieuJson.candidates[0].content.parts) &&
        duLieuJson.candidates[0].content.parts.length > 0
      ) {
        chuoiNoiDung = duLieuJson.candidates[0].content.parts[0].text || "";
      }
      xuLyChuoiJsonTraVe(chuoiNoiDung, nguonPhim, false);
    })
    .catch(function () {
      hienPhanHoiAi(THONG_BAO_DU_PHONG_AI);
    });
}

// Gắn sự kiện cho 4 nút tâm trạng nhanh và các nút thao tác
const cacNutTamTrang = document.querySelectorAll(".quick-mood-btn");
for (let i = 0; i < cacNutTamTrang.length; i = i + 1) {
  cacNutTamTrang[i].addEventListener("click", function () {
    const giaTriTamTrang = cacNutTamTrang[i].getAttribute("data-mood") || "";
    const oTamTrang = document.getElementById("moodInput");
    if (oTamTrang) {
      oTamTrang.value = giaTriTamTrang;
    }
    // Khôi phục danh sách phim đang có trước khi lọc gợi ý mới để luôn chọn trên đầy đủ kệ phim hiện hành
    if (danhSachPhimGoc.length > 0 && danhSachPhimDangHien.length < danhSachPhimGoc.length) {
      hienThiDanhSachPhim(danhSachPhimGoc, "");
    }
    goiAiTheoTamTrang();
  });
}

const btnAskAi = document.getElementById("btnAskAi");
if (btnAskAi) {
  btnAskAi.addEventListener("click", goiAiTheoTamTrang);
}

const btnDemoMode = document.getElementById("btnDemoMode");
if (btnDemoMode) {
  btnDemoMode.addEventListener("click", function () {
    if (danhSachPhimGoc.length > 0 && danhSachPhimDangHien.length === 0) {
      hienThiDanhSachPhim(danhSachPhimGoc, "");
    }
    chayGoiYDemo();
  });
}

const btnResetMovies = document.getElementById("btnResetMovies");
if (btnResetMovies) {
  btnResetMovies.addEventListener("click", function () {
    theLoaiDangChon = "Tất cả";
    khoiTaoThanhTheLoai();
    hienThiDanhSachPhim(danhSachPhimGoc, "");
    hienPhanHoiAi("Đã hiển thị lại toàn bộ danh sách phim mở.");
  });
}

const aiPasswordInput = document.getElementById("aiPasswordInput");
if (aiPasswordInput) {
  aiPasswordInput.addEventListener("input", capNhatNhanCheDoAi);
}

capNhatNhanCheDoAi();
