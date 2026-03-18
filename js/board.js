// 棋盤管理模塊

/**
 * 遊戲棋盤類
 * 標準俄羅斯方塊棋盤：10 列 x 20 行
 */
class Board {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.grid = this.createEmptyGrid();
    }

    /**
     * 創建空棋盤
     */
    createEmptyGrid() {
        const grid = [];
        for (let y = 0; y < this.height; y++) {
            grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                grid[y][x] = null;  // null 表示空位
            }
        }
        return grid;
    }

    /**
     * 清空棋盤
     */
    clear() {
        this.grid = this.createEmptyGrid();
    }

    /**
     * 檢查位置是否有效（在邊界內且為空）
     */
    isValidPosition(x, y) {
        return x >= 0 && x < this.width && y < this.height;
    }

    /**
     * 檢查位置是否為空
     */
    isEmpty(x, y) {
        if (y < 0) return true;  // 上方區域視為空
        if (!this.isValidPosition(x, y)) return false;
        return this.grid[y][x] === null;
    }

    /**
     * 檢查方塊是否可以放置在指定位置
     */
    canPlace(piece, offsetX, offsetY) {
        const shape = piece.shape;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const boardX = piece.x + offsetX + x;
                    const boardY = piece.y + offsetY + y;
                    
                    // 檢查是否超出邊界
                    if (!this.isValidPosition(boardX, boardY)) {
                        return false;
                    }
                    
                    // 檢查是否與已有方塊衝突（y < 0 視為可放置）
                    if (boardY >= 0 && this.grid[boardY][boardX] !== null) {
                        return false;
                    }
                }
            }
        }
        return true;
    }

    /**
     * 放置方塊到棋盤
     */
    place(piece) {
        const shape = piece.shape;
        
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const boardY = piece.y + y;
                    const boardX = piece.x + x;
                    
                    if (boardY >= 0 && boardY < this.height && boardX >= 0 && boardX < this.width) {
                        this.grid[boardY][boardX] = piece.color;
                    }
                }
            }
        }
    }

    /**
     * 檢查並清除完整行
     * @returns {number} 清除的行數
     */
    clearLines() {
        let linesCleared = 0;
        
        for (let y = this.height - 1; y >= 0; y--) {
            if (this.isLineFull(y)) {
                this.removeLine(y);
                linesCleared++;
                y++;  // 重新檢查當前行（因為上面的行下移了）
            }
        }
        
        return linesCleared;
    }

    /**
     * 檢查某行是否已满
     */
    isLineFull(y) {
        for (let x = 0; x < this.width; x++) {
            if (this.grid[y][x] === null) {
                return false;
            }
        }
        return true;
    }

    /**
     * 移除某行，並將上面的行下移
     */
    removeLine(y) {
        // 移除這行
        this.grid.splice(y, 1);
        // 在頂部添加新空行
        const newRow = [];
        for (let x = 0; x < this.width; x++) {
            newRow[x] = null;
        }
        this.grid.unshift(newRow);
    }

    /**
     * 檢查遊戲是否結束（頂部有方塊）
     */
    isGameOver() {
        // 檢查頂部幾行是否有方塊
        for (let x = 0; x < this.width; x++) {
            if (this.grid[0][x] !== null || this.grid[1][x] !== null) {
                return true;
            }
        }
        return false;
    }

    /**
     * 獲取棋盤狀態的深拷貝
     */
    getGridCopy() {
        return this.grid.map(row => [...row]);
    }
}
