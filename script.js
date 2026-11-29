
// =====================================
// 1. SELECT HTML ELEMENTS
// =====================================

const display = document.getElementById("display");

const expression = document.getElementById("expression");

const buttons = document.querySelector(".buttons");


// =====================================
// 2. CALCULATOR VARIABLES
// =====================================

let currentInput = "0";

let storedValue = null;

let activeOperator = null;

let waitingForOperand = false;

let expressionText = "Ready to calculate";


// Operator symbols for display

const operatorSymbols = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷"
};


// =====================================
// 3. FORMAT NUMBERS
// =====================================

function formatNumber(number) {

    if (!Number.isFinite(number)) {
        return "Error";
    }

    return String(Number(number.toPrecision(10)));

}


// =====================================
// 4. UPDATE CALCULATOR DISPLAY
// =====================================

function updateDisplay() {

    display.textContent = currentInput;

    // Show live calculation preview

    if (activeOperator && storedValue !== null) {

        const symbol = operatorSymbols[activeOperator];

        if (waitingForOperand) {

            expression.textContent =
                `${formatNumber(storedValue)} ${symbol}`;

        } else {

            const preview = calculate(
                storedValue,
                Number(currentInput),
                activeOperator
            );

            if (preview === null) {

                expression.textContent =
                    "Cannot divide by zero";

            } else {

                expression.textContent =
                    `${formatNumber(storedValue)} ${symbol} ${currentInput} = ${formatNumber(preview)}`;

            }

        }

    } else {

        expression.textContent = expressionText;

    }

}


// =====================================
// 5. CALCULATION FUNCTION
// =====================================

function calculate(first, second, operator) {

    switch (operator) {

        case "+":
            return first + second;

        case "-":
            return first - second;

        case "*":
            return first * second;

        case "/":

            if (second === 0) {
                return null;
            }

            return first / second;

        default:
            return second;

    }

}


// =====================================
// 6. INPUT NUMBER
// =====================================

function inputNumber(number) {

    if (currentInput === "Error") {
        currentInput = "0";
        storedValue = null;
        activeOperator = null;
    }

    if (waitingForOperand) {

        currentInput = number;

        waitingForOperand = false;

    } else {

        if (currentInput.replace("-", "").length >= 14) {
            return;
        }

        currentInput =
            currentInput === "0"
                ? number
                : currentInput + number;

    }

    expressionText = "";

    updateDisplay();

}


// =====================================
// 7. DECIMAL FUNCTION
// =====================================

function inputDecimal() {

    if (currentInput === "Error") {
        currentInput = "0";
        storedValue = null;
        activeOperator = null;
    }

    if (waitingForOperand) {

        currentInput = "0.";

        waitingForOperand = false;

    } else if (!currentInput.includes(".")) {

        currentInput += ".";

    }

    updateDisplay();

}


// =====================================
// 8. SELECT OPERATOR
// =====================================

function chooseOperator(nextOperator) {

    const inputValue = Number(currentInput);

    if (currentInput === "Error") {
        return;
    }

    if (activeOperator && !waitingForOperand) {

        const result = calculate(
            storedValue,
            inputValue,
            activeOperator
        );

        if (result === null) {
            showError();
            return;
        }

        storedValue = result;

        currentInput = formatNumber(result);

    } else {

        storedValue = inputValue;

    }

    activeOperator = nextOperator;

    waitingForOperand = true;

    expressionText = "";

    updateDisplay();

}


// =====================================
// 9. EQUAL FUNCTION
// =====================================

function calculateResult() {

    if (
        activeOperator === null ||
        storedValue === null ||
        currentInput === "Error"
    ) {
        return;
    }

    const first = storedValue;

    const second = Number(currentInput);

    const operator = activeOperator;

    const result = calculate(first, second, operator);

    if (result === null) {

        showError();

        return;

    }

    expressionText =
        `${formatNumber(first)} ${operatorSymbols[operator]} ${formatNumber(second)} =`;

    currentInput = formatNumber(result);

    storedValue = null;

    activeOperator = null;

    waitingForOperand = true;

    updateDisplay();

}


// =====================================
// 10. CLEAR ALL
// =====================================

function clearCalculator() {

    currentInput = "0";

    storedValue = null;

    activeOperator = null;

    waitingForOperand = false;

    expressionText = "Ready to calculate";

    updateDisplay();

}


// =====================================
// 11. DELETE LAST DIGIT
// =====================================

function deleteDigit() {

    if (currentInput === "Error") {

        clearCalculator();

        return;

    }

    if (waitingForOperand) {

        currentInput = "0";

        waitingForOperand = false;

    } else {

        currentInput = currentInput.slice(0, -1);

        if (
            currentInput === "" ||
            currentInput === "-"
        ) {
            currentInput = "0";
        }

    }

    updateDisplay();

}


// =====================================
// 12. PERCENTAGE
// =====================================

function calculatePercentage() {

    if (currentInput === "Error") {
        return;
    }

    currentInput = formatNumber(
        Number(currentInput) / 100
    );

    waitingForOperand = false;

    updateDisplay();

}


// =====================================
// 13. POSITIVE / NEGATIVE
// =====================================

function toggleSign() {

    if (
        currentInput === "0" ||
        currentInput === "Error"
    ) {
        return;
    }

    currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;

    updateDisplay();

}


// =====================================
// 14. ERROR HANDLING
// =====================================

function showError() {

    currentInput = "Error";

    storedValue = null;

    activeOperator = null;

    waitingForOperand = true;

    expressionText = "Cannot divide by zero";

    updateDisplay();

}


// =====================================
// 15. BUTTON CLICK EVENTS
// =====================================

buttons.addEventListener("click", (event) => {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    // Number buttons

    if (button.dataset.number !== undefined) {

        inputNumber(button.dataset.number);

        return;

    }

    // Other actions

    const action = button.dataset.action;

    switch (action) {

        case "clear":
            clearCalculator();
            break;

        case "delete":
            deleteDigit();
            break;

        case "decimal":
            inputDecimal();
            break;

        case "operator":
            chooseOperator(button.dataset.value);
            break;

        case "equals":
            calculateResult();
            break;

        case "percent":
            calculatePercentage();
            break;

        case "sign":
            toggleSign();
            break;

    }

});


// =====================================
// 16. KEYBOARD SUPPORT
// =====================================

document.addEventListener("keydown", (event) => {

    const key = event.key;

    // Number input

    if (/^[0-9]$/.test(key)) {

        inputNumber(key);

        return;

    }

    // Decimal

    if (key === ".") {

        inputDecimal();

        return;

    }

    // Arithmetic operators

    if (["+", "-", "*", "/"].includes(key)) {

        event.preventDefault();

        chooseOperator(key);

        return;

    }

    // Calculate result

    if (key === "Enter" || key === "=") {

        event.preventDefault();

        calculateResult();

        return;

    }

    // Delete last digit

    if (key === "Backspace") {

        deleteDigit();

        return;

    }

    // Clear calculator

    if (key === "Escape") {

        clearCalculator();

        return;

    }

    // Percentage

    if (key === "%") {

        calculatePercentage();

    }

});


// =====================================
// 17. INITIALIZE CALCULATOR
// =====================================

updateDisplay();
