import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import {
  Upload,
  History,
  FileText,
  File,
  Video,
  CheckCircle,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalFiles: 0,
    pdfCount: 0,
    docCount: 0,
    txtCount: 0,
    videoCount: 0,
    completed: 0,
  });

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [statsRes, historyRes] = await Promise.all([
        fetch("http://localhost:5000/api/transformations/stats"),
        fetch("http://localhost:5000/api/transformations"),
      ]);

      const statsData = await statsRes.json();
      const historyData = await historyRes.json();

      if (statsData.success) {
        setStats(statsData.stats);
      }

      if (historyData.success) {
        setHistory(historyData.transformations);
      }
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: "Total Files",
      value: stats.totalFiles,
      icon: FileText,
      color: "bg-blue-500",
    },
    {
      title: "PDF Files",
      value: stats.pdfCount,
      icon: FileText,
      color: "bg-red-500",
    },
    {
      title: "DOCX Files",
      value: stats.docCount,
      icon: File,
      color: "bg-indigo-500",
    },
    {
      title: "Text Files",
      value: stats.txtCount,
      icon: FileText,
      color: "bg-yellow-500",
    },
    {
      title: "Video Files",
      value: stats.videoCount,
      icon: Video,
      color: "bg-purple-500",
    },
    {
      title: "Completed",
      value: stats.completed,
      icon: CheckCircle,
      color: "bg-green-500",
    },
  ];

  return (
    <Layout title="Dashboard">
      <div className="space-y-8">

        {/* Welcome */}

        <div className="bg-gradient-to-r from-blue-700 to-cyan-500 rounded-3xl p-8 text-white shadow-lg">

          <h2 className="text-3xl font-bold">
            AI Content Transformation
          </h2>

          <p className="mt-2 text-blue-100">
            Upload documents, videos, or text and transform them using AI.
          </p>

          <div className="mt-6 flex flex-wrap gap-4">

            <button
              onClick={() => navigate("/upload")}
              className="bg-white text-blue-700 px-5 py-3 rounded-xl flex items-center gap-2 hover:bg-blue-50 transition"
            >
              <Upload size={18} />
              Upload File
            </button>

            <button
              onClick={() => navigate("/history")}
              className="border border-white px-5 py-3 rounded-xl flex items-center gap-2 hover:bg-white hover:text-blue-700 transition"
            >
              <History size={18} />
              View History
            </button>

          </div>

        </div>

        {/* Statistics */}

        <div>

          <h3 className="text-2xl font-bold text-gray-800 mb-5">
            Dashboard Statistics
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">

            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition"
                >

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-gray-500 text-sm">
                        {card.title}
                      </p>

                      <h2 className="text-3xl font-bold mt-2">
                        {loading ? "-" : card.value}
                      </h2>

                    </div>

                    <div className={`${card.color} p-3 rounded-xl text-white`}>
                      <Icon size={24} />
                    </div>

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* Recent Uploads */}

        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">

          <div className="flex justify-between items-center mb-5">

            <h3 className="text-2xl font-bold text-gray-800">
              Recent Uploads
            </h3>

            <button
              onClick={() => navigate("/history")}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View All
            </button>

          </div>

          {loading ? (

            <p className="text-gray-500">Loading...</p>

          ) : history.length === 0 ? (

            <p className="text-gray-500">
              No uploads found.
            </p>

          ) : (

            <div className="space-y-3">

              {history.slice(0, 5).map((item) => (

                <div
                  key={item._id}
                  className="flex justify-between items-center border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition"
                >

                  <div>

                    <h4 className="font-semibold text-gray-800 break-all">
                      {item.originalName}
                    </h4>

                    <p className="text-sm text-gray-500">
                      {item.fileType} •{" "}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>

                  </div>

                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                    {item.status || "Completed"}
                  </span>

                </div>

              ))}

            </div>

          )}

        </div>

      </div>
    </Layout>
  );
}