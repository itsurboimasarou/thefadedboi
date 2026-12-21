import type { Like } from "../types";
import type { Localized } from "../i18n";

export interface DetailsContent {
  aboutMe: string[];
  facts: {
    currently: string;
    location: string;
  };
  likes: Like[];
}

export const detailsAvatar = "/profile.png";

export const detailsEyebrow = `println!("Hello World! (●'◡'●)")`;

export const detailsFacts = {
  birthday: "2004-07-07",
  alias: "masarou / thefadedboi",
};
const en: DetailsContent = {
  aboutMe: [
    "I'm Lê Nhật Lâm (a.k.a masarou). I'm currently a photophone (a bit), cosplayer & a developer.",
    "As an introvert, I don't have much things to introduce myself here. But as you read these lines, I just wanna tell you: enjoy this playground paradise.",
    "I do many things, by random, with a purpose: keep everything simple, but still bring out its own unique soul. I do believe that the small details can make a big difference, and I strive to create experiences that are not only functional but also look delightful.",
  ],
  facts: {
    currently: "Looking for a job",
    location: "Ho Chi Minh City, Vietnam",
  },
  likes: [
    {
      label: "Photography",
      text: "Mostly cosplay, or sometimes, street photography — I do love much of the artistry in capturing moments, especially how portraits can tell a story of its precious. ",
    },
    {
      label: "Play games",
      text: "Not much these days but I usually like gacha games like Wuthering Waves, Silver Palace or Arknights: Endfield. I also play some life simulation games including Petit Planet & Animal Crossing: New Horizon (when free).",
    },
    {
      label: "Play the piano",
      text: "I do kinda know how to play the piano, but till now I haven't played much. I do love to play some anime OSTs, or some random songs that I like. You can request a song through email or at Instagram, I will play it whenever I like to.",
    },
  ],
};

const vi: DetailsContent = {
  aboutMe: [
    "Mình là Lê Nhật Lâm (nickname là masarou). Mình đang là 1 photophone (một chút), cosplayer & freelance developer.",
    "Bản thân mình là một người hướng nội nên mình không có nhiều thứ để giới thiệu ở đây, nhưng khi bạn đọc được những dòng này, điều duy nhất mình muốn nói với bạn là: hãy cứ tận hưởng khu playground này nhen.",
    "Mình làm nhiều thứ, theo ngẫu hứng, nhưng đều với một tiêu chí là: giữ mọi thứ thật đơn giản mà vẫn phải có cái hồn của nó. Mình tin rằng một chi tiết nhỏ cũng có thể làm nên một thay đổi lớn, và tiến tới việc tạo nên một trải nghiệm không chỉ dừng lại ở việc \"chạy được\" mà còn phải có sự thú vị.",
  ],
  facts: {
    currently: "Đang tìm việc",
    location: "Hồ Chí Minh, Việt Nam",
  },
  likes: [
    {
      label: "Chụp ảnh",
      text: "Mình chủ yếu thích chụp cosplay, hoặc thỉnh thoảng chụp street. Mình thích cái nghệ thuật trong những khoảnh khắc chụp, nhất là khi một tấm chân dung có thể kể một câu chuyện đẹp đẽ nhất mà nó có.",
    },
    {
      label: "Chơi game",
      text: "Lúc này thì không nhiều nhưng mình thường thích chơi mấy game gacha kiểu như: Wuthering Waves, Silver Palace hay Arknights: Endfield. Ngoài ra còn những game life simulator khác như Petit Platnet hay Animal Crossing: New Horizon (khi rảnh).",
    },
    {
      label: "Chơi piano",
      text: "Mình là người rất thích chơi piano nhưng đến hiện tại thì mình cũng không chơi nhiều, thường mình chơi 1 số bài ngẫu nhiên mình thích hoặc vài OST trong anime. Bạn có thể request qua email hoặc Instagram, mình sẽ chơi nếu có hứng.",
    },
  ],
};

export const details: Localized<DetailsContent> = { en, vi };
