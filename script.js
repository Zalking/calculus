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
      currentMode: "limit",

      // Function input
      currentFunction: "x^2 + 3*x - 5",

      // Scientific calculator
      currentExpression: "0",
      currentResult: "0",

      // History
      calculationHistory: [],
      maxHistoryItems: 20,

      // Status
      isOn: true,

      // Memory
      memoryValue: 0,
      memoryItems: [],

      // Settings
      precision: 10,
      angleMode: "rad",
    };

    // DOM Elements
    this.elements = {
      // Display
      modeDisplay: document.getElementById("modeDisplay"),
      statusDisplay: document.getElementById("statusDisplay"),
      precisionDisplay: document.getElementById("precisionDisplay"),
      currentTime: document.getElementById("currentTime"),
      expressionDisplay: document.getElementById("expressionDisplay"),
      resultDisplay: document.getElementById("resultDisplay"),

      // Mode tabs
      modeTabs: document.querySelectorAll(".mode-tab"),
      limitMode: document.getElementById("limitMode"),
      derivativeMode: document.getElementById("derivativeMode"),
      integralMode: document.getElementById("integralMode"),

      // Function input
      functionInput: document.getElementById("functionInput"),
      functionExamples: document.getElementById("functionExamples"),

      // Limit calculator
      limitPointInput: document.getElementById("limitPointInput"),
      limitResultValue: document.getElementById("limitResultValue"),

      // Derivative calculator
      derivativeOrder: document.getElementById("derivativeOrder"),
      derivativeResultValue: document.getElementById("derivativeResultValue"),

      // Integral calculator
      integralLower: document.getElementById("integralLower"),
      integralUpper: document.getElementById("integralUpper"),
      integralResultValue: document.getElementById("integralResultValue"),

      // History
      historyList: document.getElementById("historyList"),

      // Status
      powerLed: document.getElementById("powerLed"),
      powerStatus: document.getElementById("powerStatus"),

      // Settings
      angleModeSelect: document.getElementById("angleMode"),
      precisionSelect: document.getElementById("precisionSelect"),
    };

    // Math.js
    this.math = window.math;
    this.scope = {};
  }

  // Setup Math.js
  setupMathJS() {
    // Configure math.js
    this.math.config({
      number: "number",
      precision: this.state.precision,
      matrix: "Array",
    });

    // Create scope
    this.scope = {
      x: 1,
      e: this.math.e,
      pi: this.math.pi,
      sin: this.math.sin,
      cos: this.math.cos,
      tan: this.math.tan,
      ln: this.math.log,
      log: this.math.log10,
      exp: this.math.exp,
      sqrt: this.math.sqrt,
      abs: this.math.abs,
    };
  }

  // Setup semua event listeners
  setupEventListeners() {
    // Mode tabs
    this.elements.modeTabs.forEach((tab) => {
      tab.addEventListener("click", (e) => {
        const mode = tab.getAttribute("data-mode");
        this.switchMode(mode);
        this.highlightTab(tab);
      });
    });

    // Function input
    this.elements.functionInput.addEventListener("input", (e) => {
      this.state.currentFunction = e.target.value;
    });

    // Function examples dropdown
    this.elements.functionExamples.addEventListener("change", (e) => {
      if (e.target.value) {
        this.elements.functionInput.value = e.target.value;
        this.state.currentFunction = e.target.value;
        this.updateStatus("CONTOH DIMASUKKAN");
        e.target.value = "";
      }
    });

    // Limit calculator buttons
    document
      .getElementById("calculateLimitBtn")
      .addEventListener("click", () => this.calculateLimit());
    document
      .getElementById("limitInfBtn")
      .addEventListener("click", () => this.setInfinityLimit());
    document
      .getElementById("limitZeroBtn")
      .addEventListener("click", () => this.setZeroLimit());
    document
      .getElementById("resetLimitBtn")
      .addEventListener("click", () => this.resetLimitInputs());

    // Derivative calculator buttons
    document
      .getElementById("calculateDerivativeBtn")
      .addEventListener("click", () => this.calculateDerivative());
    document
      .getElementById("simplifyDerivativeBtn")
      .addEventListener("click", () => this.simplifyDerivative());
    document
      .getElementById("resetDerivativeBtn")
      .addEventListener("click", () => this.resetDerivativeInputs());

    // Integral calculator buttons
    document
      .getElementById("calculateIntegralBtn")
      .addEventListener("click", () => this.calculateDefiniteIntegral());
    document
      .getElementById("calculateIndefiniteBtn")
      .addEventListener("click", () => this.calculateIndefiniteIntegral());
    document
      .getElementById("resetIntegralBtn")
      .addEventListener("click", () => this.resetIntegralInputs());

    // Scientific calculator buttons
    document.querySelectorAll(".number-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const num = btn.getAttribute("data-num");
        this.handleNumberInput(num);
      });
    });

    document.querySelectorAll(".operator-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const op = btn.getAttribute("data-op");
        this.handleOperatorInput(op);
      });
    });

    document.querySelectorAll(".function-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const func = btn.getAttribute("data-func");
        this.handleFunctionInput(func);
      });
    });

    document.querySelectorAll(".quick-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const func = btn.getAttribute("data-func");
        this.insertQuickFunction(func);
      });
    });

    // Special buttons
    document
      .getElementById("equalsBtn")
      .addEventListener("click", () => this.calculateScientific());
    document
      .getElementById("clearBtn")
      .addEventListener("click", () => this.clearEntry());
    document
      .getElementById("clearAllBtn")
      .addEventListener("click", () => this.clearAll());
    document
      .getElementById("memoryStoreBtn")
      .addEventListener("click", () => this.memoryStore());

    // History buttons
    document
      .getElementById("clearHistoryBtn")
      .addEventListener("click", () => this.clearHistory());
    document
      .getElementById("copyHistoryBtn")
      .addEventListener("click", () => this.copyHistory());
    document
      .getElementById("saveHistoryBtn")
      .addEventListener("click", () => this.saveHistory());

    // Settings
    this.elements.angleModeSelect.addEventListener("change", (e) => {
      this.state.angleMode = e.target.value;
      this.updateStatus("MODE SUDUT DIUBAH");
    });

    this.elements.precisionSelect.addEventListener("change", (e) => {
      this.state.precision = parseInt(e.target.value);
      this.math.config({ precision: this.state.precision });
      this.updateDisplay();
      this.updateStatus("PRESISI DIUBAH");
    });

    // Keyboard support
    document.addEventListener("keydown", (e) => this.handleKeyboardInput(e));

    // Auto-clear inputs on focus
    this.setupInputClearing();

    // Button animations
    this.setupButtonAnimations();
  }

  setupInputClearing() {
    // Clear integral bounds when focused
    this.elements.integralLower.addEventListener("focus", (e) => {
      if (e.target.value === "0") {
        e.target.value = "";
      }
    });

    this.elements.integralUpper.addEventListener("focus", (e) => {
      if (e.target.value === "1") {
        e.target.value = "";
      }
    });

    // Clear limit input when focused
    this.elements.limitPointInput.addEventListener("focus", (e) => {
      if (e.target.value === "2") {
        e.target.select();
      }
    });
  }

  setupButtonAnimations() {
    document.querySelectorAll(".calc-btn").forEach((btn) => {
      btn.addEventListener("mousedown", function () {
        this.classList.add("button-press");
      });

      btn.addEventListener("mouseup", function () {
        setTimeout(() => {
          this.classList.remove("button-press");
        }, 150);
      });

      btn.addEventListener("mouseleave", function () {
        this.classList.remove("button-press");
      });
    });
  }

  // Handle keyboard input
  handleKeyboardInput(e) {
    // Prevent default for keys we handle
    if (["Enter", "=", "Escape", "Backspace"].includes(e.key)) {
      e.preventDefault();
    }

    // Numbers
    if (e.key >= "0" && e.key <= "9") {
      this.handleNumberInput(e.key);
    }
    // Operators
    else if (["+", "-", "*", "/", "."].includes(e.key)) {
      this.handleOperatorInput(e.key);
    }
    // Enter/equals
    else if (e.key === "Enter" || e.key === "=") {
      this.calculateScientific();
    }
    // Escape
    else if (e.key === "Escape") {
      this.clearAll();
    }
    // Backspace
    else if (e.key === "Backspace") {
      this.clearEntry();
    }
    // Parentheses
    else if (e.key === "(" || e.key === ")") {
      this.handleFunctionInput(e.key);
    }
  }

  // ====================
  // MODE MANAGEMENT
  // ====================

  switchMode(mode) {
    this.state.currentMode = mode;

    // Hide all modes
    document.querySelectorAll(".calculator-mode").forEach((modeElement) => {
      modeElement.classList.remove("active");
    });

    // Show selected mode
    let modeText = "";
    switch (mode) {
      case "limit":
        this.elements.limitMode.classList.add("active");
        modeText = "LIMIT CALCULATOR";
        break;
      case "derivative":
        this.elements.derivativeMode.classList.add("active");
        modeText = "DERIVATIVE CALCULATOR";
        break;
      case "integral":
        this.elements.integralMode.classList.add("active");
        modeText = "INTEGRAL CALCULATOR";
        break;
      case "scientific":
        modeText = "SCIENTIFIC CALCULATOR";
        break;
    }

    this.elements.modeDisplay.textContent = modeText;
    this.updateStatus("MODE DIUBAH");
  }

  highlightTab(activeTab) {
    this.elements.modeTabs.forEach((tab) => {
      tab.classList.remove("active");
    });
    activeTab.classList.add("active");
  }

  // ====================
  // LIMIT CALCULATOR
  // ====================

  setInfinityLimit() {
    this.elements.limitPointInput.value = "∞";
    this.updateStatus("BATAS TAK HINGGA");
  }

  setZeroLimit() {
    this.elements.limitPointInput.value = "0";
    this.updateStatus("BATAS NOL");
  }

  resetLimitInputs() {
    this.elements.limitPointInput.value = "2";
    this.elements.limitResultValue.textContent = "-";
    this.updateStatus("INPUT RESET");
  }

  calculateLimit() {
    try {
      const func = this.elements.functionInput.value.trim();
      const limitPoint = this.elements.limitPointInput.value.trim();

      if (!func) {
        throw new Error("Masukkan fungsi terlebih dahulu");
      }

      this.updateStatus("MENGHITUNG...");

      let result;

      if (limitPoint === "∞" || limitPoint.toLowerCase() === "inf") {
        result = this.calculateLimitAtInfinity(func);
      } else if (limitPoint === "-∞" || limitPoint.toLowerCase() === "-inf") {
        result = this.calculateLimitAtNegativeInfinity(func);
      } else {
        const point = this.parseNumber(limitPoint);
        if (isNaN(point)) {
          throw new Error("Nilai limit tidak valid");
        }
        result = this.calculateLimitAtPoint(func, point);
      }

      const formattedResult = this.formatResult(result);
      this.elements.limitResultValue.textContent = formattedResult;

      this.addToHistory(
        "LIMIT",
        `lim(x→${limitPoint}) ${func}`,
        formattedResult
      );
      this.updateStatus("SUKSES");
    } catch (error) {
      this.elements.limitResultValue.textContent = `Error: ${error.message}`;
      this.updateStatus("ERROR");
      console.error("Limit error:", error);
    }
  }

  calculateLimitAtInfinity(func) {
    // Evaluate at large positive numbers
    try {
      const largeValues = [1e6, 1e8, 1e10];
      const results = largeValues.map((x) =>
        this.evaluateMathExpression(func, x)
      );

      // Check if results converge
      const avg = results.reduce((a, b) => a + b, 0) / results.length;
      const variance =
        results.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) /
        results.length;

      if (variance < 1e-10) {
        return avg;
      } else if (results.every((r) => r > 1e100)) {
        return Infinity;
      } else {
        return "∞";
      }
    } catch {
      return "∞";
    }
  }

  calculateLimitAtNegativeInfinity(func) {
    // Evaluate at large negative numbers
    try {
      const largeValues = [-1e6, -1e8, -1e10];
      const results = largeValues.map((x) =>
        this.evaluateMathExpression(func, x)
      );

      const avg = results.reduce((a, b) => a + b, 0) / results.length;
      const variance =
        results.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) /
        results.length;

      if (variance < 1e-10) {
        return avg;
      } else if (results.every((r) => r < -1e100)) {
        return -Infinity;
      } else {
        return "-∞";
      }
    } catch {
      return "-∞";
    }
  }

  calculateLimitAtPoint(func, point) {
    try {
      // Try direct evaluation
      return this.evaluateMathExpression(func, point);
    } catch {
      // Try approaching from both sides
      const epsilon = 1e-7;
      try {
        const left = this.evaluateMathExpression(func, point - epsilon);
        const right = this.evaluateMathExpression(func, point + epsilon);

        if (Math.abs(left - right) < 1e-6) {
          return (left + right) / 2;
        } else {
          throw new Error("Limit tidak ada");
        }
      } catch {
        throw new Error("Tidak dapat menghitung limit");
      }
    }
  }

  // ====================
  // DERIVATIVE CALCULATOR
  // ====================

  resetDerivativeInputs() {
    this.elements.derivativeOrder.value = "1";
    this.elements.derivativeResultValue.textContent = "-";
    this.updateStatus("INPUT RESET");
  }

  calculateDerivative() {
    try {
      const func = this.elements.functionInput.value.trim();
      const order = parseInt(this.elements.derivativeOrder.value);

      if (!func) {
        throw new Error("Masukkan fungsi terlebih dahulu");
      }

      this.updateStatus("MENGHITUNG TURUNAN...");

      let derivative;

      try {
        // Try symbolic derivative using math.js
        const node = this.math.parse(func);
        derivative = this.math.derivative(node, "x");

        for (let i = 1; i < order; i++) {
          derivative = this.math.derivative(derivative, "x");
        }

        derivative = derivative.toString();
      } catch {
        // Fallback to numerical derivative
        derivative = this.calculateNumericalDerivative(func, order);
      }

      // Simplify if possible
      try {
        const simplified = this.math.simplify(derivative);
        derivative = simplified.toString();
      } catch {
        // Keep original if can't simplify
      }

      this.elements.derivativeResultValue.textContent = derivative;

      this.addToHistory(
        "DERIVATIVE",
        `d${order}/dx${order}(${func})`,
        derivative
      );
      this.updateStatus("SUKSES");
    } catch (error) {
      this.elements.derivativeResultValue.textContent = `Error: ${error.message}`;
      this.updateStatus("ERROR");
      console.error("Derivative error:", error);
    }
  }

  calculateNumericalDerivative(func, order) {
    const h = 1e-5;

    if (order === 1) {
      return `(f(x + ${h}) - f(x - ${h})) / (2 * ${h})`;
    } else if (order === 2) {
      return `(f(x + ${h}) - 2f(x) + f(x - ${h})) / (${h}^2)`;
    } else {
      return `Turunan numerik orde ${order}`;
    }
  }

  simplifyDerivative() {
    try {
      const current = this.elements.derivativeResultValue.textContent;
      if (current === "-" || current.startsWith("Error")) {
        throw new Error("Tidak ada hasil untuk disederhanakan");
      }

      const simplified = this.math.simplify(current);
      this.elements.derivativeResultValue.textContent = simplified.toString();
      this.updateStatus("DISEDERHANAKAN");
    } catch (error) {
      this.updateStatus("TIDAK DAPAT DISEDERHANAKAN");
    }
  }

  // ====================
  // INTEGRAL CALCULATOR
  // ====================

  resetIntegralInputs() {
    this.elements.integralLower.value = "";
    this.elements.integralUpper.value = "";
    this.elements.integralResultValue.textContent = "-";
    this.updateStatus("INPUT RESET");
  }

  calculateDefiniteIntegral() {
    try {
      const func = this.elements.functionInput.value.trim();
      const lower = this.elements.integralLower.value.trim();
      const upper = this.elements.integralUpper.value.trim();

      if (!func) {
        throw new Error("Masukkan fungsi terlebih dahulu");
      }

      if (lower === "" || upper === "") {
        this.calculateIndefiniteIntegral();
        return;
      }

      const a = this.parseNumber(lower);
      const b = this.parseNumber(upper);

      if (isNaN(a) || isNaN(b)) {
        throw new Error("Batas integral tidak valid");
      }

      if (a >= b) {
        throw new Error("Batas bawah harus kurang dari batas atas");
      }

      this.updateStatus("MENGHITUNG INTEGRAL...");

      const result = this.numericalIntegration(func, a, b);
      const formattedResult = this.formatResult(result);

      this.elements.integralResultValue.textContent = formattedResult;

      this.addToHistory("INTEGRAL", `∫[${a}→${b}] ${func} dx`, formattedResult);
      this.updateStatus("SUKSES");
    } catch (error) {
      this.elements.integralResultValue.textContent = `Error: ${error.message}`;
      this.updateStatus("ERROR");
      console.error("Integral error:", error);
    }
  }

  calculateIndefiniteIntegral() {
    try {
      const func = this.elements.functionInput.value.trim();

      if (!func) {
        throw new Error("Masukkan fungsi terlebih dahulu");
      }

      this.updateStatus("MENGHITUNG INTEGRAL TAK TENTU...");

      let integral;

      try {
        // Try symbolic integration
        const node = this.math.parse(func);
        const integralNode = this.math.integral
          ? this.math.integral(node, "x")
          : null;

        if (integralNode) {
          integral = integralNode.toString();
        } else {
          integral = this.symbolicIntegration(func);
        }
      } catch {
        integral = this.symbolicIntegration(func);
      }

      this.elements.integralResultValue.textContent = integral + " + C";

      this.addToHistory("INTEGRAL", `∫${func} dx`, integral + " + C");
      this.updateStatus("SUKSES");
    } catch (error) {
      this.elements.integralResultValue.textContent = `Error: ${error.message}`;
      this.updateStatus("ERROR");
      console.error("Indefinite integral error:", error);
    }
  }

  numericalIntegration(func, a, b) {
    // Simpson's rule
    const n = 1000;
    const h = (b - a) / n;

    let sum =
      this.evaluateMathExpression(func, a) +
      this.evaluateMathExpression(func, b);

    for (let i = 1; i < n; i++) {
      const x = a + i * h;
      const weight = i % 2 === 0 ? 2 : 4;
      sum += weight * this.evaluateMathExpression(func, x);
    }

    return (h / 3) * sum;
  }

  symbolicIntegration(func) {
    // Simple pattern matching for common integrals
    const patterns = [
      {
        regex: /x\^(\d+)/,
        integral: (n) => `(1/${parseInt(n) + 1})x^${parseInt(n) + 1}`,
      },
      { regex: /x/, integral: () => `(1/2)x^2` },
      { regex: /sin\(x\)/, integral: () => `-cos(x)` },
      { regex: /cos\(x\)/, integral: () => `sin(x)` },
      { regex: /e\^x/, integral: () => `e^x` },
      { regex: /1\/x/, integral: () => `ln|x|` },
      { regex: /a\^x/, integral: () => `a^x/ln(a)` },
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
    if (
      this.state.currentExpression === "0" ||
      this.state.currentExpression === "Error"
    ) {
      this.state.currentExpression = number;
    } else {
      this.state.currentExpression += number;
    }
    this.updateDisplay();
  }

  handleOperatorInput(operator) {
    if (this.state.currentExpression === "Error") {
      this.state.currentExpression = "0";
    }

    const lastChar = this.state.currentExpression.slice(-1);
    const operators = ["+", "-", "*", "/"];

    if (
      operator === "." &&
      this.state.currentExpression.includes(".") &&
      !this.state.currentExpression.match(/[+\-*/]\d*\.\d*$/)
    ) {
      return;
    }

    if (this.state.currentExpression === "0" && operator !== ".") {
      this.state.currentExpression = operator === "-" ? "-" : "0" + operator;
    } else if (!operators.includes(lastChar) || !operators.includes(operator)) {
      this.state.currentExpression += operator;
    } else if (operator === "-" && operators.includes(lastChar)) {
      this.state.currentExpression += operator;
    }

    this.updateDisplay();
  }

  handleFunctionInput(func) {
    let funcStr = func;

    switch (func) {
      case "sin":
      case "cos":
      case "tan":
      case "ln":
      case "log":
      case "exp":
      case "sqrt":
      case "abs":
        funcStr = func + "(";
        break;
      case "pi":
        funcStr = "pi";
        break;
      case "e":
        funcStr = "e";
        break;
      case "^":
        funcStr = "^";
        break;
    }

    if (
      this.state.currentExpression === "0" ||
      this.state.currentExpression === "Error"
    ) {
      this.state.currentExpression = funcStr;
    } else {
      this.state.currentExpression += funcStr;
    }

    this.updateDisplay();
  }

  insertQuickFunction(func) {
    this.elements.functionInput.value = func;
    this.state.currentFunction = func;
    this.updateStatus("FUNGSI DIMASUKKAN");
  }

  calculateScientific() {
    try {
      if (
        !this.state.currentExpression ||
        this.state.currentExpression === "0"
      ) {
        return;
      }

      let expr = this.state.currentExpression
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-");

      // Handle angle mode
      if (this.state.angleMode === "deg") {
        expr = expr
          .replace(/sin\(/g, "sin(pi/180*")
          .replace(/cos\(/g, "cos(pi/180*")
          .replace(/tan\(/g, "tan(pi/180*");
      }

      const result = this.math.evaluate(expr);
      const formattedResult = this.formatResult(result);

      this.state.currentResult = formattedResult;

      this.addToHistory("CALC", this.state.currentExpression, formattedResult);

      this.updateDisplay();
      this.updateStatus("SUKSES");
    } catch (error) {
      this.state.currentResult = "Error";
      this.updateDisplay();
      this.updateStatus("ERROR");
      console.error("Scientific calculation error:", error);
    }
  }

  clearEntry() {
    if (this.state.currentExpression.length > 1) {
      this.state.currentExpression = this.state.currentExpression.slice(0, -1);
    } else {
      this.state.currentExpression = "0";
      this.state.currentResult = "0";
    }
    this.updateDisplay();
    this.updateStatus("DIBERSIHKAN");
  }

  clearAll() {
    this.state.currentExpression = "0";
    this.state.currentResult = "0";
    this.updateDisplay();
    this.updateStatus("SEMUA BERSIH");
  }

  memoryStore() {
    const value = parseFloat(this.state.currentResult);
    if (!isNaN(value)) {
      this.state.memoryValue = value;
      this.state.memoryItems.push(value);
      this.updateStatus("DISIMPAN DI MEMORI");
    }
  }

  // ====================
  // HELPER FUNCTIONS
  // ====================

  evaluateMathExpression(func, x) {
    try {
      // Replace x with value
      const expr = func.replace(/x/g, `(${x})`);
      return this.math.evaluate(expr);
    } catch (error) {
      throw new Error(`Tidak dapat mengevaluasi fungsi pada x = ${x}`);
    }
  }

  parseNumber(str) {
    if (str.toLowerCase() === "inf" || str === "∞") {
      return Infinity;
    } else if (str.toLowerCase() === "-inf" || str === "-∞") {
      return -Infinity;
    }
    const num = parseFloat(str);
    return isNaN(num) ? NaN : num;
  }

  formatResult(value) {
    if (typeof value === "number") {
      if (isNaN(value)) return "NaN";
      if (!isFinite(value)) return value > 0 ? "∞" : "-∞";
      if (Math.abs(value) < 1e-12) return "0";
      if (Math.abs(value - Math.round(value)) < 1e-10)
        return Math.round(value).toString();

      // Format dengan presisi
      return parseFloat(value.toFixed(this.state.precision)).toString();
    }
    return value.toString();
  }

  // ====================
  // UI FUNCTIONS
  // ====================

  updateDisplay() {
    // Update scientific calculator
    this.elements.expressionDisplay.textContent = this.state.currentExpression;
    this.elements.resultDisplay.textContent = this.state.currentResult;

    // Update info bar
    this.elements.precisionDisplay.textContent = `DEC ${this.state.precision}`;

    // Update power status
    this.elements.powerStatus.textContent = "ONLINE";
    this.elements.powerLed.style.background = "#00ff9d";
    this.elements.powerLed.style.boxShadow =
      "0 0 10px #00ff9d, 0 0 20px rgba(0, 255, 157, 0.5)";
  }

  updateStatus(status) {
    this.elements.statusDisplay.textContent = status;

    // Set status class
    const statusClass = status
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

    this.elements.statusDisplay.className = "info-value " + statusClass;

    // Reset to ready after 2 seconds
    setTimeout(() => {
      if (this.elements.statusDisplay.textContent === status) {
        this.elements.statusDisplay.textContent = "READY";
        this.elements.statusDisplay.className = "info-value ready";
      }
    }, 2000);
  }

  addToHistory(type, expression, result) {
    const historyItem = {
      type,
      expression,
      result,
      timestamp: new Date().toLocaleTimeString(),
    };

    this.state.calculationHistory.unshift(historyItem);

    if (this.state.calculationHistory.length > this.state.maxHistoryItems) {
      this.state.calculationHistory.pop();
    }

    this.updateHistoryDisplay();
    this.saveToStorage();
  }

  updateHistoryDisplay() {
    const historyList = this.elements.historyList;
    historyList.innerHTML = "";

    this.state.calculationHistory.forEach((item) => {
      const div = document.createElement("div");
      div.className = "history-item fade-in";
      div.innerHTML = `
                <div class="history-type">${item.type}</div>
                <div class="history-expression">${item.expression}</div>
                <div class="history-result">${item.result}</div>
            `;
      historyList.appendChild(div);
    });
  }

  clearHistory() {
    this.state.calculationHistory = [];
    this.updateHistoryDisplay();
    this.updateStatus("RIWAYAT DIHAPUS");
  }

  copyHistory() {
    const historyText = this.state.calculationHistory
      .map((item) => `${item.type}: ${item.expression} = ${item.result}`)
      .join("\n");

    navigator.clipboard
      .writeText(historyText)
      .then(() => this.updateStatus("DISALIN"))
      .catch(() => this.updateStatus("GAGAL MENYALIN"));
  }

  saveHistory() {
    try {
      const data = JSON.stringify(this.state.calculationHistory, null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "calculus-history.json";
      a.click();
      URL.revokeObjectURL(url);
      this.updateStatus("DISIMPAN");
    } catch {
      this.updateStatus("GAGAL MENYIMPAN");
    }
  }

  startClock() {
    const updateClock = () => {
      const now = new Date();
      const timeString =
        now.getHours().toString().padStart(2, "0") +
        ":" +
        now.getMinutes().toString().padStart(2, "0");
      this.elements.currentTime.textContent = timeString;
    };

    updateClock();
    setInterval(updateClock, 60000);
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
          angleMode: this.state.angleMode,
        },
        currentFunction: this.state.currentFunction,
      };
      localStorage.setItem("calculusCalculatorPro", JSON.stringify(data));
    } catch (error) {
      console.error("Gagal menyimpan:", error);
    }
  }

  loadFromStorage() {
    try {
      const saved = JSON.parse(localStorage.getItem("calculusCalculatorPro"));
      if (saved) {
        this.state.calculationHistory = saved.history || [];
        this.state.memoryItems = saved.memory || [];
        this.state.memoryValue = saved.memoryValue || 0;
        this.state.precision = saved.settings?.precision || 10;
        this.state.angleMode = saved.settings?.angleMode || "rad";
        this.state.currentFunction = saved.currentFunction || "x^2 + 3*x - 5";

        this.elements.functionInput.value = this.state.currentFunction;
        this.elements.angleModeSelect.value = this.state.angleMode;
        this.elements.precisionSelect.value = this.state.precision.toString();

        this.updateHistoryDisplay();
      }
    } catch (error) {
      console.error("Gagal memuat:", error);
    }
  }
}

// ====================
// INITIALIZATION
// ====================

// Initialize when page loads
document.addEventListener("DOMContentLoaded", () => {
  window.calculator = new CalculusCalculator();

  // Add example history items
  setTimeout(() => {
    if (window.calculator.state.calculationHistory.length === 0) {
      window.calculator.addToHistory("LIMIT", "lim(x→2) x² + 3x - 5", "5");
      window.calculator.addToHistory("DERIVATIVE", "d/dx(x²)", "2*x");
      window.calculator.addToHistory("INTEGRAL", "∫[0→1] x dx", "0.5");
      window.calculator.addToHistory("CALC", "2 + 3 * 4", "14");
    }
  }, 1000);
});

// Debug function
window.testCalculator = function () {
  console.log("Calculator state:", window.calculator.state);
  console.log("Math.js available:", !!window.math);
};
