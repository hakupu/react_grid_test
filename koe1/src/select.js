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
  constructor(multiplier, numNums, multiResult, numEmpty, numbers) {
    this.multiplier = multiplier;
    this.multiplierSet = false;
    this.numNums = numNums;
    this.multiResult = multiResult;
    this.multiResultFilled = multiResult.map(() => false);
    this.numEmpty = numEmpty;
    this.numbers = numbers;
    this.filledCells = numbers.map(() => false); //new Array(numbers.length).fill(false);
  }

  multiResSkip() {
    return this.numNums - this.multiResult.length;
  }

  differenceSkip() {
    return this.numNums - this.numbers.length;
  }
}

let problem = null;
// let multiplier = null;
let state = null;
let rowState = null;

export function reset(divisor, divident) {
  const dividendArray = digitsFromInt(divident);
  problem = new DivisionProblem(divisor, dividendArray);
  state = new DivisionState();
  rowState = null;
  console.log("Division state reset: ", problem, " ", state, " ", rowState);
}

export function select(row, column, num) {
  console.log(`Cell changed - Row: ${row}, Column: ${column}, Value: ${num}`);

  if (problem === null) {
    console.warn("Division problem not initialized. Call reset() first.");
    return true;
  }

  if (rowState === null) {
    // const res = getNextChange();
    // const multiplier = res[0];
    // const multiResultArray = res[1];
    // const numEmpty = res[2];
    // const rowOfNumbers = res[3];
    // rowState = new RowState(multiplier, numEmpty, rowOfNumbers);
    rowState = getNextChange();
    console.log("New row state initialized:", rowState);
  }

  if (!rowState.multiplierSet) {
    console.log("Current multiplier to fill in: ", rowState.multiplier);
    const multiplierColumn =
      problem.divisorLength +
      state.dividendIdx +
      rowState.numEmpty +
      rowState.numbers.length -
      1;
    if (row != 0 || column != multiplierColumn) {
      console.log(
        `Multiplier must be entered at row 0, column ${multiplierColumn}.`
      );
      return false;
    }
    if (num !== rowState.multiplier) {
      console.log(
        `Incorrect multiplier entered. Expected: ${rowState.multiplier}, Received: ${num}`
      );
      return false;
    }
    rowState.multiplierSet = true;
    console.log("Correct multiplier entered.");
    return true;
  }

  /*
   * Check multiplication result row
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
    const multiRowStartIdx =
      problem.divisorLength + state.dividendIdx + rowState.multiResSkip();
    const multiRowEndIdx =
      problem.divisorLength + state.dividendIdx + rowState.numNums - 1;
    const isOnMultiColumn =
      column >= multiRowStartIdx && column <= multiRowEndIdx;
    if (!isOnMultiColumn) {
      console.log(
        "Not on the current multiplication result index columns ",
        multiRowStartIdx,
        " to ",
        multiRowEndIdx
      );
      return false;
    }
    const expectedMultiValue = rowState.multiResult[column - multiRowStartIdx];
    console.log(
      `Expected multiplication result at Row ${row}, Column ${column} is ${expectedMultiValue}`
    );
    if (num !== expectedMultiValue) {
      console.log("Incorrect multiplication result value entered.");
      return false;
    }
    rowState.multiResultFilled[column - multiRowStartIdx] = true;
    console.log(
      "Updated multiplication result row state:",
      rowState.multiResultFilled
    );
    return true;
  }

  /*
   * Check difference row (may have zero skipped numbers)
   */
  const iRow = 2 + 2 * state.step + 1;
  const isOnRow = row === iRow;
  if (!isOnRow) {
    console.log("Not on the current step row " + iRow + ".");
    return false;
  }

  const rowFillStartIdx =
    problem.divisorLength + state.dividendIdx + rowState.numEmpty;
  const rowFillEndIdx =
    problem.divisorLength + state.dividendIdx + rowState.numNums - 1;
  const isOnColumn = column >= rowFillStartIdx && column <= rowFillEndIdx;
  if (!isOnColumn) {
    console.log(
      "Not on the current index columns ",
      rowFillStartIdx,
      " to ",
      rowFillEndIdx
    );
    return false;
  }

  const expectedValue = rowState.numbers[column - rowFillStartIdx];
  console.log(
    `Expected value at Row ${row}, Column ${column} is ${expectedValue}`
  );
  if (num !== expectedValue) {
    console.log("Incorrect value entered.");
    return false;
  }

  rowState.filledCells[column - rowFillStartIdx] = true;
  console.log("Updated row state cells:", rowState.cells);
  const allFilled = rowState.filledCells.every((filled) => filled);
  if (allFilled) {
    console.log(
      "All cells in the current row filled correctly. Advancing step."
    );
    state.step += 1;
    state.dividendIdx += rowState.numbers.length;
    rowState = null; // Reset for next step
  }

  // //console.log("Primitive > 6:", value > 6);
  // //console.log("Primitive <= 6:", value <= 6);
  // if (num > 6) {
  //   return false;
  // }
  console.log("Valid value entered.");
  return true; // Valid value
}

function getNextChange() {
  let i = 0;
  let dividentPart = 0;
  while (
    state.dividendIdx + i <= problem.dividendArray.length &&
    dividentPart < problem.divisor
  ) {
    const digits = problem.dividendArray.slice(
      state.dividendIdx,
      state.dividendIdx + i + 1
    );
    dividentPart = intFromDigits(digits);
    i++;
  }
  const multiplier = Math.floor(dividentPart / problem.divisor);
  const multiResult = multiplier * problem.divisor;
  const multiResultArray = digitsFromInt(multiResult);
  const difference = dividentPart - multiResult;
  const differenceArray = digitsFromInt(difference);

  console.log(
    `Next change: i=${i}, dividentPart=${dividentPart}, multiplier=${multiplier}, multiResult=${multiResult}, difference=${difference}`
  );

  return new RowState(
    multiplier,
    i,
    multiResultArray,
    i - differenceArray.length,
    differenceArray
  );
  // return [
  //   multiplier,
  //   multiResultArray,
  //   i - differenceArray.length,
  //   differenceArray,
  // ];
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
