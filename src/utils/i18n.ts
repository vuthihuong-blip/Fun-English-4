import { UiLanguage } from '../types/curriculum';

export interface BilingualCopy {
  en: string;
  vi: string;
}

export function pickText(copy: BilingualCopy, lang: UiLanguage): string {
  if (lang === 'en') return copy.en;
  if (lang === 'vi') return copy.vi;
  return `${copy.en} · ${copy.vi}`;
}

export const UI_TEXT = {
  brandName: 'FUN QUIZ',
  brandSub: 'English 4 · Global Success',

  navHome: { en: 'Home', vi: 'Trang chủ' },
  navUnits: { en: 'Units', vi: '10 Units' },
  navPractice: { en: 'Practice', vi: 'Luyện tập' },
  navResults: { en: 'Results', vi: 'Kết quả' },
  navTeacher: { en: 'Teacher', vi: 'Giáo viên' },
  navSettings: { en: 'Display & Audio', vi: 'Hiển thị & Âm thanh' },

  heroSlogan: {
    en: "Let's learn English together!",
    vi: 'Học vui mỗi ngày – Tiến bộ từng bước',
  },
  heroSub: {
    en: 'FREE · NO LOGIN · 10 Units · 3 Learning Sections · 6 Interactive Activities',
    vi: 'MIỄN PHÍ · KHÔNG CẦN ĐĂNG NHẬP · 10 Unit · 3 Phần học · 6 Nhóm bài tập',
  },

  startLearning: { en: 'Start Learning', vi: 'Bắt đầu học' },
  chooseUnitTitle: {
    en: 'Semester 1 – Choose Your Unit',
    vi: 'Học kì 1 – Chọn Unit để bắt đầu',
  },
  chooseContentTitle: {
    en: '3 Learning Sections in Each Unit',
    vi: '3 Phần học trong mỗi Unit',
  },

  checkAnswer: { en: 'Check Answer', vi: 'Kiểm tra đáp án' },
  hintBtn: { en: 'Hint', vi: 'Gợi ý' },
  showAnswerBtn: { en: 'Show Answer', vi: 'Xem đáp án' },
  tryAgainBtn: { en: 'Try Again', vi: 'Thử lại nhé' },
  nextQuestion: { en: 'Next Question', vi: 'Câu tiếp theo' },
  finishLesson: { en: 'Finish Lesson', vi: 'Hoàn thành bài học' },
  backToUnit: { en: 'Back to Unit', vi: 'Quay lại Unit' },
  backToUnits: { en: 'All 10 Units', vi: 'Danh sách 10 Unit' },

  // Gentle, encouraging feedback per design spec
  correctTitle: {
    en: 'Excellent! You are doing great!',
    vi: 'Chính xác! Em làm rất tốt!',
  },
  incorrectTitle: {
    en: "Not quite. Let's try again!",
    vi: 'Chưa chính xác. Em hãy thử lại nhé!',
  },

  wellDoneTitle: {
    en: 'WELL DONE!',
    vi: 'LÀM TỐT LẮM!',
  },
  wellDoneSubtitle: {
    en: 'You have finished the lesson!',
    vi: 'Em đã hoàn thành bài luyện tập!',
  },
  retryIncorrectBtn: {
    en: 'Retry Incorrect Answers',
    vi: 'Làm lại các câu chưa đúng',
  },
  retryAllBtn: {
    en: 'Try Again',
    vi: 'Làm lại cả bài',
  },

  emptyTeacherTitle: {
    en: 'Ready for Teacher-Approved Questions',
    vi: 'Sẵn sàng nhận câu hỏi từ Giáo viên',
  },
  emptyTeacherBody: {
    en: 'All 10 Units of English 4 Global Success (Semester 1) are organized and ready. To ensure 100% textbook accuracy, no questions or keys are invented—ask your teacher or parent to add/import verified questions, or try Format Demo to preview all 6 game modes.',
    vi: 'Cả 10 Unit Tiếng Anh 4 Global Success (Học kì 1) đã được sắp xếp sẵn. Để đảm bảo chính xác tuyệt đối theo sách giáo khoa, phần mềm không tự bịa câu hỏi hay đáp án. Giáo viên/phụ huynh có thể nhập bộ câu hỏi chuẩn tại mục Giáo viên, hoặc bật Xem thử định dạng.',
  },
  privacyFooter: {
    en: 'Free · No login · No personal data collected · Progress stays on your device',
    vi: 'Miễn phí · Không đăng nhập · Không thu thập thông tin cá nhân · Tiến độ lưu trên thiết bị',
  },
} as const;
