const GUIDE_TIPS = [
  {
    num: 1,
    title: "57 Bộ Thủ Là Chìa Khóa Vàng",
    body: "Mọi chữ Hán phức tạp đều ghép từ các bộ thủ căn bản (Nhân đứng 亻, Thủy 氵, Hỏa 灬, Mộc 木...). Nắm chắc 57 bộ thủ trong bảng Hán Tự 1200 giúp bạn giải mã hầu hết chữ N3.",
  },
  {
    num: 2,
    title: "Chiết Tự Hán Việt Liên Tưởng",
    body: 'Tận dụng lợi thế tiếng Việt: Âm Hán Việt tương đồng trực tiếp với nghĩa từ vựng N3. Ví dụ: "屋上" = Ốc Thượng = Sân thượng; "玄関" = Huyền Quan = Cửa vào; "似る" = Tự = Giống nhau.',
  },
  {
    num: 3,
    title: "Lặp Lại Ngắt Quãng (Spaced Repetition)",
    body: "Thay vì học dồn một ngày 100 chữ, hãy dùng chế độ Flashcard mỗi ngày 30 chữ. Tiến độ học được đồng bộ lên Firestore để bạn tiếp tục ôn luyện trên mọi thiết bị.",
  },
  {
    num: 4,
    title: "Luyện Viết Qua Bảng Ô Chữ Điền",
    body: "Ghi nhớ hình thái chữ sâu hơn khi tự tay viết từng nét. Bảng tập viết chữ Hán mô phỏng ô chữ điền chuẩn Nhật Bản để bạn luyện viết hàng ngày.",
  },
];

export function KanjiGuideView() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6">
        <div>
          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Phương pháp Trường Đông Du
          </span>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
            Cách nhớ nhanh 1,264 chữ Hán &amp; từ vựng N3
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {GUIDE_TIPS.map((tip) => (
            <div
              key={tip.num}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
            >
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px] tabular-nums shrink-0">
                  {tip.num}
                </span>
                <span>{tip.title}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{tip.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
