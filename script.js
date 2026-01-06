const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 500;

let drawing = false;
let startX, startY;
let currentColor = "#000000";
let brushSize = 5;
let currentShape = "free";

// Undo / Redo
let history = [];
let historyStep = -1;

// ===== Mouse & Touch Events =====
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mouseup", endDraw);
canvas.addEventListener("mousemove", draw);

canvas.addEventListener("touchstart", (e) => startDraw(e.touches[0]));
canvas.addEventListener("touchend", endDraw);
canvas.addEventListener("touchmove", (e) => draw(e.touches[0]));

// ===== Tool Events =====
document.getElementById("colorPicker").addEventListener("change", (e) => {
    currentColor = e.target.value;
});

document.getElementById("brushSize").addEventListener("change", (e) => {
    brushSize = e.target.value;
});

document.getElementById("shapeSelector").addEventListener("change", (e) => {
    currentShape = e.target.value;
});

document.getElementById("bgUpload").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    img.src = URL.createObjectURL(file);
});

// ===== Functions =====
function startDraw(e) {
    drawing = true;
    startX = e.offsetX;
    startY = e.offsetY;
    saveHistory();
}

function endDraw(e) {
    if (!drawing) return;
    drawing = false;
    if (currentShape !== "free") drawShape(e);
}

function draw(e) {
    if (!drawing) return;
    if (currentShape === "free") {
        ctx.fillStyle = currentColor;
        ctx.beginPath();
        ctx.arc(e.offsetX, e.offsetY, brushSize, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawShape(e) {
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    if (currentShape === "line") {
        ctx.moveTo(startX, startY);
        ctx.lineTo(e.offsetX, e.offsetY);
    } else if (currentShape === "rectangle") {
        ctx.rect(startX, startY, e.offsetX - startX, e.offsetY - startY);
    } else if (currentShape === "circle") {
        const radius = Math.sqrt(Math.pow(e.offsetX - startX, 2) + Math.pow(e.offsetY - startY, 2));
        ctx.arc(startX, startY, radius, 0, Math.PI * 2);
    }
    ctx.stroke();
}

// ===== Tools =====
function useEraser() {
    currentColor = "#ffffff";
}

function clearCanvas() {
    saveHistory();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function downloadImage() {
    const link = document.createElement("a");
    link.download = "sketch.png";
    link.href = canvas.toDataURL();
    link.click();
}

function toggleTheme() {
    document.querySelector(".container").classList.toggle("light");
}

// ===== Undo / Redo =====
function saveHistory() {
    if (historyStep < history.length - 1) history = history.slice(0, historyStep + 1);
    history.push(canvas.toDataURL());
    historyStep++;
}

function undo() {
    if (historyStep <= 0) return;
    historyStep--;
    let img = new Image();
    img.src = history[historyStep];
    img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

function redo() {
    if (historyStep >= history.length - 1) return;
    historyStep++;
    let img = new Image();
    img.src = history[historyStep];
    img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

