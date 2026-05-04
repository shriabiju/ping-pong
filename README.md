# 🏓 Dynamic Ping Pong

A fully playable, two-player Ping Pong game built with vanilla HTML, CSS, and JavaScript. No libraries, no frameworks — just clean, well-structured code.

<img width="1908" height="908" alt="image" src="https://github.com/user-attachments/assets/1529713c-4425-42fd-843f-4e23c96173cd" />
</br>
<img width="1906" height="910" alt="image" src="https://github.com/user-attachments/assets/e8758a78-7ce9-49dc-9a17-aa26ef0ec02f" />
<br/>
<img width="1911" height="906" alt="image" src="https://github.com/user-attachments/assets/4f010384-ee87-4346-8c4e-69584472ad21" />
<br/>




## 🎮 Features

- **Two-player local multiplayer** — play against a friend on the same keyboard
- **Three difficulty levels** — Easy, Medium, Hard (affects ball speed & acceleration)
- **Physics-based ball response** — angle changes depending on where the ball hits the paddle
- **Particle effects** — burst animations on hits and wall bounces
- **Ball trail** — adds visual flair and motion feedback
- **Score tracking** — first to 7 points wins
- **Glowing retro aesthetic** — dark arcade feel with scanline overlay
- **Fully responsive canvas** — adapts to any screen size
- **No dependencies** — pure vanilla JS, zero npm required

## 🕹️ Controls

| Action       | Player 1 | Player 2   |
|-------------|----------|------------|
| Move Up     | `W`      | `↑`        |
| Move Down   | `S`      | `↓`        |
| Start/Pause | `Space`  | `Space`    |

## 🚀 Getting Started

### Run locally

```bash
git clone https://github.com/YOUR_USERNAME/dynamic-ping-pong.git
cd dynamic-ping-pong
```

Then just open `index.html` in your browser — no build step needed.

> **Tip:** Use a local server for best results (avoids browser security restrictions on `file://`):
> ```bash
> # Python 3
> python -m http.server 8080
> # Node.js (npx)
> npx serve .
> ```
> Then visit `http://localhost:8080`

### Deploy to GitHub Pages

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, `/ (root)` folder
4. Your game will be live at `https://YOUR_USERNAME.github.io/dynamic-ping-pong`

## 📁 Project Structure

```
dynamic-ping-pong/
├── index.html   # Game markup & layout
├── style.css    # All styles (CSS variables, responsive, retro aesthetic)
├── game.js      # Game logic, physics, canvas rendering
└── README.md    # This file
```

## 🛠️ How It Works

- **Canvas rendering** — the game uses a logical resolution (900×506) that scales to the actual canvas size, keeping physics consistent at any window size.
- **Coordinate system** — paddle Y positions are stored as 0–1 fractions of screen height, making scaling trivial.
- **Ball physics** — speed increases slightly on each paddle hit. Hit angle is computed from the relative position on the paddle, giving players control over direction.
- **Particle system** — lightweight array of particle objects, each with position, velocity, and a `life` value that fades and shrinks them over time.

## 🎮 Live Demo

[![Play Live](https://img.shields.io/badge/▶%20PLAY%20LIVE-00e5c0?style=for-the-badge&logoColor=000000)](https://ping-pong-mauve.vercel.app)

## 📜 License

MIT — free to use, modify, and distribute.
