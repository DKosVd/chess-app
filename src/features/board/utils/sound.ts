import type { PositionMove } from './chess-utils';




export type BoardSound = 'move' | 'capture' | 'win' | 'loss';


const BOARD_SOUND_SOURCES: Record<BoardSound, string> = {
  move: '/sounds/move.aac',
  capture: '/sounds/capture.aac',
  win: '/sounds/victory.m4a',
  loss: '/sounds/defeat.m4a',
};


export const BOARD_SOUND_VOLUME = 0.6;


const PLAYERS_PER_SOUND = 2;


export function soundForMove(move: PositionMove | null): BoardSound | null {
  if (!move) return null;
  if (move.direction === 'back') return 'move';
  return move.captured ? 'capture' : 'move';
}


interface SoundVoice {
  players: HTMLAudioElement[];
  next: number;
}

const voices = new Map<BoardSound, SoundVoice>();


function mediaAvailable(): boolean {
  return typeof Audio !== 'undefined';
}


function voicesFor(kind: BoardSound): SoundVoice | null {
  const cached = voices.get(kind);
  if (cached) return cached;
  if (!mediaAvailable()) return null;
  try {
    const players = Array.from({ length: PLAYERS_PER_SOUND }, () => {
      const player = new Audio(BOARD_SOUND_SOURCES[kind]);
      player.preload = 'auto';
      player.volume = BOARD_SOUND_VOLUME;
      return player;
    });
    const created: SoundVoice = { players, next: 0 };
    voices.set(kind, created);
    return created;
  } catch {
    
    return null;
  }
}


function takePlayer(kind: BoardSound): HTMLAudioElement | null {
  const voice = voicesFor(kind);
  if (!voice) return null;
  const free = voice.players.find((player) => player.ended || player.paused);
  if (free) return free;
  
  const player = voice.players[voice.next % voice.players.length];
  voice.next = (voice.next + 1) % voice.players.length;
  return player;
}


export function playBoardSound(kind: BoardSound): void {
  const player = takePlayer(kind);
  if (!player) return;
  
  
  
  player.muted = false;
  
  
  try {
    player.currentTime = 0;
  } catch {
    
  }
  try {
    void player.play().catch(() => undefined);
  } catch {
    
  }
}

let primed = false;


export function primeBoardSounds(): boolean {
  if (primed) return true;
  if (!mediaAvailable()) return false;
  let ready = false;
  for (const kind of Object.keys(BOARD_SOUND_SOURCES) as BoardSound[]) {
    const voice = voicesFor(kind);
    for (const player of voice?.players ?? []) {
      try {
        player.muted = true;
        ready = true;
        void player
          .play()
          .then(() => {
            player.pause();
            player.currentTime = 0;
          })
          .catch(() => {
            
            
            primed = false;
          })
          .finally(() => {
            player.muted = false;
          });
      } catch {
        
      }
    }
  }
  
  primed = ready;
  return ready;
}


export function resetBoardSounds(): void {
  voices.clear();
  primed = false;
}
