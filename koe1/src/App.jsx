import { useState } from "react";
import "./App.css";
import { select, reset } from "./select";

function App() {
  const [rows, setRows] = useState(7);
  const [cols, setCols] = useState(7);
  const [grid, setGrid] = useState(() =>
    Array(cols)
      .fill(null)
      .map(() => Array(rows).fill(""))
  );
  const [textField, setTextField] = useState("");
  const [invalidCells, setInvalidCells] = useState({});

  const handleCreateGrid = () => {
    if (rows > 0 && cols > 0 && rows <= 50 && cols <= 50) {
      const newGrid = Array(rows)
        .fill(null)
        .map(() => Array(cols).fill(""));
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
    // Call reset in select.js with no args (uses defaults)
    reset(8, 120);
    setTextField("Division state reset");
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

        <div className="controls">
          <div className="input-group">
            <label htmlFor="rows">Rows:</label>
            <input
              id="rows"
              type="number"
              min="1"
              max="50"
              value={rows}
              onChange={(e) => setRows(parseInt(e.target.value) || 1)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="cols">Columns:</label>
            <input
              id="cols"
              type="number"
              min="1"
              max="50"
              value={cols}
              onChange={(e) => setCols(parseInt(e.target.value) || 1)}
            />
          </div>

          <button onClick={handleCreateGrid} className="create-button">
            Create Grid
          </button>
        </div>

        <div className="grid-container">
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${grid[0]?.length || cols}, 100px)`,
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
                      rowIndex === 0 && colIndex > 0 ? "first-row" : ""
                    }${
                      rowIndex === 1 && colIndex === 1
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
