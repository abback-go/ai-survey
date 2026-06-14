# 교수자 AI 역량 자기진단

신성대학교 교원 AI 연수용 **QR 사전/사후 설문 + 실시간 집계 대시보드**입니다.
4시간 특강(인공지능·AIDX 정책 / AIDX 교수법·LxAI·SAMR / 생성형 AI·코딩에이전트) 교안을 기반으로
교수자의 AI 활용 역량 10개 영역을 5점 척도로 진단하고, 연수 전·후 변화를 측정합니다.

## 페이지

| 파일 | 용도 |
|---|---|
| [`index.html`](index.html) | 참여자용 설문 (QR로 접속, 모바일 최적화) |
| [`dashboard.html`](dashboard.html) | 진행자용 실시간 대시보드 (사전 vs 사후 레이더·변화폭) |
| [`qr.html`](qr.html) | 설문 주소 → QR 코드 생성·인쇄 |

## 구조

- 정적 웹페이지(HTML/CSS/JS) — GitHub Pages 호스팅
- 데이터 수집/집계 — Google Apps Script + Google Sheets (`config.js`의 `BACKEND_URL`)
- 익명 집계 (개인 식별 정보 없음)

설정·운영 방법은 [`배포가이드.md`](배포가이드.md) 참고.
