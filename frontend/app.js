const list = document.getElementById("exercises");

async function loadExercises() {
  try {
    const response = await fetch("/api/exercises");
    const exercises = await response.json();
    exercises.forEach(renderExercise);
  } catch (error) {
    list.innerHTML = '<li class="error">Could not load exercises.</li>';
  }
}

function renderExercise(exercise) {
  const item = document.createElement("li");
  item.className = "card";
  item.innerHTML = `
    <p class="text"></p>
    <div class="actions">
      <button class="listen">▶ Listen</button>
      <button class="record">● Record</button>
      <audio controls hidden></audio>
    </div>
  `;
  item.querySelector(".text").textContent = exercise.text;

  item.querySelector(".listen").addEventListener("click", () => {
    const utterance = new SpeechSynthesisUtterance(exercise.text);
    utterance.lang = "en-US";
    speechSynthesis.speak(utterance);
  });

  setupRecorder(item.querySelector(".record"), item.querySelector("audio"));
  list.appendChild(item);
}

function setupRecorder(button, audio) {
  let recorder = null;
  let chunks = [];

  button.addEventListener("click", async () => {
    if (recorder && recorder.state === "recording") {
      recorder.stop();
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recorder = new MediaRecorder(stream);
    chunks = [];

    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: recorder.mimeType });
      audio.src = URL.createObjectURL(blob);
      audio.hidden = false;
      stream.getTracks().forEach((track) => track.stop());
      button.textContent = "● Record";
    };

    recorder.start();
    button.textContent = "■ Stop";
  });
}

loadExercises();