import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import {
  History as HistoryIcon,
  FileText,
  Video,
  Trash2,
  Eye,
  Calendar,
  RefreshCw,
} from "lucide-react";

const API = "http://localhost:5000/api";

export default function History() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);

      const res = await axios.get(`${API}/transformations`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setHistory(res.data.transformations || []);
    } catch (error) {
      console.error("History Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const openResult = (item) => {
    localStorage.setItem(
      "uploadResult",
      JSON.stringify({
        originalName: item.originalName,
        fileType: item.fileType,
        type: "summary",
        result: item.result,
        pdf: item.pdf,
        ppt: item.ppt,
      })
    );

    navigate("/results");
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Delete this history item?")) return;

    try {
      await axios.delete(`${API}/transformations/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setHistory((prev) => prev.filter((item) => item._id !== id));
    } catch (error) {
      alert("Failed to delete history.");
    }
  };

  return (
    <Layout title="History">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">

          <div>
            <h2 className="text-3xl font-bold text-blue-700">
              Transformation History
            </h2>

            <p className="text-gray-500 mt-1">
              View all previously processed files.
            </p>
          </div>

          <button
            onClick={fetchHistory}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition"
          >
            <RefreshCw size={18} />
            Refresh
          </button>

        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-3xl shadow-lg p-10 text-center">

            <RefreshCw
              className="animate-spin text-blue-600 mx-auto mb-3"
              size={40}
            />

            <p className="text-gray-500">
              Loading history...
            </p>

          </div>
        )}

        {/* Empty */}
        {!loading && history.length === 0 && (
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-12 text-center">

            <HistoryIcon
              className="mx-auto text-blue-400 mb-4"
              size={60}
            />

            <h3 className="text-2xl font-bold text-gray-700">
              No History Found
            </h3>

            <p className="text-gray-500 mt-2">
              Upload your first document to create history.
            </p>

          </div>
        )}

        {/* Cards */}
        {!loading && history.length > 0 && (
          <div className="grid gap-5">

            {history.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition"
              >

                <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-5">

                  {/* Left */}
                  <div className="flex items-start gap-4">

                    <div className="bg-blue-100 p-3 rounded-2xl">

                      {item.fileType === "VIDEO" ? (
                        <Video
                          className="text-blue-700"
                          size={28}
                        />
                      ) : (
                        <FileText
                          className="text-blue-700"
                          size={28}
                        />
                      )}

                    </div>

                    <div>

                      <h3 className="text-xl font-bold text-gray-800 break-all">
                        {item.originalName}
                      </h3>

                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">

                        <span className="flex items-center gap-1">
                          <Calendar size={14} />

                          {new Date(item.createdAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }
                          )}
                        </span>

                        <span>{item.fileType}</span>

                        <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                          {item.status}
                        </span>

                      </div>

                    </div>

                  </div>

                  {/* Buttons */}
                  <div className="flex flex-wrap gap-3">

                    <button
                      onClick={() => openResult(item)}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl transition"
                    >
                      <Eye size={18} />
                      View
                    </button>

                    <button
                      onClick={() => deleteItem(item._id)}
                      className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl transition"
                    >
                      <Trash2 size={18} />
                      Delete
                    </button>

                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </Layout>
  );
}