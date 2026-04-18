// 音效管理模塊 - 使用 Web Audio API

/**
 * 音效管理器
 */
class AudioManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.volume = 0.3;
        
        // 音效頻率定義
        this.sounds = {
            move: { freq: 200, duration: 0.05, type: 'sine' },
            rotate: { freq: 400, duration: 0.08, type: 'sine' },
            drop: { freq: 150, duration: 0.1, type: 'square' },
            clear: { freq: 600, duration: 0.2, type: 'triangle' },
            tetris: { freq: 800, duration: 0.4, type: 'triangle' },
            gameOver: { freq: 100, duration: 0.5, type: 'sawtooth' },
            levelUp: { freq: 500, duration: 0.3, type: 'sine' }
        };
    }

    /**
     * 初始化 AudioContext（需要用戶交互後調用）
     */
    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    /**
     * 播放音效
     */
    play(soundName) {
        if (!this.enabled || !this.audioContext) return;
        
        const sound = this.sounds[soundName];
        if (!sound) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = sound.freq;
            oscillator.type = sound.type;
            
            gainNode.gain.setValueAtTime(this.volume, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + sound.duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + sound.duration);
        } catch (e) {
            console.warn('音效播放失敗:', e);
        }
    }

    /**
     * 播放消除音效（根據消除行數）
     */
    playClear(lines) {
        if (lines >= 4) {
            this.play('tetris');
        } else if (lines > 0) {
            this.play('clear');
        }
    }

    /**
     * 切換音效開關
     */
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    /**
     * 設置音量
     */
    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, value));
    }

    /**
     * 獲取當前狀態
     */
    getStatus() {
        return {
            enabled: this.enabled,
            volume: this.volume
        };
    }
}

// 創建全局實例
const audioManager = new AudioManager();
