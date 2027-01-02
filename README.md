# Chord Trainer

피아노·기타 등 악기 연습을 위한 웹 앱. 일정 시간마다 랜덤 코드나 음계, 또는 자주 쓰이는 코드진행이 화면에 표시되고, 연주자는 표시된 내용을 보며 연습한다.

- 서버 불필요 — 정적 파일로만 동작
- 모바일(iOS / Android) 지원
- 한국어 / English 지원

**https://ffbc00.github.io/random-chords/**

iOS Safari에서 열고 **공유 → 홈 화면에 추가** 하면 앱처럼 사용할 수 있다.

기능과 음악 규칙은 [docs/guide.md](docs/guide.md)에 있다.

## 개발

Node.js 22.12 이상이 필요하다.

```
npm install
npm run dev      # 개발 서버. 같은 와이파이의 폰에서도 열 수 있다
npm test         # 테스트
npm run build    # 타입 검사 후 dist/ 에 빌드
```

`index.html`을 더블클릭해서 여는 방법은 지원하지 않는다.

| 폴더 | 내용 |
|---|---|
| `src/theory` | 코드, 음계, 조성, 음이름, 로마숫자 |
| `src/engine` | 출제 풀, 뽑기, 표기, 레벨 |
| `src/audio` | 메트로놈 클릭, iOS 소리 설정 |
| `src/storage` | 설정 저장 |
| `src/features/practice` | 연습 화면과 설정 패널 |
| `src/ui` · `src/i18n` · `src/styles` | 공통 화면 도구, 번역, 스타일 |
| `tests` | 이론과 뽑기 테스트 |

`theory`와 `engine`은 화면과 전역 설정을 읽지 않는다. 필요한 값은 인자로 받는다.

## 배포

`master`에 병합하면 GitHub Actions가 테스트하고 배포한다. 열려 있는 PR 중 가장 최근 것은 CI를 통과하면 `/preview/`에 함께 올라간다.

https://ffbc00.github.io/random-chords/preview/
