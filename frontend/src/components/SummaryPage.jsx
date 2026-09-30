import { useState } from "react";
import Layout from "./Layout";
import api from "../services/api";
import {
  Type,
  FileText,
  Image,
  Mic,
  Video,
  Loader2,
} from "lucide-react";

export default function Summary() {
  const [tab, setTab] = useState("text");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  const [text, setText] = useState("");
  const [pdf, setPdf] = useState(null);
  const [image, setImage] = useState(null);
  const [audio, setAudio] = useState(null);
  const [video, setVideo] = useState(null);

  const tabs = [
    { id: "text", label: "Text", icon: Type },
    { id: "pdf", label: "PDF", icon: FileText },
    { id: "image", label: "Image", icon: Image },
    { id: "audio", label: "Audio", icon: Mic },
    { id: "video", label: "Video", icon: Video },
  ];

  const generateSummary = async () => {
    if (!text.trim()) {
      alert("Please enter some text.");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/ai/generate", {
        text,
        type: "summary",
      });

      setResult(res.data.output || "No summary generated.");
    } catch (err) {
      alert("Summary generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const uploadPDF = async () => {
    if (!pdf) {
      alert("Please select a PDF file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", pdf);

    setLoading(true);

    try {
      const res = await api.post("/upload/file", formData);

      setResult(
        `Extracted Text:\n\n${res.data.extractedText}\n\nSummary:\n\n${res.data.summary}`
      );
    } catch (err) {
      alert("PDF upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async () => {
    if (!image) {
      alert("Please select an image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    setLoading(true);

    try {
      const res = await api.post("/upload/image", formData);

      setResult(
        `Extracted Text:\n\n${res.data.extractedText}\n\nSummary:\n\n${res.data.summary}`
      );
    } catch (err) {
      alert("Image OCR failed.");
    } finally {
      setLoading(false);
    }
  };

  const uploadAudio = async () => {
    if (!audio) {
      alert("Please select an audio file.");
      return;
    }

    const formData = new FormData();
    formData.append("audio", audio);

    setLoading(true);

    try {
      const res = await api.post("/speech/speech", formData);

      setResult(`Transcript:\n\n${res.data.transcript}`);
    } catch (err) {
      alert("Speech recognition failed.");
    } finally {
      setLoading(false);
    }
  };

  const uploadVideo = async () => {
    if (!video) {
      alert("Please select a video.");
      return;
    }

    const formData = new FormData();
    formData.append("video", video);

    setLoading(true);

    try {
      const res = await api.post("/upload/video", formData);

      setResult(
        `Video Processed Successfully.\n\nTranscript:\n\n${res.data.transcript}`
      );
    } catch (err) {
      alert("Video processing is not available yet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="AI Content Transformation">
      <div className="space-y-8">

        {/* Tabs */}

        <div className="flex flex-wrap justify-center gap-3">

          {tabs.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl transition ${
                  tab === item.id
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}

        </div>

        {/* Text Summary */}

        {tab === "text" && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">

            <h3 className="text-2xl font-bold text-blue-700 mb-4">
              AI Summary Generator
            </h3>

            <textarea
              rows={8}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text here..."
              className="w-full p-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none resize-none"
            />

            <button
              onClick={generateSummary}
              disabled={loading}
              className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 disabled:opacity-60"
            >
              {loading && (
                <Loader2 className="animate-spin" size={18} />
              )}

              {loading ? "Generating..." : "Generate Summary"}
            </button>

          </div>
        )}

        {/* PDF Upload */}

        {tab === "pdf" && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">

            <h3 className="text-2xl font-bold text-blue-700 mb-4">
              PDF Upload
            </h3>

            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setPdf(e.target.files[0])}
              className="w-full p-3 rounded-xl border border-gray-300 bg-white"
            />

            <button
              onClick={uploadPDF}
              disabled={loading}
              className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 disabled:opacity-60"
            >
              {loading && (
                <Loader2 className="animate-spin" size={18} />
              )}

              {loading ? "Uploading..." : "Upload PDF"}
            </button>

          </div>
        )}

        {/* Image OCR */}

        {tab === "image" && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">

            <h3 className="text-2xl font-bold text-blue-700 mb-4">
              Image OCR
            </h3>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="w-full p-3 rounded-xl border border-gray-300 bg-white"
            />

            <button
              onClick={uploadImage}
              disabled={loading}
              className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 disabled:opacity-60"
            >
              {loading && (
                <Loader2 className="animate-spin" size={18} />
              )}

              {loading ? "Processing..." : "Extract Text"}
            </button>

          </div>
        )}

        {/* Audio */}

        {tab === "audio" && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">

            <h3 className="text-2xl font-bold text-blue-700 mb-4">
              Speech to Text
            </h3>

            <input
              type="file"
              accept=".mp3,.wav,.m4a,audio/*"
              onChange={(e) => setAudio(e.target.files[0])}
              className="w-full p-3 rounded-xl border border-gray-300 bg-white"
            />

            <button
              onClick={uploadAudio}
              disabled={loading}
              className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 disabled:opacity-60"
            >
              {loading && (
                <Loader2 className="animate-spin" size={18} />
              )}

              {loading ? "Converting..." : "Convert Speech"}
            </button>

          </div>
        )}

        {/* Video */}

        {tab === "video" && (
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6">

            <h3 className="text-2xl font-bold text-blue-700 mb-4">
              Video Upload
            </h3>

            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideo(e.target.files[0])}
              className="w-full p-3 rounded-xl border border-gray-300 bg-white"
            />

            <button
              onClick={uploadVideo}
              disabled={loading}
              className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl flex items-center gap-2 disabled:opacity-60"
            >
              {loading && (
                <Loader2 className="animate-spin" size={18} />
              )}

              {loading ? "Processing..." : "Process Video"}
            </button>

          </div>
        )}

        {/* Output */}

        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">

          <h3 className="text-2xl font-bold text-blue-700 mb-4">
            Output
          </h3>

          <div className="bg-gray-50 rounded-xl p-4 min-h-[220px] whitespace-pre-wrap text-gray-700 overflow-auto">
            {result || "Result will appear here."}
          </div>

        </div>

      </div>
    </Layout>
  );
}