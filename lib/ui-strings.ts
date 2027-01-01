import type { PerfCost } from "./perf";
import type { Localized } from "./i18n";

/* components/controls/ThemeToggle.tsx */
export const themeUi: Localized<{ toggle: string; auto: string; autoOn: string }> = {
  en: {
    toggle: "Toggle theme",
    auto: "Match browser theme",
    autoOn: "Matching browser theme",
  },
  vi: {
    toggle: "Đổi giao diện",
    auto: "Theo giao diện trình duyệt",
    autoOn: "Đang theo giao diện trình duyệt",
  },
};

/* components/controls/GlassMode.tsx */
export const glassUi: Localized<{
  glass: string;
  off: string;
  hubar: string;
  all: string;
  tint: string;
  themeLockedNote: string;
}> = {
  en: {
    glass: "Glass blur",
    off: "Off",
    hubar: "Bar only",
    all: "All elements",
    tint: "Tint",
    themeLockedNote: "This theme uses its own glass effect.",
  },
  vi: {
    glass: "Hiệu ứng kính mờ",
    off: "Tắt",
    hubar: "Chỉ thanh",
    all: "Mọi thành phần",
    tint: "Độ đậm",
    themeLockedNote: "Chủ đề này dùng hiệu ứng kính riêng.",
  },
};

/* components/controls/HuBarDock.tsx */
export const dockUi: Localized<{
  position: string;
  top: string;
  bottom: string;
  left: string;
  right: string;
}> = {
  en: {
    position: "HuBar position",
    top: "Top",
    bottom: "Bottom",
    left: "Left",
    right: "Right",
  },
  vi: {
    position: "Vị trí HuBar",
    top: "Trên",
    bottom: "Dưới",
    left: "Trái",
    right: "Phải",
  },
};

/* components/controls/HuBarShape.tsx */
export const shapeUi: Localized<{ shape: string; rounded: string; pill: string }> = {
  en: { shape: "HuBar shape", rounded: "Rounded corners", pill: "Pill" },
  vi: { shape: "Kiểu viền HuBar", rounded: "Bo góc", pill: "Bo tròn" },
};

/* components/layout/Box.tsx */
export const boxUi: Localized<{ collapse: string; expand: string }> = {
  en: { collapse: "Collapse", expand: "Expand" },
  vi: { collapse: "Thu gọn", expand: "Mở rộng" },
};

/* components/layout/AppWindow.tsx */
export const appWindowUi: Localized<{
  close: string;
  minimize: string;
  expand: string;
  restore: string;
  loading: string;
  failed: string;
  retry: string;
}> = {
  en: {
    close: "Close",
    minimize: "Minimize",
    expand: "Full screen",
    restore: "Restore window",
    loading: "Opening…",
    failed: "This app couldn't open.",
    retry: "Try again",
  },
  vi: {
    close: "Đóng",
    minimize: "Thu nhỏ",
    expand: "Toàn màn hình",
    restore: "Thu về cửa sổ",
    loading: "Đang mở…",
    failed: "Không mở được ứng dụng này.",
    retry: "Thử lại",
  },
};

/* components/content/SetupWizard.tsx */
export const setupUi: Localized<{
  title: string;
  start: string;
  skip: string;
  next: string;
  back: string;
  finish: string;
  step: (n: number, of: number) => string;
  prefsTitle: string;
  prefsBody: string;
  language: string;
  appearance: string;
  prefsMore: string;
  desktopTitle: string;
  desktopBody: string;
  tipApps: [string, string];
  tipWindows: [string, string];
  tipFull: [string, string];
  tipMinimize: [string, string];
  tipHome: [string, string];
  tipMenu: [string, string];
  tipControls: [string, string];
  doneTitle: string;
  doneBody: string;
  openAbout: string;
  skipTitle: string;
  skipBody: string;
  skipConfirm: string;
  skipCancel: string;
}> = {
  en: {
    title: "Setup",
    start: "Get started",
    skip: "Skip",
    next: "Next",
    back: "Back",
    finish: "Start exploring",
    step: (n, of) => `Step ${n} of ${of}`,
    prefsTitle: "Make it yours",
    prefsBody: "Pick a language, how bright you like it and how apps move. All of it can change later.",
    language: "Language",
    appearance: "Appearance",
    prefsMore: "Themes, colours, backdrops and logos are all in Customize, on the desktop or in the Menu.",
    desktopTitle: "Getting around",
    desktopBody: "This site works like a little desktop: everything opens as an app.",
    tipApps: ["Apps", "Open one from the desktop: Details, Portfolio, Gallery, Devices. Open apps appear on the HuBar and disappear when closed."],
    tipWindows: ["Windows", "Move a window by its title bar and resize it from its edges. Keep several open; the one in front sets the address."],
    tipFull: ["Full screen", "Each app takes the whole screen. Swipe in from an edge to go to the next one."],
    tipMinimize: ["Minimize", "Puts a window away on the HuBar. Tap its icon there to bring it back, or use the sliver at the end of the bar to clear the desktop."],
    tipHome: ["Home & open apps", "Swipe the bar towards the middle of the screen to go home. Your open apps stay right on the bar until you close them."],
    tipMenu: ["Menu", "The logo on the HuBar: every view, Music, Customize, Controls and About, and the way back to the desktop."],
    tipControls: ["Controls", "Lite mode, the bar's position, the clock, and About, with what this site is running."],
    doneTitle: "You're all set",
    doneBody: "Have a look around. This guide is in About if you want it again.",
    openAbout: "Open About",
    skipTitle: "Skip setup?",
    skipBody: "Default settings will be kept for now. You can reopen this guide anytime from About, or adjust options in Customize and Controls.",
    skipConfirm: "Skip setup",
    skipCancel: "Continue setup",
  },
  vi: {
    title: "Thiết lập",
    start: "Bắt đầu",
    skip: "Bỏ qua",
    next: "Tiếp",
    back: "Quay lại",
    finish: "Khám phá thôi",
    step: (n, of) => `Bước ${n}/${of}`,
    prefsTitle: "Theo ý bạn",
    prefsBody: "Chọn ngôn ngữ, độ sáng bạn thích và cách ứng dụng chuyển động. Đổi lại lúc nào cũng được.",
    language: "Ngôn ngữ",
    appearance: "Giao diện",
    prefsMore: "Chủ đề, màu sắc, hình nền và logo đều nằm trong Tùy biến, trên màn hình chính hoặc trong Menu.",
    desktopTitle: "Làm quen một chút",
    desktopBody: "Trang này như một màn hình máy tính nhỏ: mọi thứ đều mở ra thành ứng dụng.",
    tipApps: ["Ứng dụng", "Mở từ màn hình chính: Chi tiết, Portfolio, Thư viện, Thiết bị. Ứng dụng đang mở sẽ hiện trên HuBar và biến mất khi đóng."],
    tipWindows: ["Cửa sổ", "Kéo thanh tiêu đề để di chuyển, kéo các cạnh để đổi kích thước. Mở nhiều cái cùng lúc; cái ở trên cùng quyết định địa chỉ trang."],
    tipFull: ["Toàn màn hình", "Mỗi ứng dụng chiếm cả màn hình. Vuốt từ cạnh vào để sang ứng dụng kế tiếp."],
    tipMinimize: ["Thu nhỏ", "Cất cửa sổ xuống HuBar. Chạm vào biểu tượng ở đó để mở lại, hoặc dùng vạch nhỏ ở cuối thanh để dọn trống màn hình chính."],
    tipHome: ["Về màn hình chính", "Vuốt thanh vào giữa màn hình để về màn hình chính. Các ứng dụng đang mở sẽ hiện ngay trên thanh cho đến khi bạn đóng chúng."],
    tipMenu: ["Menu", "Logo trên HuBar: mọi trang, Nhạc, Tùy biến, Điều khiển, Giới thiệu, và lối về màn hình chính."],
    tipControls: ["Điều khiển", "Chế độ Lite, vị trí thanh, đồng hồ, và mục Giới thiệu về những gì trang đang chạy."],
    doneTitle: "Xong rồi!",
    doneBody: "Cứ thoải mái khám phá. Hướng dẫn này nằm trong mục Giới thiệu nếu bạn cần xem lại.",
    openAbout: "Mở Giới thiệu",
    skipTitle: "Bỏ qua thiết lập?",
    skipBody: "Trang sẽ giữ các thiết lập mặc định. Bạn có thể mở lại hướng dẫn này bất cứ lúc nào trong mục Giới thiệu, hoặc chỉnh trong Tùy biến và Điều khiển.",
    skipConfirm: "Bỏ qua",
    skipCancel: "Tiếp tục thiết lập",
  },
};

/* components/content/AboutApp.tsx */
export const aboutUi: Localized<{
  title: string;
  site: string;
  visitor: string;
  version: string;
  platform: string;
  look: string;
  accent: string;
  apps: string;
  uptime: string;
  os: string;
  browser: string;
  display: string;
  cpu: string;
  gpu: string;
  gpuFirefoxNote: string;
  memory: string;
  storage: string;
  battery: string;
  network: string;
  locale: string;
  dark: string;
  light: string;
  threads: (n: number) => string;
  open: (n: number, windowed: boolean) => string;
  charging: string;
  duration: (seconds: number) => string;
  setup: string;
  themeColors: string;
  moreOptions: string;
  showCtrlVersion: string;
  showExtraVisitor: string;
}> = {
  en: {
    title: "About",
    site: "Site Information",
    visitor: "Visitor Information",
    version: "Version",
    platform: "Platform",
    look: "Theme",
    accent: "Accent",
    apps: "Apps",
    uptime: "Uptime",
    os: "OS",
    browser: "Browser",
    display: "Display",
    cpu: "CPU",
    gpu: "GPU",
    gpuFirefoxNote: "Placeholder reported by Firefox — your real GPU is hidden for privacy.",
    memory: "Memory",
    storage: "Storage",
    battery: "Battery",
    network: "Network",
    locale: "Locale",
    dark: "dark",
    light: "light",
    threads: (n) => `${n} thread${n === 1 ? "" : "s"}`,
    open: (n, windowed) => `${n} open · ${windowed ? "windows" : "full screen"}`,
    charging: "Charging",
    duration: (s) => {
      if (s < 60) return `${s} sec${s === 1 ? "" : "s"}`;
      const m = Math.floor(s / 60);
      if (m < 60) return `${m} min${m === 1 ? "" : "s"}`;
      const h = Math.floor(m / 60);
      const r = m % 60;
      return `${h} hour${h === 1 ? "" : "s"}${r ? `, ${r} min${r === 1 ? "" : "s"}` : ""}`;
    },
    setup: "Setup guide",
    themeColors: "theme colors",
    moreOptions: "More options",
    showCtrlVersion: "Show version in Controls",
    showExtraVisitor: "Show extra visitor information",
  },
  vi: {
    title: "Giới thiệu",
    site: "Thông tin trang",
    visitor: "Thông tin khách",
    version: "Phiên bản",
    platform: "Nền tảng",
    look: "Chủ đề",
    accent: "Màu nhấn",
    apps: "Ứng dụng",
    uptime: "Thời gian",
    os: "Hệ điều hành",
    browser: "Trình duyệt",
    display: "Màn hình",
    cpu: "CPU",
    gpu: "GPU",
    gpuFirefoxNote: "Tên giả lập do Firefox báo — GPU thật của bạn được ẩn để bảo vệ quyền riêng tư.",
    memory: "Bộ nhớ",
    storage: "Lưu trữ",
    battery: "Pin",
    network: "Mạng",
    locale: "Khu vực",
    dark: "tối",
    light: "sáng",
    threads: (n) => `${n} luồng`,
    open: (n, windowed) => `${n} đang mở · ${windowed ? "cửa sổ" : "toàn màn hình"}`,
    charging: "Đang sạc",
    duration: (s) => {
      if (s < 60) return `${s} giây`;
      const m = Math.floor(s / 60);
      if (m < 60) return `${m} phút`;
      const h = Math.floor(m / 60);
      const r = m % 60;
      return `${h} giờ${r ? ` ${r} phút` : ""}`;
    },
    setup: "Hướng dẫn thiết lập",
    themeColors: "màu của chủ đề",
    moreOptions: "Tùy chọn khác",
    showCtrlVersion: "Hiện phiên bản trong Điều khiển",
    showExtraVisitor: "Hiện thêm thông tin khách",
  },
};

/* components/controls/TabletWindows.tsx */
export const tabletUi: Localized<{ title: string; windows: string; fullScreen: string; about: string; tip: string }> = {
  en: {
    title: "Tablet apps",
    windows: "Windows",
    fullScreen: "Full screen",
    about: "About tablet apps",
    tip: "On a tablet, apps can open as windows you move, resize and stack, or full screen one at a time, the way they do on a phone.",
  },
  vi: {
    title: "Ứng dụng trên tablet",
    windows: "Cửa sổ",
    fullScreen: "Toàn màn hình",
    about: "Về ứng dụng trên tablet",
    tip: "Trên tablet, ứng dụng có thể mở dạng cửa sổ để di chuyển, đổi kích thước và xếp chồng, hoặc toàn màn hình từng cái một như trên điện thoại.",
  },
};

/* components/controls/MotionLevel.tsx */
export const motionLevelUi: Localized<{
  title: string;
  fluid: string;
  balanced: string;
  basic: string;
  fluidNote: string;
  balancedNote: string;
  basicNote: string;
  recommended: string;
  liteOn: string;
  about: string;
  tip: string;
}> = {
  en: {
    title: "Animations",
    fluid: "Fluid",
    balanced: "Balanced",
    basic: "Basic",
    fluidNote: "Icons grow into apps and shrink back.",
    balancedNote: "A lighter morph for mid-range phones.",
    basicNote: "A quick fade and pulse for older devices.",
    recommended: "Suggested",
    liteOn: "Lite mode is on, so window and app animations are off until it is turned off.",
    about: "About animations",
    tip: "How apps open, minimize and close. The site suggests one for this device, and it can change any time.",
  },
  vi: {
    title: "Hiệu ứng",
    fluid: "Mượt mà",
    balanced: "Cân bằng",
    basic: "Cơ bản",
    fluidNote: "Biểu tượng nở thành ứng dụng rồi thu về.",
    balancedNote: "Biến hình nhẹ hơn cho máy tầm trung.",
    basicNote: "Mờ dần và nhấp nhẹ cho máy đời cũ.",
    recommended: "Đề xuất",
    liteOn: "Chế độ Lite đang bật nên hiệu ứng mở và đóng ứng dụng đang tắt cho đến khi tắt chế độ này.",
    about: "Về hiệu ứng",
    tip: "Cách ứng dụng mở, thu nhỏ và đóng. Trang gợi ý sẵn một mức cho thiết bị này, đổi lúc nào cũng được.",
  },
};

/* components/controls/BoxTone.tsx */
export const boxToneUi: Localized<{ title: string; darken: string; lighten: string }> = {
  en: { title: "Box header tone", darken: "Darken", lighten: "Lighten" },
  vi: { title: "Tông màu đầu hộp", darken: "Tối hơn", lighten: "Sáng hơn" },
};

/* components/controls/LogoSwitch.tsx */
export const logoUi: Localized<{ logo: string; default: string; noLogos: string }> = {
  en: { logo: "Logo", default: "Default", noLogos: "No logo presented." },
  vi: { logo: "Logo", default: "Mặc định", noLogos: "Chưa có logo nào." },
};

/* components/controls/StarMode.tsx */
export const starsUi: Localized<{
  stars: string;
  aboutStars: string;
  starsTip: string;
  lockedByLite: string;
  rate: string;
  rates: [string, string, string, string];
}> = {
  en: {
    stars: "Shooting stars",
    aboutStars: "About shooting stars",
    starsTip: "Showers of streaks from the top corners of the background. Off by default. Frequency sets how often they come, from Rare to Meteor shower — the busier the sky, the more of the time the GPU spends redrawing, so Meteor shower costs the most. A star only exists while it is flying, and nothing runs while the tab is in the background or while the home page is showing its video or photo. Off in Lite mode and when your system prefers reduced motion.",
    lockedByLite: "Disabled by Lite mode",
    rate: "Star frequency",
    rates: ["Rare", "Occasional", "Frequent", "Meteor shower"],
  },
  vi: {
    stars: "Sao băng",
    aboutStars: "Về sao băng",
    starsTip: "Những đợt sao băng lướt xuống từ các góc trên của nền. Mặc định tắt. Tần suất chỉnh độ dày của sao, từ Hiếm đến Mưa sao băng — trời càng nhiều sao thì GPU càng phải vẽ lại nhiều, nên Mưa sao băng tốn nhất. Mỗi ngôi sao chỉ tồn tại khi đang bay, và không có gì chạy khi thẻ đang ở nền hoặc khi trang chủ đang hiển thị video hay ảnh nền. Tắt trong Chế độ Lite và khi hệ thống của bạn ưu tiên giảm chuyển động.",
    lockedByLite: "Bị tắt bởi Chế độ Lite",
    rate: "Tần suất sao băng",
    rates: ["Hiếm", "Thỉnh thoảng", "Thường xuyên", "Mưa sao băng"],
  },
};

/* components/controls/AccentBackground.tsx */
export const accentBgUi: Localized<{
  background: string;
  aboutBackground: string;
  backgroundTip: string;
  mix: string;
  white: string;
  theme: string;
  average: string;
  black: string;
  motion: string;
  aboutMotion: string;
  motionTip: string;
  tone: string;
  drifting: string;
  style: string;
  styleNone: string;
  styleTheme: string;
  styleLinear: string;
  styleHuLight: string;
  direction: string;
  toBottomRight: string;
  toBottomLeft: string;
  angle: string;
  speed: string;
  grain: string;
}> = {
  en: {
    background: "Accent background",
    aboutBackground: "About accent background",
    backgroundTip: "A wash of your accent colour behind each page. HuLight pools it in the corners; Linear runs it across as one ramp; None keeps one flat colour — still tinted by your accent, just faintly enough to leave text contrast alone. Used while Backdrop is set to Colour / Gradient, and on every page but home while it is set to Media.",
    mix: "Background tone",
    white: "Pastel",
    theme: "Follow theme",
    average: "Average",
    black: "Deep",
    motion: "Drifting background",
    aboutMotion: "About drifting background",
    motionTip: "Slowly moves the HuLight pools. Linear has no drift. Off in Lite mode and when your system prefers reduced motion.",
    tone: "Tone",
    drifting: "Drifting",
    style: "Gradient style",
    styleNone: "None (plain colour)",
    styleTheme: "By theme",
    styleLinear: "Linear",
    styleHuLight: "HuLight (corners)",
    direction: "Direction",
    toBottomRight: "To bottom right",
    toBottomLeft: "To bottom left",
    angle: "Angle",
    speed: "Speed",
    grain: "Grain",
  },
  vi: {
    background: "Nền màu nhấn",
    aboutBackground: "Về nền màu nhấn",
    backgroundTip: "Lớp màu nhấn phía sau mỗi trang. HuLight loang ở các góc; Linear trải thành một dải; Không giữ một màu phẳng — vẫn pha nhẹ màu nhấn, đủ nhạt để không ảnh hưởng độ tương phản chữ. Được dùng khi Kiểu nền đặt thành Màu / Chuyển sắc, và ở mọi trang trừ trang chủ khi đặt thành Media.",
    mix: "Tông nền",
    white: "Pastel",
    theme: "Theo giao diện",
    average: "Trung bình",
    black: "Đậm",
    motion: "Nền chuyển động",
    aboutMotion: "Về nền chuyển động",
    motionTip: "Cho các vệt HuLight trôi chậm. Linear không có chuyển động. Tắt ở chế độ Lite và khi hệ thống yêu cầu giảm chuyển động.",
    tone: "Tông",
    drifting: "Chuyển động",
    style: "Kiểu chuyển sắc",
    styleNone: "Không (màu trơn)",
    styleTheme: "Theo chủ đề",
    styleLinear: "Tuyến tính",
    styleHuLight: "HuLight (góc)",
    direction: "Hướng",
    toBottomRight: "Xuống góc phải",
    toBottomLeft: "Xuống góc trái",
    angle: "Góc nghiêng",
    speed: "Tốc độ",
    grain: "Độ nhiễu hạt",
  },
};

/* components/controls/ImportantNotice.tsx */
export const noticeUi: Localized<{
  title: string;
  motionHeading: string;
  motionBody: string;
  recHigh: string;
  recMid: string;
  recLow: string;
  keepDefault: string;
  useLite: string;
  blockerHeading: string;
  blockerBody: string;
  videoHeading: string;
  videoBody: string;
  once: string;
}> = {
  en: {
    title: "Important notice",
    motionHeading: "Motion & effects",
    motionBody:
      "This site uses background animations and blurs. On an older browser or a weaker device you can turn them off, and change it again any time from the switch in the \u201CControls\u201D panel.",
    recHigh: "Your graphics chip should run everything here comfortably. Lite mode is not needed.",
    recMid: "Your graphics chip should handle the default. Lite mode is not needed, but worth trying if things feel slow.",
    recLow: "Lite mode is recommended for this device: its graphics chip is likely to struggle with the effects.",
    keepDefault: "Keep default",
    useLite: "Switch to Lite mode",
    blockerHeading: "Ad blockers",
    blockerBody:
      "If you use an ad blocker, allowing this site is recommended. Nothing here is an ad and nothing is tracked, but blockers might stop photo downloads and the home backdrop from loading properly.",
    videoHeading: "Videos on Linux",
    videoBody:
      "Videos on this site are encoded in H.265 (HEVC). On Linux, Chrome and other Chromium-based browsers can only play it through hardware decoding, so without a VA-API driver that supports HEVC the videos and their thumbnails show up black. Install a VA-API driver with HEVC support for your graphics card and turn on hardware video decoding in your browser. Firefox can usually play them through the system FFmpeg.",
    once: "This is a one time message, and your choice can be changed later.",
  },
  vi: {
    title: "Lưu ý quan trọng",
    motionHeading: "Chuyển động & hiệu ứng",
    motionBody:
      "Trang này dùng hiệu ứng chuyển động và làm mờ ở nền. Nếu bạn dùng trình duyệt cũ hoặc máy yếu, bạn có thể tắt chúng, và đổi lại bất cứ lúc nào bằng công tắc trong bảng \u201CĐiều khiển\u201D.",
    recHigh: "Chip đồ họa của bạn đủ sức chạy mượt mọi thứ ở đây. Không cần Chế độ Lite.",
    recMid: "Chip đồ họa của bạn chạy được thiết lập mặc định. Không cần Chế độ Lite, nhưng nên thử nếu thấy chậm.",
    recLow: "Nên dùng Chế độ Lite trên thiết bị này: chip đồ họa có thể không kham nổi các hiệu ứng.",
    keepDefault: "Giữ mặc định",
    useLite: "Chuyển sang chế độ Lite",
    blockerHeading: "Trình chặn quảng cáo",
    blockerBody:
      "Nếu bạn dùng trình chặn quảng cáo, nên cho phép trang này. Ở đây không có quảng cáo và không thu thập dữ liệu, nhưng các trình chặn có thể vô tình làm hỏng việc tải ảnh xuống và ảnh/video nền ở trang chủ.",
    videoHeading: "Video trên Linux",
    videoBody:
      "Video trên trang này được mã hoá bằng H.265 (HEVC). Trên Linux, Chrome và các trình duyệt nhân Chromium chỉ phát được định dạng này qua giải mã phần cứng, nên nếu thiếu driver VA-API hỗ trợ HEVC thì video và ảnh thu nhỏ sẽ bị đen. Hãy cài driver VA-API có hỗ trợ HEVC cho card đồ hoạ của bạn và bật giải mã video bằng phần cứng trong trình duyệt. Firefox thường vẫn phát được nhờ FFmpeg của hệ thống.",
    once: "Đây là thông báo một lần, và bạn có thể thay đổi lựa chọn sau đó.",
  },
};

/* ── Layout ────────────────────────────────────── */

/* components/layout/ControlPanel.tsx */
/* components/controls/BarMode.tsx */
export const barModeUi: Localized<{
  mode: string;
  mono: string;
  duo: string;
  aboutMode: string;
  modeTip: string;
}> = {
  en: {
    mode: "HuBar mode",
    mono: "Mono (one bar)",
    duo: "Duo (two blocks)",
    aboutMode: "About HuBar modes",
    modeTip: "Mono keeps Menu, open apps, and the status group on one HuBar. Duo splits HuBar into two blocks: Menu and open apps on one side, and status, music, clock, and language on the other.",
  },
  vi: {
    mode: "Chế độ HuBar",
    mono: "Mono (một thanh)",
    duo: "Duo (hai khối)",
    aboutMode: "Về chế độ HuBar",
    modeTip: "Mono giữ Menu, ứng dụng đang mở và nhóm trạng thái trên cùng một thanh HuBar. Duo tách HuBar làm hai khối: một bên là Menu và các ứng dụng đang mở, bên kia là trạng thái, nhạc, đồng hồ và ngôn ngữ.",
  },
};

export const controlPanelUi: Localized<{
  controls: string;
  closeControls: string;
  version: string;
  changelog: string;
  resetAll: string;
  resetTitle: string;
  resetWarning: string;
  resetConfirm: string;
  cancel: string;
  close: string;
  appearance: string;
  aboutAppearance: string;
  appearanceTip: string;
  glassBlur: string;
  aboutGlass: string;
  glassTip: string;
  liteMode: string;
  aboutLite: string;
  liteTip: string;
  autoHide: string;
  aboutAutoHide: string;
  autoHideTip: string;
  huBarPosition: string;
  navbarPosition: string;
  huBarShape: string;
  gradientBg: string;
  backdrop: string;
  aboutBackdrop: string;
  backdropTip: string;
  backdropNone: string;
  backdropGradient: string;
  backdropLuminated: string;
  mediaBackdrop: string;
  aboutMediaBackdrop: string;
  mediaBackdropTip: string;
  language: string;
  colorSets: string;
  accentColor: string;
  logo: string;
  siteControls: string;
  musicPlayer: string;
  activePanel: string;
}> = {
  en: {
    controls: "Controls",
    version: "Version",
    closeControls: "Close controls",
    changelog: "Changelog",
    resetAll: "Reset all to default",
    resetTitle: "Reset everything?",
    resetWarning: "This clears every setting you have changed — theme, colours, backdrop, HuBar layout, language and logo — and reloads the page. It cannot be undone.",
    resetConfirm: "Reset all",
    cancel: "Cancel",
    close: "Close",
    appearance: "Appearance",
    aboutAppearance: "About appearance",
    appearanceTip: "Switch between dark and light. The auto button follows your browser's theme setting instead, and changes along with it. Use the dark/light switch will turn auto theme off.",
    glassBlur: "Glass blur",
    aboutGlass: "About glass effect",
    glassTip: "Frosted blur behind HuBar or every elements. Costs GPU when anything animates behind it. The Tint slider below sets how much colour those surfaces carry.",
    liteMode: "Lite mode",
    aboutLite: "About Lite mode",
    liteTip: "Turns off animations and transparency effects — recommended for older devices or weak hardware.",
    autoHide: "Auto-hide",
    aboutAutoHide: "About auto-hide",
    autoHideTip: "HuBar hides itself after a moment and reappears on hover, edge-swipe, or focus. Turn this off to keep it always shown.",
    huBarPosition: "HuBar position",
    navbarPosition: "Navbar position",
    huBarShape: "HuBar shape",
    gradientBg: "Gradient background",
    backdrop: "Backdrop",
    aboutBackdrop: "About the backdrop",
    backdropTip: "What sits behind every page. None is the flat theme colour — plain black or white, with no accent tint. Colour/Gradient hands the ground to your gradient background settings. Luminated lays a lattice of outlined triangles over the flat colour, dim until something lights it.",
    backdropNone: "None",
    backdropGradient: "Colour / Gradient",
    backdropLuminated: "Luminated",
    mediaBackdrop: "Media on Home",
    aboutMediaBackdrop: "About the media backdrop",
    mediaBackdropTip: "Plays the backdrop video or photo on the home page, with a button there to switch between the two. It covers whichever backdrop is chosen above while you are on that page; every other page keeps the chosen one.",
    language: "Language",
    colorSets: "Color sets",
    accentColor: "Accent color",
    logo: "Logo",
    siteControls: "Site controls",
    musicPlayer: "Music player",
    activePanel: "Active panel",
  },
  vi: {
    controls: "Điều khiển",
    version: "Phiên bản",
    closeControls: "Đóng bảng điều khiển",
    changelog: "Nhật ký cập nhật",
    resetAll: "Đặt lại về mặc định",
    resetTitle: "Đặt lại tất cả?",
    resetWarning: "Thao tác này sẽ xóa mọi cài đặt bạn đã thay đổi — giao diện, màu sắc, kiểu nền, bố cục HuBar, ngôn ngữ và biểu tượng — rồi tải lại trang. Bạn sẽ không thể hoàn tác.",
    resetConfirm: "Đặt lại tất cả",
    cancel: "Hủy",
    close: "Đóng",
    appearance: "Giao diện",
    aboutAppearance: "Về giao diện",
    appearanceTip: "Chuyển giữa giao diện tối và sáng. Nút tự động sẽ theo cài đặt giao diện của trình duyệt và tự đổi theo, dùng công tắc sáng/tối sẽ tắt tự động chuyển giao diện theo trình duyệt",
    glassBlur: "Hiệu ứng kính mờ",
    aboutGlass: "Về hiệu ứng kính mờ",
    glassTip: "Hiệu ứng mờ sương phía sau HuBar hoặc mọi thành phần. Tiêu tốn GPU khi có chuyển động phía sau. Thanh Độ đậm bên dưới chỉnh lượng màu của các bề mặt đó.",
    liteMode: "Chế độ Lite",
    aboutLite: "Về chế độ Lite",
    liteTip: "Tắt hiệu ứng chuyển động và độ trong suốt — khuyên dùng cho máy cũ hoặc cấu hình yếu.",
    autoHide: "Tự động ẩn",
    aboutAutoHide: "Về tính năng tự động ẩn",
    autoHideTip: "HuBar sẽ tự động ẩn sau một lúc và hiện lại khi di chuột tới, vuốt cạnh màn hình, hoặc focus vào. Tắt để luôn hiển thị.",
    huBarPosition: "Vị trí HuBar",
    navbarPosition: "Vị trí thanh điều hướng",
    huBarShape: "Kiểu HuBar",
    gradientBg: "Nền chuyển sắc",
    backdrop: "Kiểu nền",
    aboutBackdrop: "Về kiểu nền",
    backdropTip: "Thứ hiển thị phía sau mọi trang. Tắt giữ màu nền mặc định — đen hoặc trắng, không pha màu nhấn. Màu/Chuyển sắc dùng theo cài đặt nền chuyển sắc. Phát sáng phủ một lưới tam giác viền lên màu nền, mờ cho đến khi có thứ gì đó thắp sáng nó.",
    backdropNone: "Tắt",
    backdropGradient: "Màu / Chuyển sắc",
    backdropLuminated: "Phát sáng",
    mediaBackdrop: "Media ở Trang chủ",
    aboutMediaBackdrop: "Về nền media",
    mediaBackdropTip: "Phát video hoặc ảnh nền ở trang chủ, có nút ngay tại đó để chuyển giữa hai loại. Khi bạn ở trang đó, nó che kiểu nền đã chọn phía trên; các trang khác vẫn giữ kiểu nền đã chọn.",
    language: "Ngôn ngữ",
    colorSets: "Bộ màu",
    accentColor: "Màu sắc",
    logo: "Biểu tượng",
    siteControls: "Điều khiển trang",
    musicPlayer: "Trình phát nhạc",
    activePanel: "Bảng đang mở",
  },
};

/* components/layout/HuBarTrigger.tsx */
export const hubarTriggerUi: Localized<{ open: string; close: string }> = {
  en: { open: "Menu", close: "Close menu" },
  vi: { open: "Menu", close: "Đóng menu" },
};

/* components/layout/Launcher.tsx (the Menu) */
export const launcherUi: Localized<{
  title: string;
  actions: string;
  quick: string;
  lightMode: string;
  darkMode: string;
  liteMode: string;
  fullScreen: string;
  exitFullScreen: string;
  changelog: string;
  closeAll: string;
  showDesktop: string;
  restoreWindows: string;
  shutDown: string;
  shuttingDownProgress: string;
  shuttingDown: string;
  powerOn: string;
  searchPlaceholder: string;
  clearSearch: string;
  noResults: string;
  powerOptions: string;
}> = {
  en: {
    title: "Menu",
    actions: "Panels",
    quick: "Quick actions",
    lightMode: "Light",
    darkMode: "Dark",
    liteMode: "Lite mode",
    fullScreen: "Full screen",
    exitFullScreen: "Exit full screen",
    changelog: "Changelog",
    closeAll: "Close all",
    showDesktop: "Show desktop",
    restoreWindows: "Bring windows back",
    shutDown: "Shut down",
    shuttingDownProgress: "Shutting down…",
    shuttingDown: "You can now close this tab.",
    powerOn: "Power on",
    searchPlaceholder: "Search programs and files",
    clearSearch: "Clear search",
    noResults: "No items match your search.",
    powerOptions: "More options",
  },
  vi: {
    title: "Menu",
    actions: "Bảng",
    quick: "Thao tác nhanh",
    lightMode: "Sáng",
    darkMode: "Tối",
    liteMode: "Chế độ Lite",
    fullScreen: "Toàn màn hình",
    exitFullScreen: "Thoát toàn màn hình",
    changelog: "Nhật ký thay đổi",
    closeAll: "Đóng tất cả",
    showDesktop: "Hiện màn hình chính",
    restoreWindows: "Mở lại các cửa sổ",
    shutDown: "Tắt máy",
    shuttingDownProgress: "Đang tắt máy…",
    shuttingDown: "Bạn có thể đóng thẻ này.",
    powerOn: "Bật nguồn",
    searchPlaceholder: "Tìm ứng dụng và công cụ",
    clearSearch: "Xóa tìm kiếm",
    noResults: "Không tìm thấy mục nào khớp.",
    powerOptions: "Tùy chọn khác",
  },
};

/* components/controls/NavAlign.tsx */
export const navAlignUi: Localized<{ align: string; left: string; center: string; right: string }> = {
  en: { align: "Navbar alignment", left: "Left", center: "Centre", right: "Right" },
  vi: { align: "Căn thanh điều hướng", left: "Trái", center: "Giữa", right: "Phải" },
};

/* components/controls/ClockFormat.tsx */
export const clockUi: Localized<{ clock: string; h24: string; h12: string }> = {
  en: { clock: "Clock", h24: "24-hour", h12: "12-hour (AM / PM)" },
  vi: { clock: "Đồng hồ", h24: "24 giờ", h12: "12 giờ (AM / PM)" },
};

/* components/layout/StatusBar.tsx */
export const statusBarUi: Localized<{ noTrack: string; openPlayer: string }> = {
  en: { noTrack: "Nothing playing", openPlayer: "Open music player" },
  vi: { noTrack: "Chưa phát nhạc", openPlayer: "Mở trình phát nhạc" },
};

/* components/controls/EntranceStyle.tsx */
export const entranceUi: Localized<{
  title: string;
  solid: string;
  outline: string;
  preview: string;
  note: string;
  offNote: string;
  shuffle: string;
  shuffleNote: string;
  ending: string;
  endBlow: string;
  endFade: string;
  themeLockedNote: string;
  signIn: string;
  clickToSignIn: string;
  welcome: string;
}> = {
  en: {
    title: "Entrance animation",
    solid: "Pop",
    outline: "Lining",
    preview: "Preview",
    note: "Plays each time the site loads.",
    offNote: "Skipped while Lite mode is on.",
    shuffle: "Mix",
    shuffleNote: "Mix is on: a random animation and intro play each time the site loads.",
    ending: "Intro style",
    endBlow: "Blowing",
    endFade: "Simple fade",
    themeLockedNote: "This theme uses its own login intro animation.",
    signIn: "Logon",
    clickToSignIn: "Click to Logon",
    welcome: "Welcome",
  },
  vi: {
    title: "Hiệu ứng mở trang",
    solid: "Pop",
    outline: "Lining",
    preview: "Xem thử",
    note: "Phát mỗi khi trang được tải.",
    offNote: "Bị bỏ qua khi Chế độ Lite đang bật.",
    shuffle: "Trộn",
    shuffleNote: "Đang bật trộn: mỗi lần tải trang sẽ phát một hiệu ứng và kiểu mở đầu bất kỳ.",
    ending: "Kiểu mở đầu",
    endBlow: "Bung tròn",
    endFade: "Mờ dần",
    themeLockedNote: "Chủ đề này dùng hiệu ứng đăng nhập riêng.",
    signIn: "Đăng nhập",
    clickToSignIn: "Nhấn để đăng nhập",
    welcome: "Chào mừng",
  },
};

/* components/widgets/PerfIndicator.tsx */
export const perfUi: Localized<{
  label: string;
  good: string;
  fine: string;
  overloaded: string;
  unmeasured: string;
  off: string;
  measure: string;
  sumOff: string;
  sumFirefox: string;
  title: string;
  info: string;
  graphics: string;
  renderer: string;
  unknownGpu: string;
  tierHigh: string;
  tierMid: string;
  tierLow: string;
  sumGood: string;
  sumFine: string;
  sumOver: string;
  sumLite: string;
  sumUnmeasuredMac: string;
  sumUnmeasuredSoftware: string;
  sumGenericMac: string;
  loadLabel: string;
  costing: string;
  none: string;
  suggest: string;
  onThisChip: string;
  noteHigh: string;
  noteMid: string;
  noteLow: string;
  estimate: string;
  useLite: string;
  close: string;
  costs: Record<PerfCost, [name: string, advice: string]>;
}> = {
  en: {
    label: "Performance",
    good: "Good",
    fine: "Fine",
    overloaded: "Overloaded",
    unmeasured: "Not measured",
    off: "Off",
    measure: "Measure performance",
    sumOff: "Performance measurement is off, so the effects you have switched on are not being rated. Turn it back on here any time.",
    sumFirefox: "Firefox hides your real graphics chip behind a generic placeholder model to protect your privacy, so there is nothing to rate the effects against. Other browsers can measure it.",
    title: "Performance",
    info: "Info",
    graphics: "Graphics",
    renderer: "Current renderer",
    unknownGpu: "Not reported by this browser",
    tierHigh: "High-end",
    tierMid: "Mid-range",
    tierLow: "Entry-level",
    sumGood: "Everything you have switched on is comfortable for this graphics chip.",
    sumFine: "This should run, but there is not much room left. Adding more effects may make it stutter.",
    sumOver: "The effects you have switched on are more than this graphics chip is expected to handle smoothly. You might experience lags/stutters if one or more things use GPU along with this site.",
    sumLite: "Lite mode is on, so every effect is switched off. Nothing here is asking anything of the graphics chip.",
    sumUnmeasuredMac: "Safari on a Mac doesn't report which graphics chip it is running on, so as for Intel models there is nothing to rate the effects against. Other browser can measure it.",
    sumUnmeasuredSoftware: "This browser is rendering in software instead of hardware graphics chip (no GPU driver detected, or hardware acceleration is off), so there is nothing to rate the effects against. Expect things to run slowly; Lite mode is the safe choice.",
    sumGenericMac: "Safari doesn't report which Apple chip this Mac has, so this is a general measurement for all Apple silicon Macs, not for your specific chip. Other browsers can give a more exact one.",
    loadLabel: "Effects load",
    costing: "What is switched on",
    none: "No effects are on.",
    suggest: "The highlighted ones are the shortest way back to Good.",
    onThisChip: "On this graphics chip",
    noteHigh: "Nothing on this site overloads it. With everything on at once it only drops to Fine.",
    noteMid: "One or two heavy effects together are fine. Glass on all elements, the Luminated backdrop with music fills and shooting stars all at once is overloaded.",
    noteLow: "Keep to one heavy effect at most: glass on all elements, or the Luminated backdrop. Both together is overloaded, and Lite mode is the safe choice.",
    estimate: "This is an estimate from your settings and the graphics chip your browser reports, not an actual measurement.",
    useLite: "Turn on Lite mode",
    close: "Close",
    costs: {
      glassAll: ["Glass blur on all elements", "Set Glass blur to HuBar only, or off."],
      glassBar: ["Glass blur on the bar", "Turn Glass blur off."],
      stars: ["Shooting stars", "Lower the star frequency, or turn them off."],
      video: ["Video backdrop on Home", "Switch the home backdrop to the photo, or turn Media on Home off."],
      gradient: ["Gradient backdrop", "Set Backdrop to None."],
      drift: ["Gradient drifting", "Turn Drifting off, or lower its speed."],
      grain: ["Heavy gradient grain", "Lower the Grain slider."],
      prsm: ["Luminated backdrop", "Switch Backdrop to Colour / Gradient or None."],
      prsmLight: ["Luminated light in motion", "Use the Gradient light with Waves off."],
      prsmMusic: ["Luminated music fills", "Turn the Music switch off."],
      flow: ["Elegant flow animation", "Turn Flow animation off."],
      flowDots: ["Flow dots around the cursor", "Switch Flow style to Omnious, or turn Flow animation off."],
      flowMusic: ["Flow beat sync", "Turn Beat sync off."],
    },
  },
  vi: {
    label: "Hiệu năng",
    good: "Tốt",
    fine: "Ổn",
    overloaded: "Quá tải",
    unmeasured: "Không đo",
    off: "Tắt",
    measure: "Đo hiệu năng",
    sumOff: "Đã tắt đo hiệu năng, nên các hiệu ứng bạn đang bật không được đánh giá. Có thể bật lại tại đây bất cứ lúc nào.",
    sumFirefox: "Firefox ẩn chip đồ họa thật sau một mẫu giả lập chung để bảo vệ quyền riêng tư, nên không có cơ sở để đánh giá các hiệu ứng. Trình duyệt khác có thể đo được.",
    title: "Hiệu năng",
    info: "Thông tin",
    graphics: "Đồ họa",
    renderer: "Trình kết xuất hiện tại",
    unknownGpu: "Trình duyệt không cho biết",
    tierHigh: "Cao cấp",
    tierMid: "Tầm trung",
    tierLow: "Phổ thông",
    sumGood: "Mọi thứ bạn đang bật đều nhẹ nhàng với chip đồ họa này.",
    sumFine: "Vẫn chạy được, nhưng không còn dư nhiều. Bật thêm hiệu ứng có thể gây giật lag.",
    sumOver: "Các hiệu ứng đang bật vượt quá mức chip đồ họa này có thể xử lý mượt. Bạn có thể sẽ gặp tình trạng giật lag nếu có một hoặc nhiều thứ khác sử dụng GPU bên cạnh trang này.",
    sumLite: "Chế độ Lite đang bật nên mọi hiệu ứng đều tắt. Không có gì ở đây đòi hỏi chip đồ họa.",
    sumUnmeasuredMac: "Safari trên máy Mac không cho biết máy đang dùng chip đồ họa nào, nên với các mẫu máy Intel sẽ không có cơ sở để đánh giá các hiệu ứng. Trình duyệt khác có thể đo được.",
    sumUnmeasuredSoftware: "Trình duyệt này đang kết xuất bằng phần mềm thay vì chip đồ họa phần cứng (không tìm thấy driver GPU, hoặc tăng tốc phần cứng đang tắt), nên không có cơ sở để đánh giá các hiệu ứng. Mọi thứ có thể chạy chậm; Chế độ Lite là lựa chọn an toàn.",
    sumGenericMac: "Safari không cho biết máy Mac này dùng chip Apple nào, nên đây là kết quả đo chung cho mọi máy Mac Apple silicon, không riêng cho chip của bạn. Trình duyệt khác có thể cho kết quả chính xác hơn.",
    loadLabel: "Tải hiệu ứng",
    costing: "Những gì đang bật",
    none: "Không có hiệu ứng nào đang bật.",
    suggest: "Các mục được tô sáng là cách ngắn nhất để trở lại mức Tốt.",
    onThisChip: "Với chip đồ họa này",
    noteHigh: "Không gì trên trang này làm nó quá tải. Bật tất cả cùng lúc cũng chỉ xuống mức Ổn.",
    noteMid: "Một hoặc hai hiệu ứng nặng cùng lúc vẫn ổn. Kính mờ trên mọi thành phần, nền Phát sáng kèm nhạc và sao băng cùng lúc thì quá tải.",
    noteLow: "Chỉ nên bật tối đa một hiệu ứng nặng: kính mờ trên mọi thành phần, hoặc nền Phát sáng. Bật cả hai là quá tải, và Chế độ Lite là lựa chọn an toàn.",
    estimate: "Đây là ước tính từ cài đặt của bạn và chip đồ họa mà trình duyệt báo, không phải số đo thực tế.",
    useLite: "Bật Chế độ Lite",
    close: "Đóng",
    costs: {
      glassAll: ["Kính mờ trên mọi thành phần", "Đặt Hiệu ứng kính mờ về chỉ HuBar, hoặc tắt."],
      glassBar: ["Kính mờ trên thanh", "Tắt Hiệu ứng kính mờ."],
      stars: ["Sao băng", "Giảm tần suất sao băng, hoặc tắt."],
      video: ["Video nền ở Trang chủ", "Chuyển nền trang chủ sang ảnh, hoặc tắt Media ở Trang chủ."],
      gradient: ["Nền chuyển sắc", "Đặt Kiểu nền về Tắt."],
      drift: ["Chuyển sắc trôi", "Tắt Trôi, hoặc giảm tốc độ."],
      grain: ["Nhiễu hạt chuyển sắc đậm", "Giảm thanh Độ nhiễu hạt."],
      prsm: ["Nền Phát sáng", "Chuyển Kiểu nền sang Màu / Chuyển sắc hoặc Tắt."],
      prsmLight: ["Ánh sáng Phát sáng chuyển động", "Dùng ánh sáng Chuyển sắc và tắt Gợn sóng."],
      prsmMusic: ["Tô nhạc của Phát sáng", "Tắt công tắc Nhạc."],
      flow: ["Chuyển động dòng chảy Elegant", "Tắt Chuyển động dòng chảy."],
      flowDots: ["Chấm dòng chảy quanh con trỏ", "Đổi Kiểu dòng chảy sang Omnious, hoặc tắt Chuyển động dòng chảy."],
      flowMusic: ["Dòng chảy theo nhịp nhạc", "Tắt Theo nhịp nhạc."],
    },
  },
};

/* components/controls/Luminated.tsx */
export const prsmUi: Localized<{
  title: string;
  about: string;
  tip: string;
  style: string;
  styleCursor: string;
  follow: string;
  followRelay: string;
  followStatic: string;
  size: string;
  styleGradient: string;
  styleNone: string;
  wave: string;
  direction: string;
  dim: string;
  light: string;
  pulse: string;
  waveDir: string;
  waveLeft: string;
  waveRight: string;
  music: string;
  musicStyle: string;
  musicColor: string;
  colorAccent: string;
  colorSet: string;
  colorRainbow: string;
  shape: string;
  shapeTriangle: string;
  shapeRhombus: string;
  shapeDiamond: string;
  sens: string;
  musicFree: string;
  musicSpectrum: string;
  musicDir: string;
  fromLeft: string;
  fromRight: string;
  fromTop: string;
  fromBottom: string;
  lockedByLite: string;
  musicNote: string;
  homeNote: string;
}> = {
  en: {
    title: "Lumination",
    about: "About lumination",
    tip: "How the triangle lattice is lit. Follow cursor keeps the pattern dim and moves a soft light under it with your pointer, so only the shape near it glow; without a mouse the light drifts by itself. Gradient lights the whole pattern in your accent colours, still or in waves. Music fills the triangles in time with whatever the music player is playing: Drop flares patches up anywhere on the pattern, Spectrum grows bars in from the edge you pick. Lite mode holds everything still.",
    style: "Light",
    styleCursor: "Follow cursor",
    follow: "Follow animation",
    followRelay: "Relay",
    followStatic: "Static",
    size: "Light size",
    styleGradient: "Gradient",
    styleNone: "None",
    wave: "Waves",
    direction: "Direction",
    dim: "Pattern brightness",
    light: "Gradient brightness",
    pulse: "Pulse brightness",
    waveDir: "Wave direction",
    waveLeft: "Towards the left",
    waveRight: "Towards the right",
    music: "Music",
    musicStyle: "Music pulse style",
    musicColor: "Pulse colour",
    colorAccent: "Accent",
    colorSet: "Colour set",
    colorRainbow: "Rainbow",
    shape: "Pattern",
    shapeTriangle: "Triangular",
    shapeRhombus: "Parallel",
    shapeDiamond: "Diamond",
    sens: "Sensitivity",
    musicFree: "Drop",
    musicSpectrum: "Spectrum",
    musicDir: "Spectrum from",
    fromLeft: "From the left",
    fromRight: "From the right",
    fromTop: "From the top",
    fromBottom: "From the bottom",
    lockedByLite: "Disabled by Lite mode",
    musicNote: "Music needs a track playing in the music player.",
    homeNote: "Hidden on the home page while its media backdrop is on.",
  },
  vi: {
    title: "Phát sáng",
    about: "Về hiệu ứng phát sáng",
    tip: "Cách lưới tam giác được thắp sáng. Theo con trỏ giữ hoa văn mờ và di chuyển một vùng sáng dịu bên dưới theo con trỏ, nên chỉ những hình khối ở gần mới sáng lên; không có chuột thì vùng sáng tự trôi. Chuyển sắc thắp cả hoa văn bằng màu nhấn của bạn, đứng yên hoặc gợn sóng. Nhạc tô đầy các tam giác theo nhịp bài đang phát trong trình phát nhạc: Giọt nước làm từng mảng bừng sáng ở bất kỳ đâu trên hoa văn, Phổ tần phát các cột từ cạnh bạn chọn. Chế độ Lite giữ mọi thứ đứng yên.",
    style: "Ánh sáng",
    styleCursor: "Theo con trỏ",
    follow: "Chuyển động theo sau",
    followRelay: "Nối đuôi (Động)",
    followStatic: "Bám sát (Tĩnh)",
    size: "Kích thước vùng sáng",
    styleGradient: "Chuyển sắc",
    styleNone: "Tắt",
    wave: "Gợn sóng",
    direction: "Hướng",
    dim: "Độ sáng hoa văn",
    light: "Độ sáng chuyển sắc",
    pulse: "Độ sáng nhịp",
    waveDir: "Hướng sóng",
    waveLeft: "Sang trái",
    waveRight: "Sang phải",
    music: "Nhạc",
    musicStyle: "Kiểu phát nhịp theo nhạc",
    musicColor: "Màu nhịp",
    colorAccent: "Màu nhấn",
    colorSet: "Bộ màu",
    colorRainbow: "Cầu vồng",
    shape: "Hoa văn",
    shapeTriangle: "Tam giác",
    shapeRhombus: "Hình thang",
    shapeDiamond: "Con thoi",
    sens: "Độ nhạy",
    musicFree: "Giọt nước",
    musicSpectrum: "Phổ tần",
    musicDir: "Phổ tần từ",
    fromLeft: "Từ bên trái",
    fromRight: "Từ bên phải",
    fromTop: "Từ phía trên",
    fromBottom: "Từ phía dưới",
    lockedByLite: "Bị vô hiệu hoá bởi Chế độ Lite",
    musicNote: "Nhạc cần có bài đang phát trong trình phát nhạc.",
    homeNote: "Bị ẩn ở trang chủ khi nền media đang bật.",
  },
};

/* components/layout/CustomPanel.tsx */
export const customPanelUi: Localized<{
  title: string;
  tabLooks: string;
  tabTheme: string;
  tabBackdrop: string;
  tabEffects: string;
  tabIdentity: string;
  liteNote: string;
}> = {
  en: {
    title: "Customization",
    tabLooks: "Theme",
    tabTheme: "Interface",
    tabBackdrop: "Backdrop",
    tabEffects: "Effects",
    tabIdentity: "Shapes",
    liteNote: "Lite mode is on, so these effects are switched off. Turn it off in Controls to use them.",
  },
  vi: {
    title: "Tùy biến",
    tabLooks: "Chủ đề",
    tabTheme: "Giao diện",
    tabBackdrop: "Kiểu nền",
    tabEffects: "Hiệu ứng",
    tabIdentity: "Kiểu dáng",
    liteNote: "Chế độ Lite đang bật nên các hiệu ứng này bị tắt. Tắt nó trong Điều khiển để dùng.",
  },
};

/* components/controls/ThemeSwitch.tsx */
export const lookUi: Localized<{
  title: string;
  about: string;
  tip: string;
  variants: string;
  variantsTip: string;
  variant: string;
  byTheme: string;
  byThemeNote: string;
  byThemeVariantsNote: string;
  schemeNote: string;
  shapeNote: string;
  backgroundCredit: string;
  season: string;
  limited: string;
  looks: string;
  preview: string;
  noPreview: string;
  apply: string;
  applied: string;
}> = {
  en: {
    title: "Theme",
    about: "About themes",
    tip: "Changes how everything is drawn, moves and is laid out. Your other settings stay as they are.",
    variants: "Theme variants",
    variantsTip: "Each variant has its own colors and scenery. Picking one also sets Color sets back to By theme.",
    variant: "Variant",
    byTheme: "By theme",
    byThemeNote: "The theme picks the colors. Choose a set to pick your own accent.",
    byThemeVariantsNote: "The theme picks the colors, and its variant is in the Theme tab. Choose a set to pick your own accent.",
    schemeNote: "This theme only comes in dark, so light mode is off while it is on.",
    shapeNote: "This theme keeps its own bar style while it is on.",
    backgroundCredit: "Background by {author}",
    season: "Seasonal: available {range}.",
    limited: "(limited time)",
    looks: "Looks",
    preview: "Preview",
    noPreview: "No preview for this theme",
    apply: "Apply",
    applied: "In use",
  },
  vi: {
    title: "Chủ đề",
    about: "Về chủ đề",
    tip: "Thay đổi cách mọi thứ được vẽ, chuyển động và sắp xếp. Các cài đặt khác của bạn vẫn giữ nguyên.",
    variants: "Biến thể của chủ đề",
    variantsTip: "Mỗi biến thể có màu và khung cảnh riêng. Chọn một biến thể cũng đưa Bộ màu về Theo chủ đề.",
    variant: "Biến thể",
    byTheme: "Theo chủ đề",
    byThemeNote: "Chủ đề tự chọn màu. Chọn một bộ màu để tự chọn màu nhấn.",
    byThemeVariantsNote: "Chủ đề tự chọn màu, biến thể nằm ở thẻ Chủ đề. Chọn một bộ màu để tự chọn màu nhấn.",
    schemeNote: "Chủ đề này chỉ có giao diện tối nên chế độ sáng tạm tắt khi đang dùng.",
    shapeNote: "Chủ đề này giữ kiểu thanh riêng khi đang dùng.",
    backgroundCredit: "Hình nền bởi {author}",
    season: "Theo mùa: có từ {range}.",
    limited: "(có thời hạn)",
    looks: "Phong cách",
    preview: "Xem trước",
    noPreview: "Chủ đề này chưa có ảnh xem trước",
    apply: "Áp dụng",
    applied: "Đang dùng",
  },
};

/* components/layout/VideoBackground.tsx */
export const backdropToolsUi: Localized<{ pause: string; play: string; toPhoto: string; toVideo: string }> = {
  en: {
    pause: "Pause background video",
    play: "Play background video",
    toPhoto: "Switch backdrop to photo",
    toVideo: "Switch backdrop to video",
  },
  vi: {
    pause: "Tạm dừng video nền",
    play: "Phát video nền",
    toPhoto: "Đổi nền sang ảnh",
    toVideo: "Đổi nền sang video",
  },
};

/* ── Gallery ───────────────────────────────────── */

/* components/gallery/AlbumGrid.tsx */
export const albumGridUi: Localized<{
  photoViewer: (title: string) => string;
  fullSizeAlt: (title: string, n: number) => string;
  close: string;
  previousPhoto: string;
  nextPhoto: string;
  viewPhotoAria: (n: number, title: string) => string;
  photoAlt: (title: string, n: number) => string;
  download: string;
  downloadBlocked: string;
  dismiss: string;
}> = {
  en: {
    photoViewer: (title) => `${title} photo viewer`,
    fullSizeAlt: (title, n) => `${title} — photo ${n} full size`,
    close: "Close",
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
    viewPhotoAria: (n, title) => `View photo ${n} of ${title} full size`,
    photoAlt: (title, n) => `${title} — photo ${n}`,
    download: "Download photo",
    downloadBlocked:
      "Download blocked — this looks like an ad blocker. This page doesn't run ads or collect data; try allowing it and downloading again.",
    dismiss: "Dismiss",
  },
  vi: {
    photoViewer: (title) => `Trình xem ảnh ${title}`,
    fullSizeAlt: (title, n) => `${title} — ảnh ${n} kích thước đầy đủ`,
    close: "Đóng",
    previousPhoto: "Ảnh trước",
    nextPhoto: "Ảnh sau",
    viewPhotoAria: (n, title) => `Xem ảnh ${n} của ${title} kích thước đầy đủ`,
    photoAlt: (title, n) => `${title} — ảnh ${n}`,
    download: "Tải ảnh xuống",
    downloadBlocked:
      "Tải ảnh bị chặn — có vẻ do trình chặn quảng cáo. Trang này không chạy quảng cáo hay thu thập dữ liệu, hãy thử cho phép rồi tải lại.",
    dismiss: "Đóng",
  },
};

/* components/gallery/GalleryModeSwitch.tsx */
export const galleryModeUi: Localized<{ label: string; still: string; motion: string }> = {
  en: { label: "Gallery view", still: "Still", motion: "Motion" },
  vi: { label: "Chế độ xem", still: "Tĩnh", motion: "Động" },
};

/* components/gallery/MotionSection.tsx */
export const motionUi: Localized<{
  list: string;
  albums: string;
  pick: (n: string) => string;
  empty: string;
  earlier: string;
  later: string;
  expandList: string;
  collapseList: string;
  listAbove: string;
  listBelow: string;
}> = {
  en: {
    list: "Videos",
    albums: "Albums",
    pick: (n) => `Play ${n}`,
    empty: "Videos to be added.",
    earlier: "Scroll left",
    later: "Scroll right",
    expandList: "Expand the list",
    collapseList: "Back to the player",
    listAbove: "Move the list above the player",
    listBelow: "Move the list below the player",
  },
  vi: {
    list: "Video",
    albums: "Album",
    pick: (n) => `Phát ${n}`,
    empty: "Video sẽ được thêm sau.",
    earlier: "Cuộn sang trái",
    later: "Cuộn sang phải",
    expandList: "Mở rộng danh sách",
    collapseList: "Quay lại trình phát",
    listAbove: "Đưa danh sách lên trên trình phát",
    listBelow: "Đưa danh sách xuống dưới trình phát",
  },
};

/* components/gallery/VideoPlayer.tsx */
export const videoPlayerUi: Localized<{
  play: string;
  pause: string;
  seek: string;
  volume: string;
  mute: string;
  unmute: string;
  download: string;
  fullScreen: string;
  exitFullScreen: string;
  nothing: string;
  loopOn: string;
  loopOff: string;
  previousVideo: string;
  nextVideo: string;
  info: string;
  videoList: string;
  showVideoList: string;
  playVideo: (name: string) => string;
  noInfo: string;
  resolution: string;
  codec: string;
  fileType: string;
  duration: string;
  frameRate: string;
  bitrate: string;
  bitDepth: string;
  range: string;
}> = {
  en: {
    play: "Play",
    pause: "Pause",
    seek: "Seek",
    volume: "Volume",
    mute: "Mute",
    unmute: "Unmute",
    download: "Download video",
    fullScreen: "Full screen",
    exitFullScreen: "Exit full screen",
    nothing: "No video selected.",
    loopOn: "Loop: on",
    loopOff: "Loop: off",
    previousVideo: "Previous video",
    nextVideo: "Next video",
    info: "Video info",
    videoList: "Videos",
    showVideoList: "Show the video list",
    playVideo: (name) => `Play ${name}`,
    noInfo: "No info available for this video.",
    resolution: "Resolution",
    codec: "Codec",
    fileType: "File type",
    duration: "Duration",
    frameRate: "Frame rate",
    bitrate: "Bitrate",
    bitDepth: "Bit depth",
    range: "Range",
  },
  vi: {
    play: "Phát",
    pause: "Tạm dừng",
    seek: "Tua",
    volume: "Âm lượng",
    mute: "Tắt tiếng",
    unmute: "Bật tiếng",
    download: "Tải video xuống",
    fullScreen: "Toàn màn hình",
    exitFullScreen: "Thoát toàn màn hình",
    nothing: "Chưa chọn video nào.",
    loopOn: "Lặp lại: bật",
    loopOff: "Lặp lại: tắt",
    previousVideo: "Video trước",
    nextVideo: "Video sau",
    info: "Thông tin video",
    videoList: "Video",
    showVideoList: "Hiện danh sách video",
    playVideo: (name) => `Phát ${name}`,
    noInfo: "Chưa có thông tin cho video này.",
    resolution: "Độ phân giải",
    codec: "Codec",
    fileType: "Định dạng tệp",
    duration: "Thời lượng",
    frameRate: "Tốc độ khung hình",
    bitrate: "Bitrate",
    bitDepth: "Độ sâu màu",
    range: "Dải tương phản",
  },
};

/* components/gallery/YearSelect.tsx */
export const yearSelectUi: Localized<{ filterByYear: string; all: string }> = {
  en: { filterByYear: "Filter by year", all: "All" },
  vi: { filterByYear: "Lọc theo năm", all: "Tất cả" },
};

/* components/gallery/ListBySelect.tsx */
export const listBySelectUi: Localized<{
  listBy: string;
  genre: string;
  album: string;
  device: string;
  unknownDevice: string;
  noAlbum: string;
}> = {
  en: {
    listBy: "List by",
    genre: "Genre",
    album: "Album",
    device: "Shot device",
    unknownDevice: "Unknown device",
    noAlbum: "No album",
  },
  vi: {
    listBy: "Xếp theo",
    genre: "Thể loại",
    album: "Album",
    device: "Thiết bị chụp",
    unknownDevice: "Không rõ thiết bị",
    noAlbum: "Không thuộc album",
  },
};

/* components/gallery/SortBySelect.tsx */
export const sortBySelectUi: Localized<{ sortBy: string; time: string; alphabet: string }> = {
  en: { sortBy: "Sort by", time: "Time", alphabet: "Alphabet" },
  vi: { sortBy: "Sắp xếp theo", time: "Thời gian", alphabet: "Bảng chữ cái" },
};

/* components/gallery/GalleryFilterMenu.tsx */
export const galleryFilterUi: Localized<{ filters: string; year: string }> = {
  en: { filters: "Filters", year: "Year" },
  vi: { filters: "Bộ lọc", year: "Năm" },
};

/* components/gallery/GalleryTimeline.tsx */
export const galleryTimelineUi: Localized<{ timeline: string }> = {
  en: { timeline: "Timeline" },
  vi: { timeline: "Dòng thời gian" },
};

/* ── Widgets ───────────────────────────────────── */

/* components/widgets/Search.tsx */
export const searchUi: Localized<{ search: string; placeholder: string; clear: string }> = {
  en: { search: "Search", placeholder: "Search…", clear: "Clear search" },
  vi: { search: "Tìm kiếm", placeholder: "Tìm kiếm…", clear: "Xoá tìm kiếm" },
};

/* components/widgets/MusicPlayer.tsx */
export const musicPlayerUi: Localized<{
  music: string;
  mute: string;
  unmute: string;
  volume: string;
  back: string;
  trackList: string;
  close: string;
  loading: string;
  noTrackPlaying: string;
  shuffle: string;
  previousTrack: string;
  play: string;
  pause: string;
  nextTrack: string;
  repeatOff: string;
  repeatAll: string;
  repeatOne: string;
  none: string;
  allTracks: string;
  noAlbums: string;
  loadError: string;
  noTracks: string;
  musicPlayerLabel: string;
  ambientOn: string;
  ambientOff: string;
  singleOn: string;
  singleOff: string;
  search: string;
  searchTracks: string;
  closeSearch: string;
  noMatches: string;
  playlists: string;
}> = {
  en: {
    music: "Music",
    mute: "Mute",
    unmute: "Unmute",
    volume: "Volume",
    back: "Back",
    trackList: "Track list",
    close: "Close",
    loading: "Loading tracks…",
    noTrackPlaying: "No current playing track",
    shuffle: "Shuffle",
    previousTrack: "Previous track",
    play: "Play",
    pause: "Pause",
    nextTrack: "Next track",
    repeatOff: "Repeat: off",
    repeatAll: "Repeat: all",
    repeatOne: "Repeat: one track",
    none: "<None>",
    allTracks: "All tracks",
    noAlbums: "No albums available.",
    loadError: "Couldn't load tracks — try again later.",
    noTracks: "No tracks available.",
    musicPlayerLabel: "Music player",
    ambientOn: "Ambient mode: on",
    ambientOff: "Ambient mode: off",
    singleOn: "Play single track only: on",
    singleOff: "Play single track only: off",
    search: "Search",
    searchTracks: "Search tracks…",
    closeSearch: "Close search",
    noMatches: "No tracks match that search.",
    playlists: "Playlists",
  },
  vi: {
    music: "Nhạc",
    mute: "Tắt tiếng",
    unmute: "Bật tiếng",
    volume: "Âm lượng",
    back: "Quay lại",
    trackList: "Danh sách bài hát",
    close: "Đóng",
    loading: "Đang tải bài hát…",
    noTrackPlaying: "Chưa phát bài nào",
    shuffle: "Phát ngẫu nhiên",
    previousTrack: "Bài trước",
    play: "Phát",
    pause: "Tạm dừng",
    nextTrack: "Bài tiếp theo",
    repeatOff: "Lặp lại: tắt",
    repeatAll: "Lặp lại: tất cả",
    repeatOne: "Lặp lại: một bài",
    none: "<Không có>",
    allTracks: "Tất cả bài hát",
    noAlbums: "Không có album nào.",
    loadError: "Không tải được bài hát — thử lại sau.",
    noTracks: "Không có bài hát nào.",
    musicPlayerLabel: "Trình phát nhạc",
    ambientOn: "Chế độ ambient: bật",
    ambientOff: "Chế độ ambient: tắt",
    singleOn: "Chỉ phát một bài: bật",
    singleOff: "Chỉ phát một bài: tắt",
    search: "Tìm kiếm",
    searchTracks: "Tìm bài hát…",
    closeSearch: "Đóng tìm kiếm",
    noMatches: "Không có bài hát nào khớp với tìm kiếm.",
    playlists: "Danh sách phát",
  },
};

/* components/widgets/NowPlaying.tsx */
export const nowPlayingUi: Localized<{ openPlayer: string }> = {
  en: { openPlayer: "Open music player" },
  vi: { openPlayer: "Mở trình phát nhạc" },
};

/* ── Pages ─────────────────────────────────────── */

/* pages/index.tsx */
export const homePageUi: Localized<{ greeting: string }> = {
  en: { greeting: "Hi, I'm" },
  vi: { greeting: "Xin chào, mình là" },
};

/* components/layout/Desktop.tsx */
export const desktopUi: Localized<{ apps: string; music: string; controls: string; customize: string; about: string }> = {
  en: { apps: "Apps", music: "Music", controls: "Controls", customize: "Customize", about: "About" },
  vi: { apps: "Ứng dụng", music: "Nhạc", controls: "Điều khiển", customize: "Tùy biến", about: "Giới thiệu" },
};

/* pages/about.tsx */
export const aboutPageUi: Localized<{
  heading: string;
  aboutMe: string;
  favouritesAndFacts: string;
  favourites: string;
  facts: string;
  birthday: string;
  alias: string;
  currently: string;
  location: string;
  socialMedia: string;
  supportLabel: string;
  donate: string;
  donateMomoVerb: string;
  donateKofiVerb: string;
}> = {
  en: {
    heading: "About me",
    aboutMe: "Who am I?",
    favouritesAndFacts: "Favourites & Facts",
    favourites: "Favourites",
    facts: "Facts",
    birthday: "Birthday",
    alias: "Alias",
    currently: "Currently",
    location: "Location",
    socialMedia: "Social media",
    supportLabel: "Support me",
    donate: "Donate",
    donateMomoVerb: "Donate via ",
    donateKofiVerb: "Support on ",
  },
  vi: {
    heading: "Mọi thứ về mình",
    aboutMe: "Mình là ai?",
    favouritesAndFacts: "Sở thích & Thông tin",
    favourites: "Sở thích",
    facts: "Thông tin",
    birthday: "Sinh nhật",
    alias: "Biệt danh",
    currently: "Tình trạng hiện tại",
    location: "Vị trí",
    socialMedia: "Mạng xã hội",
    supportLabel: "Ủng hộ mình",
    donate: "Donate",
    donateMomoVerb: "Donate qua ",
    donateKofiVerb: "Ủng hộ qua ",
  },
};

/* pages/portfolio.tsx */
export const portfolioPageUi: Localized<{
  heading: string;
  achievements: string;
  projects: string;
  workJourney: string;
  photosToBeAdded: string;
  projectsToBeAdded: string;
}> = {
  en: {
    heading: "Highlights",
    achievements: "Achievements",
    projects: "Projects",
    workJourney: "Work journey",
    photosToBeAdded: "Photos to be added.",
    projectsToBeAdded: "Projects to be added.",
  },
  vi: {
    heading: "Điểm nhấn",
    achievements: "Thành tựu",
    projects: "Dự án",
    workJourney: "Work journey",
    photosToBeAdded: "Ảnh sẽ được thêm sau.",
    projectsToBeAdded: "Dự án sẽ được thêm sau.",
  },
};

/* pages/services.tsx */
/* src/pages/ServerAppPage.tsx (apps the server lists: module apps and back-end apps) */
/* components/ui/AppLoadError.tsx */
export const appLoadErrorUi: Localized<{ title: string; body: string; tryAgain: string; retrying: string }> = {
  en: {
    title: "This app couldn't load",
    body: "Couldn't reach the server. Check your connection or try again in a moment.",
    tryAgain: "Try again",
    retrying: "Trying again…",
  },
  vi: {
    title: "Không thể tải ứng dụng này",
    body: "Không kết nối được tới máy chủ. Kiểm tra lại kết nối hoặc thử lại sau giây lát.",
    tryAgain: "Thử lại",
    retrying: "Đang thử lại…",
  },
};

/* src/pages/ServerAppPage.tsx */
export const serverAppUi: Localized<{ desktopOnlyTitle: string; desktopOnly: string; loadFailed: string }> = {
  en: {
    loadFailed: "This app didn't load. The server may be restarting: try again in a moment.",
    desktopOnlyTitle: "Desktop only",
    desktopOnly: "This app runs on the desktop layout only. Open it from the nav block on a computer, with a window wide enough for the desktop.",
  },
  vi: {
    loadFailed: "Không tải được ứng dụng này. Máy chủ có thể đang khởi động lại: thử lại sau giây lát.",
    desktopOnlyTitle: "Chỉ dành cho máy tính",
    desktopOnly: "Ứng dụng này chỉ chạy trên giao diện máy tính. Hãy mở từ thanh điều hướng trên máy tính, với cửa sổ đủ rộng cho giao diện desktop.",
  },
};

/* pages/devices.tsx */
export const devicesPageUi: Localized<{ heading: string; description: string; categories: string }> = {
  en: {
    heading: "Techy stuffs",
    description: "The hardware behind the work — phones, laptop, and the gears around them.",
    categories: "Categories",
  },
  vi: {
    heading: "Mấy món đồ công nghệ",
    description: "Phần cứng đằng sau mọi thứ mình làm — điện thoại, laptop, và các món đồ xung quanh nó.",
    categories: "Danh mục",
  },
};

const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December",
];

/* pages/gallery.tsx */
export const galleryPageUi: Localized<{
  heading: string;
  all: string;
  photosToBeAdded: string;
  videosToBeAdded: string;
  month: (month: number, year?: number) => string;
  unknownDate: string;
  noPhotoMatches: string;
  noVideoMatches: string;
  day: (weekday: number, date?: { day: number; month: number }) => string;
  dayShort: (weekday: number) => string;
  otherDays: string;
}> = {
  en: {
    heading: "Precious moments",
    all: "All",
    photosToBeAdded: "Photos to be added.",
    videosToBeAdded: "Videos to be added.",
    month: (month, year) => {
      const name = EN_MONTHS[month - 1];
      return year ? `${name} - ${year}` : name;
    },
    unknownDate: "Unknown date",
    noPhotoMatches: "No photos match that search.",
    noVideoMatches: "No videos match that search.",
    day: (weekday, date) => {
      const name = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][weekday - 1];
      return date ? `${name} - ${EN_MONTHS[date.month - 1]} ${date.day}` : name;
    },
    dayShort: (weekday) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][weekday - 1],
    otherDays: "Other days",
  },
  vi: {
    heading: "Những khoảnh khắc đẹp nhất",
    all: "Tất cả",
    photosToBeAdded: "Ảnh sẽ được thêm sau.",
    videosToBeAdded: "Video sẽ được thêm sau.",
    month: (month, year) => (year ? `Tháng ${month} - ${year}` : `Tháng ${month}`),
    unknownDate: "Không rõ ngày",
    noPhotoMatches: "Không có ảnh nào khớp với tìm kiếm.",
    noVideoMatches: "Không có video nào khớp với tìm kiếm.",
    day: (weekday, date) => {
      const name = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ Nhật"][weekday - 1];
      return date ? `${name} - ${date.day} tháng ${date.month}` : name;
    },
    dayShort: (weekday) => ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][weekday - 1],
    otherDays: "Ngày khác",
  },
};

/* components/controls/SeasonBulletin.tsx */
export const seasonUi: Localized<{
  inSeason: string;
  ask: string;
  apply: string;
  notNow: string;
  never: string;
  confirm: string;
}> = {
  en: {
    inSeason: "is in season.",
    ask: "Switch to its look?",
    apply: "Apply",
    notNow: "Not now",
    never: "Don't show again",
    confirm: "Got it, no more seasonal offers. Reset all settings to bring them back.",
  },
  vi: {
    inSeason: "đang vào mùa.",
    ask: "Chuyển sang giao diện này?",
    apply: "Áp dụng",
    notNow: "Để sau",
    never: "Không hiện lại",
    confirm: "Đã hiểu, sẽ không gợi ý giao diện theo mùa nữa. Đặt lại toàn bộ cài đặt để bật lại.",
  },
};
