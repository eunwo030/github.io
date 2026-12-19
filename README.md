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

## 설계 이유

### 1. 이벤트 처리: addEventListener와 이벤트 위임
- **인라인 이벤트(onclick)를 쓰지 않은 이유**: HTML 안에 JS를 섞으면 구조(HTML)와 동작(JS)이 뒤엉켜 수정할 때 두 파일을 같이 고쳐야 합니다. `addEventListener`를 쓰면 동작은 `main.js` 한 곳에서만 관리되어 유지보수가 쉽고, 한 요소에 여러 이벤트를 붙이거나 뗄 수도 있습니다.
- **이벤트 위임이 필요한 경우**: Projects 카드와 에러 화면의 "다시 시도" 버튼처럼 `innerHTML`로 **나중에 새로 만들어지는 요소**는 페이지 로드 시점에 존재하지 않아 미리 이벤트를 붙일 수 없습니다. 이럴 때는 항상 존재하는 부모(`.project-grid`)에 이벤트를 한 번만 걸고 `event.target`으로 실제 클릭된 요소를 구분하는 이벤트 위임을 쓰면, 요소가 몇 번 다시 그려져도 리스너를 다시 연결할 필요가 없고 리스너 개수도 줄어 메모리와 유지보수 면에서 유리합니다.
- 이 프로젝트에서는 에러 화면의 "다시 시도" 버튼에 이벤트 위임을 적용했습니다. 버튼마다 리스너를 붙이지 않고 `projectGrid.addEventListener('click', ...)` 하나로 `event.target.closest('.retry-btn')`을 확인해 처리하므로, 화면이 몇 번 다시 그려져도 리스너가 중복되거나 사라지지 않습니다.

### 2. 상태 관리: projectState를 쓰는 이유
- `projectState = { status, repos }` 객체 하나에 Projects 영역의 **모든 상태를 모아(중앙화)** 두었습니다. 로딩/성공/빈 상태/에러 정보가 여러 변수에 흩어져 있으면 "로딩 중인데 에러도 표시되는" 식의 모순된 화면이 생길 수 있기 때문입니다.
- 화면은 오직 `renderProjects()` 한 함수가 **현재 상태만 보고** 다시 그립니다(재렌더). 그래서 같은 상태면 항상 같은 화면이 나와 **결과를 예측하기 쉽고**, 버그가 나도 "상태가 무엇이었는지"만 확인하면 원인을 찾을 수 있습니다.
- 흐름: 이벤트(페이지 로드, 다시 시도 클릭) → `projectState` 변경 → `renderProjects()` 호출 → 화면 업데이트. 이는 React의 `useState` + 렌더링 구조와 같은 원리입니다.

### 3. CSS: 모바일 퍼스트를 선택한 이유
- 기본 스타일을 **가장 작은 화면(모바일)** 기준으로 작성하고, `min-width` 미디어 쿼리(768px, 1024px)로 넓어질 때 필요한 부분만 덮어썼습니다.
- **퍼포먼스 측면**: 사양과 네트워크가 가장 제한적인 모바일 기기는 기본 스타일만 적용하고 데스크톱용 레이아웃 규칙을 계산할 필요가 없어, 렌더링 부담이 적습니다. 반대로 데스크톱 기준으로 작성하면 모바일이 큰 화면용 스타일을 받은 뒤 다시 되돌리는 규칙까지 처리해야 합니다.
- **유지보수 측면**: 단순한 레이아웃에서 복잡한 레이아웃으로 "추가"만 하므로 CSS가 짧아지고, 덮어쓰기 충돌이 줄어듭니다.
- 또한 실제 사용자 상당수가 모바일로 접속하므로 가장 중요한 환경을 먼저 완성하는 것이 합리적입니다.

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
