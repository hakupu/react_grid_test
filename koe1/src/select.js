export class DivisionProblem {
  constructor(divisor, dividendArray) {
    this.divisor = divisor;
    this.dividendArray = dividendArray;
    this.divisorLength = digitsFromInt(divisor).length;
  }
}

export class DivisionState {
  constructor() {
    this.dividendIdx = 0;
    this.step = 0;
  }
}

export class RowState {
  constructor(droppedNums, multiplier, numNums, multiResult, diffNums) {
    this.droppedNums = droppedNums;
    this.droppedNumsFilled = droppedNums.map(() => false);
    this.multiplier = multiplier;
    this.multiplierFilled = multiplier.map(() => false);
    this.numNums = numNums;
    this.multiResult = multiResult;
    this.multiResultFilled = multiResult.map(() => false);
    this.diffNums = diffNums;
    this.differenceCellsFilled = diffNums.map(() => false);
  }

  multiplierSkip() {
    return this.numNums - this.multiplier.length;
  }

  multiResSkip() {
    return this.numNums - this.multiResult.length;
  }

  differenceSkip() {
    return this.numNums - this.diffNums.length;
  }
}

let problem = null;
let state = null;
let rowState = null;
let leftoverNumbers = [];

export function reset(divisor, divident) {
  const dividendArray = digitsFromInt(divident);
  problem = new DivisionProblem(divisor, dividendArray);
  state = new DivisionState();
  rowState = null;
  leftoverNumbers = [];
  console.log("Division state reset: ", problem, " ", state, " ", rowState);
}

export function select(row, column, num) {
  console.log(`Cell changed - Row: ${row}, Column: ${column}, Value: ${num}`);

  if (problem === null) {
    console.warn("Division problem not initialized. Call reset() first.");
    return true;
  }

  if (rowState === null) {
    rowState = getNextChange();
    console.log("New row state initialized:", rowState);
  }

  /*
   * Check dropping number from divident (if not first step)
   */
  if (!rowState.droppedNumsFilled.every((filled) => filled)) {
    console.log("Current dropped numbers to fill in: ", rowState.droppedNums);
    const isOnDroppedRow = row === 1 + 2 * state.step;
    if (!isOnDroppedRow) {
      console.log(
        "Not on the current dropped numbers row " +
          (3 + 2 * state.step) +
          "." +
          "Step: " +
          state.step
      );
      return false;
    }
    const droppedColStartIdx = problem.divisorLength + state.dividendIdx;
    const droppedColEndIdx =
      problem.divisorLength + state.dividendIdx + rowState.numNums - 1;
    const isOnDroppedColumn =
      column >= droppedColStartIdx && column <= droppedColEndIdx;
    if (!isOnDroppedColumn) {
      console.log(
        "Not on the current dropped numbers columns ",
        droppedColStartIdx,
        " to ",
        droppedColEndIdx
      );
      return false;
    }
    const expectedDroppedValue =
      rowState.droppedNums[column - droppedColStartIdx];
    console.log(
      `Expected dropped number at (${row}, ${column}) is ${expectedDroppedValue}`
    );
    if (num !== expectedDroppedValue) {
      console.log("Incorrect dropped number value entered.");
      return false;
    }
    rowState.droppedNumsFilled[column - droppedColStartIdx] = true;
    console.log(
      "Updated dropped numbers filled state:",
      rowState.droppedNumsFilled
    );
    return true;
  }

  /*
   * Check multiplier on top row
   */
  if (!rowState.multiplierFilled.every((filled) => filled)) {
    console.log("Current multiplier to fill in: ", rowState.multiplier);
    if (row != 0) {
      console.log(`Multiplier must be entered at row 0.`);
      return false;
    }
    const multiplierColumnStart =
      problem.divisorLength + state.dividendIdx + rowState.multiplierSkip();
    const multiplierColumnEnd =
      problem.divisorLength + state.dividendIdx + rowState.numNums - 1;
    if (column < multiplierColumnStart || column > multiplierColumnEnd) {
      console.log(
        `Multiplier must be entered between columns ${multiplierColumnStart} and ${multiplierColumnEnd}.`
      );
      return false;
    }
    const expectedMultiplierValue =
      rowState.multiplier[column - multiplierColumnStart];
    console.log(
      `Expected multiplier at (${row}, ${column}) is ${expectedMultiplierValue}`
    );
    if (num !== expectedMultiplierValue) {
      console.log("Incorrect multiplier value entered.");
      return false;
    }
    rowState.multiplierFilled[column - multiplierColumnStart] = true;
    console.log("Updated multiplier filled state:", rowState.multiplierFilled);
    return true;
  }

  /*
   * Check multiplication result row (may have skipped numbers)
   */
  if (!rowState.multiResultFilled.every((filled) => filled)) {
    console.log(
      "Current multiplication result to fill in: ",
      rowState.multiResult
    );
    const isOnMultiRow = row === 2 + 2 * state.step;
    if (!isOnMultiRow) {
      console.log(
        "Not on the current multiplication result row " +
          (2 + 2 * state.step) +
          "."
      );
      return false;
    }
    const multiColStartIdx =
      problem.divisorLength + state.dividendIdx + rowState.multiResSkip();
    const multiColEndIdx =
      problem.divisorLength + state.dividendIdx + rowState.numNums - 1;
    const isOnMultiColumn =
      column >= multiColStartIdx && column <= multiColEndIdx;
    if (!isOnMultiColumn) {
      console.log(
        "Not on the current non-zero multiplication result columns ",
        multiColStartIdx,
        " to ",
        multiColEndIdx
      );
      return false;
    }
    const expectedMultiValue = rowState.multiResult[column - multiColStartIdx];
    console.log(
      `Expected multiplication result at (${row}, ${column}) is ${expectedMultiValue}`
    );
    if (num !== expectedMultiValue) {
      console.log("Incorrect multiplication result value entered.");
      return false;
    }
    rowState.multiResultFilled[column - multiColStartIdx] = true;
    console.log(
      "Updated multiplication result filled state:",
      rowState.multiResultFilled
    );
    return true;
  }

  /*
   * Check difference row (may have skipped numbers)
   */
  const iDiffRow = 2 + 2 * state.step + 1;
  const isOnDiffRow = row === iDiffRow;
  if (!isOnDiffRow) {
    console.log("Not on the current difference row " + iDiffRow + ".");
    return false;
  }

  const diffStartIdx =
    problem.divisorLength + state.dividendIdx + rowState.differenceSkip();
  const diffEndIdx =
    problem.divisorLength + state.dividendIdx + rowState.numNums - 1;
  const isOnDiffColumn = column >= diffStartIdx && column <= diffEndIdx;
  if (!isOnDiffColumn) {
    console.log(
      "Not on the current non-zero difference columns ",
      diffStartIdx,
      " to ",
      diffEndIdx
    );
    return false;
  }

  const expectedValue = rowState.diffNums[column - diffStartIdx];
  console.log(`Expected value at (${row}, ${column}) is ${expectedValue}`);
  if (num !== expectedValue) {
    console.log("Incorrect value entered.");
    return false;
  }

  rowState.differenceCellsFilled[column - diffStartIdx] = true;
  console.log(
    "Updated difference filled state:",
    rowState.differenceCellsFilled
  );
  const allFilled = rowState.differenceCellsFilled.every((filled) => filled);
  if (allFilled) {
    state.step += 1;
    console.log(
      "All cells in the current difference row filled correctly. ADVANCING step to " +
        state.step
    );
    state.dividendIdx += rowState.numNums;
    leftoverNumbers = rowState.diffNums.some((v) => v > 0)
      ? rowState.diffNums
      : [];
    rowState = null; // Reset for next step

    if (state.dividendIdx >= problem.dividendArray.length) {
      console.log("Division problem completed!");
      // Problem completed
      return null;
    }
  }

  console.log("Correct value entered.");
  return true; // Correct value
}

function getNextChange() {
  let i = 0;
  let dividentPart = 0;
  let droppedNums = [];
  while (
    state.dividendIdx + i <= problem.dividendArray.length &&
    dividentPart < problem.divisor
  ) {
    droppedNums = problem.dividendArray.slice(
      state.dividendIdx,
      state.dividendIdx + i + 1
    );
    const digits = leftoverNumbers.concat(droppedNums);
    dividentPart = intFromDigits(digits);
    console.log(
      "Current divident (part): ",
      dividentPart,
      " from digits ",
      digits
    );
    i++;
  }
  const numsMoved = Math.min(
    i,
    problem.dividendArray.length - state.dividendIdx
  );
  const multiplier = Math.floor(dividentPart / problem.divisor);
  const multplierShortArray = digitsFromInt(multiplier);
  const trailingZeros =
    state.step == 0
      ? []
      : Array(numsMoved - multplierShortArray.length).fill(0);
  console.log(
    "Multiplier digits: ",
    multplierShortArray,
    " with trailing zeros: ",
    trailingZeros
  );
  const multiplierArray = trailingZeros.concat(multplierShortArray);
  const multiResult = multiplier * problem.divisor;
  const multiResultArray = digitsFromInt(multiResult);
  const difference = dividentPart - multiResult;
  const differenceArray = digitsFromInt(difference);

  console.log(
    `Next change: numsMoved=${numsMoved}, dividentPart=${dividentPart}, multiplier=${multiplier}, multiResult=${multiResult}, difference=${difference}`
  );

  const droppedToUse = state.step == 0 ? [] : droppedNums;
  return new RowState(
    droppedToUse,
    multiplierArray,
    numsMoved,
    multiResultArray,
    differenceArray
  );
}

/**
 * Return an array of decimal digits for an integer input.
 * Examples:
 *   digitsFromInt(123) -> [1,2,3]
 *   digitsFromInt(0) -> [0]
 * Non-numeric inputs return an empty array.
 * @param {number} input
 * @returns {number[]}
 */
export function digitsFromInt(input) {
  // Assume `input` is already a number. Return [] for non-numbers.
  if (
    typeof input !== "number" ||
    !Number.isFinite(input) ||
    Number.isNaN(input)
  )
    return [];
  const n = Math.abs(Math.trunc(input));
  // Special-case zero
  if (n === 0) return [0];
  return String(n)
    .split("")
    .map((d) => Number(d));
}

function intFromDigits(digitsArray) {
  return digitsArray.reduce((acc, d) => acc * 10 + d, 0);
}
