// 배경음악: 전부 직접 작곡한 곡 (외부 음원 없음). src/audio.js가 부드러운 악기 소리로 실시간 합성해 재생한다
// 한 마디 = 16칸(16분음표). 칸마다 음 이름(C5, Bb4, G#5), '-' 앞 음 늘이기, '.' 쉼표
// chords: 마디마다 화음 (베이스·아르페지오가 따라감). 'm'은 단조
// drums: 16칸 반복 무늬 (k 킥, s 스네어, h 하이햇, . 쉼)
// lead: 멜로디 악기 (piano | pluck 기타 | flute | bell), leadVol: 멜로디 크기 배수
// arp: 화음 펼치기 간격(칸), arpInst: 펼치기 악기 (bell | pluck), pad: 화음 깔개 크기(없으면 안 깖), drumVol: 드럼 크기(0이면 없음)
// bass: pump 통통 | long 길게

export const TRACKS = {
  // 타이틀: 밝은 메인 테마
  title: {
    bpm: 118, lead: 'piano', arp: 2, arpInst: 'bell', pad: 1, bass: 'pump', drumVol: 0.8, vol: 0.9,
    chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
    drums: 'k.h.s.h.k.h.s.hh',
    mel: [
      'E5 - G5 - C6 - B5 - A5 - G5 - E5 - G5 -',
      'D5 - G5 - B5 - - - A5 - G5 - D5 - - -',
      'C5 - E5 - A5 - G5 - E5 - C5 - E5 - A5 -',
      'A5 - - - G5 - F5 - E5 - - - D5 - - -',
      'E5 - G5 - C6 - E6 - D6 - C6 - B5 - C6 -',
      'D6 - - - B5 - G5 - A5 - B5 - - - G5 -',
      'A5 - C6 - A5 - F5 - G5 - A5 - C6 - - -',
      'B5 - - - D6 - - - G5 - - - - - . .',
    ],
  },
  // 영업: 경쾌한 중간 템포
  shop: {
    bpm: 112, lead: 'piano', arp: 2, arpInst: 'pluck', bass: 'pump', drumVol: 0.8, vol: 0.9,
    chords: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C'],
    drums: 'k.h.s.h.k.k.s.h.',
    mel: [
      'F5 . A5 . C6 - A5 . F5 . G5 . A5 - - .',
      'G5 . E5 . C5 - E5 . G5 . C6 . G5 - - .',
      'F5 . A5 . D6 - C6 . A5 . F5 . D5 - - .',
      'D5 . F5 . Bb5 - A5 . G5 . F5 . D5 - - .',
      'A5 . C6 . F6 - E6 . D6 . C6 . A5 - - .',
      'G5 . C6 . E6 - D6 . C6 . G5 . E5 - - .',
      'F5 . Bb5 . D6 - C6 . Bb5 . A5 . G5 - - .',
      'E5 - - . G5 - - . C6 - - - . . . .',
    ],
  },
  // 문전약국 사장실: 느긋하고 세련되게
  office: {
    bpm: 92, lead: 'flute', arp: 2, arpInst: 'pluck', pad: 1, bass: 'long', drumVol: 0.6, vol: 0.95,
    chords: ['F', 'Em', 'Dm', 'C', 'F', 'G', 'C', 'C'],
    drums: 'k...h...s...h.h.',
    mel: [
      'A5 - - . C6 - . A5 G5 - - . E5 - . .',
      'G5 - - . B5 - . G5 E5 - - . . . D5 -',
      'F5 - - . A5 - . F5 D5 - - . E5 - F5 -',
      'G5 - - - - - . . E5 - . G5 C6 - - .',
      'C6 - - . A5 - . C6 D6 - - . C6 - A5 -',
      'B5 - - . G5 - . B5 D6 - - . B5 - G5 -',
      'E5 - G5 - C6 - - . B5 - A5 - G5 - - .',
      'C6 - - - - - . . . . . . . . . .',
    ],
  },
  // 개인 시간: 산책하듯 가볍게
  life: {
    bpm: 100, lead: 'pluck', leadVol: 1.2, arp: 2, arpInst: 'bell', pad: 1, bass: 'long', drumVol: 0.6, vol: 1.1,
    chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'],
    drums: 'k...h.h.s...h.h.',
    mel: [
      'G5 - E5 - . . G5 - A5 - G5 - E5 - . .',
      'C5 - E5 - . . A5 - G5 - E5 - C5 - . .',
      'F5 - A5 - . . C6 - A5 - G5 - F5 - . .',
      'D5 - G5 - - - . . B5 - A5 - G5 - - .',
      'G5 - E5 - . . G5 - C6 - B5 - C6 - . .',
      'A5 - C6 - . . E6 - D6 - C6 - A5 - . .',
      'F5 - A5 - D6 - - - C6 - A5 - F5 - . .',
      'G5 - B5 - D6 - - - G5 - - - - - . .',
    ],
  },
  // 결혼식: 천천히, 벅차게
  wedding: {
    bpm: 78, lead: 'piano', arp: 2, arpInst: 'bell', pad: 1.4, bass: 'long', drumVol: 0.4, vol: 1,
    chords: ['C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'G', 'C', 'G', 'Am', 'F', 'C', 'G', 'C', 'C'],
    drums: '................',
    mel: [
      'E5 - - - G5 - - - C6 - - - B5 - A5 -',
      'B5 - - - G5 - - - D5 - - - G5 - - -',
      'C6 - - - E6 - - - D6 - C6 - A5 - - -',
      'B5 - - - G5 - - - E5 - - - - - . .',
      'A5 - - - C6 - - - F5 - - - A5 - - -',
      'G5 - - - E5 - - - C5 - - - E5 - - -',
      'F5 - - - A5 - - - D6 - - - C6 - A5 -',
      'B5 - - - - - D6 - G5 - - - - - . .',
      'E6 - - - D6 - C6 - G5 - - - C6 - - -',
      'D6 - - - B5 - G5 - D5 - - - B5 - - -',
      'C6 - - - A5 - - - E6 - - - C6 - - -',
      'A5 - - - C6 - - - F6 - - - E6 - D6 -',
      'E6 - - - C6 - - - G5 - - - E5 - - -',
      'D6 - - - B5 - - - G5 - - - B5 - - -',
      'C6 - - - - - - - - - - - . . . .',
      '. . . . G5 - - - C6 - - - - - . .',
    ],
  },
  // 피버 타임: 빠르고 급하게
  fever: {
    bpm: 152, lead: 'pluck', leadVol: 1.2, arp: 2, arpInst: 'pluck', bass: 'pump', drumVol: 1, vol: 0.9,
    chords: ['Am', 'F', 'G', 'E'],
    drums: 'k.h.s.h.k.h.s.hs',
    mel: [
      'A5 A5 . A5 C6 . A5 . E6 - D6 - C6 - B5 -',
      'A5 A5 . A5 C6 . A5 . F6 - E6 - D6 - C6 -',
      'G5 G5 . G5 B5 . G5 . D6 - C6 - B5 - A5 -',
      'G#5 - B5 - E6 - - - D6 - B5 - G#5 - E5 -',
    ],
  },
  // 무한 러시 맵 고르기: 출발 직전, 신발 끈을 묶는 듯 경쾌하고 두근두근하게
  ready: {
    bpm: 126, lead: 'pluck', leadVol: 1.1, arp: 2, arpInst: 'bell', pad: 0.6, bass: 'pump', drumVol: 0.85, vol: 0.9,
    chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'],
    drums: 'k.hhs.h.k.hhs.hs',
    mel: [
      'C5 . E5 . G5 - E5 . G5 . A5 - G5 - - -',
      'A5 . G5 . E5 - C5 . E5 . D5 - C5 - - -',
      'F5 . A5 . C6 - A5 . G5 . F5 - A5 - - -',
      'G5 . G5 A5 B5 - G5 . D5 . G5 - B5 - - -',
      'C6 - B5 . G5 . E5 . G5 - - . E5 . G5 .',
      'A5 - G5 . E5 . C5 . E5 - - . A4 . C5 .',
      'D5 . F5 . A5 - F5 . D5 . F5 . A5 - - -',
      'B5 . A5 . G5 . A5 . B5 - - - D6 - . .',
    ],
  },
  // 밤 준비 모드·결과: 잔잔하게
  night: {
    bpm: 78, lead: 'flute', arp: 2, arpInst: 'pluck', pad: 1.2, bass: 'long', drumVol: 0.4, vol: 0.85,
    chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'G'],
    drums: 'k.......h.......',
    mel: [
      'E5 - - - C5 - - - A4 - - - C5 - - -',
      'F5 - - - E5 - - - C5 - - - A4 - - -',
      'E5 - - - G5 - - - E5 - D5 - C5 - - -',
      'D5 - - - - - - - B4 - - - - - - -',
      'E5 - - - A5 - - - G5 - - - E5 - - -',
      'F5 - - - A5 - - - G5 - F5 - E5 - - -',
      'D5 - - - G5 - - - F5 - - - D5 - - -',
      'B4 - - - - - - - . . . . . . . .',
    ],
  },
  // 이야기: 코믹하고 가볍게
  story: {
    bpm: 108, lead: 'piano', arp: 0, bass: 'pump', drumVol: 0.6, vol: 0.8,
    chords: ['C', 'Am', 'Dm', 'G', 'C', 'Am', 'Dm', 'G'],
    drums: 'k...s...k.k.s...',
    mel: [
      'C5 . E5 . G5 . E5 . C5 . . . G4 . . .',
      'A4 . C5 . E5 . C5 . A4 . . . E4 . . .',
      'D5 . F5 . A5 . F5 . D5 . F5 . A5 . . .',
      'G5 . . . F5 . . . D5 . . . B4 . . .',
      'E5 . G5 . C6 . G5 . E5 . . . C5 . . .',
      'C5 . E5 . A5 . E5 . C5 . . . A4 . . .',
      'F5 . E5 . D5 . F5 . A5 . G5 . F5 . . .',
      'D5 . . . B4 . . . G4 - - - . . . .',
    ],
  },
  // 히로인 에피소드: 달콤하게
  love: {
    bpm: 86, lead: 'piano', arp: 2, arpInst: 'bell', pad: 1.3, bass: 'long', drumVol: 0.4, vol: 0.9,
    chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C'],
    drums: 'k.......s.......',
    mel: [
      'A5 - - - C6 - - - A5 - G5 - F5 - - -',
      'F5 - - - A5 - - - D6 - - - C6 - - -',
      'D6 - - - C6 - Bb5 - A5 - - - G5 - - -',
      'G5 - - - A5 - Bb5 - C6 - - - - - - -',
      'A5 - - - C6 - - - F6 - - - E6 - D6 -',
      'C6 - - - E6 - - - A5 - - - C6 - - -',
      'D6 - - - C6 - Bb5 - A5 - - - G5 - A5 -',
      'F5 - - - - - - - . . . . . . . .',
    ],
  },
  // 슬픈 장면(주식 폭락): 느리고 처지게
  sad: {
    bpm: 64, lead: 'piano', arp: 4, arpInst: 'pluck', pad: 1.4, bass: 'long', drumVol: 0, vol: 1.05,
    chords: ['Am', 'Em', 'F', 'E', 'Am', 'Dm', 'E', 'Am'],
    drums: '................',
    mel: [
      'E5 - - - - - - - C5 - - - - - - -',
      'B4 - - - - - - - G4 - - - - - - -',
      'A4 - - - C5 - - - B4 - - - A4 - - -',
      'G#4 - - - - - - - - - - - - - - -',
      'A4 - - - C5 - - - E5 - - - D5 - - -',
      'F5 - - - E5 - - - D5 - - - C5 - - -',
      'B4 - - - G#4 - - - B4 - - - D5 - - -',
      'C5 - - - B4 - - - A4 - - - - - - -',
    ],
  },
};
