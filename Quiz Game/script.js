let questions = [
    {
        id: 1,
        text: "Which planet is known as the Red Planet?",
        type: "single", // "single" or "multiple"
        choices: [
            { id: "a", text: "Earth", correct: false },
            { id: "b", text: "Mars", correct: true },
            { id: "c", text: "Jupiter", correct: false },
            { id: "d", text: "Venus", correct: false }
        ],
        explanation: "Mars is often called the Red Planet because of its reddish appearance caused by iron oxide on its surface."
    },
    {
        id: 2,
        text: "Which of the following are programming languages?",
        type: "multiple",
        choices: [
            { id: "a", text: "HTML", correct: false },
            { id: "b", text: "Python", correct: true },
            { id: "c", text: "CSS", correct: false },
            { id: "d", text: "JavaScript", correct: true }
        ],
        explanation: "Python and JavaScript are programming languages; HTML and CSS are markup/style languages."
    },
    {
        id: 3,
        text: "What is the capital of France?",
        type: "single",
        choices: [
            { id: "a", text: "Berlin", correct: false },
            { id: "b", text: "Madrid", correct: false },
            { id: "c", text: "Paris", correct: true },
            { id: "d", text: "Rome", correct: false }
        ],
        explanation: "Paris is the capital and largest city of France."
    },
    {
        id: 4,
        text: "Select the prime numbers.",
        type: "multiple",
        choices: [
            { id: "a", text: "2", correct: true },
            { id: "b", text: "4", correct: false },
            { id: "c", text: "7", correct: true },
            { id: "d", text: "9", correct: false }
        ],
        explanation: "2 and 7 are prime numbers; 4 and 9 are composite."
    },
    {
        id: 5,
        text: "Which HTML element is used for the largest heading?",
        type: "single",
        choices: [
            { id: "a", text: "<heading>", correct: false },
            { id: "b", text: "<h6>", correct: false },
            { id: "c", text: "<h1>", correct: true },
            { id: "d", text: "<head>", correct: false }
        ],
        explanation: "<h1> defines the most important heading (largest) in HTML."
    }
];
// Basic DOM renderer for questions[]
// Expects an element with id="quiz" in index.html (will create one if missing)
function showStartScreen() {
    let screen = document.getElementById('start-screen');
    if (!screen) {
        screen = document.createElement('div');
        screen.id = 'start-screen';
        document.body.appendChild(screen);
    }
}
let currentIndex = 0;
function showQuizScreen() {
    let screen = document.getElementById('quiz-screen');
    if (!screen) {
        screen = document.createElement('div');
        screen.id = 'quiz-screen';
        document.body.appendChild(screen);
    }
    screen.style.display = 'block';

    const startScreen = document.getElementById('start-screen');
    if (startScreen) startScreen.style.display = 'none';

    renderQuestion(currentIndex);
}

function setupStartButton(buttonId = 'start-btn') {
    const btn = document.getElementById(buttonId);
    if (!btn) return;
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        showQuizScreen();
        btn.style.display = 'none';
    });
}

document.addEventListener('DOMContentLoaded', () => setupStartButton());

function ensureContainer() {
    let container = document.getElementById('quiz-screen');
    if (!container) {
        container = document.getElementById('quiz-screen');
        container.id = 'quiz';
        document.body.appendChild(container);
    }
    return container;
}

function createChoiceInput(qId, choice, type, name) {
    const wrapper = document.createElement('div');
    wrapper.className = 'choice';

    const input = document.createElement('input');
    input.type = type; // "radio" or "checkbox"
    input.name = name;
    input.id = `q${qId}_choice_${choice.id}`;
    input.value = choice.id;

    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.textContent = choice.text;

    wrapper.appendChild(input);
    wrapper.appendChild(label);
    return wrapper;
}

function renderQuestion(index) {
    const container = ensureContainer();
    container.innerHTML = '';

    if (index < 0 || index >= questions.length) {
        container.textContent = 'No question found.';
        return;
    }

    const q = questions[index];

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = `Question ${index + 1} of ${questions.length}`;
    container.appendChild(meta);

    const questionText = document.createElement('h2');
    questionText.textContent = q.text;
    container.appendChild(questionText);

    const form = document.createElement('form');
    form.id = `form_q_${q.id}`;

    const choiceType = q.type === 'multiple' ? 'checkbox' : 'radio';
    const inputName = `q_${q.id}_input`;

    q.choices.forEach(choice => {
        form.appendChild(createChoiceInput(q.id, choice, choiceType, inputName));
    });

    container.appendChild(form);

    const controls = document.createElement('div');
    controls.className = 'controls';

    const checkBtn = document.createElement('button');
    checkBtn.type = 'button';
    checkBtn.className = 'btn';
    checkBtn.textContent = 'Check Answer';
    checkBtn.addEventListener('click', () => checkAnswer(q, form));
    controls.appendChild(checkBtn);

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn-small';
    prevBtn.textContent = 'Previous';
    prevBtn.disabled = index === 0;
    prevBtn.addEventListener('click', () => {
        currentIndex = Math.max(0, currentIndex - 1);
        renderQuestion(currentIndex);
    });
    controls.appendChild(prevBtn);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn-small';
    nextBtn.textContent = index === questions.length - 1 ? 'Finish' : 'Next';
    nextBtn.addEventListener('click', () => {
        currentIndex = Math.min(questions.length - 1, currentIndex + 1);
        renderQuestion(currentIndex);
    });
    controls.appendChild(nextBtn);

    container.appendChild(controls);

    const feedback = document.createElement('div');
    feedback.id = 'feedback';
    container.appendChild(feedback);
}

let userAnswers = {};

// keep track of selections as the user answers questions
document.addEventListener('change', (e) => {
    const input = e.target;
    if (!input || input.tagName !== 'INPUT') return;
    const m = input.name && input.name.match(/^q_(\d+)_input$/);
    if (!m) return;
    const qId = Number(m[1]);
    const form = input.closest('form');
    if (!form) return;
    const selected = Array.from(form.querySelectorAll('input'))
        .filter(i => i.checked)
        .map(i => i.value);
    userAnswers[qId] = selected;
});

function showResultScreen() {
    const quizScreen = document.getElementById('quiz-screen');
    if (quizScreen) quizScreen.style.display = 'none';

    let result = document.getElementById('result-screen');
    if (!result) {
        result = document.createElement('div');
        result.id = 'result-screen';
        document.body.appendChild(result);
    }
    result.innerHTML = '';

    const total = questions.length;
    let score = 0;

    const title = document.createElement('h2');
    title.textContent = 'Quiz Results';
    title.className = 'heading-h1';
    result.appendChild(title);

    const scoreP = document.createElement('p');
    scoreP.className = 'final-score';
    result.appendChild(scoreP);

    const list = document.createElement('div');
    list.className = 'results-list';

    questions.forEach(q => {
        const item = document.createElement('div');
        item.className = 'result-item';

        const qTitle = document.createElement('h3');
        qTitle.textContent = q.text;
        qTitle.className = 'question-title';
        item.appendChild(qTitle);

        const selected = userAnswers[q.id] || [];
        const userText = selected.length
            ? selected.map(id => (q.choices.find(c => c.id === id) || { text: id }).text).join(', ')
            : 'No answer';

        const userP = document.createElement('p');
        userP.textContent = 'Your answer: ' + userText;
        item.appendChild(userP);

        const correctChoices = q.choices.filter(c => c.correct);
        const correctText = correctChoices.map(c => c.text).join(', ');
        const correctP = document.createElement('p');
        correctP.textContent = 'Correct answer: ' + correctText;
        item.appendChild(correctP);

        let correct = false;
        if (q.type === 'single') {
            correct = selected.length === 1 && !!q.choices.find(c => c.id === selected[0] && c.correct);
        } else {
            const correctIds = correctChoices.map(c => c.id).sort();
            const selSorted = selected.slice().sort();
            correct = correctIds.length === selSorted.length && correctIds.every((v, i) => v === selSorted[i]);
        }

        const resP = document.createElement('p');
        resP.textContent = correct ? 'Correct' : 'Incorrect';
        resP.style.color = correct ? 'green' : 'red';
        item.appendChild(resP);

        const expl = document.createElement('p');
        expl.textContent = q.explanation;
        item.appendChild(expl);

        if (correct) score++;

        list.appendChild(item);
    });

    scoreP.textContent = `Score: ${score} / ${total}`;
    result.appendChild(list);

    const controls = document.createElement('div');
    controls.className = 'result-controls';

    const restartBtn = document.createElement('button');
    restartBtn.type = 'button';
    restartBtn.textContent = 'Restart Quiz';
    restartBtn.className = 'btn';
    restartBtn.addEventListener('click', () => {
        userAnswers = {};
        currentIndex = 0;
        result.style.display = 'none';
        showStartScreen();
        renderQuestion(currentIndex);
    });
    controls.appendChild(restartBtn);

    result.appendChild(controls);
    result.style.display = 'block';
}

// intercept clicks on "Finish" (capture phase) so we can show the results page
document.addEventListener('click', (e) => {
    const btn = e.target;
    if (!btn || btn.tagName !== 'BUTTON') return;
    if (btn.textContent && btn.textContent.trim() === 'Finish') {
        e.stopImmediatePropagation();
        e.preventDefault();
        showResultScreen();
    }
}, true);
function checkAnswer(q, form) {
    const feedback = document.getElementById('feedback');
    feedback.innerHTML = '';

    const inputs = Array.from(form.querySelectorAll('input'));
    const selected = inputs.filter(i => i.checked).map(i => i.value);

    if (selected.length === 0) {
        feedback.textContent = 'Please select at least one answer.';
        return;
    }

    if (q.type === 'single') {
        const chosenId = selected[0];
        const chosen = q.choices.find(c => c.id === chosenId);
        const correct = chosen && chosen.correct;
        feedback.textContent = correct ? 'Correct! ' + q.explanation : 'Incorrect. ' + q.explanation;
    } else {
        const correctIds = q.choices.filter(c => c.correct).map(c => c.id).sort();
        const selectedSorted = selected.slice().sort();
        const allMatch = correctIds.length === selectedSorted.length &&
                         correctIds.every((v, i) => v === selectedSorted[i]);
        feedback.textContent = allMatch ? 'Correct! ' + q.explanation : 'Incorrect. ' + q.explanation;
    }

    // Optional: visually mark correct / incorrect choices
    inputs.forEach(i => {
        const choice = q.choices.find(c => c.id === i.value);
        if (choice && choice.correct) {
            i.parentElement.style.background = '#d4f7d4'; // light green
        } else if (i.checked && !choice.correct) {
            i.parentElement.style.background = '#f7d4d4'; // light red
        } else {
            i.parentElement.style.background = 'transparent';
        }
    });
}

// initialize
document.addEventListener('DOMContentLoaded', () => renderQuestion(currentIndex));