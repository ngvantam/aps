import { useState } from "react";
import Viewer from "../components/Viewer";

export default function Home() {
  const [urn, setUrn] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);
  const [statusInterval, setStatusInterval] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:3000/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      
      if (data.urn) {
        setUrn(data.urn);
        setStatus({ type: "success", message: "File uploaded successfully. Translating..." });
        
        // Poll for translation status
        pollTranslationStatus(data.urn);
      }
    } catch (error) {
      setStatus({ type: "error", message: "Upload failed: " + error.message });
    } finally {
      setUploading(false);
    }
  };

  const pollTranslationStatus = (urn) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`http://localhost:3000/api/status/${urn}`);
        const data = await response.json();

        if (data.status === "success") {
          clearInterval(interval);
          setStatus({ type: "success", message: "Translation complete!" });
        } else if (data.status === "failed") {
          clearInterval(interval);
          setStatus({ type: "error", message: "Translation failed" });
        } else {
          setStatus({ 
            type: "info", 
            message: `Translating... ${data.progress || 0}%` 
          });
        }
      } catch (error) {
        console.error("Error checking status:", error);
      }
    }, 3000);

    setStatusInterval(interval);
  };

  const handleManualUrn = () => {
    if (urn.trim()) {
      setStatus(null);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>APS Revit Viewer</h1>
      
      {!urn ? (
        <div style={{ maxWidth: "600px" }}>
          <div style={{ marginBottom: "20px" }}>
            <h2>Upload Model</h2>
            <input 
              type="file" 
              accept=".rvt,.dwg,.ifc"
              onChange={handleFileChange}
              style={{ marginBottom: "10px" }}
            />
            <br />
            <button 
              onClick={handleUpload}
              disabled={!file || uploading}
              style={{
                padding: "10px 20px",
                backgroundColor: uploading ? "#ccc" : "#0070f3",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: uploading ? "not-allowed" : "pointer"
              }}
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h2>Or Enter URN</h2>
            <input
              type="text"
              value={urn}
              onChange={(e) => setUrn(e.target.value)}
              placeholder="Enter base64-encoded URN"
              style={{ 
                width: "100%", 
                padding: "10px",
                marginBottom: "10px",
                boxSizing: "border-box"
              }}
            />
            <button
              onClick={handleManualUrn}
              disabled={!urn.trim()}
              style={{
                padding: "10px 20px",
                backgroundColor: !urn.trim() ? "#ccc" : "#0070f3",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: !urn.trim() ? "not-allowed" : "pointer"
              }}
            >
              View Model
            </button>
          </div>

          {status && (
            <div style={{
              padding: "10px",
              backgroundColor: status.type === "error" ? "#fee" : status.type === "success" ? "#efe" : "#eef",
              borderRadius: "5px",
              marginBottom: "20px"
            }}>
              {status.message}
            </div>
          )}
        </div>
      ) : (
        <div>
          <button
            onClick={() => {
              setUrn("");
              setStatus(null);
              if (statusInterval) clearInterval(statusInterval);
            }}
            style={{
              padding: "10px 20px",
              backgroundColor: "#0070f3",
              color: "white",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              marginBottom: "20px"
            }}
          >
            Upload New Model
          </button>
          <Viewer urn={urn} />
        </div>
      )}
    </div>
  );
}
