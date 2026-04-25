import type { AgentStep } from "@/lib/types";

type ToolResult = {
  answerHint: string;
  steps: AgentStep[];
};

function createStep(tool: string, label: string, input: unknown, output: string, reason?: string): AgentStep {
  return { tool, label, input, output, reason };
}

function extractExpression(input: string) {
  const cleaned = input.replace(/,/g, " ");
  const matches = cleaned.match(/[\d()+\-*/.\s]{3,}/g) ?? [];
  return matches.map((match) => match.trim()).find((match) => /\d/.test(match) && /[+\-*/]/.test(match)) ?? "";
}

function extractSessionCount(input: string) {
  const match = input.match(/(\d+)\s*(buổi|session)/i);
  const count = Number(match?.[1] ?? "3");
  return Number.isFinite(count) && count > 0 ? Math.min(count, 6) : 3;
}

function evaluateExpression(expression: string) {
  let index = 0;

  function skipSpaces() {
    while (expression[index] === " ") index += 1;
  }

  function parseNumber() {
    skipSpaces();
    const start = index;
    while (/[\d.]/.test(expression[index] ?? "")) index += 1;
    const value = Number(expression.slice(start, index));
    if (start === index || !Number.isFinite(value)) throw new Error("Invalid number");
    return value;
  }

  function parseFactor(): number {
    skipSpaces();

    if (expression[index] === "+") {
      index += 1;
      return parseFactor();
    }

    if (expression[index] === "-") {
      index += 1;
      return -parseFactor();
    }

    if (expression[index] === "(") {
      index += 1;
      const value = parseExpression();
      skipSpaces();
      if (expression[index] !== ")") throw new Error("Missing closing parenthesis");
      index += 1;
      return value;
    }

    return parseNumber();
  }

  function parseTerm() {
    let value = parseFactor();

    while (true) {
      skipSpaces();
      const operator = expression[index];
      if (operator !== "*" && operator !== "/") break;
      index += 1;
      const nextValue = parseFactor();
      value = operator === "*" ? value * nextValue : value / nextValue;
    }

    return value;
  }

  function parseExpression() {
    let value = parseTerm();

    while (true) {
      skipSpaces();
      const operator = expression[index];
      if (operator !== "+" && operator !== "-") break;
      index += 1;
      const nextValue = parseTerm();
      value = operator === "+" ? value + nextValue : value - nextValue;
    }

    return value;
  }

  const value = parseExpression();
  skipSpaces();
  if (index !== expression.length || !Number.isFinite(value)) throw new Error("Invalid expression");
  return value;
}

function calculateExpression(input: string): ToolResult {
  const expression = extractExpression(input);

  if (!expression || /[^\d+\-*/().\s]/.test(expression)) {
    return {
      answerHint: "Không tìm thấy biểu thức số học an toàn để tính.",
      steps: [createStep("calculator", "Detect expression", input, "Không tìm thấy biểu thức hợp lệ.", "Yêu cầu có nhắc tới tính toán nhưng chưa tách được biểu thức rõ ràng.")],
    };
  }

  try {
    const output = String(evaluateExpression(expression));

    return {
      answerHint: `Kết quả phép tính ${expression} là ${output}.`,
      steps: [
        createStep("router", "Choose calculator", input, "Chọn calculator tool.", "Phát hiện yêu cầu tính toán hoặc biểu thức số học."),
        createStep("calculator", "Run expression", expression, output, "Calculator xử lý biểu thức đã được trích ra từ câu hỏi."),
      ],
    };
  } catch {
    return {
      answerHint: "Biểu thức tính toán chưa hợp lệ.",
      steps: [
        createStep("router", "Choose calculator", input, "Chọn calculator tool.", "Phát hiện yêu cầu tính toán hoặc biểu thức số học."),
        createStep("calculator", "Run expression", expression, "Biểu thức tính toán chưa hợp lệ.", "Biểu thức được nhận diện nhưng parser không tính được."),
      ],
    };
  }
}

function getCurrentDateTime(input: string): ToolResult {
  const now = new Date();
  const output = new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(now);

  return {
    answerHint: `Ngày giờ hiện tại là ${output}.`,
    steps: [
      createStep("router", "Choose current date/time", input, "Chọn tool thời gian hiện tại.", "Câu hỏi nhắc tới ngày, giờ hoặc thời gian hiện tại."),
      createStep("current_datetime", "Read local demo time", "Asia/Ho_Chi_Minh local demo time", output, "Tool đọc thời gian hiện tại để trả lời chính xác hơn chatbot thường."),
    ],
  };
}

function createStudyPlan(input: string): ToolResult {
  const sessionCount = extractSessionCount(input);
  const topics = [
    "Ôn khái niệm chatbot, LLM và prompt.",
    "Chạy thử Asking chatbot và ghi lại luồng input → API → output.",
    "Giải thích voice pipeline với STT, LLM và TTS.",
    "Demo RAG bằng source panel và matched terms.",
    "Demo Agent bằng tool trace và calculator/date/planner.",
    "Tổng duyệt slide, ví dụ hỏi đáp và phần kết luận.",
  ];
  const output = topics.slice(0, sessionCount).map((topic, index) => `Buổi ${index + 1}: ${topic}`).join("\n");

  return {
    answerHint: `Kế hoạch học tập demo ${sessionCount} buổi:\n${output}`,
    steps: [
      createStep("router", "Choose study planner", input, "Chọn tool lập kế hoạch học tập.", "Câu hỏi yêu cầu tạo kế hoạch hoặc lộ trình học."),
      createStep("study_plan_generator", "Build study plan", { sessions: sessionCount, topic: input }, output, "Tool tạo kế hoạch theo số buổi được nhận diện từ câu hỏi."),
    ],
  };
}

export function runDemoTool(question: string): ToolResult {
  const normalized = question.toLowerCase();

  if (/\d+\s*[+\-*/]\s*\d+/.test(question) || normalized.includes("tính") || normalized.includes("calculate")) {
    return calculateExpression(question);
  }

  if (normalized.includes("ngày") || normalized.includes("giờ") || normalized.includes("date") || normalized.includes("time")) {
    return getCurrentDateTime(question);
  }

  if (normalized.includes("kế hoạch") || normalized.includes("study") || normalized.includes("học")) {
    return createStudyPlan(question);
  }

  return {
    answerHint: "Không cần dùng tool cụ thể. Hãy trả lời như chatbot thường và giải thích rằng agent chỉ dùng tool khi yêu cầu phù hợp.",
    steps: [
      createStep("router", "Skip tool", question, "Không chọn tool nào.", "Yêu cầu này thiên về giải thích chung, không cần calculator, thời gian hay study planner."),
    ],
  };
}

export function formatAgentSteps(steps: AgentStep[]) {
  if (steps.length === 0) return "Không có tool nào được gọi.";

  return steps
    .map(
      (step, index) =>
        `${index + 1}. Tool: ${step.tool}\nLabel: ${step.label}\nReason: ${step.reason ?? "Không có"}\nInput: ${JSON.stringify(step.input)}\nOutput: ${step.output}`,
    )
    .join("\n\n");
}
