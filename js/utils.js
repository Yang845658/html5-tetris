// 工具函數模塊

/**
 * 顏色定義 - 對應 7 種方塊
 */
const COLORS = {
    I: '#00ffff',  // 青色
    O: '#ffff00',  // 黃色
    T: '#ff00ff',  // 紫色
    S: '#00ff00',  // 綠色
    Z: '#ff0000',  // 紅色
    J: '#0000ff',  // 藍色
    L: '#ffa500',  // 橙色
    ghost: 'rgba(255, 255, 255, 0.2)'  // 幻影方塊
};

/**
 * 獲取方塊顏色
 */
function getPieceColor(type) {
    return COLORS[type] || '#ffffff';
}

/**
 * 深拷貝二維數組
 */
function copyMatrix(matrix) {
    return matrix.map(row => [...row]);
}

/**
 * 矩陣旋轉（順時針 90 度）
 */
function rotateMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const result = [];
    
    for (let col = 0; col < cols; col++) {
        result[col] = [];
        for (let row = rows - 1; row >= 0; row--) {
            result[col].push(matrix[row][col]);
        }
    }
    
    return result;
}

/**
 * 隨機整數（[min, max] 範圍）
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 隨機選擇數組元素
 */
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * 檢查值是否在有效範圍內
 */
function isValid(value, min, max) {
    return value >= min && value <= max;
}
