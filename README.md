<!--
author:   MINT-the-GAP, Martin Lommatzsch, Jihad Hyadi
version:  1.0.3
language: en
narrator: US English Female
edit: true
comment:  LiaScript submission link with exact state logging and freeze functionality.

import: https://cdn.jsdelivr.net/gh/LiaTemplates/JSXGraph@main/README.md

script:   ./dist/index.js


import: https://raw.githubusercontent.com/MINT-the-GAP/lia-DynFlex/refs/heads/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-annotation/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-canvas-ocr/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-coordinate/Proposal/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-Mathe/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-orthography/main/README.md
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-marker/main/README.md

@Abgabe
<div class="lia-submit-box">
  <h2 data-lia-freeze-i18n="submission-heading">Create Submission Link</h2>

  <label for="lia-name" data-lia-freeze-i18n="name-label">Name</label>
  <input id="lia-name" data-snapshot-admin="1" type="text" placeholder="Enter your name">

  <div class="lia-submit-actions">
    <button
      id="lia-create-link"
      data-snapshot-admin="1"
      type="button"
      onclick="window.__liaFreeze && window.__liaFreeze.createLink(); return false;"
      data-lia-freeze-i18n="create-link"
    >Create Link</button>

    <button
      id="lia-copy-link"
      data-snapshot-admin="1"
      type="button"
      disabled
      onclick="window.__liaFreeze && window.__liaFreeze.copyLink(); return false;"
      data-lia-freeze-i18n="copy-link"
    >Copy Link</button>

    <button
      id="lia-print-pdf"
      data-snapshot-admin="1"
      type="button"
      title="Open the print dialog and choose Save as PDF"
      data-lia-freeze-i18n="save-pdf"
      hidden
      disabled
    >Save course and evaluation as PDF</button>
  </div>

  <label for="lia-link" data-lia-freeze-i18n="submission-link">Submission Link</label>
  <textarea id="lia-link" data-snapshot-admin="1" readonly placeholder="Your link will appear here"></textarea>

  <div id="lia-status"></div>
  <div id="lia-frozen-note" class="lia-frozen-note"></div>
</div>
@end


@Auswertung
 
@end

@ADetails
<script modify="false" run-once style="display:inline-block">
const args = ["@'0", "@'1", "@'2", "@'3", "@'4", "@'5", "@'6", "@'7", "@'8", "@'9", "@'10", "@'11", "@'12", "@'13", "@'14", "@'15", "@'16", "@'17", "@'18", "@'19", "@'20", "@'21", "@'22", "@'23", "@'24", "@'25", "@'26", "@'27", "@'28", "@'29", "@'30", "@'31"];
const overflow = "@'32";
const missingArgument = index => "@" + "'" + String(index);
while (args.length && args[args.length - 1] === missingArgument(args.length - 1)) args.pop();
if (overflow !== missingArgument(32)) {
  send.lia("HTML: <span role='alert'>Zu viele Metadatenargumente. Bitte die vollständige Angabe in Backticks setzen.</span>");
} else {
  const marker = document.createElement("lia-adetails");
  marker.className = "lia-assignment-details";
  const instance = Array.from(crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16)).join("-");
  marker.setAttribute("data-adetails-instance", "lia-adetails-" + instance);
  marker.setAttribute("data-adetails", args.join(","));
  send.lia("HTML: " + marker.outerHTML);
}
"LIA: stop"
</script>
@end

@Exam
<div class="lia-exam-macro-anchor" data-lia-exam-duration="@0" style="display:none;"></div>
@end

-->

# LiaScript Freeze Plugin

A LiaScript plugin that lets students freeze their quiz state into a shareable link.
The teacher opens the link and sees exactly what the student answered, with the page locked.

**Try it on LiaScript:** https://liascript.github.io/course/?https://raw.githubusercontent.com/MINT-the-GAP/lia-freeze-v2/main/README.md

---

## How it works

1. The student works through the course and answers quizzes
2. On the submission slide, they click **Create Link**
3. The plugin encodes all quiz answers into the URL as a compressed token
4. The teacher opens the link — answers are restored and the page is locked for review
5. After freezing, **Save evaluation as PDF** opens a print-ready report with
   student name, submission date, course title and the frozen course version

---

## Quick start

Add this import to the header of your LiaScript document:

`import: https://raw.githubusercontent.com/MINT-the-GAP/lia-freeze-v2/main/README.md`

Then use the macros in your course.

The Freeze-owned interface follows the consuming course's leading
`language:` metadata. German is enabled with `language: de` (or a regional
variant such as `de-DE`); English is the fallback for other languages.
The resolved language is stored in new Freeze links so shared and offline
reviews keep the same labels and date formatting.


## Macros

### `@Abgabe` — Submission slide

Place this on the final slide of your course. It renders the name field and link creation buttons.

``` markdown
## Submit your work

@Abgabe
```

The PDF button appears only after a Freeze link has been created. It opens the
browser print dialog; select **Save as PDF** there. The same print button is
available in the navigation bar of an opened Freeze link. This decentralized
report contains the complete evaluation, including current teacher corrections.
Before opening the browser print dialog, the plugin visits and renders every
course slide, converts Canvas content to printable images, and appends the
evaluation as the final page.

---

### `@Auswertung` — Evaluation slide

Add this to your course to enable the evaluation view with quiz answers scored
automatically. It occupies a separate final position in the Freeze navigation,
regardless of where the macro appears in the course.

**Previous** returns from the evaluation to the last course slide; **First** opens
the first course slide. This also works when questions and `@Abgabe` share a single
section: the questionnaire is position **1 / 2**, and the evaluation is **2 / 2**.
Use **Next** or **Go to evaluation slide** to return to the evaluation. Markdown
horizontal rules (`---`) separate content within a section; headings create
additional LiaScript slides.

`@Auswertung` expands to a single non-breaking space. LiaScript can show an
empty expansion as literal text at the end of a slide. A space also avoids a
LiaScript 2.5.0 parser bug that nests annotated quizzes following an HTML block
inside answer labels. Freeze reads its options directly from the authored
course source.
Existing submission payloads keep their answer format.
For courses without native persisted answers (including development versions
`0.x`), the fallback also restores standard choice and free-text values into
LiaScript's model, so a later responsive redraw keeps the submitted answers.

Optionally track cheating attempts:

``` markdown
@Auswertung
```

``` markdown
@Auswertung(F12)
```

``` markdown
@Auswertung(Tab)
```

``` markdown
@Auswertung(F12;Tab)
```

``` markdown
@Auswertung(F12;Tab;Time)
```

``` markdown
@Auswertung(F12;Tab;Time;Send)
```

- `F12` — records trusted DevTools-related shortcut candidates and stable,
  calibrated viewport anomalies. Chrome, Edge and Brave use the Chromium
  shortcut set; Firefox and Safari use their own documented macOS/desktop
  shortcuts. The evaluation keeps shortcut, viewport and combined signals
  separate. These are technical indicators, not proof that DevTools were
  opened, and they never change quiz points. Opening tools through a menu or
  context menu, undocked tools and remote inspection cannot be detected
  reliably by a normal course page.
- `Tab` — flags if the student switched to another tab or window. A confirmed,
  intended `@Explain` overlay from an authored lia-mathpath integration is
  narrowly excluded; a real hidden tab is always recorded. The evaluation
  presents these as technical focus/visibility signals, not proof of misconduct.
- `Time` — records how many minutes the student spent on each slide; shown on the evaluation slide
- `Send` — turns every native **Check** action into a neutral submission while
  the course is still live. Inputs continue to be recorded, but correctness
  feedback and the solution control stay hidden. Creating the Freeze link then
  checks the recorded quiz tasks behind a blocking submission screen. Only the
  frozen course and the opened Freeze link show the resulting feedback. The
  native solution control is available there without changing the score stored
  in the Freeze payload. Every learner click on **Check** is counted per task
  and stored in the Freeze link. The evaluation shows these counts, including
  zero for untouched tasks; input changes, automatic Freeze grading and later
  solution actions do not increase them.

---

### `@Exam(N)` — Exam / time-limit mode

Place this on a dedicated intro slide. Clicking **Start Exam** starts the countdown and immediately requests browser fullscreen while the click still has user activation. When the timer hits zero, the plugin auto-freezes the submission and locks navigation to the Abgabe slide.

``` markdown
## Exam instructions

@Exam(60)
```

- `N` — exam duration in minutes
- The slide the macro appears on becomes the **intro slide**: the plugin overlays a red warning card showing the duration and a name input field
- The Start Exam button requests fullscreen in Chrome, Edge, Brave, Firefox and
  Safari (including the older WebKit fallback). A denied or unavailable request
  never blocks the exam and is reported neutrally in the frozen evaluation.
- Leaving a confirmed fullscreen session during the active exam is stored in the
  decentralized freeze link and shown separately in the evaluation; it does not
  alter quiz points.
- A trusted lia-mathpath `@Explain` hint is exempt only when the course really
  imports lia-mathpath, contains an authored `[[?]] @Explain` hint, and the
  expected same-page overlay is confirmed. Synthetic/look-alike links and actual
  hidden-tab changes are not exempt. If the already rendered course is available
  but its Markdown source cannot be fetched again, the fallback still requires
  the exact MathPath link, quiz hierarchy, matching overlay/frame URL and a
  trusted click before granting the same one-shot exemption.
- A "Time left: MM:SS" countdown widget is shown fixed at the bottom-right corner while the timer runs
- When time runs out, `doCreateLink()` is called automatically and the student is redirected to the Abgabe slide
- If the course is opened past the intro slide, it redirects back to the intro;
  only the explicit Start Exam action can begin the timed/fullscreen session.

> **Note:** `@Exam` only activates in live (student) mode — it has no effect on shared freeze links opened by the teacher.

---

### `@ADetails` — Task scoring metadata

Place this after a quiz block to assign point values and topic tags.
Used by `@Auswertung` to compute the total score.

Freeze matches the marker to the rendered quiz in its section. This also covers quizzes emitted by custom macros.
Surveys without a point value do not contribute to the score. A survey with an explicit point value can be scored manually.

``` markdown
[[answer]]

@ADetails(2)
```

``` markdown
[[answer]]

@ADetails(2;Grammar,Spelling)
```

- The specification starts with the point value (the evaluation defaults to 1
  if no valid point value is declared).
- After a semicolon, add optional comma-separated topic tags.
- Decimal values, `0=BE`, `points=`, `be=`, and partial values separated by `|`
  retain their existing meaning.

LiaScript treats unquoted commas as macro argument separators. This macro
reassembles up to 32 positional arguments so the complete tag list and decimal
commas survive expansion. For longer lists, or to keep the specification in one
argument, put the entire specification in backticks:

``` markdown
@ADetails(`1,5=BE;Grammar,Spelling,Transfer`)
```

An unquoted 33rd argument produces a visible instruction to use backticks instead
of emitting incomplete metadata. The 32-argument limit does not restrict commas
inside one backtick-quoted argument.

**MathPath integration.** MathPath 0.0.13 and Freeze 1.0.2 intentionally
define the same public `@ADetails` macro. With these or compatible newer templates imported,
either import order emits the same metadata host. MathPath yields its points
display to the loaded Freeze runtime, while continuing to read the metadata for
`@Explain`. Use at least MathPath 0.0.13 and Freeze 1.0.2. Earlier
competing macro definitions may still discard additional comma-separated
tags, depending on which import definition is selected.

The older `Aufgabensammlung/imports/FreezeREADME.md` and `Freeze.js` integration
is recognized so MathPath yields its display. Use a backtick-quoted complete
specification there to preserve all tags. That legacy renderer inserts its own
badge into native quiz controls; the DOM-ownership guarantee below applies to
the current Freeze implementation, not to the legacy renderer.

**Read-only learning-state integration (review since 1.0.2, live since 1.0.3).**

Optional recommendation extensions can call
`window.__liaFreezeLearningStateV1__.read()`. The version-1 result contains
`courseUrl`, `courseVersion` and `phase` (`unavailable`, `live`, `collect`,
`grading`, or `review`). Only `review` includes detached native quiz/survey
results, evaluation-only fallback results and current manual point corrections.
Since 1.0.3, `live` additionally includes the detached `liveState` collected by
Freeze's existing cross-slide DOM tracker. It contains only slide/task indexes,
task type, outcome and LiaScript's native trial number. Controls, entered
answers, feedback and submitted values are deliberately omitted. A Resetter
interaction clears the corresponding live snapshot immediately.

The bridge never grades, restores, creates a submission or registers additional
quiz listeners. Initialization and deferred Send phases expose no results.
Consumers must validate course identity and phase; older Freeze versions do not
provide this live cross-slide interface.

**DOM ownership and the internal ADetails host.**

LiaScript/Elm owns the light-DOM children of `.lia-quiz`, including the complete
`.lia-quiz__control` row. ADetails badges, Send statuses and restored-feedback
fallbacks never insert, move or replace nodes in that tree. `@ADetails` renders
a declarative `<lia-adetails>` host through a LiaScript script's HTML output
immediately after its quiz. Attributes are assigned through the DOM API, so quotes
and HTML-like tag labels remain metadata. The macro assigns each rendered host
an instance token from four cryptographically random 32-bit values; legacy
`.lia-assignment-details` spans are upgraded in place and receive a deterministic
slide/marker fallback ID. Freeze adds no light-DOM children to the host; an empty
Elm-owned placeholder text node emitted by LiaScript remains untouched.

The points badge and teacher award input live only inside that host's Freeze-owned
Shadow DOM. Deferred-Send status and restored-feedback fallback use the same host
when `@ADetails` is present. A quiz without a marker uses one body-level
`<lia-freeze-quiz-sidecars>` Shadow portal only for temporary Send confirmations.
Restoring a submission never creates fixed corner cards for missing native
feedback. Existing feedback beside a quiz remains in place. Repeated refreshes reuse
the same hosts, a document-level observer binds quizzes that render later, and
disconnected instances release their listeners and registry entries independently.
Shadow content is materialized as plain text only inside the detached print/PDF
clone, where Elm has no ownership.

The real `@KonstruktionQuiz` + `@resetter` + `@ADetails` browser regression pins
the not-yet-tagged Resetter ownership fix at commit
`eead3d7f4ff93888eac8a970be4ad5951b4a81db`.

The template header, `package.json` and lockfile intentionally share the same
release version.

The horizontal-layout regression runs against the hosted LiaScript 2.5.0 viewer
and a pinned Boardmode revision; it requires network access and checks the runtime
version explicitly. After building, run
`npx playwright test tests/browser/horizontal-freeze.spec.mjs` to verify new links,
legacy DOM-only links, native-state restoration, and late responsive redraws.

---

## Full example course

``` markdown
<!--
import: https://raw.githubusercontent.com/MINT-the-GAP/lia-freeze-v2/main/README.md
-->

# English Quiz

## Task 1 — Fill in the blanks

Complete the sentences.

The capital of France is [[Paris]].

@ADetails(1;Geography)

The opposite of hot is [[cold]].

@ADetails(1;Vocabulary)

## Task 2 — Multiple choice

Which of the following are planets?

    [[ ]] Sun
    [[X]] Earth
    [[X]] Mars
    [[ ]] Moon

@ADetails(2;Astronomy)

## Task 3 — Free text

Describe the water cycle in your own words.

[[___ ___]]

@ADetails(3;Science)

## Submit

@Abgabe

@Auswertung(F12;Tab;Time;Send)
```

---


## Quiz 1 — Fill in the blanks

The capital of Germany is [[Berlin]].

@ADetails(1;Geography)

The largest planet is [[Jupiter]].

@ADetails(1;Astronomy)

## Quiz 2 — Multiple choice

Which are primary colors?

    [[ ]] Green
    [[X]] Red
    [[X]] Blue
    [[X]] Yellow

@ADetails(2;Art)

## Quiz 3 — Single choice

What is 2 + 2?

    [( )] 3
    [(X)] 4
    [( )] 5

@ADetails(1;Math)

## Quiz 4 — Free text

Describe what a plugin does in one sentence.

[[___ ___]]

@ADetails(0;Comprehension)

## Quiz 5 — OCR

2 + 1 = [[ 3 ]] @canvas

@ADetails(1=BE;OCR)

## Quiz 6 — Coordinates

@CoordinateSystem(`xmin=-7;xmax=7;ymin=-5;ymax=5;width=800;id=A1`)

@AxisLabel(`id=A1;xlabel=$x$;ylabel=$y$`)

**Mark the point (1, 4) on the coordinate system.**

@CreatePoint(`A1;A;1;4`,`<!--  -->`)

@ADetails(1;Coordinates)

## Quiz 7 — Fractions

Mark the fraction $\dfrac{2}{5}$ on the circle.

@circleQuiz(2/5)

@ADetails(1;CircleQuiz)

## Quiz 8 — Orthography

Correct the spelling mistakes in the following sentence.

@orthography(`<!--  -->`,`The apel is red`,`The apple is red.`)

@ADetails(1;Orthography)

## Quiz 9 — Marking

Mark the text in red.

<div class="markerquiz">
@markred(RED)
@TextmarkerQuiz
</div>

@ADetails(1;Marker)



## Quiz 10 — Inline selection

Select a color: [[(Red)|Blue|Green]].

@ADetails(1;InlineSelection)

## Quiz 11 — Matrix

Assign each number to its parity.

- [[even] (odd)]
- [ (X) ( ) ] 2
- [ ( ) (X) ] 3

@ADetails(2;Matrix)

## Quiz 12 — Drag and drop

Sky: [->[(blue)]], grass: [->[(green)]].

@ADetails(2;DragDrop)

## Quiz 13 — Generic

Check the statement: water freezes at zero degrees Celsius.

[[!]]
<script>true</script>
*************
Water freezes at zero degrees Celsius.
*************

@ADetails(1;Generic)

## Quiz 14 - DGS area

Construct the counterclockwise triangle $(0|0)$, $(4|0)$, $(4|3)$. Its area is 6.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=QuizDgsArea`)

@DGS(`QuizDgsArea;tools=[200;510;920]`)

@AreaQuiz(`QuizDgsArea;3;6;0.05`,`<!-- -->`)

@ADetails(1;DGS-Area)

## Quiz 15 - DGS perimeter

Construct the counterclockwise triangle $(0|0)$, $(4|0)$, $(4|3)$. Its perimeter is 12.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=QuizDgsPerimeter`)

@DGS(`QuizDgsPerimeter;tools=[200;510;920]`)

@PerimeterQuiz(`QuizDgsPerimeter;3;12;0.05`,`<!-- -->`)

@ADetails(1;DGS-Perimeter)

## Quiz 16 - DGS construction

Construct the counterclockwise triangle $(0|0)$, $(4|0)$, $(4|3)$. The quiz checks side 4, the following right angle, and the following side 3.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=QuizDgsConstruction`)

@DGS(`QuizDgsConstruction;tools=[200;510;920]`)

@ConstructionQuiz(`QuizDgsConstruction;3;fixed;Side4,Angle90,Side3;lengthTolerance=0.05;angleTolerance=1`,`<!-- -->`)

@ADetails(1;DGS-Construction)

## Quiz 17 - Combined DGS construction, area, and perimeter

Construct the same counterclockwise 3-4-5 triangle. All three conditions must be fulfilled by the same learner-created polygon.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=QuizDgsCombined`)

@DGS(`QuizDgsCombined;tools=[200;510;920]`)

@KoordQuiz(`QuizDgsCombined;3;Konstruktion(fest;S4,W90,S3;streckentoleranz=0.05;winkeltoleranz=1);Flaeche(6;0.05);Umfang(12;0.05)`,`<!-- -->`)

@ADetails(1;DGS-Combined)

## All quiz types twice in flex children

<section class="dynFlex">
<div class="flex-child">

**Text input A**

France: [[Paris]].

@ADetails(1;Flex-Textinput-A)

</div>

<div class="flex-child">

**Text input B**

Italy: [[Rome]].

@ADetails(1;Flex-Textinput-B)

</div>

<div class="flex-child">

**Free text A**

Describe renewable energy.

    [[___ ___]]

@ADetails(0;Flex-Freetext-A)

</div>

<div class="flex-child">

**Free text B**

Explain photosynthesis.

    [[___ ___]]

@ADetails(0;Flex-Freetext-B)

</div>

<div class="flex-child">

**Inline selection A**

Select red: [[(Red)|Green|Black]].

@ADetails(1;Flex-Inlineselection-A)

</div>

<div class="flex-child">

**Inline selection B**

Select a mammal: [[(Whale)|Trout|Eagle]].

@ADetails(1;Flex-Inlineselection-B)

</div>

<div class="flex-child">

**Multiple choice A**

Select all even numbers.

- [[X]] 2
- [[ ]] 3
- [[X]] 4

@ADetails(1;Flex-Multiplechoice-A)

</div>

<div class="flex-child">

**Multiple choice B**

Select all planets.

- [[X]] Earth
- [[X]] Mars
- [[ ]] Moon

@ADetails(1;Flex-Multiplechoice-B)

</div>

<div class="flex-child">

**Single choice A**

What is $3+4$?

- [( )] 6
- [(X)] 7

@ADetails(1;Flex-Singlechoice-A)

</div>

<div class="flex-child">

**Single choice B**

Which animal is a bird?

- [(X)] Eagle
- [( )] Dolphin

@ADetails(1;Flex-Singlechoice-B)

</div>

<div class="flex-child">

**Matrix A**

Assign each number to its parity.

- [[even] (odd)]
- [ (X) ( ) ] 4
- [ ( ) (X) ] 5

@ADetails(1;Flex-Matrix-A)

</div>

<div class="flex-child">

**Matrix B**

Assign each animal to its class.

- [[mammal] (bird)]
- [ (X) ( ) ] Dog
- [ ( ) (X) ] Owl

@ADetails(1;Flex-Matrix-B)

</div>

<div class="flex-child">

**Drag and drop A**

Sun: [->[(yellow)]], sky: [->[(blue)]].

@ADetails(1;Flex-Draganddrop-A)

</div>

<div class="flex-child">

**Drag and drop B**

A [->[(fish)]] swims; a [->[(bird)]] flies.

@ADetails(1;Flex-Draganddrop-B)

</div>

<div class="flex-child">

**Generic A**

Check the statement: $2+2=4$.

[[!]]
<script>true</script>
*************
Correct: $2+2=4$.
*************

@ADetails(1;Flex-Generic-A)

</div>

<div class="flex-child">

**Generic B**

Check the statement: Earth orbits the Sun.

[[!]]
<script>true</script>
*************
Correct: Earth orbits the Sun.
*************

@ADetails(1;Flex-Generic-B)

</div>

<div class="flex-child">

**Canvas OCR A**

$2+2=$ [[ 4 ]] @canvas

@ADetails(1;Flex-CanvasOCR-A)

</div>

<div class="flex-child">

**Canvas OCR B**

$3+2=$ [[ 5 ]] @canvas

@ADetails(1;Flex-CanvasOCR-B)

</div>

<div class="flex-child">

**Coordinates A**

@CoordinateSystem(`xmin=-5;xmax=5;ymin=-5;ymax=5;width=420;id=FlexCoordA`)

Drag point $A$ to $(1|2)$.

@CreatePoint(`FlexCoordA;A;1;2`,`<!--  -->`)

@ADetails(1;Flex-Coordinates-A)

</div>

<div class="flex-child">

**Coordinates B**

@CoordinateSystem(`xmin=-5;xmax=5;ymin=-5;ymax=5;width=420;id=FlexCoordB`)

Drag point $B$ to $(-2|1)$.

@CreatePoint(`FlexCoordB;B;-2;1`,`<!--  -->`)

@ADetails(1;Flex-Coordinates-B)

</div>

<div class="flex-child">

**Circle fraction A**

Mark $\dfrac{1}{3}$ on the circle.

@circleQuiz(1/3)

@ADetails(1;Flex-Circlefraction-A)

</div>

<div class="flex-child">

**Circle fraction B**

Mark $\dfrac{3}{4}$ on the circle.

@circleQuiz(3/4)

@ADetails(1;Flex-Circlefraction-B)

</div>

<div class="flex-child">

**Orthography A**

Correct the spelling mistake.

@orthography(`<!--  -->`,`The apel is green`,`The apple is green.`)

@ADetails(1;Flex-Orthography-A)

</div>

<div class="flex-child">

**Orthography B**

Correct the spelling mistake.

@orthography(`<!--  -->`,`The hous is large`,`The house is large.`)

@ADetails(1;Flex-Orthography-B)

</div>

<div class="flex-child">

**Text marker A**

Mark RED in red.

<div class="markerquiz">
@markred(RED)
@TextmarkerQuiz
</div>

@ADetails(1;Flex-Textmarker-A)

</div>

<div class="flex-child">

**Text marker B**

Mark BLUE in blue.

<div class="markerquiz">
@markblue(BLUE)
@TextmarkerQuiz
</div>

@ADetails(1;Flex-Textmarker-B)

</div>

<div class='flex-child'>

**DGS area A**

Construct the triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsAreaA`)

@DGS(`FlexDgsAreaA;tools=[200;510;920]`)

@AreaQuiz(`FlexDgsAreaA;3;6;0.05`,`<!-- -->`)

@ADetails(1;Flex-DGS-Area-A)

</div>

<div class='flex-child'>

**DGS area B**

Construct the triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsAreaB`)

@DGS(`FlexDgsAreaB;tools=[200;510;920]`)

@FlaecheQuiz(`FlexDgsAreaB;3;6;0.05`,`<!-- -->`)

@ADetails(1;Flex-DGS-Area-B)

</div>

<div class='flex-child'>

**DGS perimeter A**

Construct the triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsPerimeterA`)

@DGS(`FlexDgsPerimeterA;tools=[200;510;920]`)

@PerimeterQuiz(`FlexDgsPerimeterA;3;12;0.05`,`<!-- -->`)

@ADetails(1;Flex-DGS-Perimeter-A)

</div>

<div class='flex-child'>

**DGS perimeter B**

Construct the triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsPerimeterB`)

@DGS(`FlexDgsPerimeterB;tools=[200;510;920]`)

@UmfangQuiz(`FlexDgsPerimeterB;3;12;0.05`,`<!-- -->`)

@ADetails(1;Flex-DGS-Perimeter-B)

</div>

<div class='flex-child'>

**DGS construction A**

Construct the counterclockwise triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsConstructionA`)

@DGS(`FlexDgsConstructionA;tools=[200;510;920]`)

@ConstructionQuiz(`FlexDgsConstructionA;3;fixed;Side4,Angle90,Side3;lengthTolerance=0.05;angleTolerance=1`,`<!-- -->`)

@ADetails(1;Flex-DGS-Construction-A)

</div>

<div class='flex-child'>

**DGS construction B**

Construct the counterclockwise triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsConstructionB`)

@DGS(`FlexDgsConstructionB;tools=[200;510;920]`)

@KonstruktionQuiz(`FlexDgsConstructionB;3;fest;S4,W90,S3;streckentoleranz=0.05;winkeltoleranz=1`,`<!-- -->`)

@ADetails(1;Flex-DGS-Construction-B)

</div>

<div class='flex-child'>

**Combined DGS A**

Construct the counterclockwise triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsCombinedA`)

@DGS(`FlexDgsCombinedA;tools=[200;510;920]`)

@CoordinateQuiz(`FlexDgsCombinedA;3;Construction(fixed;Side4,Angle90,Side3;lengthTolerance=0.05;angleTolerance=1);Area(6;0.05);Perimeter(12;0.05)`,`<!-- -->`)

@ADetails(1;Flex-DGS-Combined-A)

</div>

<div class='flex-child'>

**Combined DGS B**

Construct the counterclockwise triangle $(0|0)$, $(4|0)$, $(4|3)$.

@CoordinateSystem(`xmin=-1;xmax=6;ymin=-1;ymax=5;width=420;id=FlexDgsCombinedB`)

@DGS(`FlexDgsCombinedB;tools=[200;510;920]`)

@GeometrieQuiz(`FlexDgsCombinedB;3;Konstruktion(fest;S4,W90,S3;streckentoleranz=0.05;winkeltoleranz=1);Flaeche(6;0.05);Umfang(12;0.05)`,`<!-- -->`)

@ADetails(1;Flex-DGS-Combined-B)

</div>

</section>

## Test slide

The slides below let you test the plugin locally using `./dist/index.js`.

@Exam(.5)


## Submit

@Abgabe

@Auswertung(F12;Tab;Time;Send)
