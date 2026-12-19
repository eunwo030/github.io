// =========================================================
// 이 파일의 핵심 패턴: "이벤트 -> 상태 변경 -> 화면 업데이트(render)"
// (React의 기본 원리와 똑같아요!)
// const = 바뀌지 않는 값, let = 바뀌는 값. var 는 쓰지 않아요.
// =========================================================

// ---------------------------------------------------------
// 0. 필요한 HTML 요소들 미리 찾아두기 (querySelector)
//    querySelector('.클래스') = 그 클래스를 가진 첫 번째 요소
//    querySelectorAll = 해당하는 요소 전부 (목록)
// ---------------------------------------------------------
const header = document.querySelector('.header');
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
const navLinks = document.querySelectorAll('.nav-menu a');
const themeToggle = document.querySelector('.theme-toggle');
const scrollTopBtn = document.querySelector('.scroll-top');
const projectGrid = document.querySelector('.project-grid');
const form = document.querySelector('.contact-form');
const formSuccess = document.querySelector('.form-success');

// 기준값 (README에도 적어야 해요)
const NAV_SCROLL_POINT = 60;     // 이만큼 스크롤하면 메뉴 배경 생김
const TOP_BTN_POINT = 300;       // 이만큼 스크롤하면 맨 위로 버튼 보임
const GITHUB_USER = 'eunwo030';  // 내 GitHub 아이디


// =========================================================
// 1. 햄버거 메뉴 (click 이벤트)
// =========================================================
// addEventListener('click', 함수) = "클릭되면 이 함수를 실행해"
// () => { ... } 는 화살표 함수 (function 을 짧게 쓴 것)
hamburger.addEventListener('click', () => {
  // toggle: active 클래스가 없으면 붙이고, 있으면 떼요 -> 열기/닫기
  navMenu.classList.toggle('active');
});

// 메뉴 링크를 누르면 메뉴 닫기 (모바일에서 편하게)
// forEach = 목록의 요소 하나하나에 대해 실행
navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('active');   // remove = 클래스 떼기
  });
});
// 참고: 부드러운 스크롤은 CSS의 scroll-behavior: smooth 가 처리해요


// =========================================================
// 2. 스크롤 이벤트: 메뉴 배경 변경 + 맨 위로 버튼
// =========================================================
window.addEventListener('scroll', () => {
  const y = window.scrollY;   // 지금 얼마나 내려왔는지 (px)

  // 60px 넘으면 scrolled 붙이고, 아니면 떼기
  if (y > NAV_SCROLL_POINT) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  // 300px 넘으면 맨 위로 버튼 보이기
  // toggle(클래스, 조건): 조건이 true 면 붙이고 false 면 떼요 (위 if문을 짧게 쓴 것)
  scrollTopBtn.classList.toggle('show', y > TOP_BTN_POINT);
});

// 맨 위로 버튼 클릭 -> 맨 위로 부드럽게 이동
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


// =========================================================
// 3. 다크 모드 (상태 -> 렌더링 흐름 1)
//    상태: theme ('light' 또는 'dark')
//    저장: localStorage (브라우저에 저장, 새로고침해도 남음)
// =========================================================

// 처음 시작할 때 테마 정하기
// 1순위: 예전에 저장한 값 / 2순위: 컴퓨터의 다크모드 설정(보너스) / 3순위: light
const savedTheme = localStorage.getItem('theme');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
let theme = savedTheme || (systemDark ? 'dark' : 'light');

// 상태에 맞게 화면을 그리는 함수
const renderTheme = () => {
  // html 태그에 data-theme="dark" 또는 "light" 붙이기 -> CSS 변수가 바뀜
  document.documentElement.setAttribute('data-theme', theme);
  // 버튼 아이콘 바꾸기 (textContent = 글자 내용 변경)
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
};

// 버튼 클릭 -> 상태 변경 -> 저장 -> 화면 다시 그리기
themeToggle.addEventListener('click', () => {
  theme = theme === 'dark' ? 'light' : 'dark';   // 상태 뒤집기
  localStorage.setItem('theme', theme);          // 브라우저에 저장
  renderTheme();                                 // 화면 업데이트
});

renderTheme();   // 페이지 열릴 때 한 번 실행


// =========================================================
// 4. 스크롤 애니메이션 (Intersection Observer)
//    .fade-in 요소가 화면에 20% 이상 보이면 .visible 을 붙여요
// =========================================================
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      // isIntersecting = 화면에 보이는 중인지
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);   // 한 번 나타나면 그만 지켜보기
      }
    });
  },
  { threshold: 0.2 }   // 20% 보이면 실행 (README에 적기)
);

document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el));


// =========================================================
// 5. 폼 유효성 검사 (상태 -> 렌더링 흐름 3)
//    submit 이벤트 + input 이벤트
// =========================================================

// 이메일 형식 검사용 정규식 (글자@글자.글자 모양인지)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 입력칸 하나를 검사해서 에러 메시지(없으면 빈 글자)를 돌려주는 함수
const validateField = (input) => {
  const value = input.value.trim();   // trim = 앞뒤 공백 제거

  if (value === '') return '필수 입력 항목입니다.';
  if (input.id === 'email' && !EMAIL_REGEX.test(value)) {
    return '올바른 이메일 형식이 아닙니다.';
  }
  return '';   // 문제 없음
};

// 검사 결과(상태)를 화면에 그리는 함수
const renderFieldError = (input, message) => {
  const group = input.closest('.form-group');          // 감싸고 있는 div 찾기
  const errorEl = group.querySelector('.error-msg');   // 그 안의 에러 칸
  errorEl.textContent = message;                       // 메시지 표시 (없으면 지워짐)
  group.classList.toggle('invalid', message !== '');   // 에러면 빨간 테두리
};

const fields = form.querySelectorAll('input, textarea');

// 입력할 때마다(input 이벤트) 바로 다시 검사 -> 고치면 에러가 사라져요
fields.forEach((input) => {
  input.addEventListener('input', () => {
    renderFieldError(input, validateField(input));
    formSuccess.textContent = '';
  });
});

// 제출(submit) 이벤트
form.addEventListener('submit', (event) => {
  event.preventDefault();   // 기본 동작(페이지 새로고침) 막기!

  let isValid = true;
  fields.forEach((input) => {
    const message = validateField(input);
    renderFieldError(input, message);
    if (message) isValid = false;
  });

  if (!isValid) return;   // 하나라도 틀리면 여기서 멈춤

  // 구조분해 할당: form.elements 에서 name 값만 꺼내기
  const { name } = form.elements;
  formSuccess.textContent = `${name.value.trim()}님, 메시지가 전송되었습니다! 감사합니다.`;
  form.reset();   // 입력칸 비우기
});


// =========================================================
// 6. GitHub API 연동 (상태 -> 렌더링 흐름 2)
//    상태: 'loading' | 'success' | 'empty' | 'error'
// =========================================================
let projectState = { status: 'loading', repos: [] };

// 저장소 하나(객체)를 카드 HTML(글자)로 바꾸는 함수
// 구조분해 할당으로 필요한 값만 꺼내요
// 템플릿 리터럴(백틱 ` `)로 HTML을 만들고 ${ } 안에 값을 넣어요
const createCard = ({ name, description, html_url, stargazers_count, language }) => `
  <article class="project-card">
    <h3><a href="${html_url}" target="_blank">${name}</a></h3>
    <p>${description || '설명이 없습니다.'}</p>
    <p>⭐ ${stargazers_count} · ${language || '기타'}</p>
  </article>
`;

// 상태에 맞게 Projects 영역을 그리는 함수
const renderProjects = () => {
  const { status, repos } = projectState;

  if (status === 'loading') {
    projectGrid.innerHTML = `
      <div class="status-msg"><div class="spinner"></div>로딩 중...</div>`;
  } else if (status === 'error') {
    projectGrid.innerHTML = `
      <div class="status-msg">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <button class="btn btn-primary retry-btn">다시 시도</button>
      </div>`;
  } else if (status === 'empty') {
    projectGrid.innerHTML = `<p class="status-msg">표시할 프로젝트가 없습니다.</p>`;
  } else {
    // map: 저장소 배열 -> 카드 HTML 배열로 변환, join(''): 하나의 글자로 합치기
    projectGrid.innerHTML = repos.map(createCard).join('');
  }
};

// GitHub에서 데이터 가져오기
// async 함수 안에서 await 를 쓰면 "응답 올 때까지 기다렸다가" 다음 줄로 가요
const fetchProjects = async () => {
  projectState = { status: 'loading', repos: [] };
  renderProjects();

  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated`);

    // 403(요청 횟수 초과), 404 등 실패 응답이면 에러로 던지기 -> catch 로 이동
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();   // 응답을 자바스크립트 배열로 변환

    // filter: 포크(남의 저장소 복사본)는 빼고 내 저장소만
    const repos = data.filter((repo) => !repo.fork);

    projectState = { status: repos.length === 0 ? 'empty' : 'success', repos };
  } catch (error) {
    console.error(error);   // 개발자도구에 에러 내용 출력
    projectState = { status: 'error', repos: [] };
  }

  renderProjects();
};

// 이벤트 위임: 다시 시도 버튼은 나중에 innerHTML로 새로 생기므로
// 항상 존재하는 부모(.project-grid)에 리스너를 한 번만 걸고,
// 실제로 클릭된 요소(event.target)가 재시도 버튼인지 확인해요.
projectGrid.addEventListener('click', (event) => {
  if (event.target.closest('.retry-btn')) {
    fetchProjects();
  }
});

fetchProjects();   // 페이지 열릴 때 실행
