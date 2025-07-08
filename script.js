document.addEventListener('DOMContentLoaded', () => {
    const mainDisplay = document.getElementById('main-display');
    const historyDisplay = document.getElementById('history-display');
    const buttons = document.querySelectorAll('.btn');
    const themeToggle = document.getElementById('theme-toggle');
    const calculatorContainer = document.querySelector('.calculator-container');

    const _degToRad = (degrees) => degrees * (Math.PI / 180);
    
    window.sin = (value) => Math.sin(_degToRad(value));
    window.cos = (value) => Math.cos(_degToRad(value));
    
    window.tan = (value) => {
        const radians = _degToRad(value);
        const remainder = radians % Math.PI;
        if (Math.abs(remainder - Math.PI / 2) < 1e-9 || Math.abs(remainder + Math.PI / 2) < 1e-9) {
             return 'Infinity';
        }
        return Math.tan(radians);
    };

    window.log = (value) => Math.log10(value);
    window.ln = (value) => Math.log(value);
    window.sqrt = (value) => Math.sqrt(value);

    let currentInput = '0';
    let expressionTokens = [];
    let lastInputWasOperator = false;
    let resultDisplayed = false;

    const displayMap = {
        'sqrt(': '√(',
        'sin(': 'sin(',
        'cos(': 'cos(',
        'tan(': 'tan(',
        'log(': 'log(',
        'ln(': 'ln(',
        'pi': 'π',
        'e': 'e',
        '^2': '²',
        '^3': '³',
        'inv(': '1/('
    };

    const updateMainDisplay = (value) => {
        if (value === 'Infinity') {
            mainDisplay.value = '∞';
        } else {
            mainDisplay.value = value;
        }
    };

    const updateHistoryDisplay = (tokens) => {
        let displayString = tokens.map(token => {
            if (displayMap[token]) {
                return displayMap[token];
            }
            return token;
        }).join('');

        displayString = displayString.replace(/(\d+(\.\d+)?|\([^)]+\))!/g, '$1!');
        displayString = displayString.replace(/!_postfix/g, '!');

        historyDisplay.textContent = displayString;
    };

    const isOperatorChar = (char) => ['+', '-', '*', '/', '^'].includes(char);

    const factorial = (n) => {
        const num = parseFloat(n);
        if (isNaN(num) || !Number.isInteger(num) || num < 0) {
            throw new Error('Factorial is only defined for non-negative integers.');
        }
        if (num === 0 || num === 1) return 1;
        if (num > 170) return Infinity;
        let res = 1;
        for (let i = 2; i <= num; i++) {
            res *= i;
        }
        return res;
    };

    const tryPreviewResult = () => {
        if (expressionTokens.length === 0) {
            updateMainDisplay(currentInput);
            return;
        }

        let previewString = expressionTokens.join('');
        previewString = previewString.replace(/!_postfix/g, '!');

        const openParensCount = (previewString.match(/\(/g) || []).length;
        const closeParensCount = (previewString.match(/\)/g) || []).length;

        const lastToken = expressionTokens[expressionTokens.length - 1];
        const lastChar = previewString[previewString.length - 1];

        if (isOperatorChar(lastChar) || lastToken.endsWith('(') || lastToken === 'inv(' || lastToken === 'sqrt(' || lastToken === 'sin(' || lastToken === 'cos(' || lastToken === 'tan(' || lastToken === 'log(' || lastToken === 'ln(') {
            updateMainDisplay(currentInput);
            return;
        }

        if (closeParensCount > openParensCount) {
            updateMainDisplay('Syntax Error');
            return;
        }

        try {
            if (openParensCount > closeParensCount) {
                previewString += ')'.repeat(openParensCount - closeParensCount);
            }

            previewString = previewString.replace(/inv\(([^)]+)\)/g, (match, p1) => {
                let val = eval(p1);
                if (val === 0) {
                    throw new Error('Division by zero in 1/x');
                }
                return `1/(${p1})`;
            });
            
            previewString = previewString.replace(/(\d+(\.\d+)?|\([^)]+\))\^2/g, '($1)**2');
            previewString = previewString.replace(/(\d+(\.\d+)?|\([^)]+\))\^3/g, '($1)**3');
            
            previewString = previewString.replace(/\^/g, '**');

            previewString = previewString.replace(/(\d+(\.\d+)?|\([^)]+\))!/g, (match, p1) => {
                return `factorial(${p1})`;
            });

            previewString = previewString.replace(/pi/g, 'Math.PI').replace(/e/g, 'Math.E');

            let previewResult = eval(previewString);

            if (previewResult === 'Infinity') {
                updateMainDisplay('Infinity');
                return;
            }

            if (!isFinite(previewResult) && previewString.includes('/0')) {
                updateMainDisplay('Error: Div by Zero');
                return;
            }

            if (!isNaN(previewResult) && isFinite(previewResult)) {
                updateMainDisplay(parseFloat(previewResult.toFixed(10)));
            } else {
                updateMainDisplay(currentInput);
            }
        } catch (e) {
            if (e.message.includes('Division by zero')) {
                updateMainDisplay('Error: Div by Zero');
            } else {
                updateMainDisplay('Error');
            }
        }
    };

    const handleNumberInput = (num) => {
        if (resultDisplayed) {
            expressionTokens = [];
            currentInput = '0';
            resultDisplayed = false;
        }

        const lastToken = expressionTokens[expressionTokens.length - 1];

        if (lastToken && (lastToken === ')' || lastToken === 'pi' || lastToken === 'e' || lastToken.includes('!_postfix'))) {
            expressionTokens.push('*');
            lastInputWasOperator = true;
        }
        
        if (currentInput === '0' || lastInputWasOperator) {
            currentInput = (num === '.') ? '0.' : num;
            expressionTokens.push(currentInput);
        } else if (num === '.' && currentInput.includes('.')) {
            return;
        } else {
            currentInput += num;
            expressionTokens[expressionTokens.length - 1] = currentInput;
        }

        lastInputWasOperator = false;
        updateMainDisplay(currentInput);
        updateHistoryDisplay(expressionTokens);
        tryPreviewResult();
    };

    const handleOperatorInput = (operator) => {
        if (expressionTokens.length === 0 && currentInput === '0' && operator !== '-') {
            return;
        }

        if (resultDisplayed) {
            expressionTokens = [mainDisplay.value];
            resultDisplayed = false;
        }

        const lastToken = expressionTokens[expressionTokens.length - 1];
        
        if (lastToken) {
            if (isOperatorChar(lastToken)) {
                if (operator === '-' && (lastToken === '*' || lastToken === '/')) {
                    expressionTokens.push(operator);
                } else if (operator === '-' && lastToken === '-') {
                    return;
                } else {
                    expressionTokens[expressionTokens.length - 1] = operator;
                }
            } else if (lastToken.endsWith('(') && operator === '-') {
                expressionTokens.push(operator);
            }
            else {
                expressionTokens.push(operator);
            }
        } else {
            expressionTokens.push(operator);
        }

        currentInput = operator;
        lastInputWasOperator = true;
        updateMainDisplay(currentInput);
        updateHistoryDisplay(expressionTokens);
        tryPreviewResult();
    };

    const handleFunctionInput = (func) => {
        if (resultDisplayed) {
            expressionTokens = [];
            currentInput = '0';
            resultDisplayed = false;
        }

        const lastToken = expressionTokens[expressionTokens.length - 1];

        if (!lastInputWasOperator && currentInput !== '0' && expressionTokens.length > 0) {
            if (func === '(' || func === 'pi' || func === 'e' || func.endsWith('(')) {
                if (!isNaN(parseFloat(lastToken)) || lastToken === ')' || lastToken.includes('!_postfix') || lastToken === 'pi' || lastToken === 'e') {
                    expressionTokens.push('*');
                }
            }
        }
        
        if (func === '!') {
            const lastTokenForFactorial = expressionTokens[expressionTokens.length - 1];
            if (!isNaN(parseFloat(lastTokenForFactorial)) || lastTokenForFactorial === ')') {
                if (currentInput !== '0' && expressionTokens.length > 0 && expressionTokens[expressionTokens.length - 1] === currentInput) {
                    expressionTokens[expressionTokens.length - 1] += '!_postfix';
                } else {
                    expressionTokens.push('!_postfix');
                }
                lastInputWasOperator = false;
                currentInput = '0';
                
                try {
                    let tempEvalString = expressionTokens.join('');
                    tempEvalString = tempEvalString.replace(/!_postfix/g, '!');
                    const openParensCount = (tempEvalString.match(/\(/g) || []).length;
                    const closeParensCount = (tempEvalString.match(/\)/g) || []).length;

                    if (closeParensCount > openParensCount) {
                        updateMainDisplay('Syntax Error');
                        updateHistoryDisplay(expressionTokens);
                        return;
                    }
                    if (openParensCount > closeParensCount) {
                        tempEvalString += ')'.repeat(openParensCount - closeParensCount);
                    }
                    
                    tempEvalString = tempEvalString.replace(/(\d+(\.\d+)?|\([^)]+\))!/g, (match, p1) => {
                        return `factorial(${p1})`;
                    });
                    
                    if (tempEvalString.includes('/0')) {
                        updateMainDisplay('Error: Div by Zero');
                        return;
                    }

                    tempEvalString = tempEvalString.replace(/inv\(([^)]+)\)/g, (match, p1) => {
                        let val = eval(p1);
                        if (val === 0) {
                            throw new Error('Division by zero in 1/x');
                        }
                        return `1/(${p1})`;
                    });

                    tempEvalString = tempEvalString.replace(/sin\(/g, 'sin(')
                                                    .replace(/cos\(/g, 'cos(')
                                                    .replace(/tan\(/g, 'tan(')
                                                    .replace(/log\(/g, 'log(')
                                                    .replace(/ln\(/g, 'ln(')
                                                    .replace(/sqrt\(/g, 'sqrt(');
                    tempEvalString = tempEvalString.replace(/pi/g, 'Math.PI').replace(/e/g, 'Math.E');
                    tempEvalString = tempEvalString.replace(/\^/g, '**');

                    const factorialPreview = eval(tempEvalString);
                    if (factorialPreview === 'Infinity') {
                        updateMainDisplay('Infinity');
                        return;
                    }

                    if (!isNaN(factorialPreview) && isFinite(factorialPreview)) {
                        updateMainDisplay(parseFloat(factorialPreview.toFixed(10)));
                    } else {
                        updateMainDisplay('Error');
                    }
                } catch (e) {
                     if (e.message.includes('Division by zero')) {
                        updateMainDisplay('Error: Div by Zero');
                    } else {
                        updateMainDisplay('Error');
                    }
                }

            } else {
                return;
            }
        } else if (func === '^2' || func === '^3' || func === 'inv(') {
            expressionTokens.push(func);
            lastInputWasOperator = false;
            currentInput = '0';
        } else if (func === ')') {
            expressionTokens.push(func);
            lastInputWasOperator = false;
            currentInput = '0';
        }
         else {
            expressionTokens.push(func);
            currentInput = func;
            lastInputWasOperator = true;
        }

        updateHistoryDisplay(expressionTokens);
        if (func !== '!') {
            tryPreviewResult();
        }
    };

    const calculateResult = () => {
        if (expressionTokens.length === 0) return;

        try {
            let evalString = expressionTokens.join('');
            evalString = evalString.replace(/!_postfix/g, '!');

            const openParensCount = (evalString.match(/\(/g) || []).length;
            const closeParensCount = (evalString.match(/\)/g) || []).length;

            if (closeParensCount > openParensCount) {
                updateMainDisplay('Syntax Error');
                updateHistoryDisplay([]);
                expressionTokens = [];
                currentInput = '0';
                return;
            }

            if (openParensCount > closeParensCount) {
                evalString += ')'.repeat(openParensCount - closeParensCount);
            }

            evalString = evalString.replace(/inv\(([^)]+)\)/g, (match, p1) => {
                let val = eval(p1);
                if (val === 0) {
                    throw new Error('Division by zero in 1/x');
                }
                return `1/(${p1})`;
            });

            evalString = evalString.replace(/(\d+(\.\d+)?|\([^)]+\))\^2/g, '($1)**2');
            evalString = evalString.replace(/(\d+(\.\d+)?|\([^)]+\))\^3/g, '($1)**3');
            
            evalString = evalString.replace(/\^/g, '**');

            evalString = evalString.replace(/(\d+(\.\d+)?|\([^)]+\))!/g, (match, p1) => {
                return `factorial(${p1})`;
            });

            evalString = evalString.replace(/pi/g, 'Math.PI').replace(/e/g, 'Math.E');

            const result = eval(evalString);

            if (result === 'Infinity') {
                updateMainDisplay('Infinity');
                updateHistoryDisplay([]);
                expressionTokens = ['∞'];
                currentInput = '∞';
                resultDisplayed = true;
                lastInputWasOperator = false;
                return;
            }

            if (!isFinite(result) && evalString.includes('/0')) {
                updateMainDisplay('Error: Div by Zero');
                updateHistoryDisplay([]);
                expressionTokens = [];
                currentInput = '0';
                return;
            }

            if (isNaN(result) || !isFinite(result)) {
                updateMainDisplay('Error');
                updateHistoryDisplay([]);
                expressionTokens = [];
                currentInput = '0';
            } else {
                const formattedResult = parseFloat(result.toFixed(10));
                updateMainDisplay(formattedResult);
                updateHistoryDisplay([]);
                expressionTokens = [formattedResult.toString()];
                currentInput = formattedResult.toString();
            }

            resultDisplayed = true;
            lastInputWasOperator = false;
        } catch (error) {
            if (error.message.includes('Division by zero')) {
                updateMainDisplay('Error: Div by Zero');
            } else {
                updateMainDisplay('Error');
            }
            updateHistoryDisplay([]);
            expressionTokens = [];
            currentInput = '0';
            console.error('Calculation error:', error);
        }
    };

    const allClear = () => {
        currentInput = '0';
        expressionTokens = [];
        lastInputWasOperator = false;
        resultDisplayed = false;
        updateMainDisplay('0');
        historyDisplay.textContent = '';
    };

    const clearEntry = () => {
        if (mainDisplay.value === 'Error: Div by Zero' || mainDisplay.value === 'Error' || mainDisplay.value === '∞') {
            allClear();
            return;
        }

        if (mainDisplay.value === 'Syntax Error') {
            if (expressionTokens.length > 0) {
                expressionTokens.pop();
            }
            if (expressionTokens.length === 0) {
                currentInput = '0';
                lastInputWasOperator = false;
                updateMainDisplay('0');
            } else {
                const newLastToken = expressionTokens[expressionTokens.length - 1];
                if (!isNaN(parseFloat(newLastToken)) && isFinite(parseFloat(newLastToken))) {
                    currentInput = newLastToken.replace('!_postfix', '');
                } else if (newLastToken.endsWith('!_postfix')) {
                    currentInput = newLastToken.slice(0, -9);
                } else {
                    currentInput = '0';
                }
                lastInputWasOperator = isOperatorChar(newLastToken) || newLastToken.endsWith('(');
            }
            updateHistoryDisplay(expressionTokens);
            tryPreviewResult();
            return;
        }


        if (resultDisplayed) {
            allClear();
            return;
        }

        if (currentInput.length > 1 && currentInput !== '0') {
            currentInput = currentInput.slice(0, -1);
            if (expressionTokens.length > 0) {
                const lastTokenIndex = expressionTokens.length - 1;
                if (expressionTokens[lastTokenIndex].startsWith(currentInput) && expressionTokens[lastTokenIndex].length >= currentInput.length) {
                     expressionTokens[lastTokenIndex] = currentInput + (expressionTokens[lastTokenIndex].includes('!_postfix') ? '!_postfix' : '');
                     if (currentInput === '' && expressionTokens[lastTokenIndex].includes('!_postfix')) {
                          expressionTokens.pop();
                          currentInput = '0';
                     }
                } else {
                    expressionTokens.pop();
                    currentInput = '0';
                    if (expressionTokens.length > 0) {
                        const newLastToken = expressionTokens[expressionTokens.length - 1];
                        if (!isNaN(parseFloat(newLastToken)) && isFinite(parseFloat(newLastToken))) {
                            currentInput = newLastToken.replace('!_postfix', '');
                        } else if (newLastToken.endsWith('!_postfix')) {
                            currentInput = newLastToken.slice(0, -9);
                        }
                    }
                }
            }
        } else {
            currentInput = '0';
            if (expressionTokens.length > 0) {
                expressionTokens.pop();
            }
            if (expressionTokens.length === 0) {
                lastInputWasOperator = false;
            } else {
                const newLastToken = expressionTokens[expressionTokens.length - 1];
                if (!isNaN(parseFloat(newLastToken)) && isFinite(parseFloat(newLastToken))) {
                    currentInput = newLastToken.replace('!_postfix', '');
                } else if (newLastToken.endsWith('!_postfix')) {
                    currentInput = newLastToken.slice(0, -9);
                } else {
                    currentInput = '0';
                }
                lastInputWasOperator = isOperatorChar(newLastToken) || newLastToken.endsWith('(');
            }
        }

        updateMainDisplay(currentInput);
        updateHistoryDisplay(expressionTokens);
        tryPreviewResult();
    };


    buttons.forEach(button => {
        button.addEventListener('click', () => {
            const value = button.dataset.value;

            if (button.classList.contains('number-btn') || value === '.') {
                handleNumberInput(value);
            } else if (button.classList.contains('operator-btn')) {
                handleOperatorInput(value);
            } else if (button.classList.contains('function-btn')) {
                if (value === '^') {
                    handleOperatorInput(value);
                } else {
                    handleFunctionInput(value);
                }
            } else if (button.classList.contains('clear-btn')) {
                if (value === 'AC') {
                    allClear();
                } else if (value === 'C') {
                    clearEntry();
                }
            } else if (value === '=') {
                calculateResult();
            }
        });
    });

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        calculatorContainer.classList.toggle('dark-theme');

        if (document.body.classList.contains('dark-theme')) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    });

    updateMainDisplay(currentInput);
    updateHistoryDisplay(expressionTokens);
    window.factorial = factorial;

    if (document.body.classList.contains('dark-theme')) {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
});
