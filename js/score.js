// 成績管理模塊 - 使用 localStorage 存儲

/**
 * 成績管理器
 */
class ScoreManager {
    constructor() {
        this.storageKey = 'tetris_scores_v1';
        this.maxScores = 10; // 最多保存 10 條記錄
    }

    /**
     * 獲取所有成績記錄
     */
    getScores() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : [];
    }

    /**
     * 保存新成績
     */
    addScore(score, lines, level, difficulty, mode, duration) {
        const scores = this.getScores();
        
        const newScore = {
            score: score,
            lines: lines,
            level: level,
            difficulty: difficulty,
            mode: mode,
            duration: duration,
            date: new Date().toISOString()
        };
        
        scores.push(newScore);
        
        // 按分數降序排序
        scores.sort((a, b) => b.score - a.score);
        
        // 只保留前 N 名
        const topScores = scores.slice(0, this.maxScores);
        
        localStorage.setItem(this.storageKey, JSON.stringify(topScores));
        
        return this.getRank(score);
    }

    /**
     * 獲得分數的排名
     */
    getRank(score) {
        const scores = this.getScores();
        const index = scores.findIndex(s => s.score < score);
        return index === -1 ? scores.length + 1 : index + 1;
    }

    /**
     * 檢查是否打破記錄
     */
    isNewRecord(score) {
        const scores = this.getScores();
        if (scores.length === 0) return true;
        return score > scores[0].score;
    }

    /**
     * 獲取最高分
     */
    getHighScore() {
        const scores = this.getScores();
        return scores.length > 0 ? scores[0].score : 0;
    }

    /**
     * 獲取前 N 名成績
     */
    getTopScores(limit = 5) {
        return this.getScores().slice(0, limit);
    }

    /**
     * 清空所有成績
     */
    clearScores() {
        localStorage.removeItem(this.storageKey);
    }

    /**
     * 格式化時間顯示
     */
    formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    /**
     * 格式化日期顯示
     */
    formatDate(isoString) {
        const date = new Date(isoString);
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const hours = date.getHours();
        const minutes = date.getMinutes();
        return `${month}/${day} ${hours}:${minutes.toString().padStart(2, '0')}`;
    }
}

// 創建全局實例
const scoreManager = new ScoreManager();
