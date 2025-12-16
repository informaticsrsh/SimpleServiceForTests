export class TabTracker {
    constructor() {
        this.count = 0;
        this.isTracking = false;
        this.handleBlur = this.handleBlur.bind(this);
        this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    }

    start() {
        this.isTracking = true;
        this.count = 0;
        
        const display = document.getElementById('tabSwitchCounter');
        display.classList.remove('hidden');
        this.updateDisplay();
        
        window.addEventListener('blur', this.handleBlur);
        window.addEventListener('visibilitychange', this.handleVisibilityChange);
    }

    stop() {
        this.isTracking = false;
        
        window.removeEventListener('blur', this.handleBlur);
        window.removeEventListener('visibilitychange', this.handleVisibilityChange);
        
        const display = document.getElementById('tabSwitchCounter');
        display.classList.add('hidden');
    }

    handleBlur() {
        if (this.isTracking) {
            this.count++;
            this.updateDisplay();
        }
    }

    handleVisibilityChange() {
        if (this.isTracking && document.hidden) {
            this.count++;
            this.updateDisplay();
        }
    }

    updateDisplay() {
        const display = document.getElementById('tabSwitchCounter');
        display.textContent = `Покидань: ${this.count}`;
        
        if (this.count > 0) {
            display.classList.add('warning');
        }
    }

    getCount() {
        return this.count;
    }

    reset() {
        this.count = 0;
        this.updateDisplay();
    }
}
