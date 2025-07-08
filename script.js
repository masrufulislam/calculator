document.addEventListener('DOMContentLoaded', () => {
    const mainDisplay = document.getElementById('main-display');
    const historyDisplay = document.getElementById('history-display');
    const buttons = document.querySelectorAll('.btn');
    const themeToggle = document.getElementById('theme-toggle');
    const calculatorContainer = document.querySelector('.calculator-container');

    // Helper functions for trigonometric calculations in degrees
    const _degToRad = (degrees) => degrees * (Math.PI / 180);
    
    // Globally accessible functions for eval to find them
    window.sin = (value) => Math.sin(_degToRad(value));
    window.cos = (value) => Math.cos(_degToRad(value));
    
    // MODIFICATION START: Handle tan(90) and similar cases for infinity
    window.tan = (value) => {
        const radians = _degToRad(value);
        // Check if the value is very close to an odd multiple of 90 degrees (pi/2 radians)
        // where tan is undefined (approaches infinity)
        const remainder = radians % Math.PI;
        if (Math.abs(remainder - Math.PI / 2) < 1e-9 || Math.abs(remainder + Math.PI / 2) < 1e-9) { // Check for pi/2 and -pi/2
             return 'Infinity'; // Return a string 'Infinity' to be handled by display
        }
        return Math.tan(radians);
    };
    // MODIFICATION END

    window.log = (value) => Math.log10(value); // Assuming base 10 for 'log'
    window.ln = (value) => Math.log(value); // Natural log
    window.sqrt = (value) => Math.sqrt(value);

    let currentInput = '0'; // Represents the number currently being typed
    let expressionTokens = []; // Stores the full expression as tokens for history and evaluation
    let lastInputWasOperator = false; // True if the last *completed* input was an operator or opening bracket/function
    let resultDisplayed = false; // True if the last action was '=' and a result is shown

    // Mapping for display purposes
    const displayMap = {
        'sqrt(': '√(',
        'sin(': 'sin(',
        'cos(': 'cos(',
        'tan(': 'tan(',
        'log(': 'log(',
        'ln(': 'ln(',
        'pi': 'π',
        'e': 'e',
        '^2': '²', // For display of x²
        '^3': '³', // For display of x³
        'inv(': '1/('
    };

    // Update the main display with a given value
    const updateMainDisplay = (value) => {
        // Handle the 'Infinity' string from tan for display
        if (value === 'Infinity') {
            mainDisplay.value = '∞';
        } else {
            mainDisplay.value = value;
        }
    };

    // Update the history display with a given value
    const updateHistoryDisplay = (tokens) => {
        let displayString = tokens.map(token => {
            if (displayMap[token]) {
                return displayMap[token];
            }
            return token;
        }).join('');

        displayString = displayString.replace(/(\d+(\.\d+)?|\([^)]+\))!/g, '$1!'); // Handles 'X!' display
        displayString = displayString.replace(/!_postfix/g, '!'); // Ensures !postfix is displayed as !

        historyDisplay.textContent = displayString;
    };

    // Check if a character is a binary operator
    const isOperatorChar = (char) => ['+', '-', '*', '/', '^'].includes(char);

    // Factorial function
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

    // Attempt to preview the result of the current expression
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

        // Condition for NOT showing a numerical preview (incomplete expression)
        // If expression ends with an operator, or is just an opening parenthesis, or an unclosed function
        if (isOperatorChar(lastChar) || lastToken.endsWith('(') || lastToken === 'inv(' || lastToken === 'sqrt(' || lastToken === 'sin(' || lastToken === 'cos(' || lastToken === 'tan(' || lastToken === 'log(' || lastToken === 'ln(') {
            updateMainDisplay(currentInput); // Show current input (e.g., '0' or the operator)
            return;
        }

        // Check for excess closing parentheses
        if (closeParensCount > openParensCount) {
            updateMainDisplay('Syntax Error');
            return;
        }

        try {
            // Balance parentheses for evaluation if needed (only add closing ones)
            if (openParensCount > closeParensCount) {
                previewString += ')'.repeat(openParensCount - closeParensCount);
            }

            // Replace custom function/operator notations with executable JS
            previewString = previewString.replace(/inv\(([^)]+)\)/g, (match, p1) => {
                let val = eval(p1);
                if (val === 0) {
                    throw new Error('Division by zero in 1/x'); // Throw custom error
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

            if (previewResult === 'Infinity') { // Handle the specific 'Infinity' string from tan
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
                updateMainDisplay('Error'); // Generic error for other eval issues
            }
        }
    };

    // Handle number and decimal point inputs
    const handleNumberInput = (num) => {
        if (resultDisplayed) { // If a result was just displayed, start a new calculation
            expressionTokens = [];
            currentInput = '0';
            resultDisplayed = false;
        }

        const lastToken = expressionTokens[expressionTokens.length - 1];

        // Implied multiplication: if a number follows a closing parenthesis, constant, or factorial
        if (lastToken && (lastToken === ')' || lastToken === 'pi' || lastToken === 'e' || lastToken.includes('!_postfix'))) {
            expressionTokens.push('*');
            lastInputWasOperator = true; // Set to true because we just added an operator
        }
        
        // If currentInput is '0' (initial state or after operator/function) OR last input was an operator/opening function
        if (currentInput === '0' || lastInputWasOperator) {
            currentInput = (num === '.') ? '0.' : num; // Handle leading decimal, e.g., '.5' becomes '0.5'
            expressionTokens.push(currentInput); // Push the new number as a new token
        } else if (num === '.' && currentInput.includes('.')) {
            return; // Prevent multiple decimal points
        } else {
            currentInput += num; // Append digit to current number
            expressionTokens[expressionTokens.length - 1] = currentInput; // Update the last token in the expression
        }

        lastInputWasOperator = false; // A number was just entered
        updateMainDisplay(currentInput);
        updateHistoryDisplay(expressionTokens);
        tryPreviewResult();
    };

    // Handle operator inputs
    const handleOperatorInput = (operator) => {
        // Prevent starting an expression with a binary operator unless it's a negative sign
        if (expressionTokens.length === 0 && currentInput === '0' && operator !== '-') {
            return;
        }

        if (resultDisplayed) { // If a result was just displayed, use it as the start of a new expression
            expressionTokens = [mainDisplay.value];
            resultDisplayed = false;
        }

        const lastToken = expressionTokens[expressionTokens.length - 1];
        
        // Logic to replace operators vs. add new ones
        if (lastToken) {
            if (isOperatorChar(lastToken)) { // If last token is an operator
                if (operator === '-' && (lastToken === '*' || lastToken === '/')) {
                    // Allow negative sign after * or / (e.g., 5*-2, 5/-2)
                    expressionTokens.push(operator);
                } else if (operator === '-' && lastToken === '-') {
                    // Prevent double negative (e.g., 5--)
                    return;
                } else {
                    // Replace existing operator with new one (e.g., 5+- becomes 5+)
                    expressionTokens[expressionTokens.length - 1] = operator;
                }
            } else if (lastToken.endsWith('(') && operator === '-') {
                 // Allow negative sign after opening parenthesis (e.g., (-5))
                expressionTokens.push(operator);
            }
            else {
                // If last token is a number or closing paren, just add the operator
                expressionTokens.push(operator);
            }
        } else {
            // If no tokens yet, just add the operator (should only be '-' for start)
            expressionTokens.push(operator);
        }

        currentInput = operator; // Display the operator on the main display briefly
        lastInputWasOperator = true; // Mark that an operator was just added
        updateMainDisplay(currentInput);
        updateHistoryDisplay(expressionTokens);
        tryPreviewResult();
    };

    // Handle function inputs (sin, cos, log, sqrt, etc.)
    const handleFunctionInput = (func) => {
        if (resultDisplayed) { // If a result was just displayed, start a new calculation
            expressionTokens = [];
            currentInput = '0';
            resultDisplayed = false;
        }

        const lastToken = expressionTokens[expressionTokens.length - 1];

        // Implied multiplication if a function/constant/opening parenthesis follows a number or closing parenthesis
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
                    expressionTokens.push('!_postfix'); // Store as a distinct postfix token
                }
                lastInputWasOperator = false;
                currentInput = '0'; // Reset currentInput
                
                try {
                    let tempEvalString = expressionTokens.join('');
                    tempEvalString = tempEvalString.replace(/!_postfix/g, '!'); // Replace for eval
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

                    // Replace known functions with window. versions before eval
                    tempEvalString = tempEvalString.replace(/sin\(/g, 'sin(')
                                                    .replace(/cos\(/g, 'cos(')
                                                    .replace(/tan\(/g, 'tan(')
                                                    .replace(/log\(/g, 'log(')
                                                    .replace(/ln\(/g, 'ln(')
                                                    .replace(/sqrt\(/g, 'sqrt(');
                    tempEvalString = tempEvalString.replace(/pi/g, 'Math.PI').replace(/e/g, 'Math.E');
                    tempEvalString = tempEvalString.replace(/\^/g, '**');

                    const factorialPreview = eval(tempEvalString);
                    if (factorialPreview === 'Infinity') { // Handle 'Infinity' from factorial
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
                return; // Ignore '!' if no valid preceding operand
            }
        } else if (func === '^2' || func === '^3' || func === 'inv(') { // Postfix/unary functions
            expressionTokens.push(func);
            lastInputWasOperator = false; // Doesn't expect number immediately after
            currentInput = '0'; // Reset currentInput
        } else if (func === ')') { // Closing parenthesis
            expressionTokens.push(func);
            lastInputWasOperator = false; // Allows number after it (with implicit multiply)
            currentInput = '0'; // Reset currentInput
        }
         else { // For prefix functions like sin(, log(, sqrt(, or just '('
            expressionTokens.push(func);
            currentInput = func; // Display the function name/parenthesis itself
            lastInputWasOperator = true; // Indicates an open function that needs a number/expression next
        }

        updateHistoryDisplay(expressionTokens);
        if (func !== '!') { // Factorial handles its own preview
            tryPreviewResult();
        }
    };

    // Calculate the final result of the expression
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

            if (result === 'Infinity') { // Handle the specific 'Infinity' string from tan
                updateMainDisplay('Infinity');
                updateHistoryDisplay([]);
                expressionTokens = ['∞']; // Reset with infinity to allow further operations if desired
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
                updateHistoryDisplay([]); // Clear history display after '='
                expressionTokens = [formattedResult.toString()]; // Start new expression with result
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

    // Clear all inputs
    const allClear = () => {
        currentInput = '0';
        expressionTokens = [];
        lastInputWasOperator = false;
        resultDisplayed = false;
        updateMainDisplay('0');
        historyDisplay.textContent = ''; // Ensure history display is truly empty
    };

    // Clear the last entry
    const clearEntry = () => {
        if (mainDisplay.value === 'Error: Div by Zero' || mainDisplay.value === 'Error' || mainDisplay.value === '∞') { // Clear infinity as well
            allClear();
            return;
        }

        if (mainDisplay.value === 'Syntax Error') {
            if (expressionTokens.length > 0) {
                expressionTokens.pop(); // Remove the problematic token (likely the excess ')' or incomplete operator)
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
            tryPreviewResult(); // Re-attempt preview with the modified expression
            return;
        }


        if (resultDisplayed) {
            allClear();
            return;
        }

        // Logic for clearing when no error is displayed or after a result
        if (currentInput.length > 1 && currentInput !== '0') {
            currentInput = currentInput.slice(0, -1);
            if (expressionTokens.length > 0) {
                const lastTokenIndex = expressionTokens.length - 1;
                // Check if the last token is the current number being typed
                if (expressionTokens[lastTokenIndex].startsWith(currentInput) && expressionTokens[lastTokenIndex].length >= currentInput.length) {
                     expressionTokens[lastTokenIndex] = currentInput + (expressionTokens[lastTokenIndex].includes('!_postfix') ? '!_postfix' : '');
                     if (currentInput === '' && expressionTokens[lastTokenIndex].includes('!_postfix')) { // If deleting last digit of factorial number
                          expressionTokens.pop(); // Pop the whole factorial token
                          currentInput = '0';
                     }
                } else {
                    // If not building, pop the last token entirely
                    expressionTokens.pop();
                    currentInput = '0'; // Reset currentInput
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
        } else { // currentInput is '0' or single digit, or an operator/function
            currentInput = '0'; // Reset currentInput to '0'
            if (expressionTokens.length > 0) {
                expressionTokens.pop(); // Remove the last token (operator, function, or single digit number)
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


    // Add event listeners to all calculator buttons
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

    // Theme toggle functionality
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        calculatorContainer.classList.toggle('dark-theme');

        if (document.body.classList.contains('dark-theme')) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    });

    // Initial display setup
    updateMainDisplay(currentInput);
    updateHistoryDisplay(expressionTokens);
    window.factorial = factorial; // Make factorial globally available for eval

    // Set initial theme icon
    if (document.body.classList.contains('dark-theme')) {
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
});