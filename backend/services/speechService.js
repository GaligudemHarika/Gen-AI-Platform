const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

async function speechToText(inputFile) {
  try {
    // Create temporary WAV file
    const wavFile = path.join(
      path.dirname(inputFile),
      `temp-${Date.now()}.wav`
    );

    // Convert uploaded audio to Whisper-compatible WAV
    execSync(
      `ffmpeg -y -i "${inputFile}" -ar 16000 -ac 1 "${wavFile}"`,
      { stdio: "ignore" }
    );

    const outputBase = wavFile.replace(".wav", "");

    // Run Whisper.cpp
    execSync(
      `C:\\whisper\\whisper-cpp-win32-x64-cpu.exe -m C:\\whisper\\models\\ggml-base.en.bin -f "${wavFile}" -otxt -of "${outputBase}"`,
      { stdio: "ignore" }
    );

    // Read transcript
    const transcript = fs.readFileSync(`${outputBase}.txt`, "utf8");

    // Delete temporary files
    fs.unlinkSync(wavFile);
    fs.unlinkSync(`${outputBase}.txt`);

    return transcript.trim();

  } catch (error) {
    console.error("Whisper Error:", error);
    throw error;
  }
}

module.exports = { speechToText };