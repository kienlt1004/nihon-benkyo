export interface KaiwaTopic {
  id: string;
  title: string;
  prompt: string;
}

export const KAIWA_TOPICS: KaiwaTopic[] = [
  {
    id: "intro",
    title: "Tự giới thiệu bản thân (自己紹介)",
    prompt:
      "こんにちは！初めまして。自己紹介の練習をしましょう。お名前は何ですか？ (Xin chào! Hãy cùng luyện tập tự giới thiệu bản thân nhé. Bạn tên là gì?)",
  },
  {
    id: "shopping",
    title: "Mua sắm & Gọi món (買い物・レストラン)",
    prompt:
      "いらっしゃいませ！何名様ですか？ご注文はお決まりですか？ (Kính chào quý khách! Quý khách đi mấy người ạ? Đã chọn món chưa?)",
  },
  {
    id: "directions",
    title: "Hỏi đường & Đi tàu điện (道案内・電車)",
    prompt:
      "すみません、東京駅に行きたいんですが、どの電車に乗ればいいですか？ (Xin lỗi, tôi muốn đến ga Tokyo thì nên đi chuyến tàu nào ạ?)",
  },
  {
    id: "weekend",
    title: "Kế hoạch cuối tuần (週末の予定)",
    prompt:
      "今週末は何をしますか？どこかに行きますか？ (Cuối tuần này bạn làm gì? Có đi đâu chơi không?)",
  },
  {
    id: "free",
    title: "Trò chuyện tự do N4 (自由会話)",
    prompt:
      "こんにちは！今日はどんなことについて話しましょうか？日本語で楽しくおしゃべりしましょう！ (Xin chào! Hôm nay chúng ta cùng trò chuyện về chủ đề gì nào?)",
  },
];
