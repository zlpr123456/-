class Calculator {
    constructor(previousOperandElement, currentOperandElement, historyListElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.historyListElement = historyListElement;
        this.clear();
        this.history = [];
        this.inputSequence = [];
        this.eggTriggered = false;
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.inputSequence = [];
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    addHistoryItem(expression, result) {
        // 创建新的历史记录项
        const historyItem = {
            expression: expression,
            result: result,
            timestamp: new Date()
        };

        // 添加到历史记录数组开头
        this.history.unshift(historyItem);

        // 限制历史记录数量为最近10条
        if (this.history.length > 10) {
            this.history.pop();
        }

        // 更新历史记录显示
        this.displayHistory();
    }

    clearHistory() {
        this.history = [];
        this.displayHistory();
    }

    displayHistory() {
        if (!this.historyListElement) return;

        // 清空历史记录列表
        this.historyListElement.innerHTML = '';

        if (this.history.length === 0) {
            // 如果没有历史记录，显示提示信息
            const noHistoryElement = document.createElement('div');
            noHistoryElement.className = 'no-history';
            noHistoryElement.textContent = '暂无计算历史';
            this.historyListElement.appendChild(noHistoryElement);
            return;
        }

        // 创建并添加历史记录项
        this.history.forEach((item, index) => {
            const historyItemElement = document.createElement('div');
            historyItemElement.className = 'history-item';
            historyItemElement.dataset.index = index;

            const expressionElement = document.createElement('div');
            expressionElement.className = 'history-expression';
            expressionElement.textContent = item.expression;

            const resultElement = document.createElement('div');
            resultElement.className = 'history-result';
            resultElement.textContent = item.result;

            historyItemElement.appendChild(expressionElement);
            historyItemElement.appendChild(resultElement);
            this.historyListElement.appendChild(historyItemElement);

            // 添加点击事件，点击历史记录可以重新使用结果
            historyItemElement.addEventListener('click', () => {
                this.currentOperand = item.result.toString();
                this.updateDisplay();
            });
        });
    }

    delete() {
        if (this.currentOperand === '0') return;
        if (this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.toString().slice(0, -1);
        }
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
    }

    compute() {
        // 检查彩蛋触发条件: 连续输入三个7后按等号
        if (this.currentOperand === '777' && !this.operation && !this.eggTriggered) {
            this.eggTriggered = true;
            this.triggerEasterEgg();
            return;
        }

        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        // 保存原始表达式
        const expression = `${this.previousOperand} ${this.getOperationSymbol(this.operation)} ${this.currentOperand}`;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = undefined;
                    return;
                }
                computation = prev / current;
                break;
            default:
                return;
        }

        const result = this.roundResult(computation);
        this.currentOperand = result;
        
        // 添加到历史记录
        this.addHistoryItem(expression, result);
        
        this.operation = undefined;
        this.previousOperand = '';
    }

    triggerEasterEgg() {
        // 触发彩蛋 - 先显示提示文字，然后延迟显示游戏
        const goGameElement = document.getElementById('goGame');
        if (goGameElement) {
            // 创建并显示提示文字
            const messageElement = document.createElement('div');
            messageElement.textContent = '放松一下吧！';
            messageElement.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 36px;
                font-weight: bold;
                color: #333;
                text-align: center;
                z-index: 100;
            `;
            goGameElement.appendChild(messageElement);
            
            // 显示游戏容器
            goGameElement.classList.add('active');
            
            // 延迟1秒后显示游戏界面并隐藏提示文字
            setTimeout(() => {
                messageElement.remove();
                // 初始化游戏
                if (window.goGame) {
                    window.goGame.init();
                }
            }, 1000);
        }
    }

    roundResult(number) {
        return Math.round(number * 100000000) / 100000000;
    }

    updateDisplay() {
        this.currentOperandElement.textContent = this.currentOperand;
        if (this.operation != null) {
            this.previousOperandElement.textContent = 
                `${this.previousOperand} ${this.getOperationSymbol(this.operation)}`;
        } else {
            this.previousOperandElement.textContent = '';
        }
    }

    getOperationSymbol(operation) {
        switch (operation) {
            case '+': return '+';
            case '-': return '-';
            case '*': return '×';
            case '/': return '÷';
            default: return '';
        }
    }
}

// 获取DOM元素
const previousOperandElement = document.querySelector('.previous-operand');
const currentOperandElement = document.querySelector('.current-operand');
const historyListElement = document.getElementById('historyList');
const numberButtons = document.querySelectorAll('.btn-number');
const operatorButtons = document.querySelectorAll('.btn-operator');
const equalsButton = document.querySelector('.btn-equals');
const clearButton = document.querySelector('.btn-clear');
const deleteButton = document.querySelector('.btn-delete');
const historyToggleButtons = document.querySelectorAll('[data-action="toggle-history"]');
const clearHistoryButton = document.querySelector('[data-action="clear-history"]');
const historyPanel = document.querySelector('.history-panel');

// 创建计算器实例
const calculator = new Calculator(previousOperandElement, currentOperandElement, historyListElement);

// 将计算器实例挂载到window对象，方便其他脚本访问
window.calculator = calculator;

// 数字按钮事件监听
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (currentOperandElement.textContent === 'Error') {
            calculator.clear();
        }
        calculator.appendNumber(button.dataset.number);
        calculator.updateDisplay();
    });
});

// 运算符按钮事件监听
operatorButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (currentOperandElement.textContent === 'Error') {
            calculator.clear();
        }
        calculator.chooseOperation(button.dataset.value);
        calculator.updateDisplay();
    });
});

// 等号按钮事件监听
equalsButton.addEventListener('click', button => {
    if (currentOperandElement.textContent === 'Error') {
        calculator.clear();
    }
    calculator.compute();
    calculator.updateDisplay();
});

// 清除按钮事件监听
clearButton.addEventListener('click', button => {
    calculator.clear();
    calculator.updateDisplay();
});

// 删除按钮事件监听
deleteButton.addEventListener('click', button => {
    if (currentOperandElement.textContent === 'Error') {
        calculator.clear();
    }
    calculator.delete();
    calculator.updateDisplay();
});

// 键盘支持
document.addEventListener('keydown', (event) => {
    if (currentOperandElement.textContent === 'Error') {
        calculator.clear();
        calculator.updateDisplay();
    }

    if (event.key >= '0' && event.key <= '9') {
        event.preventDefault();
        calculator.appendNumber(event.key);
        calculator.updateDisplay();
    }

    if (event.key === '.') {
        event.preventDefault();
        calculator.appendNumber('.');
        calculator.updateDisplay();
    }

    if (event.key === '+' || event.key === '-' || event.key === '*' || event.key === '/') {
        event.preventDefault();
        calculator.chooseOperation(event.key);
        calculator.updateDisplay();
    }

    if (event.key === 'Enter' || event.key === '=') {
        event.preventDefault();
        calculator.compute();
        calculator.updateDisplay();
    }

    if (event.key === 'Escape') {
        event.preventDefault();
        calculator.clear();
        calculator.updateDisplay();
    }

    if (event.key === 'Backspace') {
        event.preventDefault();
        calculator.delete();
        calculator.updateDisplay();
    }
});

// 历史记录面板显示/隐藏按钮事件监听
historyToggleButtons.forEach(button => {
    button.addEventListener('click', () => {
        historyPanel.classList.toggle('active');
    });
});

// 清除历史记录按钮事件监听
clearHistoryButton.addEventListener('click', () => {
    calculator.clearHistory();
});

// 初始化历史记录显示
calculator.displayHistory();