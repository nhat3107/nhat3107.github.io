/*
 * ============================================================
 *  DỮ LIỆU WEBSITE — chỉ cần sửa file này để cập nhật nội dung.
 *  Mỗi chuỗi song ngữ có dạng { vi: "...", en: "..." }.
 * ============================================================
 */
const SITE_DATA = {
  profile: {
    name: "Lương Minh Nhật",
    handle: "nhat.luong",
    avatar: "assets/images/nhatluong.jpg",
    title: {
      vi: "Kỹ Sư Phần Mềm",
      en: "Bachelor of Information Technology"
    },
    university: {
      vi: "Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh (HCMUTE)",
      en: "Ho Chi Minh City University of Technology and Education (HCMUTE)"
    },
    quote: {
      vi: "Luôn khát khao tri thức. Vượt lên trên những danh hiệu — không ngừng mở rộng chân trời.",
      en: "Stay hungry for knowledge. Look beyond the trophies — and keep expanding the horizon."
    },
    major: {
      vi: "Kỹ thuật Phần mềm",
      en: "Software Engineering"
    },
    graduationDate: "2027-01-10",
    bio: {
      vi: "Xin chào! Mình là Nhật — một người yêu thích lập trình, bảo mật và những dòng code chạy đúng ngay lần đầu tiên (hiếm khi xảy ra). Cảm ơn mọi người đã đồng hành trong hành trình đại học.",
      en: "Hello! I'm Nhat — a developer who loves programming, security, and code that works on the first try (rarely happens). Thank you all for being part of my university journey."
    },
    contacts: [
      { label: "Email", value: "nhatluong.it@gmail.com", url: "mailto:nhatluong.it@gmail.com" },
      { label: "GitHub", value: "github.com/nhat3107", url: "https://github.com/nhat3107/" },
      { label: "LinkedIn", value: "linkedin.com/in/minh-nhat-luong", url: "https://www.linkedin.com/in/minh-nhat-luong/" }
    ]
  },

  // Dòng thời gian (trang chủ) — cũng là các màn chơi của "Journey Quest" ở trang thành tựu.
  // icon: biểu tượng màn chơi; status: "clear" (đã qua) | "current" (đang chơi) | "next" (màn boss sắp tới)
  timeline: [
    {
      icon: "🏫",
      status: "clear",
      date: "2022",
      title: { vi: "Nhập học", en: "University Enrollment" },
      desc: { vi: "Bắt đầu hành trình tại HCMUTE.", en: "Started my journey at HCMUTE." }
    },
    {
      icon: "☁️",
      status: "clear",
      date: { vi: "Tháng 5 – Tháng 10/2025", en: "May – Oct 2025" },
      title: { vi: "Học viên AWS First Cloud Journey", en: "AWS First Cloud Journey Trainee" },
      desc: { vi: "Tham gia chương trình đào tạo điện toán đám mây AWS First Cloud Journey.", en: "Joined the AWS First Cloud Journey cloud training program." }
    },
    {
      icon: "💻",
      status: "current",
      date: { vi: "Tháng 11/2025 – Nay", en: "Nov 2025 – Now" },
      title: { vi: "DevOps Engineer tại FPT Software", en: "DevOps Engineer at FPT Software" },
      desc: { vi: "Chính thức gia nhập FPT Software với vị trí DevOps Engineer.", en: "Officially joined FPT Software as a DevOps Engineer." }
    },
    {
      icon: "🎓",
      status: "next",
      date: { vi: "10/01/2027", en: "Jan 10, 2027" },
      title: { vi: "Tốt nghiệp Đại học", en: "Graduation from University" },
      desc: { vi: "Hoàn thành chương trình và nhận bằng tốt nghiệp tại HCMUTE.", en: "Completed the program and received my degree from HCMUTE." }
    }
  ],

  // Trang thành tựu — "date" là tùy chọn, bỏ trống nếu không muốn hiển thị
  achievements: [
    {
      icon: "🎓",
      date: { vi: "01/2027", en: "Jan 2027" },
      title: { vi: "Tốt nghiệp loại Giỏi", en: "Graduated with Distinction" },
      desc: {
        vi: "Tốt nghiệp loại Giỏi tại Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh (HCMUTE).",
        en: "Graduated with Distinction (Very Good classification) from HCMUTE."
      }
    },
    {
      icon: "🌐",
      title: { vi: "IELTS 6.0", en: "IELTS 6.0" },
      desc: {
        vi: "Đạt chứng chỉ tiếng Anh quốc tế IELTS với band điểm 6.0.",
        en: "Achieved an overall band score of 6.0 in the IELTS English test."
      }
    },
    {
      icon: "🚀",
      title: { vi: "Thăng cấp Middle DevOps Engineer", en: "Promoted to Middle DevOps Engineer" },
      desc: {
        vi: "Được thăng cấp lên Middle DevOps Engineer tại FPT Software chỉ sau 1 năm làm việc.",
        en: "Promoted to Middle DevOps Engineer at FPT Software after just one year."
      }
    }
  ],


  // Trang công việc hiện tại
  work: {
    company: "FPT Software",
    companyUrl: "https://fptsoftware.com",
    position: { vi: "DevOps Engineer", en: "DevOps Engineer" },
    since: { vi: "Tháng 11/2025", en: "Nov 2025" },
    location: { vi: "TP. Hồ Chí Minh", en: "Ho Chi Minh City" },
    summary: {
      vi: "Xây dựng, tự động hóa và vận hành hạ tầng cloud cùng các pipeline CI/CD.",
      en: "Building, automating and operating cloud infrastructure and CI/CD pipelines."
    },
    responsibilities: [
      { vi: "Xây dựng và duy trì pipeline CI/CD.", en: "Build and maintain CI/CD pipelines." },
      { vi: "Quản lý hạ tầng cloud bằng Infrastructure as Code.", en: "Manage cloud infrastructure with Infrastructure as Code." },
      { vi: "Giám sát, đảm bảo độ ổn định của hệ thống.", en: "Monitor and ensure system reliability." }
    ],
    skills: ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux", "Git", "Python"],
    timeline: [
      {
        date: { vi: "Tháng 5 – Tháng 10/2025", en: "May – Oct 2025" },
        title: { vi: "Học viên AWS First Cloud Journey", en: "AWS First Cloud Journey Trainee" },
        desc: { vi: "Làm quen với các dịch vụ AWS và thực hành triển khai trên cloud.", en: "Learned AWS services and hands-on cloud deployment." }
      },
      {
        date: { vi: "Tháng 11/2025 – Nay", en: "Nov 2025 – Now" },
        title: { vi: "DevOps Engineer tại FPT Software", en: "DevOps Engineer at FPT Software" },
        desc: { vi: "Chính thức gia nhập FPT Software.", en: "Officially joined FPT Software." }
      }
    ]
  },

  // Lời mời dự lễ (popup khi thua mini game). Để trống "time" nếu chưa có giờ cụ thể.
  invitation: {
    time: { vi: "9:30 sáng", en: "9:30 AM"},
    location: {
      vi: "Đại học Công nghệ Kỹ thuật TP. Hồ Chí Minh (HCMUTE)",
      en: "HCMC University of Technology and Education (HCMUTE)"
    }
  },

  // Nhãn mini game — chỉ dùng tiếng Anh vì font pixel không hỗ trợ dấu tiếng Việt
  gameLabels: {
    title: "Mini game: Bug Runner",
    start: "PRESS SPACE TO START",
    hint: "Space / ↑ / tap to jump over bugs",
    retry: "Press Space or tap to play again"
  },

  // Nhãn giao diện
  ui: {
    vi: {
      navHome: "Trang chủ",
      navAchievements: "Thành tựu",
      navWork: "Công việc",
      heroGreeting: "Chào mừng đến với lễ tốt nghiệp của",
      graduationOn: "Lễ tốt nghiệp",
      majorLabel: "Chuyên ngành",
      about: "Giới thiệu",
      journey: "Hành trình",
      contact: "Liên hệ",
      achievementsTitle: "Thành tựu",
      achievementsSub: "Những cột mốc đáng nhớ",
      questTitle: "Hành trình phiêu lưu",
      questHint: "Bấm ⏸ / Space để dừng · chọn màn bên dưới hoặc ← → để tới cột mốc",
      questPause: "Tạm dừng",
      questResume: "Tiếp tục",
      workTitle: "Công việc hiện tại",
      since: "Từ",
      responsibilities: "Nhiệm vụ chính",
      skills: "Kỹ năng",
      careerPath: "Lộ trình sự nghiệp",
      themeToggle: "Đổi giao diện",
      inviteHeading: "...nhưng bạn đã được mời!",
      inviteMessage: "Bug thì không tránh hết được, nhưng lễ tốt nghiệp thì đừng bỏ lỡ nhé! Trân trọng kính mời bạn đến chung vui cùng Nhật.",
      inviteScore: "Điểm của bạn",
      inviteDate: "Thời gian",
      inviteLocation: "Địa điểm",
      playAgain: "Chơi lại",
      close: "Đóng",
      openInvite: "Xem thiệp mời",
      welcomeTitle: "Chào mừng bạn!",
      welcomeMessage: "Cho Nhật biết tên của bạn để nhận thiệp mời dự lễ tốt nghiệp nhé.",
      namePlaceholder: "Nhập tên của bạn",
      nameRequired: "Vui lòng nhập tên của bạn.",
      continue: "Tiếp tục",
      skip: "Bỏ qua",
      cardLabel: "THIỆP MỜI",
      cardDear: "Trân trọng kính mời",
      cardGuestFallback: "Bạn",
      cardBody: "đến dự Lễ Tốt Nghiệp của",
      cardClosing: "Sự hiện diện của bạn là niềm vinh hạnh và niềm vui lớn của mình!",
      changeName: "Đổi tên",
      footer: "Được xây dựng bằng HTML, CSS & JS"
    },
    en: {
      navHome: "Home",
      navAchievements: "Achievements",
      navWork: "Work",
      heroGreeting: "Welcome to the graduation of",
      graduationOn: "Graduation day",
      majorLabel: "Major",
      about: "About",
      journey: "Journey",
      contact: "Contact",
      achievementsTitle: "Achievements",
      achievementsSub: "Memorable milestones",
      questTitle: "Journey Quest",
      questHint: "⏸ / Space to pause · pick a stage below or ← → to jump",
      questPause: "Pause",
      questResume: "Resume",
      workTitle: "Current Work",
      since: "Since",
      responsibilities: "Responsibilities",
      skills: "Skills",
      careerPath: "Career path",
      themeToggle: "Toggle theme",
      inviteHeading: "...but you're invited!",
      inviteMessage: "You can't dodge every bug, but please don't miss my graduation! You are cordially invited to celebrate with Nhat.",
      inviteScore: "Your score",
      inviteDate: "When",
      inviteLocation: "Where",
      playAgain: "Play again",
      close: "Close",
      openInvite: "View invitation",
      welcomeTitle: "Welcome!",
      welcomeMessage: "Tell Nhat your name to receive your graduation invitation.",
      namePlaceholder: "Enter your name",
      nameRequired: "Please enter your name.",
      continue: "Continue",
      skip: "Skip",
      cardLabel: "INVITATION",
      cardDear: "You are cordially invited,",
      cardGuestFallback: "Dear friend",
      cardBody: "to the Graduation Ceremony of",
      cardClosing: "Your presence would mean the world to me!",
      changeName: "Change name",
      footer: "Built with HTML, CSS & JS"
    }
  }
};
