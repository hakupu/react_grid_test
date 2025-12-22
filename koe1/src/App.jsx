import { useState } from "react";
import "./App.css";
import { select, reset, digitsFromInt } from "./select";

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

  const handleCreateGrid = (rows, cols) => {
    if (rows > 0 && cols > 0 && rows <= 50 && cols <= 50) {
      const newGrid = Array(rows)
        .fill(null)
        .map(() => Array(cols).fill(""));
      console.log("Creating grid with dimensions:", rows, cols);
      setGrid(newGrid);
    } else {
      alert("Please enter valid dimensions (1-50)");
    }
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

        // Call select function with 1-based row and column numbers and handle its return
        console.log("Calling select with:", rowIndex, colIndex, num);
        const selectResult = select(rowIndex, colIndex, num);
        const keyId = `${rowIndex}-${colIndex}`;

        if (selectResult === false) {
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
        }
      }
    }
  };

  const handleCellFocus = (e) => {
    e.target.select();
  };

  const handleReset = () => {
    let divisor = 8;
    const divisorArray = digitsFromInt(divisor);
    let divident = 120;
    const dividendArray = digitsFromInt(divident);
    addNumbersToGrid(divisorArray.concat(dividendArray), 1, 0);
    reset(divisor, divident);
  };

  const addNumbersToGrid = (numberArray, row, col) => {
    console.log("Adding numbers to grid at:", row, col, numberArray);
    const newGrid = grid.map((r) => [...r]);
    for (let i = 0; i < numberArray.length; i++) {
      if (row < newGrid.length && col + i < newGrid[0].length) {
        newGrid[row][col + i] = numberArray[i];
      }
    }
    setGrid(newGrid);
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
          <h1 style={{ margin: 0 }}>Grid Number App</h1>
          <div>
            <button onClick={handleReset} className="create-button">
              Reset Division State
            </button>
          </div>
        </div>

        {/* Dropdown row placed on its own line below the buttons/inputs */}
        <div
          style={{
            marginTop: 12,
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <label htmlFor="topSelect" style={{ fontWeight: 600, color: "#555" }}>
            Choose:
          </label>
          <select
            id="topSelect"
            value={divisorSelect}
            onChange={(e) => {
              const v = Number(e.target.value);
              setTopSelect(v);
              // keep rangeSelect within the new range by defaulting it to the base
              setDividentSelect(v);

              const numRowsNeeded = 2 + 2 * (v + 1);
              const numColsNeeded = v + v + 1;
              console.log(
                "Setting grid dimensions for topSelect:",
                numRowsNeeded,
                numColsNeeded
              );
              handleCreateGrid(numRowsNeeded, numColsNeeded);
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
          {/* Second dropdown: values from topSelect to topSelect+2 */}
          <select
            id="rangeSelect"
            value={dividentSelect}
            onChange={(e) => {
              const k = Number(e.target.value);
              setDividentSelect(k);
              const numRowsNeeded = 2 + 2 * k;
              const numColsNeeded = divisorSelect + k;
              console.log(
                "Setting grid dimensions with divident:",
                numRowsNeeded,
                numColsNeeded
              );
              handleCreateGrid(numRowsNeeded, numColsNeeded);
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

        <div className="text-field-container">
          <label htmlFor="textField">Text Field:</label>
          <input
            id="textField"
            type="text"
            className="text-field"
            value={textField}
            onChange={(e) => setTextField(e.target.value)}
            placeholder="Enter text here..."
          />
        </div>
      </div>
    </div>
  );
}

export default App;
