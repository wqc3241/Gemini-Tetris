import { useState, useEffect, useCallback } from 'react';
import { createStage, checkCollision, randomTetromino } from '../utils';
import { Board, Player, TetrominoType, GameStatus } from '../types';
import { STAGE_WIDTH, ROW_POINTS, TETROMINOS } from '../constants';
import { useInterval } from './useInterval';

export const useGameLogic = () => {
  const [dropTime, setDropTime] = useState<number | null>(null);
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.MENU);
  const [score, setScore] = useState(0);
  const [rows, setRows] = useState(0);
  const [level, setLevel] = useState(1);
  const [stage, setStage] = useState<Board>(createStage());
  
  const [player, setPlayer] = useState<Player>({
    pos: { x: 0, y: 0 },
    tetromino: TETROMINOS[0].shape,
    collided: false,
  });

  const calcDropTime = (lvl: number) => Math.max(100, 1000 - (lvl - 1) * 100);

  const movePlayer = (dir: number) => {
    if (!checkCollision(player, stage, { x: dir, y: 0 })) {
      updatePlayerPos({ x: dir, y: 0, collided: false });
    }
  };

  const startGame = (selectedLevel: number) => {
    setStage(createStage());
    setDropTime(calcDropTime(selectedLevel));
    resetPlayer();
    setScore(0);
    setRows(0);
    setLevel(selectedLevel);
    setGameStatus(GameStatus.PLAYING);
  };

  const updatePlayerPos = ({ x, y, collided }: { x: number; y: number; collided: boolean }) => {
    setPlayer((prev) => ({
      ...prev,
      pos: { x: (prev.pos.x += x), y: (prev.pos.y += y) },
      collided,
    }));
  };

  const resetPlayer = useCallback(() => {
    setPlayer({
      pos: { x: STAGE_WIDTH / 2 - 2, y: 0 },
      tetromino: randomTetromino().shape,
      collided: false,
    });
  }, []);

  const drop = () => {
    // Increase level when player has cleared 10 rows
    if (rows > (level + 1) * 10) {
      setLevel((prev) => prev + 1);
      // Also increase speed
      setDropTime(1000 / (level + 1) + 200);
    }

    if (!checkCollision(player, stage, { x: 0, y: 1 })) {
      updatePlayerPos({ x: 0, y: 1, collided: false });
    } else {
      // Game Over
      if (player.pos.y < 1) {
        setGameStatus(GameStatus.GAMEOVER);
        setDropTime(null);
      }
      updatePlayerPos({ x: 0, y: 0, collided: true });
    }
  };

  const keyUp = ({ keyCode }: { keyCode: number }) => {
    if (!gameStatus) return;
    // Activate auto drop when user releases down arrow
    if (keyCode === 40) {
      setDropTime(calcDropTime(level));
    }
  };

  const dropPlayer = () => {
    setDropTime(null); // Stop auto drop when forcing drop
    drop();
  };

  // Rotation logic
  const rotate = (matrix: (TetrominoType | 0)[][], dir: number) => {
    // Transpose rows to cols
    const rotatedTetro = matrix.map((_, index) =>
      matrix.map((col) => col[index])
    );
    // Reverse each row to get a rotated matrix
    if (dir > 0) return rotatedTetro.map((row) => row.reverse());
    return rotatedTetro.reverse();
  };

  const playerRotate = (stage: Board, dir: number) => {
    const clonedPlayer = JSON.parse(JSON.stringify(player));
    clonedPlayer.tetromino = rotate(clonedPlayer.tetromino, dir);

    const pos = clonedPlayer.pos.x;
    let offset = 1;
    while (checkCollision(clonedPlayer, stage, { x: 0, y: 0 })) {
      clonedPlayer.pos.x += offset;
      offset = -(offset + (offset > 0 ? 1 : -1));
      if (offset > clonedPlayer.tetromino[0].length) {
        rotate(clonedPlayer.tetromino, -dir);
        clonedPlayer.pos.x = pos;
        return;
      }
    }
    setPlayer(clonedPlayer);
  };

  // Effect to handle stage updates (clearing lines, merging pieces)
  useEffect(() => {
    const sweepRows = (newStage: Board) => {
      let cleared = 0;
      const sweptStage = newStage.reduce((ack, row) => {
        if (row.findIndex((cell) => cell[0] === 0) === -1) {
            cleared += 1;
            ack.unshift(new Array(newStage[0].length).fill([0, 'clear']));
            return ack;
        }
        ack.push(row);
        return ack;
      }, [] as Board);
      
      if (cleared > 0) {
          setRows(prev => prev + cleared);
          setScore(prev => prev + ROW_POINTS[cleared] * level);
      }
      return sweptStage;
    };

    const updateStage = (prevStage: Board) => {
      // 1. Flush the stage from the previous render
      const newStage = prevStage.map(
        (row) =>
          row.map((cell) => (cell[1] === 'clear' ? [0, 'clear'] : cell)) as any
      );

      // 2. Draw the tetromino
      player.tetromino.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            if (
              newStage[y + player.pos.y] &&
              newStage[y + player.pos.y][x + player.pos.x]
            ) {
              newStage[y + player.pos.y][x + player.pos.x] = [
                value,
                `${player.collided ? 'merged' : 'clear'}`,
              ];
            }
          }
        });
      });

      // 3. Check if collided
      if (player.collided) {
        resetPlayer();
        return sweepRows(newStage);
      }

      return newStage;
    };

    setStage((prev) => updateStage(prev));
  }, [player, resetPlayer, level]); // Dependencies

  useInterval(() => {
    if (gameStatus === GameStatus.PLAYING) {
        drop();
    }
  }, dropTime);

  return {
    stage,
    player,
    gameStatus,
    score,
    level,
    rows,
    setGameStatus,
    startGame,
    movePlayer,
    dropPlayer,
    playerRotate,
    setDropTime,
    calcDropTime
  };
};
