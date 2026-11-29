// LiaScript uses separate indexes for quizzes and surveys on each section.
export type QuizTable = "quiz" | "survey";

export interface NativeQuizAddress {
  table: QuizTable;
  section: number;
  index: number;
}

export interface RenderedQuizTask {
  root: Element;
  table: QuizTable;
  nativeIndex: number;
  taskIndex: number;
  addressed: boolean;
}

export const QUIZ_SELECTOR = ".lia-quiz";
export const EXCLUDED_QUIZ_CONTAINER =
  "#lia-freeze-bar,.lia-submit-box,#lia-print-slides,.lia-annot-toolbar";
const LABEL = /^lia-(quiz|survey)-(\d+)-(\d+)(?:$|-(?:row|col|option|select)(?:-|$))/u;

function addressIn(value: string | null | undefined): NativeQuizAddress | undefined {
  for (const token of value?.split(/\s+/u) ?? []) {
    const match = LABEL.exec(token);
    if (!match) continue;
    const section = Number(match[2]);
    const index = Number(match[3]);
    if (Number.isSafeInteger(section) && Number.isSafeInteger(index) && index < 2_000) {
      return { table: match[1] === "survey" ? "survey" : "quiz", section, index };
    }
  }
  return undefined;
}

export function readNativeQuizAddress(root: Element): NativeQuizAddress | undefined {
  const rootAddress = addressIn(root.getAttribute("aria-labelledby")) ?? addressIn(root.id);
  if (rootAddress) return rootAddress;
  const elements = root.querySelectorAll(
    ".lia-quiz__answers[aria-labelledby],input[name],textarea[aria-labelledby]," +
    "[role='combobox'][aria-controls],table th[id]"
  );
  for (const element of Array.from(elements)) {
    if (element.closest(QUIZ_SELECTOR) !== root) continue;
    const address = addressIn(element.getAttribute("aria-labelledby"))
      ?? addressIn(element.getAttribute("name")) ?? addressIn(element.getAttribute("aria-controls"))
      ?? addressIn(element.id);
    if (address) return address;
  }
  // The drop survey has no labelled answers group. Its question label is
  // the preceding element when the course supplies a question paragraph.
  return root.classList.contains("lia-quiz-drop")
    ? addressIn(root.previousElementSibling?.id) : undefined;
}

export function isRenderedSurvey(root: Element): boolean {
  const address = readNativeQuizAddress(root);
  if (address) return address.table === "survey";
  if (root.querySelector(".lia-survey-matrix")) return true;
  const check = root.querySelector(".lia-quiz__check");
  return !root.querySelector(".lia-quiz__resolve") && (
    !!root.querySelector("textarea.lia-quiz__input")
    || (!!check?.getAttribute("title") && !check.hasAttribute("aria-label"))
  );
}

export function renderedQuizRoots(host: Element): Element[] {
  return Array.from(host.querySelectorAll(QUIZ_SELECTOR))
    .filter(root => !root.closest(EXCLUDED_QUIZ_CONTAINER));
}

export function quizAddressKey(table: QuizTable, index: number): string {
  return table + ":" + index;
}

export function isRenderedQuizSection(host: Element, hash: string): boolean {
  const section = Number(hash.slice(1)) - 1;
  const container = host.parentElement;
  if (!host.matches("main.lia-slide__content") ||
      !container?.matches(".lia-slide__container")) return true;
  const sections = Array.from(container.children).filter(child => child.tagName === "MAIN");
  // LiaScript updates the hash before switching between these section slots.
  return sections.length < 2 || sections.indexOf(host) === section;
}

export function readRenderedQuizTasks(
  host: Element, hash: string, hints?: QuizTable[],
): RenderedQuizTask[] {
  if (!isRenderedQuizSection(host, hash)) return [];
  const roots = renderedQuizRoots(host);
  const section = Number(hash.slice(1)) - 1;
  const candidates = roots.map((root, index) => {
    const address = readNativeQuizAddress(root);
    const table = address?.table ?? (isRenderedSurvey(root) ? "survey"
      : (hints?.length === roots.length ? hints[index] : undefined) ?? "quiz");
    return { root, address, table };
  }).filter(({address,root}) => address ? address.section === section
    : !!root.querySelector(".lia-quiz__check,textarea.lia-quiz__input"));
  const reserved = new Set(candidates.flatMap(({address}) =>
    address ? [quizAddressKey(address.table, address.index)] : []));
  const next = { quiz: 0, survey: 0 };
  const used = new Set<string>();
  const tasks: RenderedQuizTask[] = [];
  for (const { root, address, table } of candidates) {
    if (!address) {
      while (reserved.has(quizAddressKey(table, next[table]))) next[table]++;
    }
    const nativeIndex = address?.index ?? next[table]++;
    const key = quizAddressKey(table, nativeIndex);
    if (used.has(key)) continue;
    used.add(key);
    tasks.push({ root, table, nativeIndex, taskIndex: tasks.length, addressed: !!address });
  }
  return tasks;
}
