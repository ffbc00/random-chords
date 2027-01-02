export type Lang = 'en' | 'ko';

export const I18N = {
  en: {
    appTitle:'Chord Trainer', tabChords:'Chords', tabScales:'Scales', tabProg:'Progressions',
    level:'Level', levelHint:'Sets everything at once. Adjust freely afterwards.',
    selectBy:'Chord Selection', byType:'By Chord Type', byFunction:'By Chord Function',
    skip:'Skip', back:'Back', start:'Start', pause:'Pause', resume:'Resume',
    showNext:'Preview Next', nextUp:'Next',
    ready:'Ready', paused:'Paused',
    nextChord:'Next chord in', nextScale:'Next scale in',
    settings:'Settings', language:'Language',
    interval:'Interval', custom:'Custom:', set:'Set', secPlaceholder:'sec',
    notation:'Notation', sharps:'♯ Sharps', flats:'♭ Flats',
    rootNotes:'Root Notes', all:'All', none:'None',
    chordTypes:'Chord Types', scaleTypes:'Scale Types', showNotes:'Show Notes',
    key:'Key', major:'Major', minor:'Minor',
    voicing:'Voicing',
    showDegrees:'Show Degrees', doubleAcc:'Double Accidentals',
    tensionProb:'Tension Chance', maxTensions:'Max Tensions', noCap:'No cap',
    timing:'Timing', bySeconds:'Seconds', byMetronome:'Metronome',
    chordSymbols:'Chord Symbols', symStd:'Standard', symJazz:'Jazz',
    tempo:'Tempo', beatsPerBar:'Beats per Bar', clickSound:'Click',
    silentPlay:'Play in Silent Mode',
    silentPlayHint:'On: heard with the ring switch muted, but other music pauses. Off: mixes with other music.',
    tensionsAxis:'Tensions', addedAxis:'Added',
    funcBasic:'Function', funcFull:'Extended',
    progression:'Progression', startKey:'Starting Key',
    keyMove:'Key Change', moveSame:'Stay', moveFourths:'Up a 4th', moveSemitone:'Up a Semitone', moveRandom:'Random',
    rounds:'Rounds per Key', hideNames:'Hide Chord Names',
    hideNamesHint:'Only the numerals show while playing. Pause to check the chords.',
    triads:'Triads', sevenths:'7ths',
    chordFunctions:'Chord Functions', showFunction:'Show Function',
    on:'On', off:'Off',
    display:'Display', asPair:'As Pair', separate:'Separate', scaleRow:'Scale',
    keyBadge: (note: string, q: string) => `Key: ${note} ${q === 'major' ? 'major' : 'minor'}`,
    nextKey: (note: string) => ` → ${note}`,
    progMsg: (name: string, bars: number) => `${name} · ${bars} bars`,
    poolMsg: (n: number, isScale: boolean) => {
      const u = isScale ? 'scale' : 'chord';
      return n === 0
        ? `⚠ No ${u}s in pool — adjust filters`
        : `${n} ${u}${n !== 1 ? 's' : ''} in active pool`;
    },
  },
  ko: {
    appTitle:'코드 트레이너', tabChords:'코드', tabScales:'스케일', tabProg:'진행',
    level:'레벨', levelHint:'한 번에 설정을 맞춥니다. 이후 자유롭게 바꾸세요.',
    selectBy:'코드 선택 방식', byType:'코드 유형별', byFunction:'코드 기능별',
    skip:'건너뛰기', back:'이전', start:'시작', pause:'일시정지', resume:'계속',
    showNext:'다음 미리보기', nextUp:'다음',
    ready:'준비', paused:'멈춤',
    nextChord:'다음 코드까지', nextScale:'다음 스케일까지',
    settings:'설정', language:'언어',
    interval:'전환 간격', custom:'직접 입력:', set:'적용', secPlaceholder:'초',
    notation:'표기법', sharps:'♯ 샤프', flats:'♭ 플랫',
    rootNotes:'근음', all:'전체', none:'해제',
    chordTypes:'코드 종류', scaleTypes:'스케일 종류', showNotes:'구성음 표시',
    key:'조성', major:'장조', minor:'단조',
    voicing:'보이싱',
    showDegrees:'도수 표시', doubleAcc:'겹임시표 허용',
    tensionProb:'텐션 확률', maxTensions:'최대 개수', noCap:'제한 없음',
    timing:'진행 기준', bySeconds:'초 단위', byMetronome:'메트로놈',
    chordSymbols:'코드 기호', symStd:'표준', symJazz:'재즈',
    tempo:'템포', beatsPerBar:'박자', clickSound:'클릭음',
    silentPlay:'무음 모드에서도 재생',
    silentPlayHint:'켜면 진동 모드에서도 들리지만 다른 앱의 음악이 멈춥니다. 끄면 다른 음악과 함께 들립니다.',
    tensionsAxis:'텐션', addedAxis:'부가음',
    funcBasic:'기본 기능', funcFull:'확장 표기',
    progression:'코드진행', startKey:'시작 조',
    keyMove:'조 바꾸기', moveSame:'그대로', moveFourths:'4도 위', moveSemitone:'반음 위', moveRandom:'무작위',
    rounds:'한 조에서 반복', hideNames:'코드 이름 숨기기',
    hideNamesHint:'연주하는 동안 로마숫자만 보입니다. 일시정지하면 코드 이름을 확인할 수 있습니다.',
    triads:'3화음', sevenths:'7화음',
    chordFunctions:'기능별 코드', showFunction:'기능 표기',
    on:'켬', off:'끔',
    display:'표시 방식', asPair:'묶어서', separate:'따로', scaleRow:'음계',
    keyBadge: (note: string, q: string) => `조성: ${note} ${q === 'major' ? '장조' : '단조'}`,
    nextKey: (note: string) => ` → ${note}`,
    progMsg: (name: string, bars: number) => `${name} · ${bars}마디`,
    poolMsg: (n: number, isScale: boolean) => {
      const u = isScale ? '스케일' : '코드';
      return n === 0
        ? `⚠ 풀이 비어 있습니다 — 설정을 조정하세요`
        : `현재 풀: ${u} ${n}개`;
    },
  },
};

type Strings = typeof I18N['en'];
/** Keys whose value is plain text, as `data-i18n` attributes name them. */
export type TextKey = { [K in keyof Strings]: Strings[K] extends string ? K : never }[keyof Strings];
