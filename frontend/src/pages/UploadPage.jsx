import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../components/Layout";
import {
  Upload,
  FileText,
  Video,
  Loader2,
  Type,
  X,
} from "lucide-react";

export default function UploadPage() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  // File selection
  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    setFile(selectedFile);
  };

  // Remove selected file
  const removeFile = () => {
    setFile(null);

    const input = document.getElementById("fileInput");

    if (input) {
      input.value = "";
    }
  };

  // Upload file/text
  const handleUpload = async () => {
    if (!file && !text.trim()) {
      alert("Please upload a file or enter text.");
      return;
    }

    try {
      setLoading(true);

      // Remove old result/error
      localStorage.removeItem("uploadResult");
      localStorage.removeItem("uploadError");

      const formData = new FormData();

      // Add file
      if (file) {
        formData.append("file", file);
      }

      // Add text
      if (text.trim()) {
        formData.append("text", text.trim());
      }

      // Transformation type
      formData.append("type", "summary");

      // User email
      formData.append(
        "userEmail",
        localStorage.getItem("userEmail") || "guest@example.com"
      );

      /*
       * Move to processing page first.
       * The backend processing can take some time,
       * especially for videos.
       */
      navigate("/processing", {
        state: {
          fileName: file ? file.name : "Text Input",
        },
      });

      try {
        const response = await axios.post(
          "http://localhost:5000/api/upload",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
            timeout: 0,
          }
        );

        console.log("Upload response:", response.data);

        // Save backend result
        localStorage.setItem(
          "uploadResult",
          JSON.stringify(response.data)
        );

        // Optional event for ProcessingPage
        window.dispatchEvent(
          new Event("uploadCompleted")
        );
      } catch (error) {
        console.error("Upload Error:", error);

        const errorMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Upload failed.";

        localStorage.setItem(
          "uploadError",
          errorMessage
        );

        // Tell ProcessingPage that processing failed
        window.dispatchEvent(
          new Event("uploadCompleted")
        );
      }
    } catch (error) {
      console.error("Unexpected Error:", error);

      localStorage.setItem(
        "uploadError",
        "Something went wrong while uploading."
      );

      window.dispatchEvent(
        new Event("uploadCompleted")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="AI Content Transformation">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-cyan-500 rounded-3xl p-8 text-white shadow-lg">
          <h2 className="text-3xl font-bold">
            Upload Your Content
          </h2>

          <p className="mt-2 text-blue-100">
            Upload a PDF, DOCX, TXT, MP4 video or enter text
            directly.
          </p>
        </div>

        {/* Main Upload Card */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 space-y-6">

          {/* File Upload */}
          <div className="border-2 border-dashed border-blue-300 rounded-2xl p-8 text-center hover:border-blue-500 transition">

            {file && file.type.startsWith("video") ? (
              <Video
                className="mx-auto text-blue-600 mb-4"
                size={55}
              />
            ) : (
              <Upload
                className="mx-auto text-blue-600 mb-4"
                size={55}
              />
            )}

            <p className="text-lg font-semibold text-gray-700">
              Choose a PDF, DOCX, TXT or Video
            </p>

            <p className="text-sm text-gray-500 mt-2">
              Supported formats: PDF, DOCX, TXT, MP4, MOV, AVI
            </p>

            {/* Hidden File Input */}
            <input
              id="fileInput"
              type="file"
              accept=".pdf,.doc,.docx,.txt,.mp4,.mov,.avi"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Browse Button */}
            <label
              htmlFor="fileInput"
              className="mt-5 inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl cursor-pointer transition"
            >
              Browse File
            </label>

            {/* Selected File */}
            {file && (
              <div className="mt-5 bg-green-50 border border-green-200 rounded-xl p-4">

                <div className="flex items-center justify-center gap-3 text-green-700 font-medium">

                  {file.type.startsWith("video") ? (
                    <Video size={20} />
                  ) : (
                    <FileText size={20} />
                  )}

                  <span className="break-all">
                    {file.name}
                  </span>

                  <button
                    type="button"
                    onClick={removeFile}
                    className="text-red-500 hover:text-red-700"
                    title="Remove file"
                  >
                    <X size={20} />
                  </button>

                </div>

                <p className="text-xs text-gray-500 mt-2">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>

              </div>
            )}
          </div>

          {/* OR */}
          <div className="flex items-center gap-4">

            <div className="flex-1 h-px bg-gray-300"></div>

            <span className="text-gray-500 font-medium">
              OR
            </span>

            <div className="flex-1 h-px bg-gray-300"></div>

          </div>

          {/* Text Input */}
          <div>

            <div className="flex items-center gap-2 mb-3">

              <Type
                className="text-blue-600"
                size={20}
              />

              <h3 className="font-semibold text-gray-700">
                Enter Text
              </h3>

            </div>

            <textarea
              rows={8}
              value={text}
              onChange={(event) =>
                setText(event.target.value)
              }
              placeholder="Paste or type your content here..."
              className="w-full border border-gray-300 rounded-2xl p-4 focus:ring-2 focus:ring-blue-400 outline-none resize-none"
            />

            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>
                You can enter your content directly.
              </span>

              <span>
                {text.length} characters
              </span>
            </div>

          </div>

          {/* Upload Button */}
          <button
            type="button"
            onClick={handleUpload}
            disabled={loading}
            className={`w-full py-4 rounded-2xl text-white font-semibold text-lg transition flex justify-center items-center gap-3 ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >

            {loading ? (
              <>
                <Loader2
                  className="animate-spin"
                  size={22}
                />

                Uploading...
              </>
            ) : (
              <>
                <Upload size={22} />

                Upload & Transform
              </>
            )}

          </button>

        </div>

        {/* Supported Formats */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">

          <h3 className="text-xl font-bold text-blue-700 mb-4">
            Supported Formats
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">

            {[
              "PDF",
              "DOCX",
              "TXT",
              "TEXT",
              "VIDEO",
            ].map((item) => (

              <div
                key={item}
                className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center"
              >

                {item === "VIDEO" ? (
                  <Video
                    className="mx-auto text-blue-600 mb-2"
                    size={28}
                  />
                ) : (
                  <FileText
                    className="mx-auto text-blue-600 mb-2"
                    size={28}
                  />
                )}

                <p className="font-semibold text-blue-700">
                  {item}
                </p>

              </div>

            ))}

          </div>

        </div>

        {/* Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">

          <h3 className="font-bold text-blue-700 mb-2">
            How it works
          </h3>

          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
            <li>Upload your document or video.</li>
            <li>Our system extracts the content.</li>
            <li>Whisper transcribes video speech.</li>
            <li>Ollama generates the AI transformation.</li>
            <li>The result is displayed on the Results page.</li>
            <li>PDF and PPT reports can be downloaded.</li>
          </ol>

        </div>

      </div>
    </Layout>
  );
}