/**
 * Return a random integer that has the specified number of digits.
 * - For `digits === 1` returns a value in [0,9].
 * - For `digits > 1` returns a value in [10^(digits-1), 10^digits - 1].
 *
 * @param {number} digits - number of decimal digits (positive integer)
 * @returns {number} random integer with the requested number of digits
 */
export function randomIntWithDigits(digits) {
  const d = Math.trunc(Number(digits));
  if (!Number.isFinite(d) || Number.isNaN(d) || d < 1) {
    throw new TypeError("digits must be a positive integer");
  }

  if (d === 1) {
    return Math.floor(Math.random() * 10); // 0..9
  }

  const min = 10 ** (d - 1);
  const max = 10 ** d - 1;
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export default randomIntWithDigits;
