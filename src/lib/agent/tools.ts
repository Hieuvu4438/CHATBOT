import type { AgentStep } from "@/lib/types";

type ToolResult = {
  answerHint: string;
  steps: AgentStep[];
};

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
  const expression = input.match(/[\d+\-*/().\s]+/)?.[0]?.trim() ?? "";

  if (!expression || /[^\d+\-*/().\s]/.test(expression)) {
    return {
      answerHint: "Không tìm thấy biểu thức số học an toàn để tính.",
      steps: [
        {
          tool: "calculator",
          input,
          output: "Không tìm thấy biểu thức hợp lệ.",
        },
      ],
    };
  }

  try {
    const output = String(evaluateExpression(expression));

    return {
      answerHint: `Kết quả phép tính ${expression} là ${output}.`,
      steps: [
        {
          tool: "calculator",
          input: expression,
          output,
        },
      ],
    };
  } catch {
    return {
      answerHint: "Biểu thức tính toán chưa hợp lệ.",
      steps: [
        {
          tool: "calculator",
          input: expression,
          output: "Biểu thức tính toán chưa hợp lệ.",
        },
      ],
    };
  }
}

function getCurrentDateTime(): ToolResult {
  const now = new Date();
  const output = new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(now);

  return {
    answerHint: `Ngày giờ hiện tại là ${output}.`,
    steps: [
      {
        tool: "current_datetime",
        input: "Asia/Ho_Chi_Minh local demo time",
        output,
      },
    ],
  };
}

function createStudyPlan(input: string): ToolResult {
  const output = [
    "Buổi 1: Ôn khái niệm chatbot, LLM và prompt.",
    "Buổi 2: Chạy thử Asking chatbot và ghi lại luồng input → API → output.",
    "Buổi 3: Thuyết trình Voice, RAG, Agent bằng ví dụ ngắn.",
  ].join("\n");

  return {
    answerHint: `Kế hoạch học tập demo:\n${output}`,
    steps: [
      {
        tool: "study_plan_generator",
        input,
        output,
      },
    ],
  };
}

export function runDemoTool(question: string): ToolResult {
  const normalized = question.toLowerCase();

  if (/\d+\s*[+\-*/]\s*\d+/.test(question) || normalized.includes("tính") || normalized.includes("calculate")) {
    return calculateExpression(question);
  }

  if (normalized.includes("ngày") || normalized.includes("giờ") || normalized.includes("date") || normalized.includes("time")) {
    return getCurrentDateTime();
  }

  if (normalized.includes("kế hoạch") || normalized.includes("study") || normalized.includes("học")) {
    return createStudyPlan(question);
  }

  return {
    answerHint: "Không cần dùng tool cụ thể. Hãy trả lời như chatbot thường và giải thích rằng agent chỉ dùng tool khi yêu cầu phù hợp.",
    steps: [],
  };
}

export function formatAgentSteps(steps: AgentStep[]) {
  if (steps.length === 0) return "Không có tool nào được gọi.";

  return steps.map((step, index) => `${index + 1}. Tool: ${step.tool}\nInput: ${JSON.stringify(step.input)}\nOutput: ${step.output}`).join("\n\n");
}
