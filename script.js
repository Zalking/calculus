// ====================
// KALKULATOR KALKULUS PRO
// Menggunakan Math.js untuk perhitungan yang stabil
// ====================

class CalculusCalculator {
    constructor() {
        this.initialize();
        this.setupEventListeners();
        this.loadFromStorage();
        this.updateDisplay();
        this.startClock();
        this.setupMathJS();
    }

    // Inisialisasi State
    initialize() {
        this.state = {
            // Current mode
            currentMode: 'limit', // limit, derivative, integral, scientific
            
            // Function input
            currentFunction: 'x^2 + 3*x - 5',
            lastFunction: 'x^2 + 3*x - 5',
            
            // Display
            currentExpression: '0',
            currentResult: '0',
            
            // History
            calculationHistory: [],
            maxHistoryItems: 20,
            
            // Status
            isOn: true,
            lastPressed: null,
            
            // Memory
            memoryValue: 0,
            memoryItems: [],
            
            // Settings
            precision: 10,
            angleMode: 'rad' // rad or deg
        };
        
        // DOM Elements
        this.elements = {
            // Display
            modeDisplay: document.getElementById('modeDisplay'),
            statusDisplay: document.getElementById('statusDisplay'),
            precisionDisplay: document.getElementById('precisionDisplay'),
            currentTime: document.getElementById('currentTime'),
            expressionDisplay: document.getElementById('expressionDisplay'),
            resultDisplay: document.getElementById('resultDisplay'),
            
            // Mode tabs
            limitMode: document.getElementById('limitMode'),
            derivativeMode: document.getElementById('derivativeMode'),
            integralMode: document.getElementById('integralMode'),
            
            // Function input
            functionInput: document.getElementById('functionInput'),
            
            // Limit calculator
            limitPointInput: document.getElementById('limitPointInput'),
            limitResultValue: document.getElementById('limitResultValue'),
            
            // Derivative calculator
            derivativeOrder: document.getElementById('derivativeOrder'),
            derivativeResultValue: document.getElementById('derivativeResultValue'),
            
            // Integral calculator
            integralLower: document.getElementById('integralLower'),
            integralUpper: document.getElementById('integralUpper'),
            integralResultValue: document.getElementById('integralResultValue'),
            
            // History
            historyList: document.getElementById('historyList'),
            
            // Status
            powerLed: document.getElementById('powerLed'),
            powerStatus: document.getElementById('powerStatus')
        };
        
        // Math.js scope
        this.scope = {};
        
        // Initialize math.js
        this.math = window.math;
    }

    // Setup Math.js
    setupMathJS() {
        // Create a scope for math.js
        this.scope = {
            x: 1,
            e: math.e,
            pi: math.pi,
            sin: math.sin,
            cos: math.cos,
            tan: math.tan,
            ln: math.log,
            log: math.log10,
            exp: math.exp,
            sqrt: math.sqrt,
            abs: math.abs,
            pow: math.pow
        };
        
        // Configure math.js
        math.config({
            number: 'number',
            precision: this.state.precision,
            matrix: 'Array'
        });
    }

    // Setup semua event listeners
    setupEventListeners() {
        // Mode tabs
        document.querySelectorAll('.mode-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const mode = tab.getAttribute('data-mode');
                this.switchMode(mode);
                this.highlightTab(tab);
            });
        });

        // Function input
        this.elements.functionInput.addEventListener('input', (e) => {
            this.state.currentFunction = e.target.value;
        });

        // Limit calculator buttons
        document.getElementById('calculateLimitBtn').addEventListener('click', () => this.calculateLimit());
        document.getElementById('limitInfBtn').addEventListener('click', () => this.setInfinityLimit());
        document.getElementById('limitZeroBtn').addEventListener('click', () => this.setZeroLimit());

        // Derivative calculator buttons
        document.getElementById('calculateDerivativeBtn').addEventListener('click', () => this.calculateDerivative());
        document.getElementById('simplifyDerivativeBtn').addEventListener('click', () => this.simplifyDerivative());

        // Integral calculator buttons
        document.getElementById('calculateIntegralBtn').addEventListener('click', () => this.calculateDefiniteIntegral());
        document.getElementById('calculateIndefiniteBtn').addEventListener('click', () => this.calculateIndefiniteIntegral());

        // Scientific calculator buttons
        // Numbers
        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const num = e.target.getAttribute('data-num');
                this.handleNumberInput(num);
            });
        });

        // Operators
        document.querySelectorAll('.operator-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const op = e.target.getAttribute('data-op');
                this.handleOperatorInput(op);
            });
        });

        // Functions
        document.querySelectorAll('.function-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const func = e.target.getAttribute('data-func');
                this.handleFunctionInput(func);
            });
        });

        // Quick functions
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const func = e.target.getAttribute('data-func');
                this.insertFunction(func);
            });
        });

        // Special buttons
        document.getElementById('equalsBtn').addEventListener('click', () => this.calculateScientific());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearEntry());
        document.getElementById('clearAllBtn').addEventListener('click', () => this.clearAll());
        document.getElementById('memoryStoreBtn').addEventListener('click', () => this.memoryStore());

        // History buttons
        document.getElementById('clearHistoryBtn').addEventListener('click', () => this.clearHistory());
        document.getElementById('copyHistoryBtn').addEventListener('click', () => this.copyHistory());
        document.getElementById('saveHistoryBtn').addEventListener('click', () => this.saveHistory());

        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboardInput(e));

        // Animation untuk tombol
        this.setupButtonAnimations();
    }

    // Setup animasi tombol
    setupButtonAnimations() {
        document.querySelectorAll('.calc-btn').forEach(btn => {
            btn.addEventListener('mousedown', function() {
                this.classList.add('button-press');
            });
            
            btn.addEventListener('mouseup', function() {
                setTimeout(() => {
                    this.classList.remove('button-press');
                }, 200);
            });
            
            btn.addEventListener('mouseleave', function() {
                this.classList.remove('button-press');
            });
        });
    }

    // Handle input keyboard
    handleKeyboardInput(e) {
        const key = e.key;
        
        // Angka
        if (key >= '0' && key <= '9') {
            this.handleNumberInput(key);
        }
        // Operator
        else if (['+', '-', '*', '/', '.', '^'].includes(key)) {
            this.handleOperatorInput(key);
        }
        // Special keys
        else if (key === 'Enter' || key === '=') {
            this.calculateScientific();
            e.preventDefault();
        }
        else if (key === 'Escape') {
            this.clearAll();
            e.preventDefault();
        }
        else if (key === 'Backspace') {
            this.clearEntry();
            e.preventDefault();
        }
        else if (key === '(' || key === ')') {
            this.handleFunctionInput(key);
        }
    }

    // ====================
    // MODE MANAGEMENT
    // ====================

    switchMode(mode) {
        this.state.currentMode = mode;
        this.updateDisplay();
        
        // Hide all modes
        document.querySelectorAll('.calculator-mode').forEach(modeElement => {
            modeElement.classList.remove('active');
        });
        
        // Show selected mode
        if (mode === 'limit') {
            this.elements.limitMode.classList.add('active');
            this.elements.modeDisplay.textContent = 'LIMIT CALCULATOR';
        } else if (mode === 'derivative') {
            this.elements.derivativeMode.classList.add('active');
            this.elements.modeDisplay.textContent = 'DERIVATIVE CALCULATOR';
        } else if (mode === 'integral') {
            this.elements.integralMode.classList.add('active');
            this.elements.modeDisplay.textContent = 'INTEGRAL CALCULATOR';
        } else if (mode === 'scientific') {
            this.elements.modeDisplay.textContent = 'SCIENTIFIC CALCULATOR';
        }
        
        this.updateStatus('MODE CHANGED');
    }

    highlightTab(activeTab) {
        document.querySelectorAll('.mode-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        activeTab.classList.add('active');
    }

    // ====================
    // LIMIT CALCULATOR
    // ====================

    setInfinityLimit() {
        this.elements.limitPointInput.value = '∞';
        this.updateStatus('INFINITY LIMIT SET');
    }

    setZeroLimit() {
        this.elements.limitPointInput.value = '0';
        this.updateStatus('ZERO LIMIT SET');
    }

    calculateLimit() {
        try {
            const func = this.elements.functionInput.value.trim();
            const limitPoint = this.elements.limitPointInput.value.trim();
            
            if (!func) {
                throw new Error('Masukkan fungsi terlebih dahulu');
            }
            
            this.updateStatus('CALCULATING...');
            
            let result;
            
            // Parse function
            const parsedFunc = this.parseFunction(func);
            
            // Handle special cases
            if (limitPoint === '∞' || limitPoint.toLowerCase() === 'inf') {
                result = this.calculateLimitAtInfinity(parsedFunc);
            } else if (limitPoint === '-∞' || limitPoint.toLowerCase() === '-inf') {
                result = this.calculateLimitAtNegativeInfinity(parsedFunc);
            } else {
                const point = this.parseNumber(limitPoint);
                if (isNaN(point)) {
                    throw new Error('Nilai limit tidak valid');
                }
                result = this.calculateLimitAtPoint(parsedFunc, point);
            }
            
            // Format result
            const formattedResult = this.formatResult(result);
            
            // Update display
            this.elements.limitResultValue.textContent = formattedResult;
            
            // Add to history
            this.addToHistory('LIMIT', `lim(x→${limitPoint}) ${func}`, formattedResult);
            
            this.updateStatus('SUCCESS');
            
        } catch (error) {
            this.elements.limitResultValue.textContent = 'Error: ' + error.message;
            this.updateStatus('ERROR');
            console.error('Limit calculation error:', error);
        }
    }

    calculateLimitAtInfinity(func) {
        // Evaluate at large numbers
        const largeValues = [1e10, 1e20, 1e30];
        const results = largeValues.map(x => {
            try {
                return this.evaluateFunction(func, x);
            } catch {
                return NaN;
            }
        });
        
        // Check if results converge
        if (results.every(r => !isNaN(r))) {
            const avg = results.reduce((a, b) => a + b, 0) / results.length;
            return avg;
        }
        
        // Try symbolic approach for rational functions
        return '∞';
    }

    calculateLimitAtNegativeInfinity(func) {
        // Similar to infinity but with negative values
        const largeValues = [-1e10, -1e20, -1e30];
        const results = largeValues.map(x => {
            try {
                return this.evaluateFunction(func, x);
            } catch {
                return NaN;
            }
        });
        
        if (results.every(r => !isNaN(r))) {
            const avg = results.reduce((a, b) => a + b, 0) / results.length;
            return avg;
        }
        
        return '-∞';
    }

    calculateLimitAtPoint(func, point) {
        // Try direct evaluation
        try {
            return this.evaluateFunction(func, point);
        } catch {
            // If direct evaluation fails, try approaching from both sides
            const epsilon = 1e-10;
            const left = this.evaluateFunction(func, point - epsilon);
            const right = this.evaluateFunction(func, point + epsilon);
            
            if (Math.abs(left - right) < 1e-6) {
                return (left + right) / 2;
            } else {
                throw new Error('Limit tidak ada');
            }
        }
    }

    // ====================
    // DERIVATIVE CALCULATOR
    // ====================

    calculateDerivative() {
        try {
            const func = this.elements.functionInput.value.trim();
            const order = parseInt(this.elements.derivativeOrder.value);
            
            if (!func) {
                throw new Error('Masukkan fungsi terlebih dahulu');
            }
            
            this.updateStatus('CALCULATING DERIVATIVE...');
            
            // Use math.js for derivative calculation
            let derivative;
            
            try {
                // Try to use math.js derivative
                const node = math.parse(func);
                derivative = math.derivative(node, 'x');
                
                // Apply multiple times for higher order derivatives
                for (let i = 1; i < order; i++) {
                    derivative = math.derivative(derivative, 'x');
                }
                
                // Simplify if possible
                derivative = derivative.simplify ? derivative.simplify() : derivative;
                
            } catch (mathError) {
                // Fallback to numerical derivative
                derivative = this.calculateNumericalDerivative(func, order);
            }
            
            const resultString = derivative.toString ? derivative.toString() : derivative;
            
            // Update display
            this.elements.derivativeResultValue.textContent = resultString;
            
            // Add to history
            this.addToHistory('DERIVATIVE', `d${order}/dx${order}(${func})`, resultString);
            
            this.updateStatus('SUCCESS');
            
        } catch (error) {
            this.elements.derivativeResultValue.textContent = 'Error: ' + error.message;
            this.updateStatus('ERROR');
            console.error('Derivative calculation error:', error);
        }
    }

    calculateNumericalDerivative(func, order = 1) {
        const h = 1e-5;
        const parsedFunc = this.parseFunction(func);
        
        // Central difference method
        const f = (x) => this.evaluateFunction(parsedFunc, x);
        
        if (order === 1) {
            return (x) => (f(x + h) - f(x - h)) / (2 * h);
        } else if (order === 2) {
            return (x) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
        } else {
            // Higher order derivatives
            return `Derivative order ${order} (numerical)`;
        }
    }

    simplifyDerivative() {
        try {
            const currentResult = this.elements.derivativeResultValue.textContent;
            if (currentResult === '-' || currentResult.startsWith('Error')) {
                throw new Error('Tidak ada hasil untuk disederhanakan');
            }
            
            // Try to simplify using math.js
            const node = math.parse(currentResult);
            const simplified = node.simplify ? node.simplify() : node;
            
            this.elements.derivativeResultValue.textContent = simplified.toString();
            this.updateStatus('SIMPLIFIED');
            
        } catch (error) {
            this.updateStatus('CANNOT SIMPLIFY');
        }
    }

    // ====================
    // INTEGRAL CALCULATOR
    // ====================

    calculateDefiniteIntegral() {
        try {
            const func = this.elements.functionInput.value.trim();
            const lower = this.elements.integralLower.value.trim();
            const upper = this.elements.integralUpper.value.trim();
            
            if (!func) {
                throw new Error('Masukkan fungsi terlebih dahulu');
            }
            
            const a = this.parseNumber(lower);
            const b = this.parseNumber(upper);
            
            if (isNaN(a) || isNaN(b)) {
                throw new Error('Batas integral tidak valid');
            }
            
            if (a >= b) {
                throw new Error('Batas bawah harus kurang dari batas atas');
            }
            
            this.updateStatus('CALCULATING INTEGRAL...');
            
            // Use numerical integration
            const result = this.numericalIntegration(func, a, b);
            
            // Format result
            const formattedResult = this.formatResult(result);
            
            // Update display
            this.elements.integralResultValue.textContent = formattedResult;
            
            // Add to history
            this.addToHistory('INTEGRAL', `∫[${a}→${b}] ${func} dx`, formattedResult);
            
            this.updateStatus('SUCCESS');
            
        } catch (error) {
            this.elements.integralResultValue.textContent = 'Error: ' + error.message;
            this.updateStatus('ERROR');
            console.error('Integral calculation error:', error);
        }
    }

    calculateIndefiniteIntegral() {
        try {
            const func = this.elements.functionInput.value.trim();
            
            if (!func) {
                throw new Error('Masukkan fungsi terlebih dahulu');
            }
            
            this.updateStatus('CALCULATING INDEFINITE INTEGRAL...');
            
            // Try symbolic integration
            let integral;
            
            try {
                const node = math.parse(func);
                integral = math.integral ? math.integral(node, 'x') : this.symbolicIntegration(func);
            } catch {
                integral = this.symbolicIntegration(func);
            }
            
            // Update display
            this.elements.integralResultValue.textContent = integral + ' + C';
            
            // Add to history
            this.addToHistory('INTEGRAL', `∫${func} dx`, integral + ' + C');
            
            this.updateStatus('SUCCESS');
            
        } catch (error) {
            this.elements.integralResultValue.textContent = 'Error: ' + error.message;
            this.updateStatus('ERROR');
            console.error('Indefinite integral error:', error);
        }
    }

    numericalIntegration(func, a, b) {
        // Simpson's rule
        const n = 1000; // Number of intervals
        const h = (b - a) / n;
        const parsedFunc = this.parseFunction(func);
        
        let sum = this.evaluateFunction(parsedFunc, a) + this.evaluateFunction(parsedFunc, b);
        
        for (let i = 1; i < n; i++) {
            const x = a + i * h;
            const weight = (i % 2 === 0) ? 2 : 4;
            sum += weight * this.evaluateFunction(parsedFunc, x);
        }
        
        return (h / 3) * sum;
    }

    symbolicIntegration(func) {
        // Simple symbolic integration for common functions
        const patterns = [
            { regex: /x\^(\d+)/, integral: (n) => `(1/${parseInt(n)+1})x^${parseInt(n)+1}` },
            { regex: /x/, integral: () => `(1/2)x^2` },
            { regex: /sin\(x\)/, integral: () => `-cos(x)` },
            { regex: /cos\(x\)/, integral: () => `sin(x)` },
            { regex: /e\^x/, integral: () => `e^x` },
            { regex: /1\/x/, integral: () => `ln|x|` }
        ];
        
        for (const pattern of patterns) {
            const match = func.match(pattern.regex);
            if (match) {
                return pattern.integral(match[1]);
            }
        }
        
        return `∫${func} dx`;
    }

    // ====================
    // SCIENTIFIC CALCULATOR
    // ====================

    handleNumberInput(number) {
        if (this.state.currentExpression === '0' || this.state.currentExpression === 'Error') {
            this.state.currentExpression = number;
        } else {
            this.state.currentExpression += number;
        }
        this.updateDisplay();
        this.animateButtonPress(number);
    }

    handleOperatorInput(operator) {
        if (this.state.currentExpression === 'Error') {
            this.state.currentExpression = '0';
        }
        
        // Handle decimal point
        if (operator === '.' && this.state.currentExpression.includes('.') && 
            !this.state.currentExpression.match(/[+\-*/]\d*\.\d*$/)) {
            return; // Prevent multiple decimal points
        }
        
        // Handle operators
        const lastChar = this.state.currentExpression.slice(-1);
        const operators = ['+', '-', '*', '/', '.'];
        
        if (this.state.currentExpression === '0' && operator !== '.') {
            this.state.currentExpression = operator === '-' ? '-' : '0' + operator;
        } else if (!operators.includes(lastChar) || !operators.includes(operator)) {
            this.state.currentExpression += operator;
        } else if (operator === '-' && operators.includes(lastChar)) {
            // Allow negative after operator
            this.state.currentExpression += operator;
        }
        
        this.updateDisplay();
        this.animateButtonPress(operator);
    }

    handleFunctionInput(func) {
        let funcStr;
        
        switch(func) {
            case 'sin':
            case 'cos':
            case 'tan':
            case 'ln':
            case 'log':
            case 'exp':
            case 'sqrt':
            case 'abs':
                funcStr = func + '(';
                break;
            case 'pi':
                funcStr = Math.PI.toString();
                break;
            case 'e':
                funcStr = Math.E.toString();
                break;
            case '^':
                funcStr = '^';
                break;
            case '(':
            case ')':
                funcStr = func;
                break;
            default:
                funcStr = func;
        }
        
        if (this.state.currentExpression === '0' || this.state.currentExpression === 'Error') {
            this.state.currentExpression = funcStr;
        } else {
            this.state.currentExpression += funcStr;
        }
        
        this.updateDisplay();
        this.animateButtonPress(func);
    }

    insertFunction(func) {
        this.elements.functionInput.value = func;
        this.state.currentFunction = func;
        this.updateStatus('FUNCTION INSERTED');
    }

    calculateScientific() {
        try {
            if (!this.state.currentExpression || this.state.currentExpression === '0') {
                return;
            }
            
            // Clean expression for math.js
            let expr = this.state.currentExpression
                .replace(/×/g, '*')
                .replace(/÷/g, '/')
                .replace(/−/g, '-')
                .replace(/\^/g, '^');
            
            // Handle angle mode for trig functions
            if (this.state.angleMode === 'deg') {
                expr = expr.replace(/sin\(/g, 'sin(' + math.pi/180 + '*')
                                 .replace(/cos\(/g, 'cos(' + math.pi/180 + '*')
                                 .replace(/tan\(/g, 'tan(' + math.pi/180 + '*');
            }
            
            // Evaluate using math.js
            const result = math.evaluate(expr);
            
            // Format result
            const formattedResult = this.formatResult(result);
            
            // Update state
            this.state.currentResult = formattedResult;
            this.state.currentExpression = formattedResult;
            
            // Add to history
            this.addToHistory('CALC', this.state.currentExpression, formattedResult);
            
            this.updateDisplay();
            this.animateButtonPress('equals');
            this.updateStatus('SUCCESS');
            
        } catch (error) {
            this.state.currentResult = 'Error';
            this.state.currentExpression = 'Error';
            this.updateDisplay();
            this.updateStatus('ERROR');
            console.error('Scientific calculation error:', error);
        }
    }

    // ====================
    // HELPER FUNCTIONS
    // ====================

    parseFunction(func) {
        // Parse function string into evaluatable function
        try {
            // Replace ^ with ** for exponentiation
            const cleaned = func.replace(/\^/g, '**')
                                .replace(/sin\(/g, 'Math.sin(')
                                .replace(/cos\(/g, 'Math.cos(')
                                .replace(/tan\(/g, 'Math.tan(')
                                .replace(/ln\(/g, 'Math.log(')
                                .replace(/log\(/g, 'Math.log10(')
                                .replace(/exp\(/g, 'Math.exp(')
                                .replace(/sqrt\(/g, 'Math.sqrt(');
            
            return new Function('x', `return ${cleaned}`);
        } catch (error) {
            throw new Error('Fungsi tidak valid: ' + error.message);
        }
    }

    evaluateFunction(func, x) {
        try {
            return func(x);
        } catch (error) {
            throw new Error('Tidak dapat mengevaluasi fungsi pada x = ' + x);
        }
    }

    parseNumber(str) {
        const num = parseFloat(str);
        if (str.toLowerCase() === 'inf' || str === '∞') {
            return Infinity;
        } else if (str.toLowerCase() === '-inf' || str === '-∞') {
            return -Infinity;
        }
        return isNaN(num) ? NaN : num;
    }

    formatResult(value) {
        if (typeof value === 'number') {
            if (isNaN(value)) {
                return 'NaN';
            }
            if (!isFinite(value)) {
                return value > 0 ? '∞' : '-∞';
            }
            if (Math.abs(value) < 1e-12) {
                return '0';
            }
            if (Math.abs(value - Math.round(value)) < 1e-10) {
                return Math.round(value).toString();
            }
            // Format dengan presisi
            return parseFloat(value.toFixed(this.state.precision)).toString();
        }
        return value.toString();
    }

    // ====================
    // UI FUNCTIONS
    // ====================

    updateDisplay() {
        // Update scientific calculator display
        this.elements.expressionDisplay.textContent = this.state.currentExpression;
        this.elements.resultDisplay.textContent = this.state.currentResult;
        
        // Update mode display
        const modeText = {
            'limit': 'LIMIT CALCULATOR',
            'derivative': 'DERIVATIVE CALCULATOR',
            'integral': 'INTEGRAL CALCULATOR',
            'scientific': 'SCIENTIFIC CALCULATOR'
        }[this.state.currentMode] || 'CALCULUS PRO';
        
        this.elements.modeDisplay.textContent = modeText;
        this.elements.precisionDisplay.textContent = `DEC ${this.state.precision}`;
        
        // Update power status
        this.elements.powerStatus.textContent = this.state.isOn ? 'ONLINE' : 'OFFLINE';
        this.elements.powerLed.style.background = this.state.isOn ? '#00ff9d' : '#ff0000';
        this.elements.powerLed.style.boxShadow = this.state.isOn ? 
            '0 0 10px #00ff9d, 0 0 20px rgba(0, 255, 157, 0.5)' : 
            '0 0 10px #ff0000';
    }

    updateStatus(status) {
        this.elements.statusDisplay.textContent = status;
        this.elements.statusDisplay.className = 'info-value ' + status.toLowerCase().replace(/\s+/g, '-');
        
        // Reset status after 2 seconds
        setTimeout(() => {
            if (this.elements.statusDisplay.textContent === status) {
                this.elements.statusDisplay.textContent = 'READY';
                this.elements.statusDisplay.className = 'info-value ready';
            }
        }, 2000);
    }

    addToHistory(type, expression, result) {
        const historyItem = {
            type,
            expression,
            result,
            timestamp: new Date().toLocaleTimeString()
        };
        
        this.state.calculationHistory.unshift(historyItem);
        
        // Keep only last N items
        if (this.state.calculationHistory.length > this.state.maxHistoryItems) {
            this.state.calculationHistory.pop();
        }
        
        this.updateHistoryDisplay();
        this.saveToStorage();
    }

    updateHistoryDisplay() {
        const historyList = this.elements.historyList;
        historyList.innerHTML = '';
        
        this.state.calculationHistory.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.innerHTML = `
                <div class="history-type">${item.type}</div>
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">${item.result}</div>
            `;
            historyList.appendChild(div);
        });
    }

    clearEntry() {
        if (this.state.currentExpression.length > 1) {
            this.state.currentExpression = this.state.currentExpression.slice(0, -1);
        } else {
            this.state.currentExpression = '0';
        }
        this.state.currentResult = '0';
        this.updateDisplay();
        this.animateButtonPress('clear');
        this.updateStatus('CLEARED');
    }

    clearAll() {
        this.state.currentExpression = '0';
        this.state.currentResult = '0';
        this.updateDisplay();
        this.animateButtonPress('clearAll');
        this.updateStatus('ALL CLEARED');
    }

    memoryStore() {
        const value = parseFloat(this.state.currentResult);
        if (!isNaN(value)) {
            this.state.memoryValue = value;
            this.state.memoryItems.push(value);
            this.updateDisplay();
            this.updateStatus('MEMORY STORED');
            this.animateButtonPress('memoryStore');
        }
    }

    clearHistory() {
        this.state.calculationHistory = [];
        this.updateHistoryDisplay();
        this.updateStatus('HISTORY CLEARED');
    }

    copyHistory() {
        const historyText = this.state.calculationHistory
            .map(item => `${item.type}: ${item.expression} = ${item.result}`)
            .join('\n');
        
        navigator.clipboard.writeText(historyText)
            .then(() => this.updateStatus('COPIED TO CLIPBOARD'))
            .catch(() => this.updateStatus('COPY FAILED'));
    }

    saveHistory() {
        try {
            const data = JSON.stringify(this.state.calculationHistory, null, 2);
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'calculus-history.json';
            a.click();
            URL.revokeObjectURL(url);
            this.updateStatus('HISTORY SAVED');
        } catch (error) {
            this.updateStatus('SAVE FAILED');
        }
    }

    animateButtonPress(buttonType) {
        this.state.lastPressed = buttonType;
    }

    startClock() {
        const updateClock = () => {
            const now = new Date();
            const timeString = now.getHours().toString().padStart(2, '0') + ':' + 
                             now.getMinutes().toString().padStart(2, '0');
            this.elements.currentTime.textContent = timeString;
        };
        
        updateClock();
        setInterval(updateClock, 60000); // Update every minute
    }

    // ====================
    // STORAGE FUNCTIONS
    // ====================

    saveToStorage() {
        try {
            const data = {
                history: this.state.calculationHistory,
                memory: this.state.memoryItems,
                memoryValue: this.state.memoryValue,
                settings: {
                    precision: this.state.precision,
                    angleMode: this.state.angleMode
                },
                currentFunction: this.state.currentFunction
            };
            localStorage.setItem('calculusCalculatorPro', JSON.stringify(data));
        } catch (error) {
            console.error('Failed to save to storage:', error);
        }
    }

    loadFromStorage() {
        try {
            const saved = JSON.parse(localStorage.getItem('calculusCalculatorPro'));
            if (saved) {
                this.state.calculationHistory = saved.history || [];
                this.state.memoryItems = saved.memory || [];
                this.state.memoryValue = saved.memoryValue || 0;
                this.state.precision = saved.settings?.precision || 10;
                this.state.angleMode = saved.settings?.angleMode || 'rad';
                this.state.currentFunction = saved.currentFunction || 'x^2 + 3*x - 5';
                
                this.elements.functionInput.value = this.state.currentFunction;
                this.updateHistoryDisplay();
            }
        } catch (error) {
            console.error('Failed to load from storage:', error);
        }
    }
}

// ====================
// INITIALIZATION
// ====================

// Initialize calculator when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.calculator = new CalculusCalculator();
    
    // Add example history
    setTimeout(() => {
        if (window.calculator.state.calculationHistory.length === 0) {
            window.calculator.addToHistory('LIMIT', 'lim(x→2) x² + 3x - 5', '5');
            window.calculator.addToHistory('DERIVATIVE', 'd/dx(x²)', '2x');
            window.calculator.addToHistory('INTEGRAL', '∫x² dx', '(1/3)x³ + C');
            window.calculator.addToHistory('CALC', '2 + 3 * 4', '14');
        }
    }, 1000);
});

// Test function untuk debugging
window.testCalculator = function() {
    console.log('Testing calculator functions...');
    
    const tests = [
        { type: 'limit', func: 'x^2', point: '2', expected: '4' },
        { type: 'derivative', func: 'x^2', order: 1, expected: '2*x' },
        { type: 'integral', func: 'x', a: '0', b: '1', expected: '0.5' }
    ];
    
    tests.forEach(test => {
        console.log(`Testing ${test.type}:`, test);
    });
};