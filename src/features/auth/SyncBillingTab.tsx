import React from "react";
import { Bell, DollarSign, ExternalLink, ShieldAlert } from "lucide-react";

const BUDGET_STEPS = [
  {
    step: 1,
    title: "Truy cập trang Budgets & Alerts",
    desc: (
      <>
        Mở Google Cloud Console tại menu <strong>Billing &gt; Budgets &amp; alerts</strong> cho dự án{" "}
        <code className="text-indigo-700 dark:text-indigo-400 font-mono font-semibold">
          gen-lang-client-0416030341
        </code>{" "}
        hoặc bấm nút màu đỏ ở trên.
      </>
    ),
  },
  {
    step: 2,
    title: 'Bấm "+ Create Budget" (Tạo ngân sách)',
    desc: (
      <>
        Đặt tên ngân sách, ví dụ:{" "}
        <code className="bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded text-[11px]">
          Nihongo N4 App Budget
        </code>
        .
      </>
    ),
  },
  {
    step: 3,
    title: "Chọn Phạm vi dự án (Scope)",
    desc: (
      <>
        Chọn dự án <strong>gen-lang-client-0416030341</strong> và để mặc định <em>All services</em>{" "}
        (Bao gồm Cloud Firestore, Firebase Auth, Gemini API...).
      </>
    ),
  },
  {
    step: 4,
    title: "Đặt hạn mức ngân sách kiểm soát (Amount)",
    desc: (
      <>
        Chọn <em>Specified amount</em> và điền mức chi phí tối đa bạn mong muốn trong tháng (ví dụ:{" "}
        <strong>100.000 VNĐ</strong>, <strong>200.000 VNĐ</strong> hoặc <strong>$5.00</strong>).
      </>
    ),
  },
  {
    step: 5,
    title: "Cấu hình ngưỡng cảnh báo & Email nhận tin (Actions)",
    desc: (
      <>
        Mặc định hệ thống sẽ đặt các mốc cảnh báo tại <strong>50%</strong>, <strong>90%</strong> và{" "}
        <strong>100%</strong> (cả chi phí thực tế lẫn chi phí dự báo). Tích chọn{" "}
        <strong>"Email alerts to billing admins and users"</strong> để tự động nhận thông báo gửi về email của bạn.
      </>
    ),
  },
];

const FREE_QUOTAS = [
  { label: "Đọc Firestore (Reads)", value: "50,000", unit: "lượt / ngày" },
  { label: "Ghi Firestore (Writes)", value: "20,000", unit: "lượt / ngày" },
  { label: "Xóa Firestore (Deletes)", value: "20,000", unit: "lượt / ngày" },
  { label: "Lưu trữ (Storage)", value: "1 GiB", unit: "dữ liệu cơ sở" },
  { label: "Băng thông (Egress)", value: "10 GiB", unit: "mỗi tháng" },
  { label: "Cơ chế tối ưu", value: "Local Cache", unit: "giảm 90% số lượt đọc", highlight: true },
];

export const SyncBillingTab: React.FC = () => {
  return (
    <div className="space-y-4 animate-in fade-in">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-indigo-500/10 dark:from-rose-950/40 dark:via-amber-950/30 dark:to-indigo-950/40 border border-rose-200/80 dark:border-rose-900/60 space-y-2">
        <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold text-xs">
          <ShieldAlert size={16} className="text-rose-600 dark:text-rose-400 shrink-0" />
          <span>Bảo Vệ Chi Phí & Ngân Sách Dự Án</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Thiết lập hạn mức ngân sách và thông báo tự động qua Email (<strong>kienle4456@gmail.com</strong>) khi chi phí đạt các ngưỡng <strong>50%</strong>, <strong>90%</strong> hoặc <strong>100%</strong> trên Google Cloud & Firebase.
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <a
            href="https://console.cloud.google.com/billing/budgets?project=gen-lang-client-0416030341"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs"
          >
            <span>Cài Đặt Ngân Sách Trên Google Cloud</span>
            <ExternalLink size={13} />
          </a>
          <a
            href="https://console.firebase.google.com/project/gen-lang-client-0416030341/usage"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs"
          >
            <span>Xem Mức Dùng Trên Firebase Console</span>
            <ExternalLink size={13} />
          </a>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
          <Bell size={15} className="text-rose-600 dark:text-rose-400" />
          <span>Hướng dẫn từng bước thiết lập cảnh báo vượt quá ngân sách:</span>
        </h4>

        <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
          {BUDGET_STEPS.map((item) => (
            <div
              key={item.step}
              className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-750"
            >
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <div>
                <strong className="text-slate-900 dark:text-white block font-bold">{item.title}</strong>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <DollarSign size={15} className="text-emerald-600 dark:text-emerald-400" />
            <span>Hạn ngạch miễn phí hàng ngày (Spark Plan Free Tier)</span>
          </h4>
          <span className="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-md">
            Miễn Phí 100%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          {FREE_QUOTAS.map((q) => (
            <div
              key={q.label}
              className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <span className="text-slate-400 block text-[11px]">{q.label}</span>
              <strong
                className={`text-sm font-extrabold ${
                  q.highlight
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-slate-900 dark:text-white"
                }`}
              >
                {q.value}
              </strong>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{q.unit}</span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed italic">
          * Ghi chú: Ứng dụng đã được tích hợp bộ nhớ cache cục bộ (localStorage) cho toàn bộ từ vựng và bài học, chỉ đồng bộ lên Cloud khi có thay đổi thực sự nên rất khó để vượt quá hạn mức miễn phí trong quá trình học tập thông thường.
        </p>
      </div>
    </div>
  );
};
