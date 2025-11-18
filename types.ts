export type TetrominoType = 0 | 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

export interface ITetromino {
  shape: TetrominoType[][];
  color: string;
}

export type BoardCell = [TetrominoType, string]; // [type, state ('clear' | 'merged')]
export type Board = BoardCell[][];

export interface Player {
  pos: { x: number; y: number };
  tetromino: TetrominoType[][];
  collided: boolean;
}

export enum GameStatus {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAMEOVER = 'GAMEOVER',
}