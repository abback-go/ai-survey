/* =============================================================
 *  교수자 AI 역량 자기진단 — 공통 설정 / 문항 정의 (단일 출처)
 *  설문(index.html)과 대시보드(dashboard.html)가 함께 사용합니다.
 * ============================================================= */

const CONFIG = {
  /* ★ 배포 후, Google Apps Script 웹앱 URL(.../exec)을 아래에 붙여넣으세요.
       비워두면(""), 별도 서버 없이 이 기기에서만 동작하는 '로컬 데모 모드'(localStorage)로 실행됩니다.
       → 실제 다인원 집계를 하려면 배포가이드.md 참고 후 URL을 채워주세요. */
  BACKEND_URL: "https://script.google.com/macros/s/AKfycbxBfujvogKjpimp4UYxfYgqAky6jR0tqNbnznd7mhmJvIeUBLarEY9CZftAEG9D4l9I/exec",

  TITLE: "교수자 AI 역량 자기진단",
  EVENT: "신성대학교 교원 AI 연수",
  SUBTITLE: "AI 시대, 나의 교수 역량은 지금 어디에 있을까요?",

  /* 계열(선택 입력) — 익명을 유지하면서 대시보드에서 계열별 비교가 가능합니다. */
  GROUPS: ["인문·사회", "공학·자연", "보건·의료", "예체능·기타"],

  DASHBOARD_REFRESH_SEC: 15, // 대시보드 자동 새로고침 주기(초)
};

/* 5점 척도 (사전·사후 공통) */
const SCALE = [
  { v: 1, label: "전혀\n아니다" },
  { v: 2, label: "아니다" },
  { v: 3, label: "보통" },
  { v: 4, label: "그렇다" },
  { v: 5, label: "매우\n그렇다" },
];

/* 10문항 — 4시간 특강(1·2·3-4차시) 교안의 핵심 프레임에 1:1 매핑.
   사전/사후 동일 문항으로 변화량(Δ)을 측정합니다.
   ※ 입문 특강 + '참여 분위기 조성'에 맞춰, '안다·공감한다·해보고 싶다' 수준의
     낮은 달성 바로 표현 (전문가형 '설계/제작할 수 있다' 아님).
   short: 레이더차트용 짧은 라벨 / text: 설문 문항 / src: 근거 교안 */
const QUESTIONS = [
  { id: "q1",  short: "AI 리터러시",   icon: "🧠",
    text: "나는 생성형 AI(ChatGPT·Claude 등)가 무엇인지, 그리고 틀린 답(환각)을 할 수도 있다는 점을 안다.",
    src: "1·2차시" },
  { id: "q2",  short: "AI 윤리·법규",  icon: "⚖️",
    text: "나는 수업에서 AI를 쓸 때 저작권·개인정보·AI 사용 표시처럼 주의할 점이 있다는 것을 안다.",
    src: "2차시" },
  { id: "q3",  short: "AI 교수설계",   icon: "🎨",
    text: "나는 내 수업이나 과제에 AI를 어디에 활용하면 좋을지 아이디어를 떠올릴 수 있다.",
    src: "2차시" },
  { id: "q4",  short: "SAMR 적용",     icon: "📶",
    text: "나는 AI 활용에도 단순 대체부터 수업을 새롭게 바꾸는 단계까지 여러 수준(SAMR)이 있다는 것을 안다.",
    src: "2차시" },
  { id: "q5",  short: "평가 혁신",     icon: "📝",
    text: "나는 AI 시대에는 결과물뿐 아니라 과정·구술 확인 같은 새로운 평가가 필요하다는 데 공감한다.",
    src: "2차시" },
  { id: "q6",  short: "비판적 코칭",   icon: "🧭",
    text: "나는 학생에게 'AI 답을 그대로 믿지 말고 스스로 검토하라'고 안내할 수 있다.",
    src: "2차시" },
  { id: "q7",  short: "도구 활용",     icon: "🛠️",
    text: "나는 ChatGPT·Claude 같은 AI 도구를 수업 준비에 써 보았거나, 써 볼 수 있을 것 같다.",
    src: "3-4차시" },
  { id: "q8",  short: "프롬프트",      icon: "💬",
    text: "나는 AI에게 원하는 것을 구체적으로 설명할수록 더 좋은 결과가 나온다는 것을 안다.",
    src: "3-4차시" },
  { id: "q9",  short: "코딩에이전트",  icon: "🤖",
    text: "나는 코딩을 몰라도 AI로 간단한 교육 콘텐츠나 웹페이지를 만들 수 있다는 것을 알고, 시도해 볼 의향이 있다.",
    src: "3-4차시" },
  { id: "q10", short: "적용 자신감",   icon: "🚀",
    text: "나는 앞으로 내 수업에 AI를 조금씩 활용해 볼 생각이 있다.",
    src: "전체" },
];

/* 백엔드 모드 여부 */
const HAS_BACKEND = !!(CONFIG.BACKEND_URL && CONFIG.BACKEND_URL.trim());

/* ===== 공통 데이터 접근 계층 =====================================
   - 백엔드(Apps Script) 모드: URL로 POST(제출) / GET(집계 조회)
   - 로컬 데모 모드: localStorage 사용
   ================================================================ */
const Store = {
  LS_KEY: "ai_competency_survey_v1",

  async submit(record) {
    // record: { phase:'pre'|'post', group:string, q1..q10:number, ts:ISO }
    if (HAS_BACKEND) {
      // text/plain → 프리플라이트(CORS preflight) 회피 (Apps Script 호환)
      const res = await fetch(CONFIG.BACKEND_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(record),
      });
      let ok = res.ok;
      try { const j = await res.json(); ok = ok && (j.status === "ok"); } catch (_) {}
      if (!ok) throw new Error("저장 실패(응답 오류)");
      return true;
    } else {
      const all = JSON.parse(localStorage.getItem(this.LS_KEY) || "[]");
      all.push(record);
      localStorage.setItem(this.LS_KEY, JSON.stringify(all));
      return true;
    }
  },

  async readAll() {
    if (HAS_BACKEND) {
      const res = await fetch(CONFIG.BACKEND_URL + "?action=read", { method: "GET" });
      if (!res.ok) throw new Error("조회 실패");
      const j = await res.json();
      return Array.isArray(j) ? j : (j.rows || []);
    } else {
      return JSON.parse(localStorage.getItem(this.LS_KEY) || "[]");
    }
  },
};
