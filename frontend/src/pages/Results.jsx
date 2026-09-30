import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FileText,
  Languages,
  Download,
  ArrowLeft,
  CheckCircle,
  FileDown,
  Presentation,
} from "lucide-react";

import Layout from "../components/Layout";

const API_URL = "http://localhost:5000";

export default function ResultsPage() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [selectedLanguage, setSelectedLanguage] =
    useState("english");

  /* =====================================================
     LOAD RESULT FROM LOCAL STORAGE
  ===================================================== */

  useEffect(() => {
    try {
      const storedResult =
        localStorage.getItem("uploadResult");

      if (!storedResult) {
        console.error(
          "No upload result found."
        );

        return;
      }

      const parsedData =
        JSON.parse(storedResult);

      console.log(
        "RESULT DATA:",
        parsedData
      );

      setData(parsedData);
    } catch (error) {
      console.error(
        "Error reading result:",
        error
      );
    }
  }, []);

  /* =====================================================
     NO DATA
  ===================================================== */

  if (!data) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center px-6">
          <div className="text-center">

            <FileText
              size={60}
              className="mx-auto mb-4 text-gray-400"
            />

            <h2 className="text-2xl font-bold mb-2">
              No Result Found
            </h2>

            <p className="text-gray-600 mb-6">
              Please upload and process a
              document first.
            </p>

            <button
              onClick={() =>
                navigate("/upload")
              }
              className="px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              Upload Document
            </button>

          </div>
        </div>
      </Layout>
    );
  }

  /* =====================================================
     TRANSLATIONS
  ===================================================== */

  const translations =
    data.translations || {};

  /* =====================================================
     KEY POINTS
  ===================================================== */

  let keyPoints = [];

  if (Array.isArray(data.keyPoints)) {
    keyPoints = data.keyPoints
      .filter(
        (point) =>
          point !== null &&
          point !== undefined &&
          String(point).trim() !== ""
      )
      .map((point) =>
        String(point).trim()
      );
  } else if (
    typeof data.keyPoints === "string" &&
    data.keyPoints.trim()
  ) {
    keyPoints = data.keyPoints
      .split(/\r?\n+/)
      .map((point) =>
        point
          .replace(/^[-•*]\s*/, "")
          .replace(/^\d+[\.\)]\s*/, "")
          .trim()
      )
      .filter(Boolean);
  }

  /* =====================================================
     CONTENT
  ===================================================== */

  const originalText =
    data.originalText ||
    "Original content unavailable.";

  const executiveSummary =
    data.executiveSummary ||
    "Executive summary unavailable.";

  const simplifiedVersion =
    data.simplifiedVersion ||
    "Simplified version unavailable.";

  /* =====================================================
     LANGUAGES
  ===================================================== */

  const languageNames = {
    english: "English",
    hindi: "Hindi",
    telugu: "Telugu",
    tamil: "Tamil",
    kannada: "Kannada",
  };

  const selectedTranslation =
    translations[selectedLanguage] ||
    "Translation is not available.";

  /* =====================================================
     DOWNLOAD TXT
  ===================================================== */

  function downloadTextFile(
    content,
    filename
  ) {
    const blob = new Blob(
      [content],
      {
        type: "text/plain;charset=utf-8",
      }
    );

    const url =
      window.URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download = filename;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);
  }

  /* =====================================================
     DOWNLOAD COMPLETE RESULT
  ===================================================== */

  function downloadResult() {
    let content = "";

    content +=
      "AI CONTENT TRANSFORMATION REPORT\n";

    content +=
      "====================================\n\n";

    content +=
      `File Name: ${
        data.fileName || "Uploaded File"
      }\n\n`;

    content +=
      "ORIGINAL CONTENT\n";

    content +=
      "----------------\n";

    content +=
      `${originalText}\n\n`;

    content +=
      "EXECUTIVE SUMMARY\n";

    content +=
      "-----------------\n";

    content +=
      `${executiveSummary}\n\n`;

    content +=
      "KEY POINTS\n";

    content +=
      "----------\n";

    if (keyPoints.length > 0) {
      keyPoints.forEach(
        (point, index) => {
          content +=
            `${index + 1}. ${point}\n`;
        }
      );
    } else {
      content +=
        "Key points unavailable.\n";
    }

    content += "\n";

    content +=
      "SIMPLIFIED VERSION\n";

    content +=
      "------------------\n";

    content +=
      `${simplifiedVersion}\n\n`;

    content +=
      "TRANSLATIONS\n";

    content +=
      "------------\n\n";

    Object.entries(
      languageNames
    ).forEach(
      ([key, name]) => {
        content += `${name}:\n`;

        content += `${
          translations[key] ||
          "Translation unavailable."
        }\n\n`;
      }
    );

    downloadTextFile(
      content,
      "AI_Content_Transformation_Report.txt"
    );
  }

  /* =====================================================
     PDF / PPT URL
  ===================================================== */

  const pdfUrl = data.pdf
    ? `${API_URL}${data.pdf}`
    : null;

  const pptUrl = data.ppt
    ? `${API_URL}${data.ppt}`
    : null;

  /* =====================================================
     RETURN UI
  ===================================================== */

  return (
    <Layout>

      <div className="min-h-screen bg-gray-50 px-4 py-8">

        <div className="max-w-6xl mx-auto">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">

            <div>

              <div className="flex items-center gap-3 mb-2">

                <CheckCircle
                  size={32}
                  className="text-green-600"
                />

                <h1 className="text-3xl font-bold text-gray-900">
                  Transformation Complete
                </h1>

              </div>

              <p className="text-gray-600">
                Your content has been transformed
                successfully.
              </p>

            </div>

            <button
              onClick={() =>
                navigate("/upload")
              }
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg border bg-white hover:bg-gray-100"
            >
              <ArrowLeft size={18} />

              Upload Another File
            </button>

          </div>

          {/* =================================================
              FILE INFORMATION
          ================================================= */}

          <div className="bg-white rounded-xl shadow-sm border p-5 mb-6">

            <div className="flex items-center gap-3">

              <FileText
                size={25}
                className="text-blue-600"
              />

              <div>

                <p className="text-sm text-gray-500">
                  Processed File
                </p>

                <p className="font-semibold text-gray-900">
                  {data.fileName ||
                    "Uploaded File"}
                </p>

              </div>

            </div>

          </div>

          {/* =================================================
              ORIGINAL CONTENT
          ================================================= */}

          <section className="bg-white rounded-xl shadow-sm border p-6 mb-6">

            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">

              <FileText
                size={22}
                className="text-blue-600"
              />

              Original Content

            </h2>

            <div className="bg-gray-50 rounded-lg p-5 whitespace-pre-wrap text-gray-700 leading-7 max-h-[500px] overflow-y-auto">

              {originalText}

            </div>

          </section>

          {/* =================================================
              EXECUTIVE SUMMARY
          ================================================= */}

          <section className="bg-white rounded-xl shadow-sm border p-6 mb-6">

            <h2 className="text-xl font-bold mb-4">
              Executive Summary
            </h2>

            <div className="bg-blue-50 border border-blue-100 rounded-lg p-5 whitespace-pre-wrap text-gray-700 leading-7">

              {executiveSummary}

            </div>

          </section>

          {/* =================================================
              KEY POINTS
          ================================================= */}

          <section className="bg-white rounded-xl shadow-sm border p-6 mb-6">

            <h2 className="text-xl font-bold mb-5">
              Key Points
            </h2>

            {keyPoints.length > 0 ? (

              <div className="space-y-4">

                {keyPoints.map(
                  (point, index) => (

                    <div
                      key={index}
                      className="flex gap-4 bg-gray-50 rounded-lg p-4 border"
                    >

                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                        {index + 1}
                      </div>

                      <p className="text-gray-700 leading-7">
                        {point}
                      </p>

                    </div>

                  )
                )}

              </div>

            ) : (

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5 text-yellow-800">
                Key points are unavailable.
              </div>

            )}

          </section>

          {/* =================================================
              SIMPLIFIED VERSION
          ================================================= */}

          <section className="bg-white rounded-xl shadow-sm border p-6 mb-6">

            <h2 className="text-xl font-bold mb-4">
              Simplified Version
            </h2>

            <div className="bg-green-50 border border-green-100 rounded-lg p-5 whitespace-pre-wrap text-gray-700 leading-7">

              {simplifiedVersion}

            </div>

          </section>

          {/* =================================================
              TRANSLATIONS
          ================================================= */}

          <section className="bg-white rounded-xl shadow-sm border p-6 mb-8">

            <h2 className="text-xl font-bold mb-5 flex items-center gap-2">

              <Languages
                size={23}
                className="text-purple-600"
              />

              Translations

            </h2>

            {/* LANGUAGE BUTTONS */}

            <div className="flex flex-wrap gap-3 mb-6">

              {Object.entries(
                languageNames
              ).map(
                ([key, name]) => (

                  <button
                    key={key}
                    onClick={() =>
                      setSelectedLanguage(
                        key
                      )
                    }
                    className={`px-5 py-2.5 rounded-lg font-medium transition ${
                      selectedLanguage ===
                      key
                        ? "bg-purple-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {name}
                  </button>

                )
              )}

            </div>

            {/* SELECTED TRANSLATION */}

            <h3 className="font-semibold text-lg mb-3">

              {
                languageNames[
                  selectedLanguage
                ]
              }{" "}
              Translation

            </h3>

            <div className="bg-gray-50 border rounded-lg p-5 whitespace-pre-wrap text-gray-700 leading-7 max-h-[500px] overflow-y-auto">

              {selectedTranslation}

            </div>

          </section>

          {/* =================================================
              DOWNLOAD REPORTS
          ================================================= */}

          <section className="bg-white rounded-xl shadow-sm border p-6 mb-10">

            <h2 className="text-xl font-bold mb-2">
              Download Reports
            </h2>

            <p className="text-gray-600 mb-6">
              Download your transformed content
              in different formats.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* TXT */}

              <button
                onClick={
                  downloadResult
                }
                className="flex items-center justify-center gap-3 px-5 py-4 rounded-lg bg-gray-800 text-white hover:bg-gray-900 transition"
              >

                <Download size={21} />

                Download TXT

              </button>

              {/* PDF */}

              {pdfUrl ? (

                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 px-5 py-4 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                >

                  <FileDown size={21} />

                  Download PDF

                </a>

              ) : (

                <button
                  disabled
                  className="flex items-center justify-center gap-3 px-5 py-4 rounded-lg bg-gray-300 text-gray-500 cursor-not-allowed"
                >

                  <FileDown size={21} />

                  PDF Unavailable

                </button>

              )}

              {/* PPT */}

              {pptUrl ? (

                <a
                  href={pptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 px-5 py-4 rounded-lg bg-orange-600 text-white hover:bg-orange-700 transition"
                >

                  <Presentation size={21} />

                  Download PPT

                </a>

              ) : (

                <button
                  disabled
                  className="flex items-center justify-center gap-3 px-5 py-4 rounded-lg bg-gray-300 text-gray-500 cursor-not-allowed"
                >

                  <Presentation size={21} />

                  PPT Unavailable

                </button>

              )}

            </div>

          </section>

        </div>

      </div>

    </Layout>
  );
}