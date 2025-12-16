export class Timer {
    constructor(minutes, onTick, onExpire) {
        this.timeRemaining = minutes * 60;
        this.onTick = onTick;
        this.onExpire = onExpire;
        this.interval = null;
    }

    start() {
        const display = document.getElementById('timerDisplay');
        display.classList.remove('hidden');
        
        this.updateDisplay();
        
        this.interval = setInterval(() => {
            this.timeRemaining--;
            this.updateDisplay();
            
            if (this.onTick) {
                this.onTick(this.timeRemaining);
            }
            
            if (this.timeRemaining <= 60) {
                display.classList.add('warning');
            }
            
            if (this.timeRemaining <= 0) {
                this.stop();
                if (this.onExpire) {
                    this.onExpire();
                }
            }
        }, 1000);
    }

    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        const display = document.getElementById('timerDisplay');
        display.classList.add('hidden');
        display.classList.remove('warning');
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        document.getElementById('timerDisplay').textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}
