export const SAMPLE_JSON = JSON.stringify(
  [
    {
      japanese: "片付ける",
      hiragana: "かたづける",
      vietnamese: "Dọn dẹp, sắp xếp gọn gàng",
      category: "Việc nhà",
      type: "verb",
      week: 1,
      day: 4,
      exampleSentence: "部屋をきれいに片付ける。",
      exampleMeaning: "Dọn dẹp phòng cho ngăn nắp sạch sẽ.",
    },
    {
      japanese: "乗り換える",
      hiragana: "のりかえる",
      vietnamese: "Đổi tàu, chuyển tuyến",
      category: "Giao thông",
      type: "verb",
      week: 2,
      day: 2,
      exampleSentence: "新宿駅で地下鉄に乗り換える。",
      exampleMeaning: "Đổi sang tàu điện ngầm ở ga Shinjuku.",
    },
  ],
  null,
  2
);

export const SAMPLE_CSV = `japanese,hiragana,vietnamese,category,type,week,day,exampleSentence,exampleMeaning
片付ける,かたづける,"Dọn dẹp, thu dọn",Việc nhà,verb,1,4,部屋を片付ける。,Dọn phòng gọn gàng.
乗り換える,のりかえる,"Đổi tàu, chuyển tuyến",Giao thông,verb,2,2,地下鉄に乗り換える。,Đổi sang tàu ngầm.`;
