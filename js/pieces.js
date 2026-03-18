// 方塊定義模塊 - 7 種俄羅斯方塊形狀

/**
 * 所有方塊的形狀定義
 * 每個方塊有多個旋轉狀態
 */
const PIECES = {
    I: {
        shape: [
            [0, 0, 0, 0],
            [1, 1, 1, 1],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ],
        color: 'I'
    },
    O: {
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: 'O'
    },
    T: {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'T'
    },
    S: {
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        color: 'S'
    },
    Z: {
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ],
        color: 'Z'
    },
    J: {
        shape: [
            [1, 0, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'J'
    },
    L: {
        shape: [
            [0, 0, 1],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: 'L'
    }
};

/**
 * 方塊類型列表
 */
const PIECE_TYPES = Object.keys(PIECES);

/**
 * 創建一個新方塊
 * @returns {Object} 方塊對象
 */
function createPiece() {
    const type = randomChoice(PIECE_TYPES);
    const pieceData = PIECES[type];
    
    return {
        type: type,
        shape: copyMatrix(pieceData.shape),
        color: pieceData.color,
        x: 0,
        y: 0
    };
}

/**
 * 獲取隨機方塊類型
 */
function getRandomPieceType() {
    return randomChoice(PIECE_TYPES);
}
