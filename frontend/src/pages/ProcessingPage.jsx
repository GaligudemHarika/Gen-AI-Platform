import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Loader2,
  FileText,
  Languages,
  FileDown,
  Presentation,
} from "lucide-react";
import Layout from "../components/Layout";

export default function ProcessingPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const fileName = location.state?.fileName || "Processing your file...";
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    "Reading document...",
    "Generating AI summary...",
    "Creating translations...",
    "Generating PDF report...",
    "Generating PPT report...",
  ];

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) =>
        prev < steps.length - 1 ? prev + 1 : prev
      );
    }, 1200);

    const handleComplete = () => {
      const result = localStorage.getItem("uploadResult");
      const error = localStorage.getItem("uploadError");

      if (result) {
        clearInterval(stepInterval);
        navigate("/results", { replace: true });
        return;
      }

      if (error) {
        clearInterval(stepInterval);
        alert(error);
        localStorage.removeItem("uploadError");
        navigate("/upload", { replace: true });
      }
    };

    window.addEventListener("uploadCompleted", handleComplete);

    const poll = setInterval(handleComplete, 300);

    return () => {
      clearInterval(stepInterval);
      clearInterval(poll);
      window.removeEventListener("uploadCompleted", handleComplete);
    };
  }, [navigate]);

  const icons = [
    FileText,
    Loader2,
    Languages,
    FileDown,
    Presentation,
  ];

  return (
    <Layout title="AI Processing">
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 w-full max-w-2xl">

          <div className="flex justify-center mb-6">
            <Loader2 className="animate-spin text-blue-600" size={64} />
          </div>

          <h2 className="text-3xl font-bold text-center text-blue-700">
            AI Processing
          </h2>

          <p className="text-center text-gray-500 mt-2 break-all">
            {fileName}
          </p>

          <div className="mt-8">
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-700"
                style={{
                  width: `${((currentStep + 1) / steps.length) * 100}%`,
                }}
              />
            </div>

            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>Starting</span>
              <span>
                {Math.round(((currentStep + 1) / steps.length) * 100)}%
              </span>
            </div>
          </div>

          <div className="mt-10 space-y-4">
            {steps.map((step, index) => {
              const Icon = icons[index];

              return (
                <div
                  key={step}
                  className={`flex items-center gap-4 p-4 rounded-xl ${
                    index <= currentStep
                      ? "bg-blue-50 border border-blue-200"
                      : "bg-gray-50 border border-gray-200"
                  }`}
                >
                  <div
                    className={`p-2 rounded-full ${
                      index <= currentStep
                        ? "bg-blue-600 text-white"
                        : "bg-gray-300 text-gray-600"
                    }`}
                  >
                    <Icon
                      size={20}
                      className={index === currentStep ? "animate-pulse" : ""}
                    />
                  </div>

                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        index <= currentStep
                          ? "text-blue-700"
                          : "text-gray-500"
                      }`}
                    >
                      {step}
                    </p>
                  </div>

                  {index < currentStep && (
                    <span className="text-green-600 text-sm font-semibold">
                      Done
                    </span>
                  )}

                  {index === currentStep && (
                    <span className="text-blue-600 text-sm font-semibold">
                      Processing...
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <p className="text-gray-500 text-sm">
              Please wait while ContentAI processes your content.
            </p>
          </div>

        </div>
      </div>
    </Layout>
  );
}