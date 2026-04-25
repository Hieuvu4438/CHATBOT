const DEFAULT_REGION = "southeastasia";
const DEFAULT_VOICE = "vi-VN-HoaiMyNeural";

export function getAzureSpeechConfig() {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION || DEFAULT_REGION;
  const voice = process.env.AZURE_SPEECH_VOICE || DEFAULT_VOICE;

  if (!key) {
    throw new Error("Missing AZURE_SPEECH_KEY. Hãy thêm Azure Speech key vào .env.local.");
  }

  return { key, region, voice };
}

export async function getAzureSpeechToken() {
  const { key, region } = getAzureSpeechConfig();
  const response = await fetch(`https://${region}.api.cognitive.microsoft.com/sts/v1.0/issueToken`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/x-www-form-urlencoded",
      "Content-Length": "0",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Không thể lấy Azure Speech token.");
  }

  return { token: await response.text(), region };
}

export async function synthesizeSpeech(text: string) {
  const { key, region, voice } = getAzureSpeechConfig();
  const response = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-16khz-64kbitrate-mono-mp3",
      "User-Agent": "student-chatbot-demo",
    },
    body: `<speak version="1.0" xml:lang="vi-VN"><voice name="${voice}">${escapeXml(text)}</voice></speak>`,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Không thể gọi Azure Text-to-Speech.");
  }

  return response.arrayBuffer();
}

function escapeXml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
