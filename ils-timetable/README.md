# ILS 학생 통합 시간표 — v1.3 (2027-01-01: RG2·NB-2 월·수·금 · 편서윤 리드인 종료→훈련도감 · 이서준(동중1) 통합 · 이민성 리드인+훈련도감 병행)

- **주소**: https://kosukyoung72-debug.github.io/hackers-reading-path-1/ils-timetable/
- **기준**: 2027-01-01 · 2027년 1월 · 금천동
- **파일**: `index.html` · `data.json` · `manifest.webmanifest` · `sw.js` · `icon-*.png`
- 이 폴더만 추가한 것입니다. `geumcheon-timetable/` · `geumcheon-bus/` · `ils-sangdam/` · `techno-bus/` 와 구글 시트 원본은 읽기만 했습니다.

## 무엇을 보여 주나요

- **목록**: 이름 · 학교 · 학년 · 반 · 정류장 · 전화번호 뒷자리 실시간 검색, 칩 필터 8개(전체 / 영어 / 수학 / 국어 / 차량 이용 / 시간 충돌 / 차량 확인 필요 / 휴원)
- **학생 상세** (카드 한 번 누르기): ① 주간 수업 시간표(월~토, 일요일 수업이 있으면 일요일 칸 추가) ② 차량 시간표(25인승·11인승) ③ 현재 교재·진도(영어/수학/국어) ④ 바로가기(금천동 시간표 · 차량 · 상담 스케줄표)
- **상단 탭**: `전체 / 금천동 / 테크노관(준비 중)`
- **카톡 공유 카드**: 상세 화면의 `📋 카톡 공유 카드 복사` — 학부모님 안내용 요약 글
- **교재·진도 메모**: 상세 화면의 `✏️ 메모 수정` — 그 기기(localStorage `ils-timetable-memo-v1`)에만 저장되고 `data.json`은 바뀌지 않음

## 자료 출처

| 항목 | 원본 |
|---|---|
| 수업 시간표·수학 진도 | `geumcheon-timetable` v1.6 (2027-01-01, 김서영·나유석·정다운 선생님 수학 61명 + 리드인 국어 13명 + 훈련도감 국어 8명 포함) |
| 차량 | `geumcheon-bus` v1.2 — 25인승(월요일 원본, 2026-12-07) + 11인승(2026-12-29) |
| 국어 교재·레슨플랜 | `ILS_국어_2027_시간표_레슨플랜.xlsx` (2026-12-31 · 훈련도감 8명) + 2026년 리드인 국어 진도표·주간 시간표 사진 (2026-12-30 · 리드인 14명 → 편서윤 종료로 13명) |
| 영어 1월 레슨플랜 | 구글 시트 `AS-27년 1월` · `M1-A (27년 1월)` (2026-12-29 확인) |

## 오늘 저녁 영어 레슨플랜이 나오면 — `data.json` 에서 이 필드만 바꾸면 됩니다

`index.html` 은 손댈 필요 없습니다. `data.json` 의 **`students[]` → 학생별 `english` 객체**를 바꾸면 목록 카드 요약·상세 교재 카드·카톡 공유 카드에 모두 자동 반영됩니다.

```json
"english": {
  "className": "M2A",
  "schedule": [{ "day": "화", "start": "18:20", "end": "19:50" }],
  "textbooks": ["The Clip 4B", "Show Me the Grammar A"],
  "textbookSummary": "The Clip 4B · Show Me the Grammar A",
  "currentProgress": "Unit 4 (2/3) — 1/4(월) 진행",
  "nextClass": "1/4(월) Unit 4 (2/3) · Ch.4 (1/3)",
  "note": "월·금은 원서 · 1/1 신정 휴강",
  "lastUpdated": "2026-12-30",
  "source": "구글 시트 M2A-27년 1월 (2026-12-30 확인)",
  "status": "linked",
  "statusLabel": "1월 레슨플랜 반영"
}
```

바꾸는 순서 (한 반을 채울 때):

1. 그 반 학생 전부의 `english`
   - `textbooks`(교재 목록 배열) · `textbookSummary`(목록 카드에 보이는 한 줄)
   - `currentProgress`(진도 위치) · `nextClass`(다음 수업 안내) · `note`(참고 메모, 없으면 `""`)
   - `status`: `"pending"` → `"linked"` / `statusLabel`: `"1월 레슨플랜 오늘 연동 예정"` → `"1월 레슨플랜 반영"`
   - `lastUpdated` · `source`
2. `englishPlans["반이름"]` 에도 같은 값(textbooks·textbookSummary·currentProgress·nextClass·note·source·lastUpdated·status·statusLabel) 을 넣습니다. → 목록 아래 `기준 · 안내 · 자료 출처 보기` 의 "1월 영어 레슨플랜 반영 현황"에 쓰입니다.
3. `englishClassStatus[]` 에서 그 반의 `"status"` 를 `"linked"` 로 바꿉니다.
4. `meta.counts.englishLinked` 를 반영 완료 학생 수로 올립니다. (목록 위 안내 띠 "AS반 8명 반영 완료 · 나머지 반은 오늘 연동 예정" 문구에 쓰임)
5. `meta.built` 를 바꾼 날짜로 고칩니다.

→ 저장 후 **`ils-timetable/data.json` 만 커밋·푸시**하면 끝.
서비스워커(`sw.js`)는 `data.json` 을 네트워크 우선으로 받아오기 때문에, `data.json` 만 바꿀 때는 캐시 이름을 그대로 둬도 바로 최신 파일이 반영됩니다. (`index.html`·`sw.js` 를 고쳤을 때만 `sw.js` 의 `CACHE` 이름을 바꿔 주세요.)

### 그 밖에 자주 고칠 곳

| 바꾸고 싶은 것 | `data.json` 위치 |
|---|---|
| 수학 진도·교재 | `students[].math.currentProgress` (원문) · `textbooks`(배열) |
| 국어 교재·진도 | `students[].korean.textbooks` · `textbookSummary` · `currentProgress` · `nextClass` |
| 차량 시간·정류장 | `students[].bus.rows[]` (`slot` · `dir` · `bus` · `days` · `dayRaw` · `stop` · `board` · `statusNote`) |
| 안내 문구 | `notices[]` (목록 아래 접기 안에 표시) |
| 기준 날짜 | `meta.built` · `meta.asOf` |
| 바로가기 주소 | `meta.links` (기본값 `../geumcheon-timetable/` · `../geumcheon-bus/` · `../ils-sangdam/` · `../techno-bus/`) |

## 다시 만들기 (자동 생성 스크립트)

`data.json` 은 아래 스크립트로 만들었습니다. (저장소 밖 작업 폴더)

- `work/ils-timetable-build/build_data.py`
  - 읽기 전용 입력: `geumcheon-timetable/index.html` 안의 `#db` JSON · `geumcheon-bus/index.html` 안의 `DATA` / `DATA.rows11` · `downloads/ILS_국어_2027_시간표_레슨플랜.xlsx`
  - `ENG_PLANS`(영어 1월 레슨플랜) · `KOREAN_PLANS`(국어) 상수를 고친 뒤 `python3 work/ils-timetable-build/build_data.py` 실행 → `ils-timetable/data.json` 새로 씀
- `work/ils-timetable-build/test_local.py` — Playwright 자동 점검 (85개 항목)

## 화면 규칙 (참고)

- **2027-01-01 기준 재원(목록) 267명** · 영어 226 · 수학 64 · 국어 19 · 시간 충돌 5 · 확인 메모 6명. 이서준은 청운중2(M2C)와 청주동중1(`이서준 (동중1)`: NB-2·나유석-중1·리드인 국어·훈련도감 국어) 2명으로 분리.
- **퇴원생 10명**은 목록에서 제외(데이터에는 남아 있음 · `meta.counts.studentsWithdrawn`). 2027-01 퇴원 예정 4명(김건·최서현·유진우·최은혁)은 `2027-01 퇴원 예정` 배지로 목록에 남고, 휴원(방현수 · 2027년 1·2월 휴강)은 `휴원` 필터에 나옴.
- **차량 배지** (원본 행은 지우지 않고 배지로만 표시)
  - `차량 중복 확인` — 25인승·11인승에 같은 시각·같은 방향·같은 요일 행이 함께 있을 때
  - `25인승 5:30 이후 확인 필요` — 25인승 6:20·7:05 행(`g083`~`g094`)
  - `동명이인 — 이름만 일치 확인` — 같은 이름 학생이 2명 이상이라 이름만으로 맞춘 경우
  - `1월~X` · `1/5~X` — 차량 원본의 상태 메모(`statusNote`)
  - 취소선(제외) 행은 기본 숨김 — 상세 화면의 `제외된 차량 행 N개 보기` 에서 확인
- **시간 충돌** — 서로 다른 과목이 같은 요일에 겹치면 그 날 카드를 빨간 상자로 강조하고 `N분 겹침` 을 표시. (2027-01-01 기준 5명: 양채원 · 최재형 · 김주원(금천중2) · 이서은(동중2) · 전민호 — 송하민은 RG2 월·수·금 확정으로 목요일 겹침 해소)
- **영어 1월 레슨플랜** — 2026-12-29 확인 기준 `AS` 반(8명)만 학생 카드에 반영. `M1A` 반은 레슨플랜은 완성됐지만 시간표 DB에 학생 명단이 없어 카드에는 붙지 않음. 나머지 반은 `1월 레슨플랜 오늘 연동 예정`.
- **테크노관 탭** — "영어 시간표·차량 DB 연결 준비 중" 안내 + `테크노관 차량 앱` 링크.
