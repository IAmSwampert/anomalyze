import {useState} from "react";
import "./App.css"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip 
} from "recharts";

function App(){
  const [file,setFile]=useState(null);
  const [result, setResult] = useState(null);
  const [method, setMethod] = useState("iqr");
  const [selectedColumn, setSelectedColumn] = useState("");
  const analyzeCSV = async ()=>{
    const formData = new FormData();

    formData.append("file", file);
    formData.append("method", method);

    const response = await fetch(
      "http://127.0.0.1:8000/analyze",
      {
        method: "POST",
        body: formData
      }
    );

    const data = await response.json();
    setResult(data);
  };

  const numericData = result?.numeric_data || {};
  const numericColumns = Object.keys(numericData);

  const activeColumn = numericColumns.includes(selectedColumn)
    ? selectedColumn
    : numericColumns[0] || "";

  const values = activeColumn ? numericData[activeColumn] : [];
  const binCount = 10;
  const histogram=[];

  if(values.length>0){              
    const min = Math.min(...values);
    const max = Math.max(...values);
    const binSize = (max-min)/binCount || 1;

    for(let i=0; i<binCount; i++){
      const start = min + i * binSize;
      const end = i === binCount-1 ? max : start + binSize;

      const count = values.filter((value)=>
        i === binCount - 1
      ? value >= start && value <= end
      : value>= start && value < end
      ).length;

      histogram.push({
        range: `${start.toFixed(1)}-${end.toFixed(1)}`,
        count
      });
    }
  }
  return(
    <div className="app">

      <h1>Data Analyzer</h1>

      <div className="upload-section">

        <h2>Upload CSV File</h2>

        <input 
        type="file"
        accept=".csv"
        onChange={(e)=>setFile(e.target.files[0])}
        />

        {file && (
          <p>Selected file: {file.name}</p>
        )}

        <div className="method-section">
        <label htmlFor="method">Detection Method:</label>

        <select
          id="method"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
        >
          <option value="iqr">IQR</option>
          <option value="zscore">Z-Score</option>
        </select>
      </div>
      
        <button 
          onClick={analyzeCSV}
          disabled={!file}
        >
          Analyze CSV
        </button>

      </div>      
      
      {result && (

        <div className="result-section">

          <h2>Analysis Results</h2>

          <div className="result-card">

            <strong>
              Rows: 
            </strong>{result.rows}

          </div>
          
          <div className="result-card">

            <strong>
              Columns: 
            </strong>{result.columns}

          </div>

          <div className="result-card">

            <strong>
              Anomalies: 
            </strong>{result.anomaly_count}

          </div>
          
          <div className="result-card">

            <strong>
              Anomaly Rows: 
            </strong>{result.anomaly_rows.join(",")}

          </div>

          <div className="preview">
            <h2>Dataset Preview</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    {result.preview.length > 0 &&
                      Object.keys(result.preview[0]).map((column)=>(
                        <th key={column}>{column}</th>
                      ))}
                  </tr>
                </thead>

                <tbody>
                  {result.preview.map((row,index)=>(
  <tr
    key={index}
    className={
      result.anomaly_rows.includes(index)
        ? "anomaly-row"
        : ""
    }
  >
    {Object.values(row).map((value, cellIndex)=>(
      <td key={cellIndex}>{String(value??"")}</td>
    ))}
  </tr>
))}
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="chart-section">
            <h2>Data Distribution</h2>

            {activeColumn ? (
  <>
    <label htmlFor="column-select">Choose numeric column:</label>

    <select
      id="column-select"
      value={activeColumn}
      onChange={(e) => setSelectedColumn(e.target.value)}
    >
      {numericColumns.map((column) => (
        <option key={column} value={column}>
          {column}
        </option>
      ))}
    </select>

    <p>Column: {activeColumn}</p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={histogram}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis
                      dataKey="range"
                      tick={{ fill: "#ccc", fontSize: 11 }}
                    />
                    <YAxis tick={{ fill: "#ccc" }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6c63ff" />
                  </BarChart>
                </ResponsiveContainer>
              </>
            ) : (
              <p>No numeric columns available for charting.</p>
            )}
          </div>
        </div>
      )}
    
    </div>
  )
}

export default App;