// select DOM elements using HTML class and ID selectors

const timerDisplay = document.querySelector('.timer-display');
const minutesInput = document.querySelector('#minutes');

const startButton = document.querySelector('#start-button');
const pauseButton = document.querySelector('#pause-button');
const resetButton = document.querySelector('#reset-button');

const timerMessage = document.querySelector('#timer-message');


// variables to track timer state

let countdown = null;
let remainingTime = 0;
let endTime = null;
let isRunning = false;


// update the timer display

function updateDisplay() {

    let minutes = Math.floor(remainingTime / 60);

    let seconds = remainingTime % 60;

    timerDisplay.textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

}


// save timer state to localStorage

function saveTimer() {

    localStorage.setItem('countdownTimer', JSON.stringify({
        remainingTime: remainingTime,
        endTime: endTime,
        isRunning: isRunning
    }));

}


//countdown function

function runCountdown() {

    clearInterval(countdown);

    countdown = setInterval(function() {

        remainingTime = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

        updateDisplay();

        if (remainingTime <= 0) {

            clearInterval(countdown);
            countdown = null;

            isRunning = false;
            endTime = null;

            timerMessage.textContent = 'Time is up!';

            saveTimer();

        }

    }, 250);

}


// start timer

function startTimer() {

    if (isRunning) {
        return;
    }

    if (remainingTime <= 0) {

        let minutes = Number(minutesInput.value);

        if (!Number.isFinite(minutes) || minutes <= 0 || !Number.isInteger(minutes)) {
            timerMessage.textContent = 'Please enter a valid number of minutes.';
            return;
        }

        remainingTime = minutes * 60;

    }

    endTime = Date.now() + remainingTime * 1000;

    isRunning = true;

    timerMessage.textContent = '';

    saveTimer();

    runCountdown();

}


// pause timer

function pauseTimer() {

    if (!isRunning) {
        return;
    }

    remainingTime = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

    clearInterval(countdown);
    countdown = null;

    isRunning = false;
    endTime = null;

    updateDisplay();

    saveTimer();

}


// reset timer

function resetTimer() {

    clearInterval(countdown);
    countdown = null;

    remainingTime = 0;
    endTime = null;
    isRunning = false;

    updateDisplay();

    timerMessage.textContent = '';
    minutesInput.value = '';

    localStorage.removeItem('countdownTimer');

}


// RESTORE TIMER AFTER REFRESH

function restoreTimer() {

    const savedTimer = localStorage.getItem('countdownTimer');

    if (!savedTimer) {
        updateDisplay();
        return;
    }

    const timerData = JSON.parse(savedTimer);

    remainingTime = timerData.remainingTime;
    endTime = timerData.endTime;
    isRunning = timerData.isRunning;

    if (isRunning && endTime) {

        remainingTime = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));

        if (remainingTime > 0) {

            updateDisplay();
            runCountdown();

        } else {

            remainingTime = 0;
            endTime = null;
            isRunning = false;

            updateDisplay();

            timerMessage.textContent = 'Time is up!';

            saveTimer();

        }

    } else {

        updateDisplay();

    }

}


// event listeners

startButton.addEventListener('click', startTimer);

pauseButton.addEventListener('click', pauseTimer);

resetButton.addEventListener('click', resetTimer);

minutesInput.addEventListener('keydown', function(event) {

    if (event.key === 'Enter') {
        startTimer();
    }

});


// run when page loads

restoreTimer();


