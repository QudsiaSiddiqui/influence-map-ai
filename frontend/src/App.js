import React, { useEffect, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";

function App() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [aiText, setAiText] = useState("");
  const [sender, setSender] = useState("");
  const [receiver, setReceiver] = useState("");
  const [loading, setLoading] = useState(false);

  
  const fetchData = () => {
    setLoading(true);

    fetch("http://localhost:8080/transactions/analyze")
      .then(res => res.json())
      .then(data => {
        const nodes = [];
        const links = [];
        const nodeSet = new Set();

        data.edges.forEach(edge => {
          nodeSet.add(edge.source);
          nodeSet.add(edge.target);

          links.push({
            source: edge.source,
            target: edge.target
          });
        });

        const suspiciousSet = new Set(data.suspicious_accounts);

        nodeSet.forEach(n => {
          nodes.push({
            id: n,
            color: suspiciousSet.has(n) ? "red" : "green"
          });
        });

        setGraphData({ nodes, links });
        setAiText(data.ai_explanation);
      })
      .catch(err => {
        console.error("ERROR:", err);
        setAiText("⚠️ Failed to fetch analysis.");
      })
      .finally(() => setLoading(false));
  };

  //  INITIAL LOAD
  useEffect(() => {
    fetchData();
  }, []);

  //  ADD TRANSACTION (LIVE)
  const addTransaction = () => {
    fetch("http://localhost:8080/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        sender,
        receiver
      })
    })
      .then(() => {
        fetchData(); // refresh graph without reload
        setSender("");
        setReceiver("");
      })
      .catch(err => console.error(err));
  };

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      width: "100vw",
      overflow: "hidden",
      backgroundColor: "#0a0a0a"
    }}>
      
      {/* GRAPH SECTION */}
      <div style={{ flex: 7 }}>
        {graphData.nodes.length === 0 ? (
          <p style={{ color: "white", textAlign: "center", marginTop: "50%" }}>
            No transactions yet. Add some!
          </p>
        ) : (
          <ForceGraph2D
            graphData={graphData}
            backgroundColor="#0a0a0a"
            width={window.innerWidth * 0.7}
            height={window.innerHeight}
            linkColor={() => "#00ff99"}
            linkWidth={1.5}
            nodeRelSize={node => node.color === "red" ? 8 : 5}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const label = node.id;
              const fontSize = 12 / globalScale;
              ctx.font = `${fontSize}px Sans-Serif`;

              // Glow
              ctx.shadowBlur = 15;
              ctx.shadowColor = node.color;

              ctx.fillStyle = node.color;
              ctx.beginPath();
              ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI);
              ctx.fill();

              ctx.shadowBlur = 0;

              ctx.fillStyle = "#fff";
              ctx.fillText(label, node.x + 8, node.y + 3);
            }}
          />
        )}
      </div>

      {/*  AI PANEL */}
      <div style={{
        flex: 3,
        minWidth: "300px",
        padding: "20px",
        backgroundColor: "#111",
        color: "#00ff99",
        fontFamily: "monospace",
        borderLeft: "2px solid #00ff99",
        overflowY: "auto"
      }}>

        {/* INPUT */}
        <div style={{ marginBottom: "20px" }}>
          <input
            placeholder="Sender"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            style={{ padding: "5px", marginRight: "5px" }}
          />
          <input
            placeholder="Receiver"
            value={receiver}
            onChange={(e) => setReceiver(e.target.value)}
            style={{ padding: "5px", marginRight: "5px" }}
          />
          <button
            onClick={addTransaction}
            disabled={!sender || !receiver}
            style={{
              backgroundColor: "#00ff99",
              border: "none",
              padding: "6px 10px",
              cursor: "pointer"
            }}
          >
            Add
          </button>
        </div>

        <h2> AI Forensic Report</h2>

        {loading ? (
          <p>Analyzing transactions...</p>
        ) : (
          <p style={{ lineHeight: "1.6" }}>{aiText}</p>
        )}

      </div>
    </div>
  );
}

export default App;