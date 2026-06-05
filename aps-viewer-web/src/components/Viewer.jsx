import { useEffect, useRef } from "react";

export default function Viewer({ urn }) {
  const viewerRef = useRef(null);

  useEffect(() => {
    if (!urn) return;

    const options = {
      env: "AutodeskProduction",
      getAccessToken: async (callback) => {
        try {
          const response = await fetch("http://localhost:3000/api/token");
          const data = await response.json();
          callback(data.access_token, data.expires_in);
        } catch (error) {
          console.error("Error fetching token:", error);
        }
      },
    };

    Autodesk.Viewing.Initializer(options, () => {
      const viewer = new Autodesk.Viewing.GuiViewer3D(
        viewerRef.current,
        { extensions: ["Autodesk.DocumentBrowser"] }
      );

      viewer.start();

      Autodesk.Viewing.Document.load(
        urn,
        (doc) => {
          const defaultModel = doc.getRoot().getDefaultGeometry();
          viewer.loadDocumentNode(doc, defaultModel);
        },
        (errorCode) => {
          console.error("Error loading document:", errorCode);
        }
      );
    });

    return () => {
      if (viewerRef.current) {
        // Cleanup viewer if needed
      }
    };
  }, [urn]);

  return (
    <div
      ref={viewerRef}
      id="viewer"
      style={{ width: "100%", height: "100vh" }}
    />
  );
}
