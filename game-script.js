class Game2048 {
    constructor(gridSize = 4) {
        this.gridSize = gridSize;
        this.grid = [];
        this.score = 0;
        this.bestScore = localStorage.getItem(`bestScore_${gridSize}x${gridSize}`) || 0;
        this.tileContainer = document.getElementById('tile-container');
        this.gridContainer = document.getElementById('grid-container');
        this.scoreElement = document.getElementById('score');
        this.bestScoreElement = document.getElementById('best-score');
        this.gameMessage = document.getElementById('game-message');
        this.restartButton = document.getElementById('restart-button');
        this.retryButton = document.querySelector('.retry-button');
        
        this.init();
        this.bindEvents();
    }
    
    init() {
        this.grid = this.createEmptyGrid();
        this.score = 0;
        this.updateScore();
        this.createGridCells();
        this.addRandomTile();
        this.addRandomTile();
        this.updateDisplay();
        this.hideGameMessage();
    }
    
    createEmptyGrid() {
        const grid = [];
        for (let i = 0; i < this.gridSize; i++) {
            grid[i] = [];
            for (let j = 0; j < this.gridSize; j++) {
                grid[i][j] = 0;
            }
        }
        return grid;
    }
    
    createGridCells() {
        // 清空现有格子
        this.gridContainer.innerHTML = '';
        this.tileContainer.innerHTML = '';
        
        // 设置CSS类
        this.gridContainer.className = `grid-container size-${this.gridSize}`;
        this.tileContainer.className = `tile-container size-${this.gridSize}`;
        
        // 创建格子
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                this.gridContainer.appendChild(cell);
            }
        }
    }
    
    addRandomTile() {
        const emptyCells = [];
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 0) {
                    emptyCells.push({x: i, y: j});
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[randomCell.x][randomCell.y] = Math.random() < 0.9 ? 2 : 4;
        }
    }
    
    updateDisplay() {
        // 清空现有方块
        this.tileContainer.innerHTML = '';
        
        // 创建新方块
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] !== 0) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${this.grid[i][j]}`;
                    if (this.grid[i][j] > 2048) {
                        tile.className = 'tile tile-super';
                    }
                    tile.textContent = this.grid[i][j];
                    this.tileContainer.appendChild(tile);
                }
            }
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            this.bestScoreElement.textContent = this.bestScore;
            localStorage.setItem(`bestScore_${this.gridSize}x${this.gridSize}`, this.bestScore);
        }
        this.bestScoreElement.textContent = this.bestScore;
    }
    
    move(direction) {
        let moved = false;
        const newGrid = this.copyGrid(this.grid);
        
        switch(direction) {
            case 'left':
                moved = this.moveLeft(newGrid);
                break;
            case 'right':
                moved = this.moveRight(newGrid);
                break;
            case 'up':
                moved = this.moveUp(newGrid);
                break;
            case 'down':
                moved = this.moveDown(newGrid);
                break;
        }
        
        if (moved) {
            this.grid = newGrid;
            this.addRandomTile();
            this.updateDisplay();
            this.updateScore();
            
            if (this.checkWin()) {
                this.showGameMessage('你赢了！', 'game-won');
            } else if (this.checkGameOver()) {
                this.showGameMessage('游戏结束！', 'game-over');
            }
        }
        
        return moved;
    }
    
    moveLeft(grid) {
        let moved = false;
        
        for (let i = 0; i < this.gridSize; i++) {
            const row = grid[i].filter(val => val !== 0);
            
            for (let j = 0; j < row.length - 1; j++) {
                if (row[j] === row[j + 1]) {
                    row[j] *= 2;
                    this.score += row[j];
                    row.splice(j + 1, 1);
                }
            }
            
            while (row.length < this.gridSize) {
                row.push(0);
            }
            
            for (let j = 0; j < this.gridSize; j++) {
                if (grid[i][j] !== row[j]) {
                    moved = true;
                }
                grid[i][j] = row[j];
            }
        }
        
        return moved;
    }
    
    moveRight(grid) {
        let moved = false;
        
        for (let i = 0; i < this.gridSize; i++) {
            const row = grid[i].filter(val => val !== 0);
            
            for (let j = row.length - 1; j > 0; j--) {
                if (row[j] === row[j - 1]) {
                    row[j] *= 2;
                    this.score += row[j];
                    row.splice(j - 1, 1);
                    j--;
                }
            }
            
            while (row.length < this.gridSize) {
                row.unshift(0);
            }
            
            for (let j = 0; j < this.gridSize; j++) {
                if (grid[i][j] !== row[j]) {
                    moved = true;
                }
                grid[i][j] = row[j];
            }
        }
        
        return moved;
    }
    
    moveUp(grid) {
        let moved = false;
        
        for (let j = 0; j < this.gridSize; j++) {
            const column = [];
            for (let i = 0; i < this.gridSize; i++) {
                if (grid[i][j] !== 0) {
                    column.push(grid[i][j]);
                }
            }
            
            for (let i = 0; i < column.length - 1; i++) {
                if (column[i] === column[i + 1]) {
                    column[i] *= 2;
                    this.score += column[i];
                    column.splice(i + 1, 1);
                }
            }
            
            while (column.length < this.gridSize) {
                column.push(0);
            }
            
            for (let i = 0; i < this.gridSize; i++) {
                if (grid[i][j] !== column[i]) {
                    moved = true;
                }
                grid[i][j] = column[i];
            }
        }
        
        return moved;
    }
    
    moveDown(grid) {
        let moved = false;
        
        for (let j = 0; j < this.gridSize; j++) {
            const column = [];
            for (let i = 0; i < this.gridSize; i++) {
                if (grid[i][j] !== 0) {
                    column.push(grid[i][j]);
                }
            }
            
            for (let i = column.length - 1; i > 0; i--) {
                if (column[i] === column[i - 1]) {
                    column[i] *= 2;
                    this.score += column[i];
                    column.splice(i - 1, 1);
                    i--;
                }
            }
            
            while (column.length < this.gridSize) {
                column.unshift(0);
            }
            
            for (let i = 0; i < this.gridSize; i++) {
                if (grid[i][j] !== column[i]) {
                    moved = true;
                }
                grid[i][j] = column[i];
            }
        }
        
        return moved;
    }
    
    copyGrid(grid) {
        const newGrid = [];
        for (let i = 0; i < this.gridSize; i++) {
            newGrid[i] = [...grid[i]];
        }
        return newGrid;
    }
    
    checkWin() {
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 2048) {
                    return true;
                }
            }
        }
        return false;
    }
    
    checkGameOver() {
        // 检查是否有空格
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                if (this.grid[i][j] === 0) {
                    return false;
                }
            }
        }
        
        // 检查是否可以合并
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const current = this.grid[i][j];
                if ((i < this.gridSize - 1 && current === this.grid[i + 1][j]) ||
                    (j < this.gridSize - 1 && current === this.grid[i][j + 1])) {
                    return false;
                }
            }
        }
        
        return true;
    }
    
    showGameMessage(message, className) {
        this.gameMessage.querySelector('p').textContent = message;
        this.gameMessage.className = `game-message ${className}`;
    }
    
    hideGameMessage() {
        this.gameMessage.className = 'game-message';
    }
    
    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                this.move('left');
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                this.move('right');
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                this.move('up');
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                this.move('down');
            }
        });
        
        // 触摸事件
        let startX, startY;
        
        this.tileContainer.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });
        
        this.tileContainer.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (diffX > 0) {
                    this.move('left');
                } else {
                    this.move('right');
                }
            } else {
                if (diffY > 0) {
                    this.move('up');
                } else {
                    this.move('down');
                }
            }
            
            startX = null;
            startY = null;
        });
        
        // 重新开始按钮
        this.restartButton.addEventListener('click', () => {
            this.init();
        });
        
        this.retryButton.addEventListener('click', () => {
            this.init();
        });
    }
}
