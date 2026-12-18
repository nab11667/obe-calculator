function gcdBig(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

class Fraction {
  constructor(num, den = 1n) {
    let n = BigInt(num);
    let d = BigInt(den);
    if (d === 0n) {
      throw new Error("Penyebut pecahan tidak boleh nol.");
    }
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    if (n === 0n) {
      this.num = 0n;
      this.den = 1n;
    } else {
      const g = gcdBig(n, d);
      this.num = n / g;
      this.den = d / g;
    }
  }

  static fromString(raw) {
    const s = String(raw ?? "").trim();
    if (s === "") return new Fraction(0n, 1n);

    if (s.includes("/")) {
      const parts = s.split("/");
      if (parts.length !== 2) throw new Error(`Format pecahan tidak valid: "${raw}"`);
      return new Fraction(BigInt(parts[0].trim()), BigInt(parts[1].trim()));
    }

    if (s.includes(".")) {
      const neg = s.startsWith("-");
      const clean = neg ? s.slice(1) : s;
      const [intPart, decPart = ""] = clean.split(".");
      if (!/^\d*$/.test(intPart) || !/^\d+$/.test(decPart)) {
        throw new Error(`Format angka desimal tidak valid: "${raw}"`);
      }
      const scale = 10n ** BigInt(decPart.length);
      const combined = BigInt((intPart || "0") + decPart);
      return new Fraction(neg ? -combined : combined, scale);
    }

    if (!/^-?\d+$/.test(s)) {
      throw new Error(`Input angka tidak valid: "${raw}"`);
    }
    return new Fraction(BigInt(s), 1n);
  }

  isZero() {
    return this.num === 0n;
  }

  equals(other) {
    return this.num === other.num && this.den === other.den;
  }

  compare(other) {
    const left = this.num * other.den;
    const right = other.num * this.den;
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  }

  neg() {
    return new Fraction(-this.num, this.den);
  }

  add(other) {
    return new Fraction(
      this.num * other.den + other.num * this.den,
      this.den * other.den
    );
  }

  sub(other) {
    return new Fraction(
      this.num * other.den - other.num * this.den,
      this.den * other.den
    );
  }

  mul(other) {
    return new Fraction(this.num * other.num, this.den * other.den);
  }

  div(other) {
    if (other.isZero()) {
      throw new Error("Tidak dapat membagi dengan nol.");
    }
    return new Fraction(this.num * other.den, this.den * other.num);
  }

  toString() {
    if (this.den === 1n) return this.num.toString();
    return `${this.num.toString()}/${this.den.toString()}`;
  }
}

const ZERO = new Fraction(0n, 1n);
const ONE = new Fraction(1n, 1n);

function cloneMatrix(matrix) {
  return matrix.map((row) => row.map((cell) => new Fraction(cell.num, cell.den)));
}

function formatMatrix(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const colWidths = Array.from({ length: cols }, (_, j) =>
    Math.max(1, ...matrix.map((row) => row[j].toString().length))
  );

  return matrix
    .map((row, i) => {
      const left = rows === 1 ? "[ " : i === 0 ? "┌ " : i === rows - 1 ? "└ " : "│ ";
      const right = rows === 1 ? " ]" : i === 0 ? " ┐" : i === rows - 1 ? " ┘" : " │";
      const cells = row
        .map((val, j) => val.toString().padStart(colWidths[j], " "))
        .join("  ");
      return `${left}${cells}${right}`;
    })
    .join("\n");
}

function runEchelon(inputMatrix, { reduced = false, maxPivotCols = null } = {}) {
  const m = cloneMatrix(inputMatrix);
  const rows = m.length;
  const cols = m[0].length;
  const pivotLimit = maxPivotCols === null ? cols : Math.min(cols, maxPivotCols);

  const logs = [];
  let step = 1;
  let r = 0;

  for (let c = 0; c < pivotLimit && r < rows; c++) {
    let pivotRow = -1;
    for (let i = r; i < rows; i++) {
      if (!m[i][c].isZero()) {
        pivotRow = i;
        break;
      }
    }

    if (pivotRow === -1) continue;

    if (pivotRow !== r) {
      [m[r], m[pivotRow]] = [m[pivotRow], m[r]];
      logs.push(`Langkah ${step++}: Tukar B${r + 1} <-> B${pivotRow + 1}\n${formatMatrix(m)}`);
    }

    const pivotVal = m[r][c];
    if (!pivotVal.equals(ONE)) {
      const factor = ONE.div(pivotVal);
      for (let j = 0; j < cols; j++) {
        m[r][j] = m[r][j].mul(factor);
      }
      logs.push(
        `Langkah ${step++}: B${r + 1} <- (${factor}) * B${r + 1}  [pivot (${r + 1},${c + 1}) = 1]\n${formatMatrix(m)}`
      );
    }

    for (let i = r + 1; i < rows; i++) {
      const coeff = m[i][c];
      if (!coeff.isZero()) {
        for (let j = 0; j < cols; j++) {
          m[i][j] = m[i][j].sub(coeff.mul(m[r][j]));
        }
        const opText =
          coeff.compare(ZERO) >= 0
            ? `B${i + 1} <- B${i + 1} - (${coeff}) * B${r + 1}`
            : `B${i + 1} <- B${i + 1} + (${coeff.neg()}) * B${r + 1}`;
        logs.push(`Langkah ${step++}: ${opText}\n${formatMatrix(m)}`);
      }
    }

    if (reduced) {
      for (let i = 0; i < r; i++) {
        const coeff = m[i][c];
        if (!coeff.isZero()) {
          for (let j = 0; j < cols; j++) {
            m[i][j] = m[i][j].sub(coeff.mul(m[r][j]));
          }
          const opText =
            coeff.compare(ZERO) >= 0
              ? `B${i + 1} <- B${i + 1} - (${coeff}) * B${r + 1}`
              : `B${i + 1} <- B${i + 1} + (${coeff.neg()}) * B${r + 1}`;
          logs.push(`Langkah ${step++}: ${opText}\n${formatMatrix(m)}`);
        }
      }
    }

    r++;
  }

  if (logs.length === 0) {
    logs.push(`Matriks sudah berada pada bentuk target.\n${formatMatrix(m)}`);
  }

  return { matrix: m, stepsText: logs.join("\n\n") };
}

function solveInverse(matrixA) {
  const n = matrixA.length;
  if (n !== matrixA[0].length) {
    throw new Error("Invers matriks hanya dapat dihitung untuk matriks persegi (n x n).");
  }

  const aug = matrixA.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)),
  ]);

  const { matrix: rref, stepsText } = runEchelon(aug, { reduced: true, maxPivotCols: n });

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const expected = i === j ? ONE : ZERO;
      if (!rref[i][j].equals(expected)) {
        throw new Error("Matriks singular (tidak memiliki invers).");
      }
    }
  }

  const inv = rref.map((row) => row.slice(n, 2 * n));
  return {
    stepsText,
    resultText: `Invers Matriks (A^-1):\n${formatMatrix(inv)}`,
  };
}

function solveLinearSystem(augmented) {
  const rows = augmented.length;
  const cols = augmented[0].length;
  if (cols < 2) {
    throw new Error("Matriks augmentasi SPL [A|B] minimal memiliki 2 kolom.");
  }

  const numVars = cols - 1;
  const { matrix: rref, stepsText } = runEchelon(augmented, {
    reduced: true,
    maxPivotCols: numVars,
  });

  for (let i = 0; i < rows; i++) {
    const allZeroCoeff = rref[i].slice(0, numVars).every((val) => val.isZero());
    if (allZeroCoeff && !rref[i][numVars].isZero()) {
      return {
        stepsText,
        resultText: `RREF:\n${formatMatrix(rref)}\n\nKesimpulan: SPL tidak memiliki solusi (inkonsisten).`,
      };
    }
  }

  let rank = 0;
  for (let i = 0; i < rows; i++) {
    if (rref[i].slice(0, numVars).some((val) => !val.isZero())) {
      rank++;
    }
  }

  if (rank === numVars) {
    const vars = Array.from({ length: numVars }, (_, i) => `x${i + 1} = ${rref[i][numVars]}`).join("\n");
    return {
      stepsText,
      resultText: `RREF:\n${formatMatrix(rref)}\n\nKesimpulan: Solusi unik\n${vars}`,
    };
  }

  const freeCount = numVars - rank;
  return {
    stepsText,
    resultText: `RREF:\n${formatMatrix(rref)}\n\nKesimpulan: Tak hingga solusi (${freeCount} variabel bebas).`,
  };
}

// --- Integrasi DOM ---
const rowsInput = document.getElementById("rowsInput");
const colsInput = document.getElementById("colsInput");
const matrixGrid = document.getElementById("matrixGrid");
const stepsOutput = document.getElementById("stepsOutput");
const resultOutput = document.getElementById("resultOutput");

const manualPanel = document.getElementById("manualPanel");
const manualType = document.getElementById("manualType");
const rowAInput = document.getElementById("rowA");
const rowBInput = document.getElementById("rowB");
const rowBWrap = document.getElementById("rowBWrap");
const scalarWrap = document.getElementById("scalarWrap");
const scalarValInput = document.getElementById("scalarVal");

function buildGrid(rows, cols, values = null) {
  const safeRows = Math.max(1, Math.min(8, Number(rows) || 3));
  const safeCols = Math.max(1, Math.min(8, Number(cols) || 3));
  rowsInput.value = safeRows;
  colsInput.value = safeCols;

  matrixGrid.style.gridTemplateColumns = `repeat(${safeCols}, minmax(64px, 1fr))`;
  matrixGrid.innerHTML = "";

  for (let i = 0; i < safeRows; i++) {
    for (let j = 0; j < safeCols; j++) {
      const cell = document.createElement("input");
      cell.type = "text";
      cell.className = "matrix-cell";
      cell.dataset.row = i;
      cell.dataset.col = j;
      cell.value = values?.[i]?.[j] ?? "0";
      matrixGrid.appendChild(cell);
    }
  }
}

function readGridMatrix() {
  const rows = Number(rowsInput.value);
  const cols = Number(colsInput.value);
  const matrix = Array.from({ length: rows }, () => Array(cols).fill(ZERO));

  matrixGrid.querySelectorAll(".matrix-cell").forEach((input) => {
    const r = Number(input.dataset.row);
    const c = Number(input.dataset.col);
    matrix[r][c] = Fraction.fromString(input.value);
  });

  return matrix;
}

function writeGridMatrix(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  buildGrid(rows, cols, matrix.map((row) => row.map((v) => v.toString())));
}

function syncManualInputs() {
  const type = manualType.value;
  if (type === "swap") {
    rowBWrap.classList.remove("hidden");
    scalarWrap.classList.add("hidden");
  } else if (type === "scale") {
    rowBWrap.classList.add("hidden");
    scalarWrap.classList.remove("hidden");
  } else {
    rowBWrap.classList.remove("hidden");
    scalarWrap.classList.remove("hidden");
  }
}

function handleRun(actionFn) {
  try {
    const matrix = readGridMatrix();
    const { stepsText, resultText } = actionFn(matrix);
    stepsOutput.textContent = stepsText;
    resultOutput.textContent = resultText;
  } catch (err) {
    resultOutput.textContent = `Error: ${err.message}`;
  }
}

document.getElementById("btnSetSize").addEventListener("click", () => {
  buildGrid(rowsInput.value, colsInput.value);
});

document.getElementById("btnClear").addEventListener("click", () => {
  matrixGrid.querySelectorAll(".matrix-cell").forEach((cell) => {
    cell.value = "0";
  });
  stepsOutput.textContent = "Grid dikosongkan.";
  resultOutput.textContent = "-";
});

document.getElementById("btnSampleSpl").addEventListener("click", () => {
  const sample = [
    ["1", "-2", "3", "9"],
    ["-1", "3", "0", "-4"],
    ["2", "-5", "5", "17"],
  ];
  buildGrid(3, 4, sample);
});

document.getElementById("btnRef").addEventListener("click", () => {
  handleRun((m) => {
    const { matrix, stepsText } = runEchelon(m, { reduced: false });
    return { stepsText, resultText: `Bentuk Eselon Baris (REF):\n${formatMatrix(matrix)}` };
  });
});

document.getElementById("btnRref").addEventListener("click", () => {
  handleRun((m) => {
    const { matrix, stepsText } = runEchelon(m, { reduced: true });
    return {
      stepsText,
      resultText: `Bentuk Eselon Baris Tereduksi (RREF):\n${formatMatrix(matrix)}`,
    };
  });
});

document.getElementById("btnInverse").addEventListener("click", () => {
  handleRun((m) => solveInverse(m));
});

document.getElementById("btnSpl").addEventListener("click", () => {
  handleRun((m) => solveLinearSystem(m));
});

document.getElementById("btnManual").addEventListener("click", () => {
  manualPanel.classList.toggle("hidden");
  syncManualInputs();
});

manualType.addEventListener("change", syncManualInputs);

document.getElementById("btnApplyManual").addEventListener("click", () => {
  try {
    const m = readGridMatrix();
    const rows = m.length;
    const idxA = Number(rowAInput.value) - 1;
    const idxB = Number(rowBInput.value) - 1;

    if (idxA < 0 || idxA >= rows) {
      throw new Error(`Baris 1 harus berada antara 1 sampai ${rows}.`);
    }

    const type = manualType.value;
    let desc = "";

    if (type === "swap") {
      if (idxB < 0 || idxB >= rows) {
        throw new Error(`Baris 2 harus berada antara 1 sampai ${rows}.`);
      }
      [m[idxA], m[idxB]] = [m[idxB], m[idxA]];
      desc = `Tukar B${idxA + 1} <-> B${idxB + 1}`;
    } else if (type === "scale") {
      const k = Fraction.fromString(scalarValInput.value);
      m[idxA] = m[idxA].map((val) => val.mul(k));
      desc = `B${idxA + 1} <- (${k}) * B${idxA + 1}`;
    } else {
      if (idxB < 0 || idxB >= rows) {
        throw new Error(`Baris 2 harus berada antara 1 sampai ${rows}.`);
      }
      const k = Fraction.fromString(scalarValInput.value);
      m[idxA] = m[idxA].map((val, j) => val.add(k.mul(m[idxB][j])));
      desc = `B${idxA + 1} <- B${idxA + 1} + (${k}) * B${idxB + 1}`;
    }

    writeGridMatrix(m);
    stepsOutput.textContent = `Operasi Manual: ${desc}\n\n${formatMatrix(m)}`;
    resultOutput.textContent = `Matriks Terbaru:\n${formatMatrix(m)}`;
  } catch (err) {
    resultOutput.textContent = `Error: ${err.message}`;
  }
});

buildGrid(3, 4, [
  ["1", "-2", "3", "9"],
  ["-1", "3", "0", "-4"],
  ["2", "-5", "5", "17"],
]);