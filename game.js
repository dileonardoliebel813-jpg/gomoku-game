// 游戏配置常量
const BOARD_SIZE = 15;
const CELL_SIZE = 30;
const BOARD_PADDING = 15;
const WINNING_COUNT = 5;

// 棋子类型
const PIECE_TYPE = {
  EMPTY: 0,
  BLACK: 1,
  WHITE: 2
};

// 游戏状态
const GAME_STATE = {
  PLAYING: 'playing',
  BLACK_WIN: 'blackWin',
  WHITE_WIN: 'whiteWin',
  DRAW: 'draw'
};

class GomokuGame {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.context = this.canvas.getContext('2d');
    this.boardState = this.initializeBoardState();
    this.moveHistory = [];
    this.currentPlayer = PIECE_TYPE.BLACK;
    this.gameStatus = GAME_STATE.PLAYING;

    this.setupEventListeners();
    this.drawBoard();
  }

  initializeBoardState() {
    return Array(BOARD_SIZE).fill(null).map(() =>
      Array(BOARD_SIZE).fill(PIECE_TYPE.EMPTY)
    );
  }

  setupEventListeners() {
    this.canvas.addEventListener('click', (event) => this.handleCanvasClick(event));
  }

  handleCanvasClick(event) {
    if (this.gameStatus !== GAME_STATE.PLAYING) return;

    const { offsetX, offsetY } = event;
    const { rowIndex, columnIndex } = this.getGridPosition(offsetX, offsetY);

    if (this.isValidPosition(rowIndex, columnIndex)) {
      this.placePiece(rowIndex, columnIndex);
    }
  }

  getGridPosition(pixelX, pixelY) {
    const adjustedX = pixelX - BOARD_PADDING;
    const adjustedY = pixelY - BOARD_PADDING;

    const columnIndex = Math.round(adjustedX / CELL_SIZE);
    const rowIndex = Math.round(adjustedY / CELL_SIZE);

    return { rowIndex, columnIndex };
  }

  isValidPosition(rowIndex, columnIndex) {
    return (
      rowIndex >= 0 && rowIndex < BOARD_SIZE &&
      columnIndex >= 0 && columnIndex < BOARD_SIZE &&
      this.boardState[rowIndex][columnIndex] === PIECE_TYPE.EMPTY
    );
  }

  placePiece(rowIndex, columnIndex) {
    this.boardState[rowIndex][columnIndex] = this.currentPlayer;
    this.moveHistory.push({ rowIndex, columnIndex, player: this.currentPlayer });

    const hasWon = this.checkWinCondition(rowIndex, columnIndex, this.currentPlayer);

    if (hasWon) {
      this.gameStatus = this.currentPlayer === PIECE_TYPE.BLACK
        ? GAME_STATE.BLACK_WIN
        : GAME_STATE.WHITE_WIN;
      this.updateGameStatus();
    } else if (this.moveHistory.length === BOARD_SIZE * BOARD_SIZE) {
      this.gameStatus = GAME_STATE.DRAW;
      this.updateGameStatus();
    } else {
      this.switchPlayer();
    }

    this.drawBoard();
  }

  checkWinCondition(rowIndex, columnIndex, playerType) {
    const directions = [
      { rowDelta: 0, columnDelta: 1 },   // 水平
      { rowDelta: 1, columnDelta: 0 },   // 竖直
      { rowDelta: 1, columnDelta: 1 },   // 对角线 \
      { rowDelta: 1, columnDelta: -1 }   // 对角线 /
    ];

    for (const { rowDelta, columnDelta } of directions) {
      const consecutiveCount = this.countConsecutivePieces(
        rowIndex,
        columnIndex,
        rowDelta,
        columnDelta,
        playerType
      );

      if (consecutiveCount >= WINNING_COUNT) {
        return true;
      }
    }

    return false;
  }

  countConsecutivePieces(rowIndex, columnIndex, rowDelta, columnDelta, playerType) {
    let count = 1;

    // 正方向计数
    let currentRow = rowIndex + rowDelta;
    let currentColumn = columnIndex + columnDelta;
    while (
      currentRow >= 0 && currentRow < BOARD_SIZE &&
      currentColumn >= 0 && currentColumn < BOARD_SIZE &&
      this.boardState[currentRow][currentColumn] === playerType
    ) {
      count++;
      currentRow += rowDelta;
      currentColumn += columnDelta;
    }

    // 反方向计数
    currentRow = rowIndex - rowDelta;
    currentColumn = columnIndex - columnDelta;
    while (
      currentRow >= 0 && currentRow < BOARD_SIZE &&
      currentColumn >= 0 && currentColumn < BOARD_SIZE &&
      this.boardState[currentRow][currentColumn] === playerType
    ) {
      count++;
      currentRow -= rowDelta;
      currentColumn -= columnDelta;
    }

    return count;
  }

  switchPlayer() {
    this.currentPlayer = this.currentPlayer === PIECE_TYPE.BLACK
      ? PIECE_TYPE.WHITE
      : PIECE_TYPE.BLACK;
    this.updateCurrentPlayerDisplay();
  }

  updateCurrentPlayerDisplay() {
    const playerNameElement = document.getElementById('currentPlayer');
    playerNameElement.textContent = this.currentPlayer === PIECE_TYPE.BLACK ? '黑子' : '白子';
  }

  updateGameStatus() {
    const statusElement = document.getElementById('gameStatus');

    if (this.gameStatus === GAME_STATE.BLACK_WIN) {
      statusElement.textContent = '黑子获胜！';
    } else if (this.gameStatus === GAME_STATE.WHITE_WIN) {
      statusElement.textContent = '白子获胜！';
    } else if (this.gameStatus === GAME_STATE.DRAW) {
      statusElement.textContent = '平局！';
    }
  }

  drawBoard() {
    this.context.fillStyle = '#DEB887';
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.drawGridLines();
    this.drawPieces();
  }

  drawGridLines() {
    this.context.strokeStyle = '#000';
    this.context.lineWidth = 1;

    for (let index = 0; index < BOARD_SIZE; index++) {
      const position = BOARD_PADDING + index * CELL_SIZE;

      // 竖线
      this.context.beginPath();
      this.context.moveTo(position, BOARD_PADDING);
      this.context.lineTo(position, BOARD_PADDING + (BOARD_SIZE - 1) * CELL_SIZE);
      this.context.stroke();

      // 横线
      this.context.beginPath();
      this.context.moveTo(BOARD_PADDING, position);
      this.context.lineTo(BOARD_PADDING + (BOARD_SIZE - 1) * CELL_SIZE, position);
      this.context.stroke();
    }
  }

  drawPieces() {
    for (let rowIndex = 0; rowIndex < BOARD_SIZE; rowIndex++) {
      for (let columnIndex = 0; columnIndex < BOARD_SIZE; columnIndex++) {
        const pieceType = this.boardState[rowIndex][columnIndex];

        if (pieceType !== PIECE_TYPE.EMPTY) {
          this.drawPiece(rowIndex, columnIndex, pieceType);
        }
      }
    }
  }

  drawPiece(rowIndex, columnIndex, pieceType) {
    const centerX = BOARD_PADDING + columnIndex * CELL_SIZE;
    const centerY = BOARD_PADDING + rowIndex * CELL_SIZE;
    const radius = CELL_SIZE / 2 - 2;

    this.context.beginPath();
    this.context.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    this.context.fillStyle = pieceType === PIECE_TYPE.BLACK ? '#000' : '#FFF';
    this.context.fill();
    this.context.strokeStyle = '#000';
    this.context.lineWidth = 1;
    this.context.stroke();
  }

  resetGame() {
    this.boardState = this.initializeBoardState();
    this.moveHistory = [];
    this.currentPlayer = PIECE_TYPE.BLACK;
    this.gameStatus = GAME_STATE.PLAYING;
    this.updateCurrentPlayerDisplay();

    const statusElement = document.getElementById('gameStatus');
    statusElement.textContent = '游戏进行中...';

    this.drawBoard();
  }

  undoLastMove() {
    if (this.moveHistory.length === 0) return;

    const lastMove = this.moveHistory.pop();
    this.boardState[lastMove.rowIndex][lastMove.columnIndex] = PIECE_TYPE.EMPTY;
    this.currentPlayer = lastMove.player;
    this.gameStatus = GAME_STATE.PLAYING;

    this.updateCurrentPlayerDisplay();
    const statusElement = document.getElementById('gameStatus');
    statusElement.textContent = '游戏进行中...';

    this.drawBoard();
  }
}

// 初始化游戏
const gameBoardCanvas = document.getElementById('gameBoard');
const gomokuGameInstance = new GomokuGame(gameBoardCanvas);

// 绑定按钮事件
document.getElementById('resetButton').addEventListener('click', () => {
  gomokuGameInstance.resetGame();
});

document.getElementById('undoButton').addEventListener('click', () => {
  gomokuGameInstance.undoLastMove();
});
