// 主程序入口

let game = null;
let animationId = null;
let lastTime = 0;

// 遊戲配置
let currentDifficulty = 'normal';
let currentMode = 'classic';
let currentTimeLimit = 180;

/**
 * 初始化菜單
 */
function initMenu() {
    // 音效開關
    const soundToggle = document.getElementById('soundToggle');
    if (soundToggle) {
        // 從 localStorage 讀取設置
        const savedSound = localStorage.getItem('tetris_sound');
        if (savedSound !== null) {
            soundToggle.checked = savedSound === 'true';
        }
        if (typeof audioManager !== 'undefined') {
            audioManager.enabled = soundToggle.checked;
        }
        
        soundToggle.addEventListener('change', () => {
            if (typeof audioManager !== 'undefined') {
                audioManager.enabled = soundToggle.checked;
                localStorage.setItem('tetris_sound', soundToggle.checked);
            }
        });
    }
    
    // 主題切換
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        // 從 localStorage 讀取設置
        const savedTheme = localStorage.getItem('tetris_theme');
        if (savedTheme === 'light') {
            document.body.classList.add('light-theme');
            themeToggle.checked = false;
        } else {
            document.body.classList.remove('light-theme');
            themeToggle.checked = true;
        }
        
        themeToggle.addEventListener('change', () => {
            if (themeToggle.checked) {
                document.body.classList.remove('light-theme');
                localStorage.setItem('tetris_theme', 'dark');
            } else {
                document.body.classList.add('light-theme');
                localStorage.setItem('tetris_theme', 'light');
            }
        });
    }
    
    // 難度按鈕
    const difficultyBtns = document.querySelectorAll('.difficulty-btn');
    difficultyBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            difficultyBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentDifficulty = btn.dataset.difficulty;
        });
    });
    
    // 模式按鈕
    const modeBtns = document.querySelectorAll('.mode-btn');
    const timeSelection = document.getElementById('timeSelection');
    
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
            
            // 顯示/隱藏時間選擇
            if (currentMode === 'timed') {
                timeSelection.classList.remove('hidden');
            } else {
                timeSelection.classList.add('hidden');
            }
        });
    });
    
    // 時間選擇
    const timeSelect = document.getElementById('timeLimit');
    if (timeSelect) {
        timeSelect.addEventListener('change', () => {
            currentTimeLimit = parseInt(timeSelect.value);
        });
    }
    
    // 開始按鈕
    const startBtn = document.getElementById('startBtn');
    if (startBtn) {
        startBtn.addEventListener('click', startGame);
    }
    
    // 排行榜按鈕
    const leaderboardBtn = document.getElementById('leaderboardBtn');
    const leaderboardEl = document.getElementById('leaderboard');
    const closeLeaderboardBtn = document.getElementById('closeLeaderboardBtn');
    
    if (leaderboardBtn && leaderboardEl) {
        leaderboardBtn.addEventListener('click', () => {
            showLeaderboard();
        });
    }
    
    if (closeLeaderboardBtn && leaderboardEl) {
        closeLeaderboardBtn.addEventListener('click', () => {
            leaderboardEl.classList.add('hidden');
        });
    }
    
    // 更新最高分顯示
    updateHighScoreDisplay();
}

/**
 * 更新最高分顯示
 */
function updateHighScoreDisplay() {
    const highScoreValueEl = document.getElementById('highScoreValue');
    if (highScoreValueEl && typeof scoreManager !== 'undefined') {
        const highScore = scoreManager.getHighScore();
        highScoreValueEl.textContent = highScore;
    }
}

/**
 * 顯示排行榜
 */
function showLeaderboard() {
    if (typeof scoreManager === 'undefined') return;
    
    const leaderboardEl = document.getElementById('leaderboard');
    const leaderboardListEl = document.getElementById('leaderboardList');
    
    if (!leaderboardEl || !leaderboardListEl) return;
    
    const scores = scoreManager.getTopScores(10);
    
    if (scores.length === 0) {
        leaderboardListEl.innerHTML = '<p style="text-align:center;color:#aaa;">暫無記錄</p>';
    } else {
        leaderboardListEl.innerHTML = scores.map((score, index) => {
            const rank = index + 1;
            const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
            const details = `${score.difficulty} | ${score.mode === 'timed' ? '限時' : '經典'} | ${scoreManager.formatDuration(score.duration)} | ${scoreManager.formatDate(score.date)}`;
            
            return `
                <div class="leaderboard-item">
                    <div>
                        <span class="leaderboard-rank">${medal}</span>
                        <span class="leaderboard-score">${score.score.toLocaleString()}</span>
                        <div class="leaderboard-details">${details}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    leaderboardEl.classList.remove('hidden');
}

/**
 * 開始遊戲
 */
function startGame() {
    const startMenu = document.getElementById('startMenu');
    const gameArea = document.getElementById('gameArea');
    const timerDisplay = document.getElementById('timerDisplay');
    
    // 隱藏菜單，顯示遊戲
    startMenu.classList.add('hidden');
    gameArea.classList.remove('hidden');
    
    // 顯示/隱藏計時器
    if (currentMode === 'timed') {
        timerDisplay.classList.remove('hidden');
    } else {
        timerDisplay.classList.add('hidden');
    }
    
    // 初始化遊戲
    const canvas = document.getElementById('gameCanvas');
    const nextCanvas = document.getElementById('nextCanvas');
    
    if (!canvas || !nextCanvas) {
        console.error('無法找到 canvas 元素');
        return;
    }
    
    game = new Game(canvas, nextCanvas);
    game.setDifficulty(currentDifficulty);
    game.setGameMode(currentMode, currentTimeLimit);
    game.init();
    
    // 設置控制
    setupControls();
    
    // 開始遊戲循環
    lastTime = performance.now();
    gameLoop(lastTime);
}

/**
 * 遊戲主循環
 */
function gameLoop(currentTime) {
    animationId = requestAnimationFrame(gameLoop);
    
    if (game) {
        game.update(currentTime);
        game.draw();
        
        if (game.isGameOver()) {
            game.showGameOver();
        }
    }
}

/**
 * 設置控制（鍵盤 + 觸摸）
 */
function setupControls() {
    // 鍵盤控制
    setupKeyboardControls();
    
    // 觸摸按鈕控制
    setupTouchControls();
    
    // Canvas 觸摸控制（滑動）
    setupCanvasTouchControls();
    
    // 重新開始按鈕
    const restartBtn = document.getElementById('restartBtn');
    if (restartBtn) {
        restartBtn.addEventListener('click', restartGame);
    }
    
    // 返回菜單按鈕
    const menuBtn = document.getElementById('menuBtn');
    if (menuBtn) {
        menuBtn.addEventListener('click', returnToMenu);
    }
    
    // 繼續按鈕
    const resumeBtn = document.getElementById('resumeBtn');
    if (resumeBtn) {
        resumeBtn.addEventListener('click', () => {
            if (game) game.togglePause();
        });
    }
}

/**
 * 鍵盤控制
 */
function setupKeyboardControls() {
    document.addEventListener('keydown', (event) => {
        if (!game) return;
        
        if (game.isGameOver()) {
            if (event.code === 'Space' || event.code === 'Enter') {
                restartGame();
            }
            return;
        }
        
        if (event.code === 'KeyP') {
            game.togglePause();
            return;
        }
        
        if (game.isPaused()) return;
        
        switch (event.code) {
            case 'ArrowLeft':
                game.moveLeft();
                event.preventDefault();
                break;
            case 'ArrowRight':
                game.moveRight();
                event.preventDefault();
                break;
            case 'ArrowDown':
                game.moveDown();
                event.preventDefault();
                break;
            case 'ArrowUp':
                game.rotate();
                event.preventDefault();
                break;
            case 'Space':
                game.hardDrop();
                event.preventDefault();
                break;
        }
    });
}

/**
 * 觸摸按鈕控制
 */
function setupTouchControls() {
    // 移動按鈕
    const btnLeft = document.getElementById('btnLeft');
    const btnRight = document.getElementById('btnRight');
    const btnDown = document.getElementById('btnDown');
    const btnRotate = document.getElementById('btnRotate');
    const btnDrop = document.getElementById('btnDrop');
    const btnPause = document.getElementById('btnPause');
    
    // 左移
    if (btnLeft) {
        btnLeft.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (game && !game.isPaused() && !game.isGameOver()) game.moveLeft();
        });
        btnLeft.addEventListener('click', () => {
            if (game && !game.isPaused() && !game.isGameOver()) game.moveLeft();
        });
    }
    
    // 右移
    if (btnRight) {
        btnRight.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (game && !game.isPaused() && !game.isGameOver()) game.moveRight();
        });
        btnRight.addEventListener('click', () => {
            if (game && !game.isPaused() && !game.isGameOver()) game.moveRight();
        });
    }
    
    // 下移
    if (btnDown) {
        let downInterval = null;
        
        const startDown = (e) => {
            e.preventDefault();
            if (game && !game.isPaused() && !game.isGameOver()) {
                game.moveDown();
                downInterval = setInterval(() => {
                    if (game && !game.isPaused() && !game.isGameOver()) {
                        game.moveDown();
                    }
                }, 100);
            }
        };
        
        const stopDown = () => {
            if (downInterval) {
                clearInterval(downInterval);
                downInterval = null;
            }
        };
        
        btnDown.addEventListener('touchstart', startDown);
        btnDown.addEventListener('touchend', stopDown);
        btnDown.addEventListener('touchcancel', stopDown);
        btnDown.addEventListener('click', () => {
            if (game && !game.isPaused() && !game.isGameOver()) game.moveDown();
        });
    }
    
    // 旋轉
    if (btnRotate) {
        btnRotate.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (game && !game.isPaused() && !game.isGameOver()) game.rotate();
        });
        btnRotate.addEventListener('click', () => {
            if (game && !game.isPaused() && !game.isGameOver()) game.rotate();
        });
    }
    
    // 硬降
    if (btnDrop) {
        btnDrop.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (game && !game.isPaused() && !game.isGameOver()) game.hardDrop();
        });
        btnDrop.addEventListener('click', () => {
            if (game && !game.isPaused() && !game.isGameOver()) game.hardDrop();
        });
    }
    
    // 暫停
    if (btnPause) {
        btnPause.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (game && !game.isGameOver()) game.togglePause();
        });
        btnPause.addEventListener('click', () => {
            if (game && !game.isGameOver()) game.togglePause();
        });
    }
}

/**
 * Canvas 觸摸滑動控制
 */
function setupCanvasTouchControls() {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    const swipeThreshold = 30;
    const tapThreshold = 200;  // 毫秒
    
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        touchStartTime = Date.now();
    }, { passive: false });
    
    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        if (!game || game.isPaused() || game.isGameOver()) return;
        
        const touch = e.changedTouches[0];
        const deltaX = touch.clientX - touchStartX;
        const deltaY = touch.clientY - touchStartY;
        const deltaTime = Date.now() - touchStartTime;
        
        // 點擊（旋轉）
        if (Math.abs(deltaX) < swipeThreshold && 
            Math.abs(deltaY) < swipeThreshold && 
            deltaTime < tapThreshold) {
            game.rotate();
            return;
        }
        
        // 滑動
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 水平滑動
            if (deltaX > swipeThreshold) {
                game.moveRight();
            } else if (deltaX < -swipeThreshold) {
                game.moveLeft();
            }
        } else {
            // 垂直滑動
            if (deltaY > swipeThreshold) {
                game.hardDrop();
            } else if (deltaY < -swipeThreshold) {
                game.rotate();
            }
        }
    }, { passive: false });
}

/**
 * 重新開始遊戲
 */
function restartGame() {
    if (game) {
        game.hideGameOver();
        game.destroy();
        game.setDifficulty(currentDifficulty);
        game.setGameMode(currentMode, currentTimeLimit);
        game.init();
        lastTime = performance.now();
    }
}

/**
 * 返回菜單
 */
function returnToMenu() {
    // 停止遊戲
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    if (game) {
        game.destroy();
        game = null;
    }
    
    // 切換界面
    const startMenu = document.getElementById('startMenu');
    const gameArea = document.getElementById('gameArea');
    const gameOver = document.getElementById('gameOver');
    
    if (startMenu) startMenu.classList.remove('hidden');
    if (gameArea) gameArea.classList.add('hidden');
    if (gameOver) gameOver.classList.add('hidden');
}

/**
 * 頁面加載完成後初始化
 */
window.addEventListener('load', () => {
    console.log('俄羅斯方塊 v2.0 加載中...');
    initMenu();
    console.log('遊戲初始化完成！');
});

// 頁面關閉時清理
window.addEventListener('beforeunload', () => {
    if (game) {
        game.destroy();
    }
});

// 防止手機端滾動和縮放
document.addEventListener('touchmove', (e) => {
    if (e.target.closest('.game-container')) {
        e.preventDefault();
    }
}, { passive: false });