import { useState } from "react";
import "./App.css";
import { select, reset, digitsFromInt } from "./select";
import randomIntWithDigits from "./randomInt";

function App() {
  const [divisorSelect, setDivisorSelect] = useState(1);
  const [dividentSelect, setDividentSelect] = useState(2);
  const [grid, setGrid] = useState(() =>
    Array(2 + 2 * dividentSelect)
      .fill(null)
      .map(() => Array(divisorSelect + dividentSelect).fill(""))
  );
  const [textField, setTextField] = useState("");
  const [invalidCells, setInvalidCells] = useState({});
  const [numCorrect, setNumCorrect] = useState(0);
  const [numWrong, setNumWrong] = useState(0);

  const createGrid = (rows, cols) => {
    if (rows > 0 && cols > 0 && rows <= 50 && cols <= 50) {
      const newGrid = Array(rows)
        .fill(null)
        .map(() => Array(cols).fill(""));
      console.log("Creating grid with dimensions:", rows, cols);
      return newGrid;
    } else {
      alert("Please enter valid dimensions (1-50)");
    }
    return [[]];
  };

  const handleCellChange = (rowIndex, colIndex, value) => {
    // Only allow numbers 0-9
    const isNumber = /^\d+$/.test(value);
    if (isNumber) {
      const num = parseInt(value);
      if (num <= 9) {
        const newGrid = grid.map((row) => [...row]);
        newGrid[rowIndex][colIndex] = value;
        setGrid(newGrid);
        // Update text field with row and column number (1-based for user display)
        setTextField(`Row: ${rowIndex}, Column: ${colIndex}`);

        console.log("Calling select with:", rowIndex, colIndex, num);
        const selectResult = select(rowIndex, colIndex, num);
        const keyId = `${rowIndex}-${colIndex}`;

        if (selectResult === true) {
          console.log("Correct input at:", keyId);
          setNumCorrect((prev) => prev + 1);
        } else if (selectResult === false) {
          setNumWrong((prev) => prev + 1);
          // Mark cell invalid and remove the mark after the animation
          console.log("Set invalid cell:", keyId);
          setInvalidCells((prev) => ({ ...prev, [keyId]: true }));
          setTimeout(() => {
            setInvalidCells((prev) => {
              const next = { ...prev };
              delete next[keyId];
              return next;
            });
            newGrid[rowIndex][colIndex] = "";
          }, 900);
        } else if (selectResult === null) {
          console.log("Division problem completed!");
          // Optionally handle completion (e.g., show a message)
          setTimeout(() => {
            alert(
              "Jakokulma ratkaistu! Sait " +
                numCorrect +
                " oikein ja " +
                numWrong +
                " väärin."
            );
          }, 500);
        }
      }
    }
  };

  const handleCellFocus = (e) => {
    e.target.select();
  };

  const handleReset = () => {
    setNumCorrect(0);
    setNumWrong(0);

    const numColsNeeded = divisorSelect + dividentSelect;
    const numRowsNeeded = 2 + 2 * dividentSelect;
    console.log(
      "Setting grid dimensions with divident:",
      numRowsNeeded,
      numColsNeeded
    );
    let newGrid = createGrid(numRowsNeeded, numColsNeeded);

    let divisor = 0;
    while (divisor < 2) {
      divisor = randomIntWithDigits(divisorSelect);
    }
    const divisorArray = digitsFromInt(divisor);
    let divident = randomIntWithDigits(dividentSelect);
    const dividendArray = digitsFromInt(divident);
    newGrid = addNumbersToGrid(
      newGrid,
      divisorArray.concat(dividendArray),
      1,
      0
    );
    setGrid(newGrid);
    reset(divisor, divident);
  };

  const addNumbersToGrid = (grid, numberArray, row, col) => {
    console.log("Adding numbers to grid at:", row, col, numberArray);
    const newGrid = grid.map((r) => [...r]);
    for (let i = 0; i < numberArray.length; i++) {
      if (row < newGrid.length && col + i < newGrid[0].length) {
        newGrid[row][col + i] = numberArray[i];
      }
    }
    return newGrid;
  };

  return (
    <div className="app">
      <div className="container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <h1 style={{ margin: 0 }}>Jakokulmapeli</h1>
        </div>

        {/* Dropdown row placed on its own line below the buttons/inputs */}
        <div
          style={{
            marginTop: 12,
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <label
            htmlFor="divisorSelect"
            style={{ fontWeight: 600, color: "#555" }}
          >
            Numeroita jakajassa:
          </label>
          <select
            id="divisorSelect"
            value={divisorSelect}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDivisorSelect(v);
              // keep rangeSelect within the new range by defaulting it to the base
              setDividentSelect(v + 1);

              // const numRowsNeeded = 2 + 2 * (v + 1);
              // const numColsNeeded = v + v + 1;
              // console.log(
              //   "Setting grid dimensions for topSelect:",
              //   numRowsNeeded,
              //   numColsNeeded
              // );
              // createGrid(numRowsNeeded, numColsNeeded);
            }}
            style={{
              padding: "8px 10px",
              borderRadius: 6,
              border: "2px solid #e0e0e0",
            }}
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
          </select>
          <label
            htmlFor="dividentSelect"
            style={{ fontWeight: 600, color: "#555" }}
          >
            jaettavassa:
          </label>
          <select
            id="dividentSelect"
            value={dividentSelect}
            onChange={(e) => {
              const k = Number(e.target.value);
              setDividentSelect(k);
              // const numRowsNeeded = 2 + 2 * k;
              // const numColsNeeded = divisorSelect + k;
              // console.log(
              //   "Setting grid dimensions with divident:",
              //   numRowsNeeded,
              //   numColsNeeded
              // );
              // createGrid(numRowsNeeded, numColsNeeded);
            }}
            style={{
              padding: "8px 10px",
              borderRadius: 6,
              border: "2px solid #e0e0e0",
            }}
          >
            {[1, 2, 3].map((offset) => {
              const value = divisorSelect + offset;
              return (
                <option key={value} value={value}>
                  {value}
                </option>
              );
            })}
          </select>
          <div
            style={{
              minWidth: "10px",
            }}
          ></div>
          <div>
            <button onClick={handleReset} className="create-button">
              Aloita
            </button>
          </div>
        </div>

        <div className="grid-container">
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${grid[0]?.length || 2}, 100px)`,
            }}
          >
            {grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => {
                const keyId = `${rowIndex}-${colIndex}`;
                return (
                  <input
                    key={`${rowIndex}-${colIndex}`}
                    type="text"
                    className={`grid-cell ${
                      rowIndex === 0 && colIndex >= divisorSelect
                        ? "first-row"
                        : ""
                    }${
                      rowIndex === 1 && colIndex == divisorSelect
                        ? "second-row-second-col"
                        : ""
                    } ${invalidCells[keyId] ? "flash-red" : ""}`}
                    value={cell}
                    onChange={(e) =>
                      handleCellChange(rowIndex, colIndex, e.target.value)
                    }
                    onFocus={handleCellFocus}
                    placeholder=""
                  />
                );
              })
            )}
          </div>
        </div>

        {/* <div className="text-field-container">
          <label htmlFor="textField">Text Field:</label>
          <input
            id="textField"
            type="text"
            className="text-field"
            value={textField}
            onChange={(e) => setTextField(e.target.value)}
            placeholder="Enter text here..."
          />
        </div> */}

        {/* Read-only fields at the bottom (green + red) */}
        <div
          className="text-field-container"
          style={{
            marginTop: 12,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <label htmlFor="readOnlyField">Oikein:</label>
          <input
            id="readOnlyField"
            type="text"
            className="text-field"
            value={numCorrect.toString()}
            readOnly
            placeholder="(read only)"
            style={{ minWidth: "20px", maxWidth: "100px" }}
          />
          <label htmlFor="readOnlyField">Väärin:</label>
          <input
            id="readOnlyFieldRed"
            type="text"
            className="text-field"
            value={numWrong}
            readOnly
            placeholder="(error)"
            style={{ minWidth: "20px", maxWidth: "100px" }}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
