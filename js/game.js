// 遊戲核心邏輯模塊

/**
 * 難度配置
 */
const DIFFICULTY_CONFIG = {
    easy: {
        baseInterval: 1200,      // 基礎下落間隔
        minInterval: 300,        // 最小間隔
        intervalDecrease: 80,    // 每級減少
        scoreMultiplier: 1,      // 分數倍率
        name: '簡單'
    },
    normal: {
        baseInterval: 1000,
        minInterval: 100,
        intervalDecrease: 100,
        scoreMultiplier: 1,
        name: '普通'
    },
    hard: {
        baseInterval: 700,
        minInterval: 50,
        intervalDecrease: 80,
        scoreMultiplier: 1.5,    // 困難模式分數加成
        name: '困難'
    }
};

/**
 * 遊戲類 - 管理遊戲狀態和邏輯
 */
class Game {
    constructor(canvas, nextCanvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.nextCanvas = nextCanvas;
        this.nextCtx = nextCanvas.getContext('2d');
        
        // 遊戲配置
        this.cols = 10;
        this.rows = 20;
        this.blockSize = 30;
        
        // 初始化棋盤
        this.board = new Board(this.cols, this.rows);
        
        // 遊戲狀態
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        
        // 難度和模式
        this.difficulty = 'normal';
        this.gameMode = 'classic';  // 'classic' 或 'timed'
        this.timeLimit = 180;       // 時限（秒）
        this.timeRemaining = 0;
        this.timerInterval = null;
        this.gameStartTime = 0;
        this.gameDuration = 0;
        
        // 時間控制
        this.dropInterval = 1000;
        this.lastDropTime = 0;
        
        // 綁定方法
        this.update = this.update.bind(this);
        this.draw = this.draw.bind(this);
    }

    /**
     * 設置難度
     */
    setDifficulty(difficulty) {
        this.difficulty = difficulty || 'normal';
    }

    /**
     * 設置遊戲模式
     */
    setGameMode(mode, timeLimit = 180) {
        this.gameMode = mode || 'classic';
        this.timeLimit = timeLimit;
    }

    /**
     * 初始化/重置遊戲
     */
    init() {
        this.board.clear();
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        
        // 根據難度設置初始速度
        const config = DIFFICULTY_CONFIG[this.difficulty];
        this.dropInterval = config.baseInterval;
        
        // 時限模式初始化計時器
        if (this.gameMode === 'timed') {
            this.timeRemaining = this.timeLimit;
            this.startTimer();
        }
        
        this.gameStartTime = Date.now();
        this.gameDuration = 0;
        
        // 初始化音效（需要用戶交互）
        if (typeof audioManager !== 'undefined') {
            audioManager.init();
        }
        
        this.nextPiece = createPiece();
        this.spawnPiece();
        
        this.updateUI();
    }

    /**
     * 啟動計時器（時限模式）
     */
    startTimer() {
        this.stopTimer();
        
        this.timerInterval = setInterval(() => {
            if (!this.paused && !this.gameOver) {
                this.timeRemaining--;
                this.updateTimerDisplay();
                
                if (this.timeRemaining <= 0) {
                    this.endTimedGame();
                }
            }
        }, 1000);
    }

    /**
     * 停止計時器
     */
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    /**
     * 更新計時器顯示
     */
    updateTimerDisplay() {
        const timerEl = document.getElementById('timer');
        if (timerEl) {
            const minutes = Math.floor(this.timeRemaining / 60);
            const seconds = this.timeRemaining % 60;
            timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            // 時間緊迫時變色
            if (this.timeRemaining <= 30) {
                timerEl.style.color = '#ff4444';
            } else {
                timerEl.style.color = '#00ff88';
            }
        }
    }

    /**
     * 時限模式遊戲結束
     */
    endTimedGame() {
        this.gameOver = true;
        this.stopTimer();
        this.gameDuration = this.timeLimit;
        
        // 顯示時間到
        const titleEl = document.getElementById('gameOverTitle');
        if (titleEl) {
            titleEl.textContent = '時間到！';
        }
        
        this.showGameOver();
    }

    /**
     * 生成新方塊
     */
    spawnPiece() {
        this.currentPiece = this.nextPiece;
        this.nextPiece = createPiece();
        
        // 設置初始位置（頂部居中）
        const shape = this.currentPiece.shape;
        this.currentPiece.x = Math.floor((this.cols - shape[0].length) / 2);
        this.currentPiece.y = 0;
        
        // 檢查是否可以放置（遊戲結束檢測）
        if (!this.board.canPlace(this.currentPiece, 0, 0)) {
            this.gameOver = true;
            this.stopTimer();
        }
        
        this.drawNextPiece();
    }

    /**
     * 遊戲主循環更新
     */
    update(time = 0) {
        if (this.gameOver || this.paused) {
            return;
        }
        
        // 自動下落
        if (time - this.lastDropTime > this.dropInterval) {
            this.moveDown();
            this.lastDropTime = time;
        }
    }

    /**
     * 渲染遊戲畫面
     */
    draw() {
        // 根據主題設置背景色
        const isLightTheme = document.body.classList.contains('light-theme');
        this.ctx.fillStyle = isLightTheme ? '#ffffff' : '#0f0f1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 繪製網格線
        this.drawGrid(isLightTheme);
        
        // 繪製已放置的方塊
        this.drawBoard();
        
        // 繪製當前方塊
        if (this.currentPiece) {
            this.drawPiece(this.currentPiece);
            this.drawGhostPiece();
        }
    }

    /**
     * 繪製網格線
     */
    drawGrid(isLightTheme = false) {
        this.ctx.strokeStyle = isLightTheme ? '#e0e0e0' : '#1a1a2e';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.cols; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.blockSize, 0);
            this.ctx.lineTo(x * this.blockSize, this.rows * this.blockSize);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.rows; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.blockSize);
            this.ctx.lineTo(this.cols * this.blockSize, y * this.blockSize);
            this.ctx.stroke();
        }
    }

    /**
     * 繪製棋盤上的方塊
     */
    drawBoard() {
        for (let y = 0; y < this.rows; y++) {
            for (let x = 0; x < this.cols; x++) {
                if (this.board.grid[y][x]) {
                    this.drawBlock(x, y, getPieceColor(this.board.grid[y][x]));
                }
            }
        }
    }

    /**
     * 繪製方塊
     */
    drawPiece(piece) {
        const shape = piece.shape;
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    this.drawBlock(piece.x + x, piece.y + y, getPieceColor(piece.color));
                }
            }
        }
    }

    /**
     * 繪製幻影方塊
     */
    drawGhostPiece() {
        if (!this.currentPiece) return;
        
        const ghost = {
            ...this.currentPiece,
            shape: copyMatrix(this.currentPiece.shape)
        };
        
        while (this.board.canPlace(ghost, 0, 1)) {
            ghost.y++;
        }
        
        const shape = ghost.shape;
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    this.drawBlock(ghost.x + x, ghost.y + y, COLORS.ghost, true);
                }
            }
        }
    }

    /**
     * 繪製下一個方塊預覽
     */
    drawNextPiece() {
        const isLightTheme = document.body.classList.contains('light-theme');
        this.nextCtx.fillStyle = isLightTheme ? '#ffffff' : '#0f0f1a';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (!this.nextPiece) return;
        
        const shape = this.nextPiece.shape;
        const blockSize = 20;
        
        const offsetX = (this.nextCanvas.width - shape[0].length * blockSize) / 2;
        const offsetY = (this.nextCanvas.height - shape.length * blockSize) / 2;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    this.drawBlockInContext(
                        this.nextCtx,
                        offsetX + x * blockSize,
                        offsetY + y * blockSize,
                        blockSize,
                        getPieceColor(this.nextPiece.color)
                    );
                }
            }
        }
    }

    /**
     * 繪製單個方塊（主畫布）
     */
    drawBlock(x, y, color, isGhost = false) {
        this.drawBlockInContext(
            this.ctx,
            x * this.blockSize,
            y * this.blockSize,
            this.blockSize,
            color,
            isGhost
        );
    }

    /**
     * 繪製單個方塊（指定上下文）
     */
    drawBlockInContext(ctx, x, y, size, color, isGhost = false) {
        if (isGhost) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
        } else {
            ctx.fillStyle = color;
            ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.fillRect(x + 1, y + 1, size - 2, 3);
            ctx.fillRect(x + 1, y + 1, 3, size - 2);
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(x + size - 4, y + 1, 3, size - 2);
            ctx.fillRect(x + 1, y + size - 4, size - 2, 3);
        }
    }

    /**
     * 移動方塊
     */
    move(dirX, dirY) {
        if (!this.currentPiece || this.gameOver || this.paused) return false;
        
        if (this.board.canPlace(this.currentPiece, dirX, dirY)) {
            this.currentPiece.x += dirX;
            this.currentPiece.y += dirY;
            return true;
        }
        return false;
    }

    /**
     * 向左移動
     */
    moveLeft() {
        if (this.move(-1, 0)) {
            if (typeof audioManager !== 'undefined') audioManager.play('move');
        }
    }

    /**
     * 向右移動
     */
    moveRight() {
        if (this.move(1, 0)) {
            if (typeof audioManager !== 'undefined') audioManager.play('move');
        }
    }

    /**
     * 向下移動
     */
    moveDown() {
        if (!this.move(0, 1)) {
            this.lockPiece();
        }
    }

    /**
     * 旋轉方塊
     */
    rotate() {
        if (!this.currentPiece || this.gameOver || this.paused) return;
        
        const originalShape = this.currentPiece.shape;
        this.currentPiece.shape = rotateMatrix(this.currentPiece.shape);
        
        if (!this.board.canPlace(this.currentPiece, 0, 0)) {
            if (this.board.canPlace(this.currentPiece, -1, 0)) {
                this.currentPiece.x -= 1;
            } else if (this.board.canPlace(this.currentPiece, 1, 0)) {
                this.currentPiece.x += 1;
            } else if (this.board.canPlace(this.currentPiece, -2, 0)) {
                this.currentPiece.x -= 2;
            } else if (this.board.canPlace(this.currentPiece, 2, 0)) {
                this.currentPiece.x += 2;
            } else {
                this.currentPiece.shape = originalShape;
            }
        }
        
        // 播放旋轉音效
        if (typeof audioManager !== 'undefined') audioManager.play('rotate');
    }

    /**
     * 硬降
     */
    hardDrop() {
        if (!this.currentPiece || this.gameOver || this.paused) return;
        
        let dropDistance = 0;
        while (this.move(0, 1)) {
            dropDistance++;
        }
        
        this.score += dropDistance * 2;
        this.updateUI();
        
        // 播放掉落音效
        if (typeof audioManager !== 'undefined') audioManager.play('drop');
        this.lockPiece();
    }

    /**
     * 鎖定方塊到棋盤
     */
    lockPiece() {
        this.board.place(this.currentPiece);
        
        const linesCleared = this.board.clearLines();
        if (linesCleared > 0) {
            this.addScore(linesCleared);
            // 播放消除音效
            if (typeof audioManager !== 'undefined') audioManager.playClear(linesCleared);
        }
        
        if (this.board.isGameOver()) {
            this.gameOver = true;
            this.stopTimer();
            // 播放遊戲結束音效
            if (typeof audioManager !== 'undefined') audioManager.play('gameOver');
            return;
        }
        
        this.spawnPiece();
    }

    /**
     * 添加分數（根據難度調整）
     */
    addScore(linesCleared) {
        const scoreTable = { 1: 100, 2: 300, 3: 500, 4: 800 };
        const config = DIFFICULTY_CONFIG[this.difficulty];
        
        const baseScore = scoreTable[linesCleared] || 0;
        this.score += Math.floor(baseScore * this.level * config.scoreMultiplier);
        this.lines += linesCleared;
        
        const oldLevel = this.level;
        this.level = Math.floor(this.lines / 10) + 1;
        
        // 等級提升時播放音效
        if (this.level > oldLevel && typeof audioManager !== 'undefined') {
            audioManager.play('levelUp');
        }
        
        // 根據難度更新速度
        this.dropInterval = Math.max(
            config.minInterval,
            config.baseInterval - (this.level - 1) * config.intervalDecrease
        );
        
        this.updateUI();
    }

    /**
     * 更新 UI 顯示
     */
    updateUI() {
        const scoreEl = document.getElementById('score');
        const levelEl = document.getElementById('level');
        const linesEl = document.getElementById('lines');
        
        if (scoreEl) scoreEl.textContent = this.score;
        if (levelEl) levelEl.textContent = this.level;
        if (linesEl) linesEl.textContent = this.lines;
    }

    /**
     * 切換暫停狀態
     */
    togglePause() {
        if (this.gameOver) return;
        this.paused = !this.paused;
        
        const pauseEl = document.getElementById('pause');
        if (pauseEl) {
            if (this.paused) {
                pauseEl.classList.remove('hidden');
            } else {
                pauseEl.classList.add('hidden');
            }
        }
    }

    /**
     * 顯示遊戲結束
     */
    showGameOver() {
        // 計算遊戲時長
        if (this.gameMode === 'classic') {
            this.gameDuration = Math.floor((Date.now() - this.gameStartTime) / 1000);
        }
        
        const gameOverEl = document.getElementById('gameOver');
        const finalScoreEl = document.getElementById('finalScore');
        const finalLinesEl = document.getElementById('finalLines');
        const finalTimeEl = document.getElementById('finalTime');
        const gameDurationEl = document.getElementById('gameDuration');
        const newRecordEl = document.getElementById('newRecord');
        const rankDisplayEl = document.getElementById('rankDisplay');
        const currentRankEl = document.getElementById('currentRank');
        
        if (finalScoreEl) finalScoreEl.textContent = this.score;
        if (finalLinesEl) finalLinesEl.textContent = this.lines;
        
        // 顯示遊戲時長
        if (finalTimeEl && gameDurationEl) {
            const minutes = Math.floor(this.gameDuration / 60);
            const seconds = this.gameDuration % 60;
            gameDurationEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            finalTimeEl.classList.remove('hidden');
        }
        
        // 保存成績並顯示排名
        if (typeof scoreManager !== 'undefined') {
            // 檢查是否为新記錄
            const isNewRecord = scoreManager.isNewRecord(this.score);
            if (newRecordEl) {
                if (isNewRecord && this.score > 0) {
                    newRecordEl.classList.remove('hidden');
                } else {
                    newRecordEl.classList.add('hidden');
                }
            }
            
            // 保存成績
            const rank = scoreManager.addScore(
                this.score,
                this.lines,
                this.level,
                this.difficulty,
                this.gameMode,
                this.gameDuration
            );
            
            // 顯示排名
            if (rankDisplayEl && currentRankEl) {
                currentRankEl.textContent = rank;
                rankDisplayEl.classList.remove('hidden');
            }
        }
        
        if (gameOverEl) gameOverEl.classList.remove('hidden');
    }

    /**
     * 隱藏遊戲結束
     */
    hideGameOver() {
        const gameOverEl = document.getElementById('gameOver');
        if (gameOverEl) gameOverEl.classList.add('hidden');
        
        // 重置標題
        const titleEl = document.getElementById('gameOverTitle');
        if (titleEl) titleEl.textContent = '遊戲結束';
    }

    /**
     * 清理資源
     */
    destroy() {
        this.stopTimer();
    }

    isGameOver() {
        return this.gameOver;
    }

    isPaused() {
        return this.paused;
    }
}