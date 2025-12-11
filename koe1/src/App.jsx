import { useState } from 'react'
import './App.css'

function App() {
  const [rows, setRows] = useState(5)
  const [cols, setCols] = useState(5)
  const [grid, setGrid] = useState(() => 
    Array(5).fill(null).map(() => Array(5).fill(''))
  )

  const handleCreateGrid = () => {
    if (rows > 0 && cols > 0 && rows <= 50 && cols <= 50) {
      const newGrid = Array(rows).fill(null).map(() => Array(cols).fill(''))
      setGrid(newGrid)
    } else {
      alert('Please enter valid dimensions (1-50)')
    }
  }

  const handleCellChange = (rowIndex, colIndex, value) => {
    // Only allow numbers or empty string
    if (value === '' || /^\d+$/.test(value)) {
      const newGrid = grid.map(row => [...row])
      newGrid[rowIndex][colIndex] = value
      setGrid(newGrid)
    }
  }

  const handleCellFocus = (e) => {
    e.target.select()
  }

  return (
    <div className="app">
      <div className="container">
        <h1>Grid Number App</h1>
        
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
              gridTemplateColumns: `repeat(${grid[0]?.length || cols}, 1fr)` 
            }}
          >
            {grid.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <input
                  key={`${rowIndex}-${colIndex}`}
                  type="text"
                  className="grid-cell"
                  value={cell}
                  onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                  onFocus={handleCellFocus}
                  placeholder="0"
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App

