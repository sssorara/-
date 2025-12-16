// --- グローバル変数 ---
let zIndexCounter = 10;

// --- 時計機能 (日付と時刻) ---
function updateClock() {
  const now = new Date();

  // 曜日のフォーマット
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayName = days[now.getDay()];

  // 時刻のフォーマット
  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;

  document.getElementById(
    "clock"
  ).textContent = `${dayName} ${hours}:${minutes} ${ampm}`;
}
setInterval(updateClock, 1000);
updateClock();

// --- ウィンドウ管理システム ---
function openWindow(id) {
  const win = document.getElementById("win-" + id);
  if (win) {
    win.style.display = "flex";
    // 親ウィンドウのクリックイベント伝播による背面へ戻る動作を防ぐため、少し遅延させて最前面に表示
    setTimeout(() => {
        bringToFront(win);
    }, 10);
  }
}

function closeWindow(id) {
  const win = document.getElementById("win-" + id);
  if (win) {
    win.style.display = "none";
  }
}

// すべてのウィンドウを閉じる（ゴミ箱機能で使用）
function closeAllWindows() {
  document.querySelectorAll(".window").forEach((win) => {
    win.style.display = "none";
  });
}

// 要素を最前面に表示する関数
function bringToFront(el) {
  zIndexCounter++;
  el.style.zIndex = zIndexCounter;

  // ウィンドウの「アクティブ」表示の切り替え
  if (el.classList.contains("window")) {
    document
      .querySelectorAll(".window")
      .forEach((w) => w.classList.remove("active"));
    el.classList.add("active");
  }
  // アイコンの「選択」表示の切り替え
  if (el.classList.contains("icon-container")) {
    document
      .querySelectorAll(".icon-container")
      .forEach((i) => i.classList.remove("selected"));
    el.classList.add("selected");
  }
}

// --- ドラッグアンドドロップ機能 (ウィンドウとアイコン) ---
// ドラッグとクリックを区別するように拡張

function setupDraggable(element, handle) {
  let isDragging = false;
  let startX, startY;

  function onMouseDown(e) {
    // 閉じるボタンをクリックした場合はドラッグしない
    if (e.target.classList.contains("btn-close")) return;

    isDragging = false;
    startX = e.clientX;
    startY = e.clientY;

    // マウス操作のロジック
    startDrag(e, element, (moved) => {
      isDragging = moved;
    });
  }

  // クリックハンドラー: ドラッグが発生しなかった場合のみ実行
  function onClick(e) {
    if (!isDragging) {
      // アイコンコンテナの場合の処理
      if (element.classList.contains("icon-container")) {
        const targetId = element.getAttribute("data-target");
        if (targetId === "trash") {
          closeAllWindows();
        } else if (targetId) {
          openWindow(targetId);
        }
      }
      bringToFront(element);
    }
  }

  handle.addEventListener("mousedown", onMouseDown);
  // アクションの終了を検知するため、clickイベントは要素自体に設定
  element.addEventListener("click", onClick);

  // タッチデバイス用ロジック (タップをクリックとみなす簡易実装)
  handle.addEventListener(
    "touchstart",
    (e) => {
      startDrag(e.touches[0], element, () => {});
    },
    { passive: false }
  );
}

function startDrag(e, element, onDragStatusChange) {
  let shiftX, shiftY;
  const isIcon = element.classList.contains("icon-container");

  if (isIcon) {
    const rect = element.getBoundingClientRect();
    shiftX = e.clientX - rect.left;
    shiftY = e.clientY - rect.top;
  } else {
    shiftX = e.clientX - element.getBoundingClientRect().left;
    shiftY = e.clientY - element.getBoundingClientRect().top;
  }

  const initialX = e.clientX;
  const initialY = e.clientY;
  let hasMoved = false;

  function moveAt(pageX, pageY) {
    // ドラッグとして認識するかどうかの閾値判定（3px以上動いたらドラッグ）
    if (
      !hasMoved &&
      (Math.abs(pageX - initialX) > 3 || Math.abs(pageY - initialY) > 3)
    ) {
      hasMoved = true;
      if (onDragStatusChange) onDragStatusChange(true);
    }

    if (!hasMoved) return;

    let newLeft = pageX - shiftX;
    let newTop = pageY - shiftY;

    // 画面外へ出ないように制限（メニューバーの高さ分）
    const menuBarHeight = 28;
    if (newTop < menuBarHeight) newTop = menuBarHeight;

    element.style.left = newLeft + "px";
    element.style.top = newTop + "px";
  }

  function onMouseMove(event) {
    moveAt(event.clientX, event.clientY);
  }

  function onTouchMove(event) {
    moveAt(event.touches[0].clientX, event.touches[0].clientY);
  }

  function stopDrag() {
    document.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("touchmove", onTouchMove);
    document.removeEventListener("mouseup", stopDrag);
    document.removeEventListener("touchend", stopDrag);
  }

  // 移動開始
  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("touchmove", onTouchMove, { passive: false });

  // 終了
  document.addEventListener("mouseup", stopDrag);
  document.addEventListener("touchend", stopDrag);
}

// --- 初期化処理 ---

// ウィンドウのセットアップ
function initWindows() {
    document.querySelectorAll(".window").forEach((win) => {
      setupDraggable(win, win.querySelector(".window-header"));
      // ウィンドウ本体をクリックしたときに最前面へ
      win.addEventListener("mousedown", () => bringToFront(win));
    });
}
initWindows();

// アイコンのセットアップ
document.querySelectorAll(".icon-container").forEach((icon) => {
  setupDraggable(icon, icon);
});

// スマホ用メニューのロジック
function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    // 表示状態の切り替え
    if (menu.style.display === 'flex') {
        menu.style.display = 'none';
    } else {
        menu.style.display = 'flex';
    }
}

// メニューの外側をクリックしたときに閉じる
document.addEventListener('click', (e) => {
    const menu = document.getElementById('mobile-menu');
    const appMenuBtn = document.getElementById('app-menu-btn');
    
    if (menu.style.display === 'flex') {
        // クリックされた場所がメニュー内でも、メニューボタンでもない場合
        if (!menu.contains(e.target) && !appMenuBtn.contains(e.target)) {
            menu.style.display = 'none';
        }
    }
});

// デフォルトで重要ウィンドウを開く（About Me）
openWindow("about");
