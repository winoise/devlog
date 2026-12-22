# WINOISE 게임 개발 블로그

[블로그](https://winoise.github.io/devlog/)와 [포트폴리오](https://winoise.github.io/devlog/portfolio/)를 GitHub Pages와 Jekyll로 운영합니다. `main`에 올리면 자동 배포됩니다. 다른 작업 폴더에서 글을 추가하기 전에는 먼저 `git pull --ff-only origin main`으로 동기화합니다.

## Under The Rooftop 영상과 사진 업데이트

[Under The Rooftop 페이지](https://winoise.github.io/devlog/portfolio/utr/#video)에 현재 올라간 영상은 설명용 모형으로 제작한 기술 해설입니다. 플레이 촬영본을 올릴 때는 다음 순서로 변경합니다.

1. [assets/portfolio](assets/portfolio)에 공개할 MP4 영상과 사진을 추가합니다. 파일명을 새로 지정하면 기존 기술 자료를 보존할 수 있습니다.
2. [_data/utr.yml](_data/utr.yml)에서 영상과 포스터 경로, 제목, 설명을 수정합니다. 사진만 추가할 때는 `screenshots: []` 부분만 아래 형식으로 바꿉니다. 사진은 영상 아래에 표시되며 클릭하면 확대됩니다.
3. 파일과 설정을 함께 커밋해 배포합니다. 블로그 주소의 `/devlog`는 자동으로 붙습니다.

```yaml
video: /assets/portfolio/gameplay.mp4
poster: /assets/portfolio/gameplay.webp
title: Under The Rooftop 전투 플레이
caption: 검과 총을 바꿔 가며 공격하는 실제 플레이 화면입니다.
screenshots:
  - image: /assets/portfolio/sword.webp
    caption: 검으로 근접 공격을 시작하는 장면
  - image: /assets/portfolio/rifle-play.webp
    caption: 총을 장착하고 조준하는 장면
```

상세 페이지 상단의 자료 링크는 [_data/projects.yml](_data/projects.yml)의 `resources`에서 관리합니다. 본문 도해는 동작 원리 설명용이므로 촬영본과 별도로 관리합니다.

## 글 추가

- 개발일지는 기존처럼 `_posts/YYYY-MM-DD-이름.md`에 작성합니다. `series`, `episode`, `title`, `date`, `summary`, `tags`, `cover`를 사용합니다. 홈은 최신 3편, 개발일지는 최신순, 게임별 목록은 첫 글부터 표시합니다.
- 게임 리뷰는 `reviews/글이름.md`에 아래 머리말을 넣고 본문을 작성합니다. 첫 리뷰가 발행되면 준비 중인 질문 대신 리뷰 목록이 표시됩니다.

```yaml
---
layout: review
title: "게임명과 리뷰 제목"
date: YYYY-MM-DD
permalink: /reviews/game-name/
summary: "한 줄 소개"
---
```

로고와 게임 제목에는 [Galmuri11 Bold](assets/fonts/LICENSE.txt)를 사용합니다.
