export function select(row, column, num) {
  console.log(`Cell changed - Row: ${row}, Column: ${column}, Value: ${num}`);

  //console.log("Primitive > 6:", value > 6);
  //console.log("Primitive <= 6:", value <= 6);
  if (num > 6) {
    return false;
  }
  return true; // Valid value
}
