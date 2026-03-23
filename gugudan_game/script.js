// script.js
document.addEventListener('DOMContentLoaded', () => {
    const screens = {
        start: document.getElementById('start-screen'),
        game: document.getElementById('game-screen'),
        end: document.getElementById('end-screen')
    };

    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const scoreElement = document.getElementById('score');
    const finalScoreElement = document.getElementById('final-score');
    const num1Element = document.getElementById('num1');
    const num2Element = document.getElementById('num2');
    const options = document.querySelectorAll('.option-btn');
    const feedbackElement = document.getElementById('feedback');
    const characterElement = document.getElementById('character');
    const evaluationElement = document.getElementById('evaluation');

    let score = 0;
    let currentAnswer = 0;
    let canClick = true;
    let questionsAnswers = 0;
    const TOTAL_QUESTIONS = 10;
    
    // 귀여운 동물 이모지 배열
    const characters = ['🐻', '🐰', '🐯', '🐸', '🦄', '🐳', '🐶', '🐱', '🐹', '🐼', '🦊', '🐨'];
    
    // 정답 칭찬 문구
    const praises = ['딩동댕! 🌟', '최고야! 👍', '참 잘했어요! 🌈', '우와 천재! 🎉', '완벽해! 💖'];

    function switchScreen(screenName) {
        Object.values(screens).forEach(screen => screen.classList.remove('active'));
        screens[screenName].classList.add('active');
    }

    function initGame() {
        score = 0;
        questionsAnswers = 0;
        scoreElement.textContent = score;
        switchScreen('game');
        generateQuestion();
    }

    function generateQuestion() {
        canClick = true;
        feedbackElement.classList.add('hidden');
        feedbackElement.classList.remove('correct', 'wrong');
        
        // 2단 ~ 9단 사이 랜덤 출제
        const num1 = Math.floor(Math.random() * 8) + 2;
        const num2 = Math.floor(Math.random() * 9) + 1;
        currentAnswer = num1 * num2;

        num1Element.textContent = num1;
        num2Element.textContent = num2;

        // 보기 생성 로직
        let answers = [currentAnswer];
        while (answers.length < 4) {
            // 그럴싸한 오답 생성 (1~9 사이의 값을 조금씩 틀리게)
            let wrongAnswer;
            const randType = Math.random();
            if (randType < 0.33) {
                // 단순 덧셈/뺄셈 오차
                let offset = Math.floor(Math.random() * 10) - 5;
                if (offset === 0) offset = 2;
                wrongAnswer = currentAnswer + offset;
            } else if (randType < 0.66) {
                // 배수를 살짝 틀리게
                let wrongNum2 = num2 + (Math.floor(Math.random() * 3) - 1);
                if (wrongNum2 === num2) wrongNum2 += 1;
                if (wrongNum2 < 1) wrongNum2 = 1;
                wrongAnswer = num1 * wrongNum2;
            } else {
                // 다른 구구단 결과값 매칭 (앞자리 수를 다르게)
                let wrongNum1 = num1 + (Math.floor(Math.random() * 3) - 1);
                if (wrongNum1 === num1) wrongNum1 += 1;
                if (wrongNum1 < 2) wrongNum1 = 2;
                wrongAnswer = wrongNum1 * num2;
            }

            if (wrongAnswer > 0 && !answers.includes(wrongAnswer)) {
                answers.push(wrongAnswer);
            }
        }

        // 보기 무작위로 섞기
        answers.sort(() => Math.random() - 0.5);

        options.forEach((btn, index) => {
            btn.textContent = answers[index];
            btn.dataset.value = answers[index];
            
            // 버튼 등장 애니메이션 트리거를 위한 클래스 리셋
            btn.style.animation = 'none';
            btn.offsetHeight; /* trigger reflow */
            btn.style.animation = `popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${index * 0.1}s forwards`;
            btn.style.opacity = '0'; // 애니메이션 시작 전 투명하게
        });

        // 문제마다 새로운 귀여운 캐릭터 등장
        characterElement.textContent = characters[Math.floor(Math.random() * characters.length)];
    }

    function handleOptionClick(e) {
        if (!canClick) return;
        canClick = false;

        const selectedBtn = e.target;
        const selectedAnswer = parseInt(selectedBtn.dataset.value);
        
        feedbackElement.classList.remove('hidden');

        if (selectedAnswer === currentAnswer) {
            // 정답 처리
            score += 10;
            scoreElement.textContent = score;
            
            feedbackElement.textContent = praises[Math.floor(Math.random() * praises.length)];
            feedbackElement.classList.add('correct');
            
            characterElement.style.animation = 'none';
            characterElement.offsetHeight; // reflow
            characterElement.style.animation = 'tada 1s';
            
            fireConfetti();
        } else {
            // 오답 처리
            feedbackElement.textContent = `땡! 정답은 ${currentAnswer} 😢`;
            feedbackElement.classList.add('wrong');
            
            selectedBtn.style.animation = 'shake 0.5s';
            characterElement.style.animation = 'none';
            characterElement.offsetHeight; // reflow
            characterElement.style.animation = 'wobble 0.5s';
        }

        questionsAnswers++;

        // 1.5초 후 다음 문제 또는 결과창
        setTimeout(() => {
            if (questionsAnswers >= TOTAL_QUESTIONS) {
                endGame();
            } else {
                generateQuestion();
            }
        }, 1500);
    }

    function endGame() {
        finalScoreElement.textContent = score;
        
        if (score === TOTAL_QUESTIONS * 10) {
            evaluationElement.innerHTML = "🌈 <strong>구구단 천재!</strong><br>모든 문제를 완벽하게 맞췄어요! 👑";
            fireConfetti(true);
        } else if (score >= TOTAL_QUESTIONS * 7) {
            evaluationElement.innerHTML = "👍 <strong>참 잘했어요!</strong><br>조금만 더 연습하면 마스터가 될 거예요! 🌟";
        } else {
            evaluationElement.innerHTML = "💪 <strong>포기하지 마세요!</strong><br>꾸준히 연습하면 구구단 천재가 될 수 있어요! 🌱";
        }

        switchScreen('end');
    }

    function fireConfetti(massive = false) {
        if (typeof confetti !== 'undefined') {
            if (massive) {
                var duration = 3 * 1000;
                var end = Date.now() + duration;

                (function frame() {
                    confetti({
                        particleCount: 8,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0 },
                        colors: ['#ff9ff3', '#feca57', '#ff6b6b', '#48dbfb', '#1dd1a1']
                    });
                    confetti({
                        particleCount: 8,
                        angle: 120,
                        spread: 55,
                        origin: { x: 1 },
                        colors: ['#ff9ff3', '#feca57', '#ff6b6b', '#48dbfb', '#1dd1a1']
                    });

                    if (Date.now() < end) {
                        requestAnimationFrame(frame);
                    }
                }());
            } else {
                confetti({
                    particleCount: 60,
                    spread: 80,
                    origin: { y: 0.6 },
                    colors: ['#ff9ff3', '#feca57', '#ff6b6b', '#48dbfb', '#1dd1a1'],
                    zIndex: 100
                });
            }
        }
    }

    startBtn.addEventListener('click', initGame);
    restartBtn.addEventListener('click', initGame);
    options.forEach(btn => btn.addEventListener('click', handleOptionClick));
});
