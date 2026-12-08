const display = document.getElementById('display');
let expression = '';

function updateDisplay() {
    display.textContent = expression || '0';
}

function evaluate(expr) {
    // Заменяем отображаемые символы на JS‑операторы
    const normalized = expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-')
        .replace(/%/g, '/100');

    // Whitelist-проверка (безопасность)
    if (!/^[0-9+\-*/().\s]+$/.test(normalized)) {
        throw new Error('invalid characters');
    }

    const result = Function('"use strict"; return (' + normalized + ');')();

    if (typeof result !== 'number' || !isFinite(result)) {
        throw new Error('invalid result');
    }
    // Убираем хвосты плавающей точки (0.1+0.2 → 0.3)
    return Math.round(result * 1e12) / 1e12;
}

function pressKey(key) {
    if (key === 'C') {
        expression = '';
    } else if (key === '⌫') {
        expression = expression.slice(0, -1);
    } else if (key === '=') {
        if (!expression) return;
        try {
            expression = String(evaluate(expression));
        } catch {
            expression = '';
            display.textContent = 'Ошибка';
            return;
        }
    } else {
        expression += key;
    }
    updateDisplay();
}

// Клики по кнопкам
document.querySelectorAll('.btn').forEach(btn =>
    btn.addEventListener('click', () => pressKey(btn.dataset.key))
);

// Клавиатура
document.addEventListener('keydown', e => {
    const ch = e.key;
    if (/^[0-9.]$/.test(ch)) pressKey(ch);
    else if (ch === '+') pressKey('+');
    else if (ch === '-') pressKey('−');
    else if (ch === '*') pressKey('×');
    else if (ch === '/') { e.preventDefault(); pressKey('÷'); }
    else if (ch === 'Enter' || ch === '=') { e.preventDefault(); pressKey('='); }
    else if (ch === 'Backspace') pressKey('⌫');
    else if (ch === 'Escape') pressKey('C');
});