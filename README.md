# 반응형 포트폴리오 웹사이트

순수 HTML, CSS, JavaScript만으로 만든 반응형 포트폴리오 사이트입니다.
외부 라이브러리 없이 "이벤트 → 상태 변경 → 화면 업데이트" 흐름을 직접 구현했습니다.

## 배포 URL

👉 https://eunwo030.github.io/github.io/

## 사용 기술

- HTML5 (시맨틱 태그: header, nav, main, section, article, footer)
- CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, transition, 애니메이션)
- JavaScript ES6+ (화살표 함수, 템플릿 리터럴, 구조분해 할당, map/filter/forEach, fetch, async/await)
- GitHub REST API
- GitHub Pages

## 주요 기능

| 기능 | 설명 |
|---|---|
| 반응형 레이아웃 | 모바일 퍼스트, 768px(태블릿), 1024px(데스크톱) 브레이크포인트 |
| 햄버거 메뉴 | 768px 미만에서 버튼 클릭 시 메뉴 열기/닫기 (`classList.toggle('active')`) |
| 부드러운 스크롤 | 메뉴 클릭 시 해당 섹션으로 부드럽게 이동 (`scroll-behavior: smooth`) |
| 네비게이션 스타일 변경 | 스크롤 **60px** 이상에서 메뉴 배경색과 그림자 표시 |
| 맨 위로 버튼 | 스크롤 **300px** 이상에서 표시, 클릭 시 맨 위로 이동 |
| 다크 모드 | 토글 버튼으로 전환, localStorage에 저장되어 새로고침 후에도 유지, 시스템 설정 감지 |
| 스크롤 애니메이션 | Intersection Observer, threshold **0.2** (20% 보이면 나타남) |
| 폼 유효성 검사 | 필수값, 이메일 형식 검사, 필드 아래 에러 메시지, 성공 메시지 |
| GitHub API 연동 | 내 저장소 목록을 카드로 표시, 로딩/성공/빈 상태/에러(재시도) UI |

## 상태 → 렌더링 흐름

1. **다크 모드**: 버튼 클릭 → `theme` 상태 변경 → localStorage 저장 → `renderTheme()`로 `data-theme` 속성 변경 → CSS 변수가 바뀌어 전체 색상 변경
2. **GitHub API**: 페이지 로드/재시도 클릭 → `projectState.status`가 loading → success / empty / error로 변경 → `renderProjects()`가 상태에 맞는 화면 표시
3. **폼 검사**: 입력/제출 → 필드별 유효성 상태 계산 → `renderFieldError()`가 에러 메시지와 빨간 테두리 표시/숨김

## 기준값

- 네비게이션 배경 변경: 스크롤 60px
- 맨 위로 버튼 표시: 스크롤 300px
- 스크롤 애니메이션 threshold: 0.2

## 폴더 구조

```
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
└── images/
```

## 스크린샷

### 데스크톱
![데스크톱 화면](images/screenshot-desktop.png)

### 모바일
![모바일 화면](images/screenshot-mobile.png)

### 다크 모드
![다크 모드 화면](images/screenshot-dark.png)
