# 🧮 Calculator

**▶ Try it live:** [parshvigoyal.github.io/Calculator](https://parshvigoyal.github.io/Calculator/)

A calculator that runs in the browser, built with **HTML, CSS and JavaScript**. It started as my very first web project (just the layout in HTML and CSS) and now actually calculates, safely and with the keyboard.

---

## ✨ Features

- ➕ Add, subtract, multiply, divide, percent and ± with the correct order of operations
- 🔒 Its own small parser instead of `eval`, so typed input can't run code
- ⌨️ Full keyboard support: numbers, operators, Enter, Backspace and Esc
- 👀 A live preview of the result while you type
- 🧾 History of the last 20 results; tap one to reuse it
- ⚠️ Clear messages like "Can't divide by zero"
- 📱 Galaxy-themed design that works on phones

---

## 🛠 Tech Stack

- 🌐 HTML5
- 🎨 CSS3 (grid layout)
- ⚡ JavaScript (no libraries)

---

## 🗂 Project structure

```
index.html        the calculator page
calculator.css    styles
calculator.js     parser, evaluation, keyboard handling and history
calculator.html   redirects to index.html (old link)
```

## ▶️ Run it locally

Download or clone the repo and open `index.html` in your browser.

---

## 📚 What I learned

- 🏗 Structuring a page with HTML and laying out a keypad with CSS grid
- 🧠 Writing a small expression parser that respects operator precedence
- ⌨️ Handling keyboard and click events with the same code path
- 💾 Keeping state (the expression and history) in JavaScript and rendering it

---

## 👩‍💻 Author

**Parshvi Goyal** · [Portfolio](https://parshvigoyal.github.io/parshvi-portfolio/) · [GitHub](https://github.com/parshvigoyal)
