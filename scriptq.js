document.querySelectorAll(".quiz-card").forEach(card => {
    card.addEventListener("click", function () {
        const quizType = this.dataset.quiz;

        document.getElementById("quiz-menu").style.display = "none";
        document.getElementById("quiz-area").style.display = "block";

        startQuiz(quizType);
    });
});

// ---------- DATA QUIZ ----------
const quizzes = {
  multigraf: [
    {
      q: "Apakah multigraf boleh memiliki sisi paralel?",
      type: "yn",
      correct: "ya"
    },
    {
      q: "Apakah multigraf boleh memiliki loop (sisi yang kembali ke simpul yang sama)?",
      type: "yn",
      correct: "ya"
    },
    {
      q: "Berapa jumlah maksimum sisi paralel antara dua simpul pada multigraf?",
      type: "mc",
      options: ["Tidak boleh sama sekali", "Maksimal dua", "Tidak terbatas"],
      correct: 2
    },
    {
      q: "Graf dengan dua simpul yang dihubungkan oleh tiga sisi termasuk jenis graf apa?",
      type: "mc",
      options: ["Graf sederhana", "Multigraf", "Graf lengkap"],
      correct: 1
    },
    {
      q: "Apakah graf sederhana termasuk multigraf?",
      type: "yn",
      correct: "tidak"
    }
  ],

  path: [
    {
      q: "Apakah path boleh mengulang vertex?",
      type: "yn",
      correct: "tidak"
    },
    {
      q: "Path yang tidak mengulang edge tetapi boleh mengulang vertex disebut?",
      type: "mc",
      options: ["Walk", "Trail", "Cycle"],
      correct: 1
    },
    {
      q: "Path yang tidak mengulang vertex dan edge disebut?",
      type: "mc",
      options: ["Walk", "Trail", "Simple Path"],
      correct: 2
    },
    {
      q: "Apakah cycle merupakan path yang kembali ke titik awal?",
      type: "yn",
      correct: "ya"
    },
    {
      q: "Jenis path yang paling bebas (boleh ulang vertex dan edge) adalah?",
      type: "mc",
      options: ["Simple Path", "Trail", "Walk"],
      correct: 2
    }
  ],

  connectivity: [
    {
      q: "Apakah graf terhubung berarti setiap pasangan simpul memiliki path?",
      type: "yn",
      correct: "ya"
    },
    {
      q: "Graf berarah disebut terhubung kuat jika?",
      type: "mc",
      options: [
        "Ada path dari u ke v saja",
        "Ada path dari u ke v dan v ke u",
        "Semua edge dua arah"
      ],
      correct: 1
    },
    {
      q: "Graf berarah yang jika arah panah diabaikan menjadi terhubung disebut?",
      type: "mc",
      options: [
        "Strongly Connected",
        "Disconnected",
        "Weakly Connected"
      ],
      correct: 2
    },
    {
      q: "Apakah graf tak berarah yang memiliki simpul terisolasi disebut terhubung?",
      type: "yn",
      correct: "tidak"
    },
    {
      q: "Konektivitas graf menunjukkan?",
      type: "mc",
      options: [
        "Jumlah simpul",
        "Derajat setiap simpul",
        "Tingkat keterhubungan antar simpul"
      ],
      correct: 2
    }
  ]
};


let currentQuiz = [];
let index = 0;
let score = 0;
let answered = false;

// ---------- MULAI QUIZ ----------
function startQuiz(type) {
    currentQuiz = quizzes[type];
    index = 0;
    score = 0;

    document.getElementById("quiz-title").textContent =
        "Quiz: " + type.charAt(0).toUpperCase() + type.slice(1);

    loadQuestion();
}

// ---------- TAMPILKAN SOAL ----------
function loadQuestion() {
    answered = false;

    const q = currentQuiz[index];

    const questionDiv = document.getElementById("quiz-question");
    const optionsDiv = document.getElementById("quiz-options");
    const nextBtn = document.getElementById("next-btn");

    // Reset
    questionDiv.style.opacity = "0";
    optionsDiv.style.opacity = "0";
    nextBtn.disabled = true;

    setTimeout(() => {
        questionDiv.textContent = q.q;
        optionsDiv.innerHTML = "";

        // Progress bar
        document.getElementById("quiz-title").textContent +=
            ` (Soal ${index + 1} dari ${currentQuiz.length})`;

        // Opsi YA/TIDAK
        if (q.type === "yn") {
            optionsDiv.innerHTML = `
                <button class="opt" data-value="ya">Ya</button>
                <button class="opt" data-value="tidak">Tidak</button>
            `;
        }

        // Pilihan ganda
        if (q.type === "mc") {
            q.options.forEach((opt, i) => {
                optionsDiv.innerHTML += `
                    <button class="opt" data-index="${i}">${opt}</button>
                `;
            });
        }

        // Fade-in animation
        questionDiv.style.opacity = "1";
        optionsDiv.style.opacity = "1";

        // Interaksi tombol
        document.querySelectorAll(".opt").forEach(btn => {
            btn.addEventListener("click", () => handleAnswer(btn, q));
        });

    }, 200);
}

// ---------- JAWABAN ----------
function handleAnswer(btn, q) {
    if (answered) return;
    answered = true;

    const nextBtn = document.getElementById("next-btn");
    nextBtn.disabled = false;

    // CEK YA/TIDAK
    if (q.type === "yn") {
        const userAnswer = btn.dataset.value.toLowerCase();
        if (userAnswer === q.correct.toLowerCase()) {
            score++;
            btn.style.backgroundColor = "#4ade80"; // hijau
        } else {
            btn.style.backgroundColor = "#f87171"; // merah
        }
    }

    // CEK PILIHAN GANDA
    if (q.type === "mc") {
        const chosen = parseInt(btn.dataset.index);
        if (chosen === q.correct) {
            score++;
            btn.style.backgroundColor = "#4ade80";
        } else {
            btn.style.backgroundColor = "#f87171";
        }

        // Tandai pilihan yang benar
        document.querySelectorAll(".opt")[q.correct].style.backgroundColor = "#4ade80";
    }

    // Disable semua tombol supaya tidak bisa klik lagi
    document.querySelectorAll(".opt").forEach(b => (b.disabled = true));
}

// ---------- NEXT BUTTON ----------
document.getElementById("next-btn").addEventListener("click", () => {
    if (index < currentQuiz.length - 1) {
        index++;
        loadQuestion();
    } else {
        showResults();
    }
});

// ---------- HASIL AKHIR ----------
function showResults() {
    const quizArea = document.getElementById("quiz-area");

    quizArea.innerHTML = `
        <h2>🎉 Hasil Quiz</h2>
        <p><strong>Skor Akhir:</strong> ${score} dari ${currentQuiz.length}</p>
        <p>Nilai: <strong>${Math.round((score / currentQuiz.length) * 100)}</strong></p>
        <button onclick="location.reload()">Kembali ke Menu</button>
    `;
}
