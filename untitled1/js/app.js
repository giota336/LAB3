const startBtn   = document.getElementById('startBtn');
const sizeSelect = document.getElementById('sizeSelect');
const statusDiv  = document.getElementById('status');
const boardDiv   = document.getElementById('board');
const algoLabel  = document.getElementById('algoLabel');

startBtn.addEventListener('click', handleClick);

async function handleClick() {
  const n = parseInt(sizeSelect.value, 10);

  startBtn.disabled = true;
  boardDiv.innerHTML = '';
  algoLabel.textContent = '';
  setStatus('Обчислення...', 'loading');

  let solution;

  if (n <= 16) {
    algoLabel.textContent = 'Алгоритм: backtracking';
    solution = await solveNQueens(n);
  } else {
    algoLabel.textContent = 'Алгоритм: конструктивний (O(n))';
    solution = solveNQueensFast(n);
  }

  if (!solution) {
    setStatus('Розв\'язок не знайдено', 'error');
    startBtn.disabled = false;
    return;
  }

  if (!isValid(solution)) {
    setStatus('Помилка: некоректне рішення', 'error');
    startBtn.disabled = false;
    return;
  }

  setStatus(`Розв'язок знайдено для ${n}×${n}`, 'ok');
  drawBoard(solution);
  startBtn.disabled = false;
}

async function solveNQueens(n) {
  const solution = new Array(n).fill(-1);
  const cols  = new Set();
  const diag1 = new Set();
  const diag2 = new Set();

  let iterations = 0;

  async function backtrack(row) {
    if (row === n) return true;

    for (let col = 0; col < n; col++) {
      if (cols.has(col) || diag1.has(row - col) || diag2.has(row + col)) {
        continue;
      }

      solution[row] = col;
      cols.add(col);
      diag1.add(row - col);
      diag2.add(row + col);

      iterations++;
      if (iterations % 2000 === 0) {
        await new Promise(r => setTimeout(r, 0));
      }

      if (await backtrack(row + 1)) return true;

      solution[row] = -1;
      cols.delete(col);
      diag1.delete(row - col);
      diag2.delete(row + col);
    }

    return false;
  }

  return (await backtrack(0)) ? solution : null;
}

function solveNQueensFast(n) {
  const evens = [];
  const odds  = [];
  for (let i = 2; i <= n; i += 2) evens.push(i);
  for (let i = 1; i <= n; i += 2) odds.push(i);

  let ordered;

  if (n % 6 === 2) {
    const newOdds = [3, 1];
    for (let i = 7; i <= n; i += 2) newOdds.push(i);
    newOdds.push(5);
    ordered = [...evens, ...newOdds];

  } else if (n % 6 === 3) {
    const newEvens = [];
    for (let i = 4; i <= n; i += 2) newEvens.push(i);
    newEvens.push(2);

    const newOdds = [];
    for (let i = 5; i <= n; i += 2) newOdds.push(i);
    newOdds.push(1, 3);

    ordered = [...newEvens, ...newOdds];

  } else {
    ordered = [...evens, ...odds];
  }

  return ordered.map(col => col - 1);
}

function isValid(solution) {
  const n = solution.length;

  for (let i = 0; i < n; i++) {
    if (solution[i] < 0 || solution[i] >= n) return false;
  }

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (solution[i] === solution[j]) return false;
      if (Math.abs(i - j) === Math.abs(solution[i] - solution[j])) return false;
    }
  }

  return true;
}

function drawBoard(solution) {
  const n        = solution.length;
  const cellSize = Math.max(10, Math.min(60, Math.floor(600 / n)));
  const fontSize = Math.max(10, Math.floor(cellSize * 0.72));

  boardDiv.innerHTML = '';
  boardDiv.style.gridTemplateColumns = `repeat(${n}, ${cellSize}px)`;

  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const cell = document.createElement('div');
      cell.className = 'cell ' + ((row + col) % 2 === 0 ? 'white' : 'black');
      cell.style.width  = cellSize + 'px';
      cell.style.height = cellSize + 'px';

      if (solution[row] === col) {
        const queen = document.createElement('span');
        queen.className   = 'queen';
        queen.textContent = '♛';
        queen.style.fontSize = fontSize + 'px';
        cell.appendChild(queen);
      }

      boardDiv.appendChild(cell);
    }
  }
}

function setStatus(text, type) {
  statusDiv.textContent = text;
  statusDiv.className   = 'status ' + (type || '');
}
