// 개발용 스위치. 시험판(index_test.html의 PT_JUMP4)이거나, 이 기기에서 개발자 모드를 열었을 때(settings.dev)만 개발 버튼이 보인다.
// 개발자 모드: 설정 창 제목을 3초 안에 7번 누르면 비밀번호 칸이 뜬다. 게임 파일에는 비밀번호가 아니라 되돌릴 수 없는 암호값만 있다
import { settings, saveSettings } from './audio.js';

// 앱은 기기 저장소를 다 읽은 뒤 설정을 다시 읽으므로, 그때그때 설정을 본다
export const DEV = { get cheats() { return !!window.PT_JUMP4 || !!settings.dev; } };

const SALT = '1aaf3ddf71eac99c6ada8027';
const HASH = '2d3217e1621c97ad5adb6a67bd9c7efc391cf1b76b19defee8a777e28b8e92fc';
let fails = 0, lockedUntil = 0;

export const devLockedMs = () => Math.max(0, lockedUntil - Date.now());

// 맞으면 true. 5번 틀리면 1분 동안 잠김('locked')
export async function unlockDev(pw) {
  if (devLockedMs()) return 'locked';
  let hex = '';
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + String(pw || '').trim()));
    hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) { return false; }
  if (hex !== HASH) {
    if (++fails >= 5) { fails = 0; lockedUntil = Date.now() + 60000; return 'locked'; }
    return false;
  }
  fails = 0; settings.dev = 1; saveSettings();
  return true;
}

export function lockDev() { settings.dev = 0; saveSettings(); }
