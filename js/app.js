const screen = document.getElementById('screen');
const keys = document.querySelector('.keys');

let firstValue = null;
let operator = null;
let waitingForSecondValue = false;

function setScreenValue(v) {
  screen.value = v;
}

function inputDigit(d) {
  if (waitingForSecondValue) {
    setScreenValue(d);
    waitingForSecondValue = false;
    return;
  }
  if (screen.value === '0') {
    setScreenValue(d);
  } else {
    setScreenValue(screen.value + d);
  }
}

keys.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.hasAttribute('data-digit')) {
    inputDigit(btn.dataset.digit);
  }
  if (btn.dataset.action === 'decimal') {
  inputDecimal();
  return;
}
if (btn.hasAttribute('data-operator')) {
  handleOperator(btn.dataset.operator);
  return;
}
if (btn.dataset.action === 'equals') {
  handleEquals();
  return;
}
if (btn.dataset.action === 'clear') { clearAll(); return; }
if (btn.dataset.action === 'delete') { deleteOne(); return; }
if (btn.dataset.action === 'percent') { percent(); return; }
if (btn.dataset.action === 'sqrt') { sqrt(); return; }

});
function inputDecimal() {
  if (waitingForSecondValue) {
    setScreenValue('0.');
    waitingForSecondValue = false;
    return;
  }
  if (!screen.value.includes('.')) {
    setScreenValue(screen.value + '.');
  }
}

function calculate(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b === 0 ? NaN : a / b;
    default:  return b;
  }
}

function formatResult(n) {
  if (!Number.isFinite(n)) return 'Error';
  
  return parseFloat(n.toFixed(10)).toString();
}

function handleOperator(nextOp) {
  const value = parseFloat(screen.value);

  if (operator && waitingForSecondValue) {
    
    operator = nextOp;
    return;
  }

  if (firstValue === null) {
    firstValue = value;
  } else if (operator) {
    const result = calculate(firstValue, value, operator);
    firstValue = result;
    setScreenValue(formatResult(result));
  }

  operator = nextOp;
  waitingForSecondValue = true;
}

function handleEquals() {
  if (operator === null) return;
  const secondValue = parseFloat(screen.value);
  const result = calculate(firstValue ?? 0, secondValue, operator);
  setScreenValue(formatResult(result));
  firstValue = result;
  operator = null;
  waitingForSecondValue = true;  
}
function clearAll() {
  setScreenValue('0');
  firstValue = null;
  operator = null;
  waitingForSecondValue = false;
}

function deleteOne() {
  if (waitingForSecondValue) return;
  if (screen.value.length > 1) {
    setScreenValue(screen.value.slice(0, -1));
  } else {
    setScreenValue('0');
  }
}
function percent() {
  const value = parseFloat(screen.value);
  if (firstValue !== null && operator && !waitingForSecondValue) {
    const p = firstValue * (value / 100);
    setScreenValue(formatResult(p));
  } else {
    setScreenValue(formatResult(value / 100));
  }
}

function sqrt() {
  const value = parseFloat(screen.value);
  if (value < 0) {
    setScreenValue('Error');
    return;
  }
  setScreenValue(formatResult(Math.sqrt(value)));
}


document.addEventListener('keydown', (e) => {
  const k = e.key;

  if (/\d/.test(k)) { 
    inputDigit(k); 
    return; 
  }

  if (k === '.') { 
    inputDecimal(); 
    return; 
  }

  if (k === '+' || k === '-' || k === '*' || k === '/') {
    const map = { '*': '×', '/': '÷', '+': '+', '-': '-' };
    handleOperator(map[k]);
    return;
  }

  if (k === 'Enter' || k === '=') { 
    e.preventDefault(); 
    handleEquals(); 
    return; 
  }

  if (k === 'Backspace') { 
    deleteOne(); 
    return; 
  }

  if (k === 'Escape') { 
    clearAll(); 
    return; 
  }

  if (k === '%') { 
    percent(); 
    return; 
  }
});

