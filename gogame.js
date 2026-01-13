// 五子棋游戏类
class GoGame {
    constructor() {
        this.boardSize = 15; // 棋盘大小
        this.board = []; // 棋盘状态
        this.currentPlayer = 'black'; // 当前玩家
        this.gameOver = false; // 游戏是否结束
        
        // 获取DOM元素
        this.boardElement = document.getElementById('board');
        this.currentPlayerElement = document.getElementById('currentPlayer');
        this.gameStatusElement = document.getElementById('gameStatus');
        this.restartButton = document.getElementById('restartGame');
        this.closeButton = document.getElementById('closeGame');
        
        // 初始化游戏
        this.init();
        this.initEventListeners();
    }
    
    // 初始化游戏
    init() {
        this.initBoard();
        this.renderBoard();
        this.currentPlayer = 'black';
        this.gameOver = false;
        this.updateGameInfo();
    }
    
    // 初始化棋盘
    initBoard() {
        this.board = [];
        for (let i = 0; i < this.boardSize; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.boardSize; j++) {
                this.board[i][j] = null;
            }
        }
    }
    
    // 渲染棋盘
    renderBoard() {
        if (!this.boardElement) return;
        
        this.boardElement.innerHTML = '';
        
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                const cell = document.createElement('div');
                cell.dataset.row = i;
                cell.dataset.col = j;
                cell.addEventListener('click', () => this.handleCellClick(i, j));
                this.boardElement.appendChild(cell);
                
                if (this.board[i][j]) {
                    this.placeStone(cell, this.board[i][j]);
                }
            }
        }
    }
    
    // 处理点击事件
    handleCellClick(row, col) {
        if (this.gameOver || this.board[row][col] || this.currentPlayer !== 'black') {
            return;
        }
        
        // 玩家落子
        this.placeMove(row, col, 'black');
        
        // 检查胜负
        if (this.checkWin(row, col, 'black')) {
            this.gameOver = true;
            this.gameStatusElement.textContent = '游戏结束：黑方获胜！';
            return;
        }
        
        // 检查是否平局
        if (this.isBoardFull()) {
            this.gameOver = true;
            this.gameStatusElement.textContent = '游戏结束：平局！';
            return;
        }
        
        // AI落子
        this.currentPlayer = 'white';
        this.updateGameInfo();
        
        // 延迟AI落子，增加游戏体验
        setTimeout(() => {
            this.aiMove();
        }, 500);
    }
    
    // 落子
    placeMove(row, col, player) {
        this.board[row][col] = player;
        const cell = this.boardElement.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        this.placeStone(cell, player);
    }
    
    // 放置棋子
    placeStone(cell, player) {
        const stone = document.createElement('div');
        stone.className = `stone ${player}`;
        cell.appendChild(stone);
    }
    
    // AI落子
    aiMove() {
        // 简单的AI算法
        let bestMove = this.findBestMove();
        
        if (bestMove) {
            this.placeMove(bestMove.row, bestMove.col, 'white');
            
            // 检查AI是否获胜
            if (this.checkWin(bestMove.row, bestMove.col, 'white')) {
                this.gameOver = true;
                this.gameStatusElement.textContent = '游戏结束：白方获胜！';
                return;
            }
            
            // 检查是否平局
            if (this.isBoardFull()) {
                this.gameOver = true;
                this.gameStatusElement.textContent = '游戏结束：平局！';
                return;
            }
            
            // 切换回玩家
            this.currentPlayer = 'black';
            this.updateGameInfo();
        }
    }
    
    // 检查是否是活三
    isLiveThree(row, col, player) {
        // 检查水平方向
        if (this.checkLiveThreeDirection(row, col, player, 0, 1)) return true;
        // 检查垂直方向
        if (this.checkLiveThreeDirection(row, col, player, 1, 0)) return true;
        // 检查对角线方向（左上到右下）
        if (this.checkLiveThreeDirection(row, col, player, 1, 1)) return true;
        // 检查对角线方向（右上到左下）
        if (this.checkLiveThreeDirection(row, col, player, 1, -1)) return true;
        return false;
    }
    
    // 检查整个棋盘上是否存在活三，并返回防守位置
    findLiveThreeDefense(player) {
        // 遍历整个棋盘，检查每一个位置
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === player) {
                    // 检查水平方向是否有活三
                    const horizontalDefense = this.findLiveThreeDefenseDirection(i, j, player, 0, 1);
                    if (horizontalDefense) return horizontalDefense;
                    
                    // 检查垂直方向是否有活三
                    const verticalDefense = this.findLiveThreeDefenseDirection(i, j, player, 1, 0);
                    if (verticalDefense) return verticalDefense;
                    
                    // 检查对角线方向（左上到右下）是否有活三
                    const diagonal1Defense = this.findLiveThreeDefenseDirection(i, j, player, 1, 1);
                    if (diagonal1Defense) return diagonal1Defense;
                    
                    // 检查对角线方向（右上到左下）是否有活三
                    const diagonal2Defense = this.findLiveThreeDefenseDirection(i, j, player, 1, -1);
                    if (diagonal2Defense) return diagonal2Defense;
                }
            }
        }
        return null;
    }
    
    // 检查特定方向是否有活三，并返回防守位置
    findLiveThreeDefenseDirection(row, col, player, dr, dc) {
        let count = 0;
        let firstRow = row;
        let firstCol = col;
        
        // 向正方向检查
        let i = row;
        let j = col;
        while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
            count++;
            i += dr;
            j += dc;
        }
        
        // 检查正方向是否有空位
        const end1Empty = (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === null);
        const end1Pos = {row: i, col: j};
        
        // 向反方向检查
        i = row - dr;
        j = col - dc;
        while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
            count++;
            firstRow = i;
            firstCol = j;
            i -= dr;
            j -= dc;
        }
        
        // 检查反方向是否有空位
        const end2Empty = (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === null);
        const end2Pos = {row: i, col: j};
        
        // 如果有三个连续的棋子，并且两端都有空位，说明是活三
        if (count === 3 && end1Empty && end2Empty) {
            // 返回其中一个防守位置
            return end1Pos;
        }
        
        return null;
    }
    
    // 检查特定方向是否是活三
    checkLiveThreeDirection(row, col, player, dr, dc) {
        let count = 0;
        
        // 向正方向检查
        let i = row;
        let j = col;
        while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
            count++;
            i += dr;
            j += dc;
        }
        
        // 检查正方向是否有空位
        const end1Empty = (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === null);
        
        // 向反方向检查
        i = row - dr;
        j = col - dc;
        while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
            count++;
            i -= dr;
            j -= dc;
        }
        
        // 检查反方向是否有空位
        const end2Empty = (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === null);
        
        // 活三需要有三个连续的棋子，并且两端都有空位
        return count === 3 && end1Empty && end2Empty;
    }
    
    // 查找最佳走法
    findBestMove() {
        // 1. 检查是否能立即获胜
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === null) {
                    this.board[i][j] = 'white';
                    if (this.checkWin(i, j, 'white')) {
                        this.board[i][j] = null;
                        return {row: i, col: j};
                    }
                    this.board[i][j] = null;
                }
            }
        }
        
        // 2. 检查是否需要防守（阻止对手获胜）
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === null) {
                    this.board[i][j] = 'black';
                    if (this.checkWin(i, j, 'black')) {
                        this.board[i][j] = null;
                        return {row: i, col: j};
                    }
                    this.board[i][j] = null;
                }
            }
        }
        
        // 3. 检查是否需要防守活三（使用新的活三检测算法）
        const liveThreeDefense = this.findLiveThreeDefense('black');
        if (liveThreeDefense) {
            return liveThreeDefense;
        }
        
        // 4. 检查是否能创建自己的活三
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === null) {
                    // 模拟自己落子
                    this.board[i][j] = 'white';
                    if (this.isLiveThree(i, j, 'white')) {
                        this.board[i][j] = null;
                        return {row: i, col: j};
                    }
                    this.board[i][j] = null;
                }
            }
        }
        
        // 5. 寻找中心位置
        const center = Math.floor(this.boardSize / 2);
        for (let radius = 0; radius < Math.floor(this.boardSize / 2); radius++) {
            for (let i = Math.max(0, center - radius); i <= Math.min(this.boardSize - 1, center + radius); i++) {
                for (let j = Math.max(0, center - radius); j <= Math.min(this.boardSize - 1, center + radius); j++) {
                    if (this.board[i][j] === null) {
                        return {row: i, col: j};
                    }
                }
            }
        }
        
        // 6. 寻找第一个空位置
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === null) {
                    return {row: i, col: j};
                }
            }
        }
        
        return null;
    }
    
    // 检查是否获胜
    checkWin(row, col, player) {
        // 检查水平方向
        let count = 1;
        for (let j = col - 1; j >= 0 && this.board[row][j] === player; j--) count++;
        for (let j = col + 1; j < this.boardSize && this.board[row][j] === player; j++) count++;
        if (count >= 5) return true;
        
        // 检查垂直方向
        count = 1;
        for (let i = row - 1; i >= 0 && this.board[i][col] === player; i--) count++;
        for (let i = row + 1; i < this.boardSize && this.board[i][col] === player; i++) count++;
        if (count >= 5) return true;
        
        // 检查对角线方向（左上到右下）
        count = 1;
        for (let i = row - 1, j = col - 1; i >= 0 && j >= 0 && this.board[i][j] === player; i--, j--) count++;
        for (let i = row + 1, j = col + 1; i < this.boardSize && j < this.boardSize && this.board[i][j] === player; i++, j++) count++;
        if (count >= 5) return true;
        
        // 检查对角线方向（右上到左下）
        count = 1;
        for (let i = row - 1, j = col + 1; i >= 0 && j < this.boardSize && this.board[i][j] === player; i--, j++) count++;
        for (let i = row + 1, j = col - 1; i < this.boardSize && j >= 0 && this.board[i][j] === player; i++, j--) count++;
        if (count >= 5) return true;
        
        return false;
    }
    
    // 检查是否平局
    isBoardFull() {
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === null) {
                    return false;
                }
            }
        }
        return true;
    }
    
    // 更新游戏信息
    updateGameInfo() {
        if (this.currentPlayerElement) {
            this.currentPlayerElement.textContent = `当前玩家: ${this.currentPlayer === 'black' ? '黑方' : '白方'}`;
        }
        if (this.gameStatusElement && !this.gameOver) {
            this.gameStatusElement.textContent = '游戏进行中';
        }
    }
    
    // 初始化事件监听
    initEventListeners() {
        if (this.restartButton) {
            this.restartButton.addEventListener('click', () => this.init());
        }
        
        if (this.closeButton) {
            this.closeButton.addEventListener('click', () => this.closeGame());
        }
    }
    
    // 关闭游戏
    closeGame() {
        const gameContainer = document.getElementById('goGame');
        if (gameContainer) {
            gameContainer.classList.remove('active');
            // 重置彩蛋触发状态，允许再次触发
            if (window.calculator) {
                window.calculator.eggTriggered = false;
            }
        }
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    // 检查页面是否包含五子棋游戏容器
    if (document.getElementById('goGame')) {
        window.goGame = new GoGame();
    }
});