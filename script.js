const API_KEY = "Enter your API code here please";


let currentMode = "eli5";

const textarea =
    document.getElementById("userInput");

const fileInput =
    document.getElementById("fileInput");

const generateBtn =
    document.getElementById("generateBtn");

const loading =
    document.getElementById("loading");

const welcomeScreen =
    document.getElementById("welcomeScreen");

const enterBtn =
    document.getElementById("enterBtn");


enterBtn.addEventListener(
    "click",
    () => {

        welcomeScreen
            .classList
            .add("welcome-hide");
    }
);


const modes =
    document.querySelectorAll(".mode");

modes.forEach(mode => {

    mode.addEventListener(
        "click",
        () => {

            modes.forEach(btn => {

                btn.classList.remove(
                    "active"
                );

            });

            mode.classList.add(
                "active"
            );

            currentMode =
                mode.dataset.mode;

            console.log(
                "Current Mode:",
                currentMode
            );
        }
    );
});

textarea.addEventListener(
    "input",
    () => {

        textarea.style.height =
            "auto";

        textarea.style.height =
            textarea.scrollHeight +
            "px";
    }
);


textarea.addEventListener(
    "keydown",
    e => {

        if (
            e.key === "Enter" &&
            !e.shiftKey
        ) {

            e.preventDefault();

            generateResponse();
        }
    }
);

fileInput.addEventListener(
    "change",
    loadFile
);

function loadFile(event) {

    const file =
        event.target.files[0];

    if (!file) {

        return;
    }

    const reader =
        new FileReader();

    reader.onload =
        function (e) {

            textarea.value =
                e.target.result;

            textarea.style.height =
                "auto";

            textarea.style.height =
                textarea.scrollHeight +
                "px";
        };

    reader.readAsText(file);
}

/* -----------------------------
   CHAT HELPERS
----------------------------- */

function addMessage(
    text,
    type
) {

    const chat =
        document.getElementById(
            "chatMessages"
        );

    const message =
        document.createElement(
            "div"
        );

    message.classList.add(
        "message",
        type
    );

    if (
        type === "bot"
    ) {

        message.innerHTML =
            marked.parse(text);

    } else {

        message.textContent =
            text;
    }

    chat.appendChild(
        message
    );

    chat.scrollTop =
        chat.scrollHeight;

    return message;
}

/* -----------------------------
   BUTTON CLICK
----------------------------- */

generateBtn.addEventListener(
    "click",
    generateResponse
);

/* -----------------------------
   MAIN FUNCTION
----------------------------- */

async function generateResponse() {

    const input =
        textarea.value
            .trim();

    if (
        input === ""
    ) {

        addMessage(
            "Please enter something.",
            "bot"
        );

        return;
    }

    addMessage(
        input,
        "user"
    );

    textarea.value = "";

    textarea.style.height =
        "60px";

    let prompt = "";

    if (
        currentMode === "eli5"
    ) {

        prompt = `
Explain the following concept as if teaching a 5-year-old child.

Requirements:
- Use simple language
- Keep it short and concise but make it easily understandable
- Use markdown formatting and bullet points
- Maximum 300 words

Concept:
${input}
`;
    }

    else if (
        currentMode === "timetable"
    ) {

        prompt = `
Create a study timetable based on the following information.

Requirements:
- Use markdown formatting
- Create a daily schedule
- Keep the timetable and response as short as possible.
- Include study breaks as well as general daily routine like sleep and meal times.
- Be realistic and easy to follow but also efficient.

Information:
${input}
`;
    }

    else if (
        currentMode === "quiz"
    ) {

        prompt = `
Generate 5-20 quiz questions from the content given as maybe required.

Requirements:
- Number the questions
- Do not provide answers but provide hints for the tougher questions at the very end
- Keep the questions short and donot elaborate on every single detail
- Give diverse questions, dont repeat the same type of questions.
- Use markdown formatting

Content:
${input}
`;
    }

    else if (
        currentMode === "summary"
    ) {

        prompt = `
Summarize the following content.

Requirements:
- Use markdown formatting
- Keep it concise but also detailed enough
- Use bullet points
- Highlight key ideas
- Maximum of 20 points
- Maximum 300 words

Content:
${input}
`;
    }

    else if (
        currentMode === "translate"
    ) {

        prompt = `
Translate the following text into English.

Requirements:
- Preserve the meaning
- Use natural language
- Use markdown formatting

Text:
${input}
`;
    }

    loading.classList.remove(
        "hidden"
    );

    const thinkingBubble =
        addMessage(
            "Generating response chaotically...",
            "bot"
        );

    try {

        const response =
            await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${API_KEY}`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        contents: [
                            {
                                parts: [
                                    {
                                        text:
                                            prompt
                                    }
                                ]
                            }
                        ]

                    })
                }
            );

        const data =
            await response.json();

        console.log(
            data
        );

        loading.classList.add(
            "hidden"
        );

        thinkingBubble.remove();

        if (
            data.error
        ) {

            addMessage(
                "Error: " +
                data.error.message,
                "bot"
            );

            return;
        }

        const result =
            data.candidates[0]
                .content.parts[0]
                .text;

        addMessage(
            result,
            "bot"
        );
    }

    catch (error) {

        console.error(
            error
        );

        loading.classList.add(
            "hidden"
        );

        thinkingBubble.remove();

        addMessage(
            "Something went wrong, cant connect to gemini...",
            "bot"
        );
    }
}