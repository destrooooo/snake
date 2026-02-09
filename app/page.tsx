"use client";
import { useRef, useEffect } from "react";

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const directionRef = useRef("LEFT");
  const box = 20;

  const snakeRef = useRef([{ x: 10 * box, y: 10 * box }]);
  const foodRef = useRef({ x: 0, y: 0 });
  const scoreRef = useRef(0);
  const gameStartedRef = useRef(false);
  const starterComboRef = useRef<string[]>([]);

  function konamiStarter(g: string) {
    console.table(starterComboRef.current);
    const konamiCode = [
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "KeyG",
      "KeyA",
      "KeyM",
      "KeyE",
    ];
    starterComboRef.current.push(g);

    const i = starterComboRef.current.length - 1;

    if (starterComboRef.current[i] === konamiCode[i]) {
      console.table(starterComboRef.current);
    } else {
      starterComboRef.current = [];
      console.log("combo remis à zéro");
    }
    if (
      starterComboRef.current.length === konamiCode.length &&
      starterComboRef.current.every((key, index) => key === konamiCode[index])
    ) {
      gameStartedRef.current = true;
    }
  }

  useEffect(() => {
    console.log("détecteur initialisé");
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.startsWith("Arrow")) {
        event.preventDefault();
      }
      if (event.key === "ArrowLeft") {
        console.log(event.key);
        konamiStarter(event.key);
      }
      if (event.key === "ArrowRight") {
        console.log(event.key);
        konamiStarter(event.key);
      }
      if (event.code === "KeyG") {
        konamiStarter(event.code);
        console.log(event.code);
      }
      if (event.code === "KeyQ" || event.code === "KeyA") {
        konamiStarter("KeyA");
        console.log(event.code);
      }

      if (event.code === "Semicolon" || event.code === "KeyM") {
        konamiStarter("KeyM");
        console.log(event.code);
      }
      if (event.code === "KeyE") {
        konamiStarter(event.code);
        console.log(event.code);
      }
      if (gameStartedRef.current === true) {
        if (event.key === "ArrowUp" && directionRef.current != "DOWN") {
          directionRef.current = "UP";
        }
        if (event.key === "ArrowDown" && directionRef.current != "UP") {
          directionRef.current = "DOWN";
        }
        if (event.key === "ArrowLeft" && directionRef.current != "RIGHT") {
          directionRef.current = "LEFT";
        }
        if (event.key === "ArrowRight" && directionRef.current != "LEFT") {
          directionRef.current = "RIGHT";
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;

    foodRef.current = {
      x: Math.floor(Math.random() * 15 + 1) * box,
      y: Math.floor(Math.random() * 15 + 1) * box,
    };

    function draw() {
      context!.fillStyle = "#000";
      context!.fillRect(0, 0, 400, 400);

      if (!gameStartedRef.current) {
        // Texte d'intro
        context!.fillStyle = "#fff";
        context!.font = "15px Arial";
        context!.fillText("press", 120, 180);

        // Les touches du konami code
        const keys = ["←", "→", "←", "→", "G", "A", "M", "E"];
        const validatedCount = starterComboRef.current.length;

        for (let i = 0; i < keys.length; i++) {
          // Couleur : vert si validée, blanc sinon
          context!.fillStyle = i < validatedCount ? "green" : "white";
          context!.fillText(keys[i], 110 + i * 20, 210);
        }

        context!.fillStyle = "#fff";
        context!.fillText("to start", 135, 240);

        return;

        return;
      }

      const snake = snakeRef.current;
      const food = foodRef.current;

      for (let i = 0; i < snake.length; i++) {
        context!.fillStyle = i == 0 ? "green" : "white";
        context!.fillRect(snake[i].x, snake[i].y, box, box);
        context!.strokeStyle = "red";
        context!.strokeRect(snake[i].x, snake[i].y, box, box);
      }

      context!.fillStyle = "orange";
      context!.fillRect(food.x, food.y, box, box);

      let snakeX = snake[0].x;
      let snakeY = snake[0].y;

      if (directionRef.current == "UP") {
        snakeY -= box;
      }
      if (directionRef.current == "DOWN") {
        snakeY += box;
      }
      if (directionRef.current == "LEFT") {
        snakeX -= box;
      }
      if (directionRef.current == "RIGHT") {
        snakeX += box;
      }

      if (snakeX == food.x && snakeY == food.y) {
        scoreRef.current++;
        foodRef.current = {
          x: Math.floor(Math.random() * 15 + 1) * box,
          y: Math.floor(Math.random() * 15 + 1) * box,
        };
      } else {
        snake.pop();
      }

      const newHead = { x: snakeX, y: snakeY };

      if (
        snakeX < 0 ||
        snakeY < 0 ||
        snakeX > 19 * box ||
        snakeY > 19 * box ||
        collision(newHead, snake)
      ) {
        clearInterval(game);
      }
      snake.unshift(newHead);

      context!.fillStyle = "red";
      context!.font = "30px Arial";
      context!.fillText(scoreRef.current.toString(), 2 * box, 1.6 * box);
    }

    function collision(
      head: { x: number; y: number },
      array: { x: number; y: number }[],
    ) {
      for (let g = 0; g < array.length; g++) {
        if (head.x == array[g].x && head.y == array[g].y) {
          return true;
        }
      }
      return false;
    }

    const game = setInterval(draw, 150);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="border border-black"
      width={400}
      height={400}
    ></canvas>
  );
}
