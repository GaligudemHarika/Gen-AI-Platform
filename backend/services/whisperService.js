const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;
const fs = require("fs");
const path = require("path");
const { WaveFile } = require("wavefile");

ffmpeg.setFfmpegPath(ffmpegPath);

let transcriber = null;

// Load Whisper model only once
async function loadModel() {
  if (!transcriber) {
    console.log("Loading Whisper model... (first time only)");

    const { pipeline } = await import("@xenova/transformers");

    transcriber = await pipeline(
      "automatic-speech-recognition",
      "Xenova/whisper-base"
    );

    console.log("Whisper model loaded successfully.");
  }
  return transcriber;
}

// Convert audio/video to 16kHz mono WAV
function convertToWav(inputPath) {
  return new Promise((resolve, reject) => {
    const outputPath = path.join(
      path.dirname(inputPath),
      `${path.parse(inputPath).name}.wav`
    );

    ffmpeg(inputPath)
      .audioChannels(1)
      .audioFrequency(16000)
      .format("wav")
      .output(outputPath)
      .on("end", () => resolve(outputPath))
      .on("error", reject)
      .run();
  });
}

// Read WAV as Float32Array
function readWavAsFloat32(filePath) {
  const buffer = fs.readFileSync(filePath);

  const wav = new WaveFile(buffer);

  wav.toBitDepth("32f");
  wav.toSampleRate(16000);

  return wav.getSamples(true, Float32Array);
}

// Transcribe audio/video
async function transcribeMedia(filePath) {
  let wavPath = filePath;

  try {
    console.log("Processing:", path.basename(filePath));

    const ext = path.extname(filePath).toLowerCase();

    if (ext !== ".wav") {
      console.log("Extracting audio...");
      wavPath = await convertToWav(filePath);
    }

    console.log("Reading WAV file...");
    const audio = readWavAsFloat32(wavPath);

    console.log("Transcribing speech...");
    const model = await loadModel();

    const result = await model(audio);

    console.log("Transcription completed.");

    return result.text.trim();
  } catch (error) {
    console.error("Whisper Error:", error);
    throw new Error("Speech transcription failed.");
  } finally {
    if (wavPath !== filePath && fs.existsSync(wavPath)) {
      fs.unlinkSync(wavPath);
    }
  }
}

module.exports = {
  transcribeMedia,
};