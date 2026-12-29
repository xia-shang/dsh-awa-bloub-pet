/**
 * dsh-awa-bloub-pet — Web Client half.
 *
 * A self-contained Bloub desktop pet for DSH. It is painted on a small Canvas
 * from AwA.Bloub's contours, palettes, expressions, and gesture timing, and it
 * lives in the frame-wide `shell.overlay` slot. The pet does not read or
 * replace any other part of the DSH DOM.
 *
 * AwA.Bloub is MIT-licensed: Copyright (c) 2026 AwA.Bloub Contributors;
 * original Bloub design, shapes, animation choreography, and shader models:
 * Copyright (c) MeowSora. See THIRD_PARTY_NOTICES.md and
 * licenses/AwA.Bloub.LICENSE for the exact adapted sections and license text.
 * This is an unofficial adaptation, not an AwAUI/AwA.Bloub project.
 */
window.__ModuleLoader__.load({
  id: 'dsh-awa-bloub-pet',
  factory(require) {
    'use strict';

    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useRef, useState } = React;

    // ---------------------------------------------------------------------
    // Constants
    // ---------------------------------------------------------------------

    const NS = 'awaBloubPet';
    const STORAGE_PREFIX = 'dsh-awa-bloub-pet:v1';
    const KEY_APPEARANCE = `${STORAGE_PREFIX}:appearance`;
    const KEY_POSITION = `${STORAGE_PREFIX}:position`;
    const KEY_TIMER = `${STORAGE_PREFIX}:timer`;
    const KEY_WELCOME = `${STORAGE_PREFIX}:welcome-seen`;

    const SIZE = 176;
    const U = SIZE / 3.05; // Canvas side in Bloub reference-radius units.
    const CX = SIZE / 2;
    const CY = SIZE / 2;
    const TAU = Math.PI * 2;
    const RAD = Math.PI / 180;
    const RADIAL_SAMPLES = 512;
    const EDGE = 6;
    const MIN_TOP = 88; // Leaves room for the speech bubble above the pet.
    const MAX_DPR = 2;
    const MENU_WIDTH = 252;
    const BUBBLE_MAX_WIDTH = 224;

    const FOCUS_MS = 25 * 60 * 1000;
    const BREAK_MS = 5 * 60 * 1000;

    // ---------------------------------------------------------------------
    // Copy (registered with the DSH Client locale service)
    // ---------------------------------------------------------------------

    const ZH = {
      'aria.pet': 'Bloub 桌宠。拖动可以移动，点击可以互动。',
      'aria.tools': '打开 Bloub 小衣橱和番茄钟',
      'aria.close': '关闭 Bloub 小衣橱',
      'aria.timerChip': '打开番茄钟',
      'aria.timerProgress': '番茄钟进度',
      'menu.title': 'Bloub 小衣橱',
      'tab.appearance': '外观',
      'tab.timer': '番茄钟',
      'section.shape': '造型',
      'section.material': '材质',
      'section.color': '配色',
      'shape.cloud': '云朵',
      'shape.octopus': '章鱼',
      'shape.ghost': '幽灵',
      'shape.squircle': '圆角方',
      'material.plush': '毛绒',
      'material.flat': '扁平',
      'material.sticker': '全息贴纸',
      'material.matrix': 'LED 点阵',
      'color.blue': '蓝色',
      'color.orange': '橙色',
      'color.purple': '紫色',
      'color.pink': '粉色',
      'color.turquoise': '青绿',
      'color.green': '绿色',
      'button.resetPosition': '重置位置',
      'timer.status.focusRunning': '专注中',
      'timer.status.focusPaused': '专注已暂停',
      'timer.status.focusReady': '准备专注',
      'timer.status.breakRunning': '休息中',
      'timer.status.breakPaused': '休息已暂停',
      'timer.status.breakReady': '准备休息',
      'timer.action.startFocus': '开始专注',
      'timer.action.resumeFocus': '继续专注',
      'timer.action.startBreak': '开始休息',
      'timer.action.resumeBreak': '继续休息',
      'timer.action.pause': '暂停',
      'timer.reset': '重置',
      'timer.todayPrefix': '今日完成',
      'timer.unit': '个番茄',
      'timer.hint': '一个番茄是 25 分钟专注加 5 分钟休息；界面开着时，结束时我会提醒你。',
      'speech.welcome': '嗨，我是 Bloub！拖我、点我，点下面的 25:00 打开番茄钟，我右上角的小衣橱还能换造型。',
      'speech.hop.1': '蹦一下，精神满满！',
      'speech.hop.2': '嘿咻！',
      'speech.laugh.1': '哈哈，被你发现了。',
      'speech.laugh.2': '今天也要开心一点。',
      'speech.wink.1': '收到你的信号啦。',
      'speech.wink.2': '偷偷眨个眼。',
      'speech.nod.1': '嗯嗯，我在听。',
      'speech.nod.2': '点头表示同意。',
      'speech.tilt.1': '咦，这道题有点意思。',
      'speech.tilt.2': '让我歪头想一想。',
      'speech.startle.1': '哇！吓我一跳。',
      'speech.startle.2': '发生什么了？',
      'speech.stretch.1': '伸个大懒腰！',
      'speech.stretch.2': '放松一下，真好。',
      'speech.drag.1': '换个位置，视野更好！',
      'speech.drag.2': '这里也不错。',
      'speech.timer.focusStart': '开始专注 25 分钟。我会认真工作的！',
      'speech.timer.focusPause': '先暂停一下，随时可以继续。',
      'speech.timer.focusResume': '继续专注，加油！',
      'speech.timer.breakStart': '休息 5 分钟，和我一起伸个懒腰吧。',
      'speech.timer.breakPause': '休息先暂停一下，不着急。',
      'speech.timer.breakResume': '继续休息，慢慢来。',
      'speech.timer.reset': '计时已重置，我们重新开始。',
      'speech.timer.focusDone': '一个番茄完成啦！点 05:00 打开番茄钟，再开始休息。',
      'speech.timer.breakDone': '休息结束，准备好再开始下一轮。',
      'speech.positionReset': '已经回到右下角啦。',
    };

    const EN = {
      'aria.pet': 'Bloub pet. Drag to move; click to interact.',
      'aria.tools': 'Open Bloub palette and pomodoro timer',
      'aria.close': 'Close Bloub palette',
      'aria.timerChip': 'Open pomodoro timer',
      'aria.timerProgress': 'Pomodoro progress',
      'menu.title': 'Bloub palette',
      'tab.appearance': 'Look',
      'tab.timer': 'Pomodoro',
      'section.shape': 'Shape',
      'section.material': 'Finish',
      'section.color': 'Color',
      'shape.cloud': 'Cloud',
      'shape.octopus': 'Octopus',
      'shape.ghost': 'Ghost',
      'shape.squircle': 'Squircle',
      'material.plush': 'Plush',
      'material.flat': 'Flat',
      'material.sticker': 'Holo sticker',
      'material.matrix': 'LED matrix',
      'color.blue': 'Blue',
      'color.orange': 'Orange',
      'color.purple': 'Purple',
      'color.pink': 'Pink',
      'color.turquoise': 'Turquoise',
      'color.green': 'Green',
      'button.resetPosition': 'Reset position',
      'timer.status.focusRunning': 'Focusing',
      'timer.status.focusPaused': 'Focus paused',
      'timer.status.focusReady': 'Ready to focus',
      'timer.status.breakRunning': 'On a break',
      'timer.status.breakPaused': 'Break paused',
      'timer.status.breakReady': 'Ready for a break',
      'timer.action.startFocus': 'Start focus',
      'timer.action.resumeFocus': 'Resume focus',
      'timer.action.startBreak': 'Start break',
      'timer.action.resumeBreak': 'Resume break',
      'timer.action.pause': 'Pause',
      'timer.reset': 'Reset',
      'timer.todayPrefix': 'Done today:',
      'timer.unit': 'pomodoros',
      'timer.hint': 'One round is 25 minutes of focus and 5 minutes of rest. While this interface is open, I will nudge you when it ends.',
      'speech.welcome': "Hi, I'm Bloub! Drag, click, tap 25:00 to open the pomodoro timer, or use my palette.",
      'speech.hop.1': 'Boing! Feeling bouncy.',
      'speech.hop.2': 'Hop, hop!',
      'speech.laugh.1': 'Hee hee, you found me.',
      'speech.laugh.2': 'A little laugh goes a long way.',
      'speech.wink.1': 'Signal received.',
      'speech.wink.2': 'Just a tiny wink.',
      'speech.nod.1': "Mm-hm, I'm listening.",
      'speech.nod.2': 'Nodding in agreement.',
      'speech.tilt.1': "Hm, that's interesting.",
      'speech.tilt.2': 'Let me tilt my head and think.',
      'speech.startle.1': 'Whoa! You startled me.',
      'speech.startle.2': 'What was that?',
      'speech.stretch.1': 'Big stretch!',
      'speech.stretch.2': 'Time to unwind a little.',
      'speech.drag.1': 'New spot, better view!',
      'speech.drag.2': 'I like it here too.',
      'speech.timer.focusStart': "Focus time for 25 minutes. I'll get to work!",
      'speech.timer.focusPause': "Pausing for now. We can pick it up whenever you're ready.",
      'speech.timer.focusResume': "Back to focus. You've got this!",
      'speech.timer.breakStart': 'Take a 5-minute break. Stretch with me.',
      'speech.timer.breakPause': 'Break paused. No rush.',
      'speech.timer.breakResume': 'Back to resting. Take it easy.',
      'speech.timer.reset': "Timer reset. Let's start fresh.",
      'speech.timer.focusDone': 'One pomodoro done! Tap 05:00 to open the timer, then start your 5-minute break.',
      'speech.timer.breakDone': "Break's over. Start the next round whenever you're ready.",
      'speech.positionReset': 'Back in the bottom-right corner.',
    };

    // ---------------------------------------------------------------------
    // Bloub catalog (adapted from AwA.Bloub, MIT)
    // ---------------------------------------------------------------------

    // Contours below are normalized to the reference radius at geometry build
    // time. They remain in AwA.Bloub's original 305-unit design coordinates.
    const CONTOURS = {
      cloud: "M 103.788 -7.624 C 105.246 -4.278 106.38 -0.787 107.157 2.779 C 107.933 6.346 108.362 9.99 108.427 13.64 C 108.492 17.289 108.2 20.946 107.551 24.538 C 106.902 28.13 105.9 31.658 104.562 35.055 C 103.225 38.451 101.552 41.715 99.576 44.785 C 97.601 47.854 95.322 50.728 92.785 53.353 C 90.249 55.978 87.45 58.35 84.45 60.429 C 81.45 62.508 78.24 64.288 74.892 65.741 C 71.543 67.194 68.046 68.312 64.478 69.083 C 60.91 69.854 56.47 69.082 53.61 70.324 C 50.75 71.566 49.191 74.892 46.731 76.948 C 44.272 79.004 41.658 80.909 38.903 82.612 C 36.149 84.314 33.26 85.826 30.266 87.119 C 27.273 88.412 24.177 89.491 21.012 90.336 C 17.848 91.182 14.616 91.797 11.355 92.17 C 8.095 92.543 4.805 92.676 1.527 92.567 C -1.752 92.458 -5.02 92.105 -8.238 91.519 C -11.456 90.932 -14.624 90.108 -17.706 89.064 C -20.788 88.02 -23.782 86.75 -26.656 85.283 C -29.531 83.815 -32.262 82.085 -34.891 80.295 C -37.52 78.505 -39.435 75.48 -42.408 74.572 C -45.381 73.664 -49.7 74.859 -53.346 74.498 C -56.992 74.137 -60.625 73.449 -64.166 72.422 C -67.708 71.396 -71.17 70.047 -74.479 68.381 C -77.788 66.715 -80.953 64.744 -83.909 62.491 C -86.865 60.238 -89.619 57.71 -92.114 54.944 C -94.608 52.179 -96.85 49.18 -98.793 45.998 C -100.736 42.816 -102.384 39.451 -103.706 35.965 C -105.028 32.478 -106.023 28.867 -106.678 25.199 C -107.333 21.531 -107.641 17.803 -107.608 14.084 C -107.575 10.365 -107.19 6.652 -106.474 3.013 C -105.759 -0.626 -104.699 -4.193 -103.334 -7.624 C -101.969 -11.056 -100.28 -14.352 -98.322 -17.459 C -96.365 -20.565 -94.116 -23.479 -91.647 -26.158 C -89.178 -28.836 -85.736 -31.054 -83.582 -33.442 C -81.427 -35.829 -79.572 -38.142 -78.655 -40.837 C -77.739 -43.531 -78.414 -47.012 -77.886 -50.071 C -77.359 -53.131 -76.568 -56.159 -75.511 -59.099 C -74.453 -62.039 -73.138 -64.896 -71.576 -67.618 C -70.015 -70.34 -68.212 -72.931 -66.192 -75.343 C -64.172 -77.755 -61.938 -79.992 -59.524 -82.014 C -57.109 -84.036 -54.515 -85.844 -51.784 -87.41 C -49.054 -88.975 -46.186 -90.296 -43.229 -91.357 C -40.273 -92.417 -37.226 -93.211 -34.142 -93.735 C -31.058 -94.26 -27.933 -94.507 -24.823 -94.487 C -21.713 -94.467 -18.613 -94.168 -15.578 -93.615 C -12.543 -93.063 -9.568 -92.239 -6.704 -91.186 C -3.839 -90.133 -1.082 -88.828 1.527 -87.327 C 4.135 -85.825 6.538 -83.531 8.874 -82.22 C 11.209 -80.91 13.371 -79.459 15.817 -79.468 C 18.263 -79.478 21.274 -81.504 24.133 -82.146 C 26.991 -82.789 29.924 -83.187 32.876 -83.309 C 35.828 -83.43 38.805 -83.292 41.749 -82.876 C 44.693 -82.46 47.611 -81.78 50.443 -80.833 C 53.276 -79.887 56.03 -78.682 58.651 -77.231 C 61.272 -75.78 63.765 -74.088 66.082 -72.18 C 68.399 -70.271 70.542 -68.149 72.473 -65.848 C 74.403 -63.547 76.121 -61.068 77.599 -58.454 C 79.076 -55.84 80.31 -53.09 81.284 -50.255 C 82.257 -47.42 82.966 -44.497 83.406 -41.54 C 83.846 -38.583 82.616 -35.167 83.905 -32.614 C 85.194 -30.061 88.913 -28.062 91.346 -25.491 C 93.779 -22.919 96.365 -20.168 98.449 -17.17 C 100.534 -14.173 102.33 -10.971 103.788 -7.624 Z",
      octopus: "M 0 -101.822 C 3.747 -101.822 7.493 -101.605 11.213 -101.163 C 14.934 -100.722 18.627 -100.055 22.265 -99.161 C 25.903 -98.267 29.485 -97.145 32.981 -95.797 C 36.476 -94.45 39.885 -92.878 43.176 -91.09 C 46.468 -89.302 49.642 -87.297 52.669 -85.09 C 55.696 -82.884 58.575 -80.475 61.279 -77.882 C 63.982 -75.29 66.51 -72.514 68.836 -69.578 C 71.162 -66.642 73.286 -63.546 75.185 -60.317 C 77.083 -57.089 78.757 -53.727 80.186 -50.266 C 81.616 -46.804 82.803 -43.241 83.732 -39.613 C 84.66 -35.984 85.331 -32.29 85.749 -28.568 C 86.167 -24.846 86.332 -21.095 86.208 -17.35 C 86.084 -13.605 85.671 -9.866 85.03 -6.185 C 84.389 -2.504 83.519 1.118 82.706 4.811 C 81.894 8.504 81.138 12.268 81.544 15.9 C 81.95 19.532 83.518 23.032 85.732 26.015 C 87.946 28.997 90.806 31.463 93.636 33.932 C 96.466 36.401 99.267 38.874 101.723 41.705 C 104.179 44.536 106.291 47.725 107.343 51.246 C 108.394 54.766 108.386 58.619 107.526 62.244 C 106.667 65.87 104.956 69.268 102.524 72.064 C 100.093 74.86 96.941 77.054 93.453 78.293 C 89.966 79.531 86.144 79.814 82.475 79.273 C 78.806 78.732 75.29 77.367 71.948 75.616 C 68.607 73.866 65.438 71.73 61.888 70.879 C 58.337 70.028 54.404 70.461 51.594 72.487 C 48.784 74.513 47.096 78.131 45.343 81.561 C 43.59 84.99 41.772 88.23 39.296 90.955 C 36.819 93.679 33.683 95.888 30.136 96.932 C 26.589 97.975 22.63 97.853 19.205 96.633 C 15.78 95.413 12.89 93.095 9.778 90.799 C 6.666 88.503 3.333 86.229 0 86.229 C -3.333 86.229 -6.666 88.503 -9.778 90.799 C -12.89 93.095 -15.78 95.413 -19.205 96.633 C -22.63 97.853 -26.589 97.975 -30.136 96.932 C -33.683 95.888 -36.819 93.679 -39.296 90.955 C -41.772 88.23 -43.59 84.99 -45.343 81.561 C -47.096 78.131 -48.784 74.513 -51.594 72.487 C -54.404 70.461 -58.337 70.028 -61.888 70.879 C -65.438 71.73 -68.607 73.866 -71.948 75.616 C -75.29 77.367 -78.806 78.732 -82.475 79.273 C -86.144 79.814 -89.966 79.531 -93.453 78.293 C -96.941 77.054 -100.093 74.86 -102.524 72.064 C -104.956 69.268 -106.667 65.87 -107.526 62.244 C -108.386 58.619 -108.394 54.766 -107.343 51.246 C -106.291 47.725 -104.179 44.536 -101.723 41.705 C -99.267 38.874 -96.466 36.401 -93.636 33.932 C -90.806 31.463 -87.946 28.997 -85.732 26.015 C -83.518 23.032 -81.95 19.532 -81.544 15.9 C -81.138 12.268 -81.894 8.504 -82.706 4.811 C -83.519 1.118 -84.389 -2.504 -85.03 -6.185 C -85.671 -9.866 -86.084 -13.605 -86.208 -17.35 C -86.332 -21.095 -86.167 -24.846 -85.749 -28.568 C -85.331 -32.29 -84.66 -35.984 -83.732 -39.613 C -82.803 -43.241 -81.616 -46.804 -80.186 -50.266 C -78.757 -53.727 -77.083 -57.089 -75.185 -60.317 C -73.286 -63.546 -71.162 -66.642 -68.836 -69.578 C -66.51 -72.514 -63.982 -75.29 -61.279 -77.882 C -58.575 -80.475 -55.696 -82.884 -52.669 -85.09 C -49.642 -87.297 -46.468 -89.302 -43.176 -91.09 C -39.885 -92.878 -36.476 -94.45 -32.981 -95.797 C -29.485 -97.145 -25.903 -98.267 -22.265 -99.161 C -18.627 -100.055 -14.934 -100.722 -11.213 -101.163 C -7.493 -101.605 -3.747 -101.822 0 -101.822 Z",
      ghost: "M 0 -101.99 C 4.687 -101.99 9.374 -101.656 14.007 -100.959 C 18.64 -100.262 23.22 -99.203 27.68 -97.766 C 32.139 -96.329 36.478 -94.516 40.624 -92.336 C 44.771 -90.156 48.725 -87.611 52.424 -84.736 C 56.123 -81.862 59.566 -78.658 62.707 -75.183 C 65.847 -71.707 68.686 -67.959 71.198 -64.003 C 73.71 -60.048 75.895 -55.886 77.743 -51.581 C 79.591 -47.276 81.102 -42.828 82.301 -38.295 C 83.501 -33.763 84.39 -29.146 84.917 -24.492 C 85.445 -19.839 85.611 -15.15 85.753 -10.461 C 85.894 -5.772 86.011 -1.084 86.337 3.592 C 86.662 8.268 87.197 12.932 87.886 17.571 C 88.576 22.209 89.422 26.823 90.366 31.416 C 91.311 36.01 92.354 40.584 93.285 45.179 C 94.215 49.773 95.033 54.389 95.388 59.066 C 95.743 63.744 95.636 68.482 94.408 72.962 C 93.181 77.442 90.834 81.663 87.585 84.954 C 84.336 88.245 80.187 90.605 75.699 91.943 C 71.211 93.28 66.385 93.595 61.889 92.665 C 57.392 91.735 53.226 89.56 49.215 86.946 C 45.204 84.333 41.349 81.279 37.024 80.364 C 32.698 79.448 27.902 80.671 23.94 83.082 C 19.977 85.493 16.848 89.093 12.997 91.732 C 9.146 94.372 4.573 96.051 0 96.051 C -4.573 96.051 -9.146 94.372 -12.997 91.732 C -16.848 89.093 -19.977 85.493 -23.94 83.082 C -27.902 80.671 -32.698 79.448 -37.024 80.364 C -41.349 81.279 -45.204 84.333 -49.215 86.946 C -53.226 89.56 -57.392 91.735 -61.889 92.665 C -66.385 93.595 -71.211 93.28 -75.699 91.943 C -80.187 90.605 -84.336 88.245 -87.585 84.954 C -90.834 81.663 -93.181 77.442 -94.408 72.962 C -95.636 68.482 -95.743 63.744 -95.388 59.066 C -95.033 54.389 -94.215 49.773 -93.285 45.179 C -92.354 40.584 -91.311 36.01 -90.366 31.416 C -89.422 26.823 -88.576 22.209 -87.886 17.571 C -87.197 12.932 -86.662 8.268 -86.337 3.592 C -86.011 -1.084 -85.894 -5.772 -85.753 -10.461 C -85.611 -15.15 -85.445 -19.839 -84.917 -24.492 C -84.39 -29.146 -83.501 -33.763 -82.301 -38.295 C -81.102 -42.828 -79.591 -47.276 -77.743 -51.581 C -75.895 -55.886 -73.71 -60.048 -71.198 -64.003 C -68.686 -67.959 -65.847 -71.707 -62.707 -75.183 C -59.566 -78.658 -56.123 -81.862 -52.424 -84.736 C -48.725 -87.611 -44.771 -90.156 -40.624 -92.336 C -36.478 -94.516 -32.139 -96.329 -27.68 -97.766 C -23.22 -99.203 -18.64 -100.262 -14.007 -100.959 C -9.374 -101.656 -4.687 -101.99 0 -101.99 Z",
      squircle: "M 91.74 0 C 91.74 5.348 91.747 10.696 91.713 16.045 C 91.68 21.393 91.604 26.742 91.347 32.084 C 91.09 37.426 90.651 42.762 89.793 48.044 C 88.935 53.327 87.658 58.556 85.566 63.483 C 83.474 68.41 80.567 73.036 76.801 76.801 C 73.036 80.567 68.41 83.474 63.483 85.566 C 58.556 87.658 53.327 88.935 48.044 89.793 C 42.762 90.651 37.426 91.09 32.084 91.347 C 26.742 91.604 21.393 91.68 16.045 91.713 C 10.696 91.747 5.348 91.74 0 91.74 C -5.348 91.74 -10.696 91.747 -16.045 91.713 C -21.393 91.68 -26.742 91.604 -32.084 91.347 C -37.426 91.09 -42.762 90.651 -48.044 89.793 C -53.327 88.935 -58.556 87.658 -63.483 85.566 C -68.41 83.474 -73.036 80.567 -76.801 76.801 C -80.567 73.036 -83.474 68.41 -85.566 63.483 C -87.658 58.556 -88.935 53.327 -89.793 48.044 C -90.651 42.762 -91.09 37.426 -91.347 32.084 C -91.604 26.742 -91.68 21.393 -91.713 16.045 C -91.747 10.696 -91.74 5.348 -91.74 0 C -91.74 -5.348 -91.747 -10.696 -91.713 -16.045 C -91.68 -21.393 -91.604 -26.742 -91.347 -32.084 C -91.09 -37.426 -90.651 -42.762 -89.793 -48.044 C -88.935 -53.327 -87.658 -58.556 -85.566 -63.483 C -83.474 -68.41 -80.567 -73.036 -76.801 -76.801 C -73.036 -80.567 -68.41 -83.474 -63.483 -85.566 C -58.556 -87.658 -53.327 -88.935 -48.044 -89.793 C -42.762 -90.651 -37.426 -91.09 -32.084 -91.347 C -26.742 -91.604 -21.393 -91.68 -16.045 -91.713 C -10.696 -91.747 -5.348 -91.74 0 -91.74 C 5.348 -91.74 10.696 -91.747 16.045 -91.713 C 21.393 -91.68 26.742 -91.604 32.084 -91.347 C 37.426 -91.09 42.762 -90.651 48.044 -89.793 C 53.327 -88.935 58.556 -87.658 63.483 -85.566 C 68.41 -83.474 73.036 -80.567 76.801 -76.801 C 80.567 -73.036 83.474 -68.41 85.566 -63.483 C 87.658 -58.556 88.935 -53.327 89.793 -48.044 C 90.651 -42.762 91.09 -37.426 91.347 -32.084 C 91.604 -26.742 91.68 -21.393 91.713 -16.045 C 91.747 -10.696 91.74 -5.348 91.74 0 Z",
    };

    const SHAPES = {
      cloud: { color: 'purple', faceY: 0, travelX: 0.67, travelY: 0.61 },
      octopus: { color: 'orange', faceY: -0.06, travelX: 0.61, travelY: 0.62 },
      ghost: { color: 'purple', faceY: -0.05, travelX: 0.67, travelY: 0.64 },
      squircle: { color: 'pink', faceY: 0, travelX: 0.74, travelY: 0.68 },
    };

    const SHAPE_KEYS = ['cloud', 'octopus', 'ghost', 'squircle'];
    const MATERIAL_KEYS = ['plush', 'flat', 'sticker', 'matrix'];
    const COLOR_KEYS = ['blue', 'orange', 'purple', 'pink', 'turquoise', 'green'];

    const COLORS = {
      blue: '#1e86fc',
      orange: '#fe6a10',
      purple: '#905afa',
      pink: '#f93498',
      turquoise: '#15b8a3',
      green: '#13c16f',
    };

    // Face presets from AwA.Bloub's BloubExpressions catalog. Eye sizes are
    // expressed in body reference-radius units.
    const FACES = {
      natural: {
        gaze: [12, 8, -4],
        gap: 0.535,
        left: { w: 0.216, h: 0.453 },
        right: { w: 0.216, h: 0.453 },
      },
      focus: {
        gaze: [0, -5, 0],
        gap: 0.45,
        left: { w: 0.245, h: 0.218, dy: 0.005, oval: 0.84 },
        right: { w: 0.245, h: 0.218, dy: 0.005, oval: 0.84 },
      },
      curious: {
        gaze: [11, 11, -7],
        gap: 0.605,
        left: { w: 0.366, h: 0.51, oval: 0.66 },
        right: { w: 0.195, h: 0.245, dy: -0.055, oval: 0.78 },
      },
      smile: {
        gaze: [0, 3, 0],
        gap: 0.674,
        left: { w: 0.478, h: 0.134, dy: -0.072, arc: true },
        right: { w: 0.478, h: 0.134, dy: -0.072, arc: true },
      },
      surprise: {
        gaze: [0, 3, 0],
        gap: 0.762,
        left: { w: 0.422, h: 0.422, dy: 0.04, oval: 1 },
        right: { w: 0.422, h: 0.422, dy: 0.04, oval: 1 },
      },
      drowsy: {
        gaze: [-5, -10, 5],
        gap: 0.644,
        left: { w: 0.42, h: 0.144, dy: 0.115, bend: -0.05 },
        right: { w: 0.42, h: 0.144, dy: 0.115, bend: -0.05 },
      },
    };

    // One-shot gestures. Durations and pose curves follow AwA.Bloub's built-in
    // actions; a couple of expressions are selected for extra playfulness.
    const ACTIONS = {
      nod: { duration: 0.62, speech: ['speech.nod.1', 'speech.nod.2'] },
      tilt: { duration: 1.08, speech: ['speech.tilt.1', 'speech.tilt.2'] },
      hop: { duration: 0.86, speech: ['speech.hop.1', 'speech.hop.2'] },
      laugh: { duration: 1.05, speech: ['speech.laugh.1', 'speech.laugh.2'] },
      wink: { duration: 0.48, speech: ['speech.wink.1', 'speech.wink.2'] },
      startle: { duration: 0.7, speech: ['speech.startle.1', 'speech.startle.2'] },
      stretch: { duration: 1.96, speech: ['speech.stretch.1', 'speech.stretch.2'] },
    };

    const CLICK_ACTIONS = ['hop', 'laugh', 'wink', 'nod', 'tilt', 'startle', 'stretch'];
    const DRAG_SPEECH = ['speech.drag.1', 'speech.drag.2'];

    const DEFAULT_APPEARANCE = {
      shape: 'cloud',
      material: 'sticker',
      color: 'purple',
      colorTouched: false,
      materialTouched: false,
    };

    // ---------------------------------------------------------------------
    // Small math, color, and timing helpers
    // ---------------------------------------------------------------------

    const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
    const lerp = (from, to, amount) => from + (to - from) * amount;
    const mod = (value, period) => ((value % period) + period) % period;

    function ramp(t, start, end) {
      return clamp((t - start) / (end - start), 0, 1);
    }

    // Quintic smootherstep, matching BloubMath.Ease.
    function ease(t, start, end) {
      const u = ramp(t, start, end);
      const x = Math.min(u, 1 - u);
      const rise = x * x * x * (10 + x * (6 * x - 15));
      return u <= 0.5 ? rise : 1 - rise;
    }

    function pulse(t, start, peak, release, end) {
      return ease(t, start, peak) * (1 - ease(t, release, end));
    }

    function wave(progress, phase, cycles) {
      return (1 - Math.cos(TAU * (cycles * progress + phase))) * 0.5;
    }

    function hexToRgb(hex) {
      const value = parseInt(hex.slice(1), 16);
      return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
    }

    function mixHex(from, to, amount) {
      const a = hexToRgb(from);
      const b = hexToRgb(to);
      const mix = (index) => Math.round(lerp(a[index], b[index], amount));
      return `#${[mix(0), mix(1), mix(2)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    }

    function withAlpha(hex, alpha) {
      const [r, g, b] = hexToRgb(hex);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function pick(list) {
      return list[Math.floor(Math.random() * list.length)];
    }

    function todayKey() {
      const date = new Date();
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    function formatTime(ms) {
      const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
      const minutes = Math.floor(totalSeconds / 60);
      const seconds = totalSeconds % 60;
      return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    // ---------------------------------------------------------------------
    // Geometry: exact contour silhouettes become radial fur data + a Path2D
    // ---------------------------------------------------------------------

    const ANGLES = new Float64Array(RADIAL_SAMPLES);
    const ANGLE_COS = new Float64Array(RADIAL_SAMPLES);
    const ANGLE_SIN = new Float64Array(RADIAL_SAMPLES);
    for (let i = 0; i < RADIAL_SAMPLES; i++) {
      const angle = (i / RADIAL_SAMPLES) * TAU;
      ANGLES[i] = angle;
      ANGLE_COS[i] = Math.cos(angle);
      ANGLE_SIN[i] = Math.sin(angle);
    }

    function radiusAtRadii(radii, angle) {
      const position = (mod(angle, TAU) / TAU) * radii.length;
      const lower = Math.floor(position) % radii.length;
      const upper = (lower + 1) % radii.length;
      return lerp(radii[lower], radii[upper], position - Math.floor(position));
    }

    function cubicPoint(p0, p1, p2, p3, t) {
      const m = 1 - t;
      const a = m * m * m;
      const b = 3 * m * m * t;
      const c = 3 * m * t * t;
      const d = t * t * t;
      return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
    }

    function buildGeometry(shapeKey) {
      const key = SHAPES[shapeKey] ? shapeKey : 'cloud';
      const shape = SHAPES[key];
      const contour = CONTOURS[key];
      const tokens = contour.match(/[A-Za-z]|-?\d*\.?\d+/g) || [];
      const path = new Path2D();
      const cubics = [];
      let index = 0;
      let currentX = 0;
      let currentY = 0;
      let startX = 0;
      let startY = 0;

      while (index < tokens.length) {
        const command = tokens[index++];
        if (command === 'M') {
          currentX = Number(tokens[index++]) / 100;
          currentY = Number(tokens[index++]) / 100;
          startX = currentX;
          startY = currentY;
          path.moveTo(currentX, currentY);
        } else if (command === 'C') {
          const x1 = Number(tokens[index++]) / 100;
          const y1 = Number(tokens[index++]) / 100;
          const x2 = Number(tokens[index++]) / 100;
          const y2 = Number(tokens[index++]) / 100;
          const x3 = Number(tokens[index++]) / 100;
          const y3 = Number(tokens[index++]) / 100;
          path.bezierCurveTo(x1, y1, x2, y2, x3, y3);
          cubics.push([
            [currentX, currentY],
            [x1, y1],
            [x2, y2],
            [x3, y3],
          ]);
          currentX = x3;
          currentY = y3;
        } else if (command === 'L') {
          const x = Number(tokens[index++]) / 100;
          const y = Number(tokens[index++]) / 100;
          path.lineTo(x, y);
          cubics.push([
            [currentX, currentY],
            [currentX, currentY],
            [x, y],
            [x, y],
          ]);
          currentX = x;
          currentY = y;
        } else if (command === 'Z' || command === 'z') {
          path.closePath();
          currentX = startX;
          currentY = startY;
        }
      }

      const points = [];
      for (const cubic of cubics) {
        for (let step = 0; step < 12; step++) {
          points.push(cubicPoint(cubic[0], cubic[1], cubic[2], cubic[3], step / 12));
        }
      }
      if (points.length > 0) {
        const last = points[points.length - 1];
        if (Math.abs(last[0] - startX) > 1e-6 || Math.abs(last[1] - startY) > 1e-6) {
          points.push([startX, startY]);
        }
      }

      const radii = new Float64Array(RADIAL_SAMPLES);
      for (let i = 0; i < RADIAL_SAMPLES; i++) {
        const dx = ANGLE_COS[i];
        const dy = ANGLE_SIN[i];
        let radius = 0;
        for (let j = 0; j < points.length; j++) {
          const a = points[j];
          const b = points[(j + 1) % points.length];
          const acrossA = a[0] * dy - a[1] * dx;
          const acrossB = b[0] * dy - b[1] * dx;
          if (acrossA * acrossB <= 0 && acrossA !== acrossB) {
            const t = acrossA / (acrossA - acrossB);
            const along = (a[0] + (b[0] - a[0]) * t) * dx + (a[1] + (b[1] - a[1]) * t) * dy;
            if (along > radius) radius = along;
          }
        }
        radii[i] = radius;
      }

      let foot = 0;
      for (let i = 0; i < RADIAL_SAMPLES; i++) {
        foot = Math.max(foot, radii[i] * ANGLE_SIN[i]);
      }

      // Deterministic fur descriptors used by the Plush finish. A hair starts
      // slightly inside the contour, arcs outward, and keeps its own phase so
      // the coat has a gentle idle sway.
      let seed = 0;
      for (let i = 0; i < key.length; i++) seed = (Math.imul(seed, 31) + key.charCodeAt(i)) >>> 0;
      const rand = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      const hairs = [];
      for (let i = 0; i < RADIAL_SAMPLES; i += 3) {
        const angle = ANGLES[i] + (rand() - 0.5) * 0.035;
        const radius = radiusAtRadii(radii, angle);
        const rootRadius = radius * 0.962;
        const tipRadius = radius + 0.035 + rand() * 0.034;
        const tipAngle = angle + (rand() - 0.5) * 0.085;
        const midRadius = rootRadius + (tipRadius - rootRadius) * 0.58;
        const innerA = angle - 0.055;
        const innerB = angle + 0.055;
        const group = i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2;
        hairs.push({
          group,
          phase: rand() * TAU,
          rootX: Math.cos(angle) * rootRadius,
          rootY: Math.sin(angle) * rootRadius,
          midX: Math.cos((angle + tipAngle) * 0.5) * midRadius,
          midY: Math.sin((angle + tipAngle) * 0.5) * midRadius,
          tipX: Math.cos(tipAngle) * tipRadius,
          tipY: Math.sin(tipAngle) * tipRadius,
          inX0: Math.cos(innerA) * radius * 0.8,
          inY0: Math.sin(innerA) * radius * 0.8,
          inMX: Math.cos(angle) * radius * 0.89,
          inMY: Math.sin(angle) * radius * 0.89,
          inX1: Math.cos(innerB) * radius * 0.962,
          inY1: Math.sin(innerB) * radius * 0.962,
        });
      }

      return {
        key,
        path,
        radii,
        hairs,
        faceY: shape.faceY,
        travelX: shape.travelX,
        travelY: shape.travelY,
        foot,
      };
    }

    const geometryCache = new Map();
    function getGeometry(shapeKey) {
      const key = SHAPES[shapeKey] ? shapeKey : 'cloud';
      if (!geometryCache.has(key)) geometryCache.set(key, buildGeometry(key));
      return geometryCache.get(key);
    }

    const MATRIX_DOTS = [];
    for (let y = -1.25; y <= 1.2501; y += 0.068) {
      for (let x = -1.25; x <= 1.2501; x += 0.068) {
        MATRIX_DOTS.push([x, y]);
      }
    }

    // ---------------------------------------------------------------------
    // Pose sampling: Idle / Work / gesture overlays from AwA.Bloub
    // ---------------------------------------------------------------------

    function sampleIdle(nowSeconds, faceKey, speed) {
      const duration = 7.6;
      const clock = mod(nowSeconds * speed, duration);
      const progress = clock / duration;
      const face = FACES[faceKey] || FACES.natural;
      const breath = 0.62 * wave(progress, 0, 2) + 0.38 * wave(progress, 0, 3);
      const drift =
        pulse(progress, 0.12, 0.19, 0.337, 0.43) - pulse(progress, 0.635, 0.68, 0.81, 0.93);
      const blink =
        pulse(clock, 1.86 - 0.36 * 0.157, 1.86, 1.86 + 0.09 * 0.157, 1.86 + 0.64 * 0.157) +
        pulse(clock, 5.93 - 0.36 * 0.205, 5.93, 5.93 + 0.09 * 0.205, 5.93 + 0.64 * 0.205);
      return {
        faceKey: faceKey || 'natural',
        x: 0.012 * drift,
        y: 0,
        turn: 0.93 * drift,
        squash: -0.019 * breath,
        scale: 1,
        ground: 1,
        gaze: {
          yaw: face.gaze[0] + 4.5 * drift,
          pitch: face.gaze[1] + 1.7 * breath,
          roll: face.gaze[2],
        },
        blink: clamp(blink, 0, 1),
        eyeOverride: null,
        attentionWeight: faceKey === 'drowsy' ? 0.45 : 1,
      };
    }

    function sampleWork(nowSeconds) {
      const duration = 3.2;
      const clock = mod(nowSeconds, duration);
      const progress = clock / duration;
      const firstLine =
        0.54 * ease(progress, 0.085, 0.165) +
        0.46 * ease(progress, 0.241, 0.321) -
        ease(progress, 0.376, 0.444);
      const secondLine =
        0.63 * ease(progress, 0.524, 0.594) +
        0.29 * ease(progress, 0.684, 0.747) -
        0.92 * ease(progress, 0.809, 0.886);
      const lineDrop = pulse(progress, 0.38, 0.457, 0.783, 0.864);
      const scan = pulse(progress, 0.109, 0.35, 0.36, 0.526) + pulse(progress, 0.53, 0.756, 0.8, 0.967);
      const blink = pulse(clock, 2.96 - 0.36 * 0.145, 2.96, 2.96 + 0.09 * 0.145, 2.96 + 0.64 * 0.145);
      return {
        faceKey: 'focus',
        x: -0.032 + 0.075 * scan,
        y: 0.011 * lineDrop,
        turn: -1.8 + 3.9 * scan,
        squash: 0.047 + 0.022 * lineDrop,
        scale: 1,
        ground: 1,
        gaze: {
          yaw: -18 + 36 * (firstLine + secondLine),
          pitch: -13 - 8 * lineDrop,
          roll: 0,
        },
        blink: clamp(blink, 0, 1),
        eyeOverride: null,
        attentionWeight: 0.12,
      };
    }

    function sampleAction(kind, progress, base) {
      if (kind === 'nod') {
        const dip = pulse(progress, 0.083, 0.351, 0.412, 0.79);
        const gazeDip = pulse(progress, 0.016, 0.32, 0.37, 0.74);
        const anticipation = pulse(progress, 0, 0.105, 0.105, 0.21);
        const settle = pulse(progress, 0.611, 0.786, 0.786, 1);
        return {
          ...base,
          x: base.x,
          y: base.y,
          turn: base.turn,
          squash: 0.114 * dip - 0.013 * anticipation - 0.019 * settle,
          scale: 1,
          ground: base.ground,
          gaze: {
            yaw: base.gaze.yaw,
            pitch: base.gaze.pitch + 4 * anticipation - 22 * gazeDip + 3 * settle,
            roll: base.gaze.roll,
          },
          blink: 0,
          eyeOverride: null,
          attentionScale: 0.25,
        };
      }

      if (kind === 'tilt') {
        const turn =
          pulse(progress, 0.1, 0.338, 0.638, 0.965) -
          0.107 * pulse(progress, 0, 0.104, 0.104, 0.212) -
          0.05 * pulse(progress, 0.771, 0.889, 0.889, 1);
        const gaze = pulse(progress, 0, 0.187, 0.731, 1);
        const face = FACES.curious.gaze;
        return {
          ...base,
          x: 0.104 * turn,
          y: 0.018 * turn,
          turn: 13 * turn,
          squash: 0.021 * turn,
          scale: 1,
          ground: 0.28,
          gaze: {
            yaw: face[0] - 3 * gaze,
            pitch: face[1] + 9.2 * gaze,
            roll: face[2] - 3.2 * turn,
          },
          faceKey: 'curious',
          blink: 0,
          eyeOverride: null,
          attentionScale: 0.15,
        };
      }

      if (kind === 'hop') {
        const takeoff = 0.232;
        const airTime = 0.468;
        const contact = 0.08;
        const coil = pulse(progress, 0, 0.141, 0.146, 0.305);
        const push = pulse(progress, 0.158, 0.322, 0.322, 0.452);
        const land = pulse(progress, 0.626, 0.769, 0.769, 0.903);
        const rebound = pulse(progress, 0.811, 0.909, 0.909, 1);
        const flight = clamp((progress - takeoff) / airTime, 0, 1);
        const edge = Math.min(flight, 1 - flight);
        const phase = edge < contact ? (edge * edge * (2 - edge / contact)) / contact : edge;
        const height = 4 * phase * (1 - phase);
        const rise = pulse(progress, 0.05, 0.25, 0.355, 0.716);
        const stretch = pulse(progress, 0.514, 0.621, 0.63, 0.767);
        const face = FACES.smile.gaze;
        return {
          ...base,
          x: 0.041 * height,
          y: -0.218 * height,
          turn: -1.6 * coil + 4.8 * height - 1.9 * land,
          squash: 0.119 * coil - 0.039 * push - 0.034 * stretch + 0.101 * land - 0.019 * rebound,
          scale: 1,
          ground: 1 - height,
          gaze: {
            yaw: face[0],
            pitch: face[1] + 9 * rise - 3.5 * land,
            roll: face[2],
          },
          faceKey: 'smile',
          blink: 0,
          eyeOverride: null,
          attentionScale: 0.1,
        };
      }

      if (kind === 'laugh') {
        const grin = pulse(progress, 0, 0.169, 0.636, 0.991);
        const first = pulse(progress, 0.054, 0.222, 0.236, 0.379);
        const second = 0.67 * pulse(progress, 0.339, 0.501, 0.523, 0.713);
        const beat = first + second;
        const smile = 0.92 * grin;
        const face = FACES.smile.gaze;
        return {
          ...base,
          x: base.x,
          y: base.y,
          turn: -3.8 * first + 3.0 * second,
          squash: 0.075 * beat - 0.032 * grin,
          scale: 1,
          ground: 1,
          gaze: {
            yaw: face[0] * (1 - smile),
            pitch: lerp(face[1], 9 + 5 * beat, smile),
            roll: face[2] * (1 - smile),
          },
          faceKey: 'smile',
          blink: 0,
          eyeOverride: null,
          attentionScale: 0.2,
        };
      }

      if (kind === 'wink') {
        const closure = pulse(progress, 0.063, 0.263, 0.45, 0.76);
        const tip = pulse(progress, 0.008, 0.339, 0.466, 0.973);
        const rebound = pulse(progress, 0.7, 0.837, 0.837, 1);
        const face = FACES.natural.gaze;
        return {
          ...base,
          x: 0.018 * tip,
          y: -0.017 * tip,
          turn: 3.6 * tip - 0.52 * rebound,
          squash: 0.012 * closure,
          scale: 1,
          ground: base.ground,
          gaze: {
            yaw: lerp(base.gaze.yaw, face[0], 0.5),
            pitch: lerp(base.gaze.pitch, face[1], 0.5),
            roll: lerp(base.gaze.roll, face[2], 0.5),
          },
          faceKey: 'natural',
          blink: 0,
          eyeOverride: { right: closure },
          attentionScale: 0.25,
        };
      }

      if (kind === 'startle') {
        const charge = pulse(progress, 0, 0.077, 0.077, 0.163);
        const recoil = pulse(progress, 0.048, 0.232, 0.406, 0.877);
        const alert = pulse(progress, 0.012, 0.158, 0.507, 0.961);
        const settle = pulse(progress, 0.64, 0.81, 0.81, 1);
        const face = FACES.surprise.gaze;
        const aim = 0.63 * alert;
        return {
          ...base,
          x: -0.148 * recoil + 0.015 * settle,
          y: -0.153 * recoil + 0.014 * charge + 0.027 * settle,
          turn: -7.8 * recoil + 1.1 * settle,
          squash: 0.02 * charge - 0.049 * recoil + 0.024 * settle,
          scale: 1 - 0.077 * recoil,
          ground: 0,
          gaze: {
            yaw: lerp(face[0], 8, aim),
            pitch: lerp(face[1], 6, aim),
            roll: lerp(face[2], 1, aim),
          },
          faceKey: 'surprise',
          blink: 0,
          eyeOverride: null,
          attentionScale: 0.1,
        };
      }

      if (kind === 'stretch') {
        const coil = pulse(progress, 0, 0.135, 0.135, 0.311);
        const reach = pulse(progress, 0.148, 0.442, 0.572, 0.827);
        const bend = pulse(progress, 0.307, 0.583, 0.616, 0.88);
        const sigh = pulse(progress, 0.677, 0.814, 0.82, 1);
        const closed = pulse(progress, 0.037, 0.213, 0.627, 0.825);
        return {
          ...base,
          x: -0.084 * bend,
          y: base.y,
          turn: 2.3 * coil - 8.6 * bend + 1.8 * sigh,
          squash: 0.071 * coil - 0.124 * reach + 0.043 * sigh,
          scale: 1,
          ground: 1,
          gaze: {
            yaw: lerp(base.gaze.yaw, 0, closed),
            pitch: lerp(base.gaze.pitch, 11, closed),
            roll: lerp(base.gaze.roll, 0, closed),
          },
          blink: 0,
          eyeOverride: { both: closed },
          attentionScale: 0.15,
        };
      }

      return { ...base, blink: 0, eyeOverride: null, attentionScale: 0.25 };
    }

    // ---------------------------------------------------------------------
    // Canvas painting
    // ---------------------------------------------------------------------

    function bodyTransform(geo, pose) {
      const sx = pose.scale * (1 + pose.squash);
      const sy = pose.scale / (1 + pose.squash);
      const rot = pose.turn * RAD;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      let high = -Infinity;
      for (let i = 0; i < RADIAL_SAMPLES; i += 2) {
        const radius = geo.radii[i];
        const px = radius * ANGLE_COS[i] * sx * cos - radius * ANGLE_SIN[i] * sy * sin;
        const py = radius * ANGLE_COS[i] * sx * sin + radius * ANGLE_SIN[i] * sy * cos;
        if (py > high) high = py;
      }
      // Ground = 1 keeps the lowest point of the body anchored; smaller values
      // let a hop or recoil lift the whole silhouette off the floor.
      const y = pose.y + (geo.foot - high) * pose.ground;
      return { x: CX + pose.x * U, y: CY + y * U, sx, sy, rot };
    }

    function drawShadow(ctx, geo, pose) {
      const alpha = clamp(pose.ground, 0, 1) * 0.19;
      if (alpha <= 0.001) return;
      const radius = 0.62 * U * Math.max(0.4, pose.scale);
      ctx.save();
      ctx.translate(CX + pose.x * U, CY + (geo.foot + 0.03) * U);
      ctx.scale(1, 0.30);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, withAlpha('#000000', alpha));
      gradient.addColorStop(0.58, withAlpha('#000000', alpha * 0.55));
      gradient.addColorStop(1, withAlpha('#000000', 0));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    function drawPlush(ctx, geo, color, nowSeconds) {
      const light = mixHex(color, '#ffffff', 0.34);
      const dark = mixHex(color, '#000000', 0.25);
      const fringeColors = [light, color, dark];

      // Fringe behind the solid body: short, deterministic hairs with an idle
      // sway. Roots sit under the fill so the edge reads as a soft coat.
      ctx.save();
      ctx.lineCap = 'round';
      for (let group = 0; group < 3; group++) {
        ctx.beginPath();
        for (const hair of geo.hairs) {
          if (hair.group !== group) continue;
          const sway = Math.sin(nowSeconds * 1.3 + hair.phase) * 0.0045;
          ctx.moveTo(hair.rootX, hair.rootY);
          ctx.quadraticCurveTo(hair.midX + sway, hair.midY + sway * 0.35, hair.tipX + sway, hair.tipY);
        }
        ctx.globalAlpha = group === 0 ? 0.95 : group === 1 ? 0.82 : 0.6;
        ctx.strokeStyle = fringeColors[group];
        ctx.lineWidth = group === 1 ? 0.014 : 0.011;
        ctx.stroke();
      }
      ctx.restore();

      const fill = ctx.createLinearGradient(-0.55, -0.95, 0.6, 1);
      fill.addColorStop(0, mixHex(color, '#ffffff', 0.2));
      fill.addColorStop(0.48, color);
      fill.addColorStop(1, mixHex(color, '#000000', 0.17));
      ctx.fillStyle = fill;
      ctx.fill(geo.path);

      ctx.save();
      ctx.clip(geo.path);
      const sheen = ctx.createRadialGradient(-0.42, -0.52, 0.04, -0.42, -0.52, 1.15);
      sheen.addColorStop(0, 'rgba(255,255,255,0.2)');
      sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
      sheen.addColorStop(1, 'rgba(0,0,0,0.03)');
      ctx.fillStyle = sheen;
      ctx.fillRect(-1.4, -1.4, 2.8, 2.8);

      ctx.beginPath();
      for (const hair of geo.hairs) {
        ctx.moveTo(hair.inX0, hair.inY0);
        ctx.quadraticCurveTo(hair.inMX, hair.inMY, hair.inX1, hair.inY1);
      }
      ctx.globalAlpha = 0.14;
      ctx.strokeStyle = light;
      ctx.lineWidth = 0.011;
      ctx.stroke();
      ctx.restore();
    }

    function drawStar(ctx, x, y, radius, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.quadraticCurveTo(radius * 0.18, -radius * 0.18, radius, 0);
      ctx.quadraticCurveTo(radius * 0.18, radius * 0.18, 0, radius);
      ctx.quadraticCurveTo(-radius * 0.18, radius * 0.18, -radius, 0);
      ctx.quadraticCurveTo(-radius * 0.18, -radius * 0.18, 0, -radius);
      ctx.fill();
      ctx.restore();
    }

    function drawSticker(ctx, geo, color, nowSeconds) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = withAlpha('#1c1438', 0.22);
      ctx.lineWidth = 0.13;
      ctx.stroke(geo.path);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.095;
      ctx.stroke(geo.path);
      ctx.restore();

      const shift = Math.sin(nowSeconds * 0.65) * 0.22;
      const holo = ctx.createLinearGradient(-1.1 + shift, -1.25, 1.0 + shift, 1.1);
      holo.addColorStop(0, mixHex(color, '#ffffff', 0.46));
      holo.addColorStop(0.28, mixHex(color, '#ff6ad5', 0.55));
      holo.addColorStop(0.52, mixHex(color, '#6ef3ff', 0.6));
      holo.addColorStop(0.75, mixHex(color, '#ffe58a', 0.45));
      holo.addColorStop(1, mixHex(color, '#ffffff', 0.25));
      ctx.fillStyle = holo;
      ctx.fill(geo.path);

      ctx.save();
      ctx.clip(geo.path);
      const sheen = ctx.createLinearGradient(-1, -1, 0.35, 0.85);
      sheen.addColorStop(0, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.42, 'rgba(255,255,255,0.3)');
      sheen.addColorStop(0.52, 'rgba(255,255,255,0.08)');
      sheen.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(-1.4, -1.4, 2.8, 2.8);
      ctx.restore();

      const spots = [
        { angle: -2.15, fraction: 0.62, phase: 0 },
        { angle: 0.42, fraction: 0.62, phase: 1.7 },
        { angle: -0.55, fraction: 0.82, phase: 3.1 },
      ];
      for (const spot of spots) {
        const distance = radiusAtRadii(geo.radii, spot.angle) * spot.fraction;
        drawStar(
          ctx,
          Math.cos(spot.angle) * distance,
          Math.sin(spot.angle) * distance,
          0.1 + 0.02 * Math.sin(nowSeconds * 2.1 + spot.phase),
          0.62 + 0.34 * (0.5 + 0.5 * Math.sin(nowSeconds * 2.1 + spot.phase)),
        );
      }
    }

    function drawMatrix(ctx, geo, color) {
      ctx.fillStyle = '#061016';
      ctx.fill(geo.path);

      ctx.save();
      ctx.clip(geo.path);
      ctx.beginPath();
      for (const dot of MATRIX_DOTS) {
        ctx.moveTo(dot[0] + 0.0115, dot[1]);
        ctx.arc(dot[0], dot[1], 0.0115, 0, TAU);
      }
      ctx.fillStyle = withAlpha(color, 0.38);
      ctx.fill();
      const sheen = ctx.createLinearGradient(-1, -1, 0.7, 0.9);
      sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
      sheen.addColorStop(0.36, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.72, 'rgba(0,0,0,0)');
      sheen.addColorStop(1, 'rgba(0,0,0,0.2)');
      ctx.fillStyle = sheen;
      ctx.fillRect(-1.5, -1.5, 3, 3);
      ctx.restore();

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.strokeStyle = mixHex(color, '#ffffff', 0.18);
      ctx.lineWidth = 0.032;
      ctx.stroke(geo.path);
      ctx.restore();
    }

    function drawArcEye(ctx, x, y, width, height, color) {
      const half = width / 2;
      const rise = height * 1.35;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = height * 0.95;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x - half, y + height * 0.2);
      ctx.bezierCurveTo(
        x - half * 0.55,
        y - rise,
        x + half * 0.55,
        y - rise,
        x + half,
        y + height * 0.2,
      );
      ctx.stroke();
      ctx.restore();
    }

    function drawEyes(ctx, geo, face, pose, material, bodyColor) {
      const eyeColor =
        material === 'sticker'
          ? '#261b48'
          : material === 'matrix'
            ? mixHex(bodyColor, '#ffffff', 0.65)
            : material === 'plush'
              ? '#fff7ef'
              : '#ffffff';
      const dx = Math.sin(pose.gaze.yaw * RAD) * geo.travelX;
      const dy = -Math.sin(pose.gaze.pitch * RAD) * geo.travelY;
      const half = face.gap * 0.5;
      const baseY = geo.faceY + dy;
      const override = pose.eyeOverride;

      ctx.save();
      if (material === 'matrix') {
        ctx.shadowColor = eyeColor;
        ctx.shadowBlur = 9;
      }
      for (let eyeIndex = 0; eyeIndex < 2; eyeIndex++) {
        const side = eyeIndex === 0 ? -1 : 1;
        const eye = eyeIndex === 0 ? face.left : face.right;
        const x = side * half + dx;
        const y = baseY + (eye.dy || 0);
        const own =
          override == null
            ? undefined
            : override.both !== undefined
              ? override.both
              : eyeIndex === 0
                ? override.left
                : override.right;
        const closing = Math.max(pose.blink || 0, typeof own === 'number' ? own : 0);

        if (eye.arc) {
          drawArcEye(ctx, x, y, eye.w, eye.h, eyeColor);
          continue;
        }

        const width = eye.w * (1 + closing * 0.14);
        const height = Math.max(0.018, eye.h * (1 - closing * 0.88));
        const oval = (eye.oval || 0) > 0.5 || Math.abs(eye.w - eye.h) < 0.02;
        ctx.save();
        ctx.translate(x, y);
        if (eye.tilt) ctx.rotate(eye.tilt * RAD);
        ctx.beginPath();
        if (oval) {
          ctx.ellipse(0, 0, width / 2, height / 2, 0, 0, TAU);
        } else if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(-width / 2, -height / 2, width, height, Math.min(width, height) * 0.5);
        } else {
          ctx.ellipse(0, 0, width / 2, height / 2, 0, 0, TAU);
        }
        ctx.fillStyle = eyeColor;
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    function drawParticles(ctx, particles, nowSeconds) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        const age = nowSeconds - particle.born;
        if (age > particle.life) {
          particles.splice(i, 1);
          continue;
        }
        const progress = age / particle.life;
        const x = particle.x + particle.vx * age;
        const y = particle.y + particle.vy * age - 15 * age * age;
        const size = particle.size * (0.65 + 0.5 * Math.sin(Math.min(1, progress * 1.5) * (Math.PI / 2)));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(particle.rot + age * particle.spin);
        ctx.scale(size, size);
        ctx.globalAlpha = 1 - progress;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.moveTo(0, 0.35);
        ctx.bezierCurveTo(-0.8, -0.2, -0.5, -0.75, 0, -0.35);
        ctx.bezierCurveTo(0.5, -0.75, 0.8, -0.2, 0, 0.35);
        ctx.fill();
        ctx.restore();
      }
    }

    function paintPet(ctx, nowSeconds, look) {
      const appearance = look.appearance;
      const timer = look.timer;
      const material = appearance.material;
      const geo = getGeometry(appearance.shape);
      const bodyColor = COLORS[appearance.color] || COLORS.blue;
      const motionSeconds = look.reducedMotion ? 0 : nowSeconds;

      // Continuous state: focus timer -> typing, break -> drowsy, paused focus
      // -> attentive idle, otherwise natural idle.
      let base;
      if (timer.running && timer.phase === 'focus') {
        base = sampleWork(motionSeconds);
      } else if (timer.phase === 'break' && timer.active) {
        base = sampleIdle(motionSeconds, 'drowsy', 0.76);
      } else if (timer.phase === 'focus' && !timer.running && timer.active) {
        base = sampleIdle(motionSeconds, 'focus', 0.85);
      } else {
        base = sampleIdle(motionSeconds, 'natural', 1);
      }

      let action = null;
      const runningAction = look.action;
      if (
        runningAction &&
        nowSeconds >= runningAction.start &&
        nowSeconds < runningAction.start + runningAction.duration
      ) {
        const progress = (nowSeconds - runningAction.start) / runningAction.duration;
        action = sampleAction(runningAction.name, progress, base);
      }

      let pose = action || base;
      const weight =
        (base.attentionWeight ?? 1) *
        (action ? (action.attentionScale ?? 0.2) : 1) *
        (look.reducedMotion ? 0 : 1);
      pose = {
        ...pose,
        x: pose.x + 0.021 * look.attention.x * weight,
        y: pose.y + 0.016 * look.attention.y * weight,
        turn: pose.turn + (0.079 / RAD) * look.attention.x * weight,
        gaze: {
          yaw: clamp(pose.gaze.yaw + 16 * look.attention.x * weight, -34, 34),
          pitch: clamp(pose.gaze.pitch - 9 * look.attention.y * weight, -30, 30),
          roll: pose.gaze.roll,
        },
      };

      const face = FACES[pose.faceKey] || FACES.natural;
      drawShadow(ctx, geo, pose);

      const transform = bodyTransform(geo, pose);
      ctx.save();
      ctx.translate(transform.x, transform.y);
      ctx.rotate(transform.rot);
      ctx.scale(transform.sx * U, transform.sy * U);
      if (material === 'plush') {
        drawPlush(ctx, geo, bodyColor, motionSeconds);
      } else if (material === 'sticker') {
        drawSticker(ctx, geo, bodyColor, motionSeconds);
      } else if (material === 'matrix') {
        drawMatrix(ctx, geo, bodyColor);
      } else {
        ctx.fillStyle = bodyColor;
        ctx.fill(geo.path);
      }
      drawEyes(ctx, geo, face, pose, material, bodyColor);
      ctx.restore();

      drawParticles(ctx, look.particles, nowSeconds);
    }

    // ---------------------------------------------------------------------
    // Styles (host theme tokens only; pet artwork colors stay inside the Canvas)
    // ---------------------------------------------------------------------

    const CSS = `
      .awa-bloub-root {
        position: fixed;
        width: ${SIZE}px;
        height: ${SIZE}px;
        pointer-events: none;
        font-family: inherit;
        color: var(--dsw-alias-label-primary);
        -webkit-tap-highlight-color: transparent;
      }
      .awa-bloub-root *,
      .awa-bloub-root *::before,
      .awa-bloub-root *::after { box-sizing: border-box; }
      .awa-bloub-root button {
        font: inherit;
        -webkit-appearance: none;
        appearance: none;
      }
      .awa-bloub-hit {
        position: absolute;
        inset: 22px;
        pointer-events: auto;
        cursor: grab;
        touch-action: none;
        outline: none;
        border-radius: 50%;
        user-select: none;
        -webkit-user-select: none;
      }
      .awa-bloub-hit:active { cursor: grabbing; }
      .awa-bloub-hit:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 3px;
      }
      .awa-bloub-canvas {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        display: block;
        width: ${SIZE}px;
        height: ${SIZE}px;
        pointer-events: none;
      }
      .awa-bloub-tools {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 26px;
        height: 26px;
        display: grid;
        place-items: center;
        padding: 0;
        border-radius: 999px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-secondary);
        pointer-events: auto;
        cursor: pointer;
        opacity: 0.88;
        transition: opacity 0.15s ease, background 0.15s ease, color 0.15s ease;
      }
      .awa-bloub-tools:hover,
      .awa-bloub-tools:focus-visible {
        opacity: 1;
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
      }
      .awa-bloub-tools:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .awa-bloub-tools svg { display: block; width: 14px; height: 14px; }
      .awa-bloub-tools::after {
        content: "";
        position: absolute;
        inset: -6px;
      }

      .awa-bloub-bubble {
        position: fixed;
        width: max-content;
        padding: 8px 11px;
        border-radius: 14px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        font-size: 12px;
        line-height: 1.45;
        text-align: center;
        overflow-wrap: anywhere;
        pointer-events: none;
        transform: translate(-50%, -100%);
        animation: awa-bloub-bubble-in 0.18s ease-out;
      }
      .awa-bloub-bubble::after {
        content: "";
        position: absolute;
        left: 50%;
        bottom: -5px;
        width: 8px;
        height: 8px;
        transform: translateX(-50%) rotate(45deg);
        background: var(--dsw-alias-bg-layer-2);
        border-right: 1px solid var(--dsw-alias-border-l1);
        border-bottom: 1px solid var(--dsw-alias-border-l1);
      }
      @keyframes awa-bloub-bubble-in {
        from { opacity: 0; transform: translate(-50%, calc(-100% + 4px)); }
        to { opacity: 1; transform: translate(-50%, -100%); }
      }

      .awa-bloub-chip {
        position: absolute;
        left: 50%;
        bottom: -6px;
        transform: translateX(-50%);
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 24px;
        padding: 0 10px;
        border-radius: 999px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        font-size: 11px;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        pointer-events: auto;
        cursor: pointer;
      }
      .awa-bloub-chip:hover { background: var(--dsw-alias-bg-overlay); }
      .awa-bloub-chip:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .awa-bloub-chip-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--dsw-alias-brand-primary);
      }
      .awa-bloub-chip.is-break .awa-bloub-chip-dot {
        border-radius: 2px;
        background: var(--dsw-alias-state-success-primary);
      }
      .awa-bloub-chip.is-paused .awa-bloub-chip-dot {
        background: transparent;
        box-shadow: inset 0 0 0 1.5px var(--dsw-alias-label-secondary);
      }
      .awa-bloub-chip::after {
        content: "";
        position: absolute;
        inset: -6px;
      }

      .awa-bloub-menu {
        position: fixed;
        max-height: calc(100vh - 16px);
        overflow-y: auto;
        padding: 12px;
        border-radius: 16px;
        border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        box-shadow: 0 10px 30px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
        pointer-events: auto;
        outline: none;
      }
      .awa-bloub-menu button:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .awa-bloub-menu-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .awa-bloub-menu-title {
        font-size: 13px;
        font-weight: 650;
        letter-spacing: 0.01em;
      }
      .awa-bloub-icon-btn {
        position: relative;
        width: 24px;
        height: 24px;
        display: grid;
        place-items: center;
        padding: 0;
        border: 0;
        border-radius: 7px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
      }
      .awa-bloub-icon-btn:hover {
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
      }
      .awa-bloub-icon-btn::after {
        content: "";
        position: absolute;
        inset: -6px;
      }
      .awa-bloub-icon-btn svg { display: block; width: 14px; height: 14px; }
      .awa-bloub-tabs {
        display: flex;
        gap: 2px;
        padding: 2px;
        margin-bottom: 10px;
        border-radius: 9px;
        background: var(--dsw-alias-bg-overlay);
      }
      .awa-bloub-tab {
        flex: 1;
        min-height: 26px;
        padding: 3px 8px;
        border: 1px solid transparent;
        border-radius: 7px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-size: 12px;
        cursor: pointer;
      }
      .awa-bloub-tab:hover { background: var(--dsw-alias-bg-layer-2); }
      .awa-bloub-tab[aria-pressed="true"] {
        border-color: var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
        font-weight: 650;
      }
      .awa-bloub-section { margin-bottom: 10px; }
      .awa-bloub-section-title {
        margin: 0 0 5px;
        font-size: 12px;
        font-weight: 500;
        color: var(--dsw-alias-label-secondary);
      }
      .awa-bloub-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }
      .awa-bloub-option {
        min-width: 0;
        min-height: 30px;
        padding: 4px 8px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 8px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font-size: 12px;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
      }
      .awa-bloub-option:hover { background: var(--dsw-alias-bg-overlay); }
      .awa-bloub-option[aria-pressed="true"] {
        border-color: var(--dsw-alias-brand-primary);
        background: var(--dsw-alias-bg-overlay);
        box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary);
        font-weight: 650;
      }
      .awa-bloub-swatches {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 2px 0;
      }
      .awa-bloub-swatch {
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: 50%;
        border: 2px solid transparent;
        background-clip: padding-box;
        box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l1);
        cursor: pointer;
      }
      .awa-bloub-swatch:hover { box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l2), 0 0 0 2px var(--dsw-alias-bg-overlay); }
      .awa-bloub-swatch[aria-pressed="true"] {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }
      .awa-bloub-footer {
        display: flex;
        justify-content: flex-end;
        margin-top: 12px;
      }
      .awa-bloub-ghost-btn {
        min-height: 30px;
        padding: 4px 12px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 8px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        white-space: nowrap;
        cursor: pointer;
      }
      .awa-bloub-ghost-btn:hover:not(:disabled) {
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
      }
      .awa-bloub-ghost-btn:disabled {
        opacity: 0.45;
        cursor: default;
      }
      .awa-bloub-timer-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 4px 10px;
        font-size: 12px;
        color: var(--dsw-alias-label-secondary);
      }
      .awa-bloub-timer-status { color: var(--dsw-alias-label-primary); }
      .awa-bloub-timer-count { white-space: nowrap; }
      .awa-bloub-timer-time {
        margin: 8px 0 10px;
        font-size: 38px;
        font-weight: 650;
        line-height: 1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
        color: var(--dsw-alias-label-primary);
      }
      .awa-bloub-progress {
        height: 6px;
        overflow: hidden;
        border-radius: 999px;
        background: var(--dsw-alias-bg-overlay);
      }
      .awa-bloub-progress > span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: var(--dsw-alias-brand-primary);
        transition: width 0.35s linear;
      }
      .awa-bloub-progress.is-break > span {
        background: var(--dsw-alias-state-success-primary);
      }
      .awa-bloub-timer-actions {
        display: flex;
        gap: 8px;
        margin-top: 14px;
      }
      .awa-bloub-primary-btn {
        flex: 1;
        min-width: 0;
        min-height: 32px;
        padding: 4px 10px;
        border: 1px solid var(--dsw-alias-brand-primary);
        border-radius: 8px;
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
        font-size: 12px;
        font-weight: 650;
        cursor: pointer;
      }
      .awa-bloub-primary-btn:hover { filter: brightness(1.06); }
      .awa-bloub-hint {
        margin: 10px 0 0;
        font-size: 12px;
        line-height: 1.45;
        color: var(--dsw-alias-label-secondary);
      }
      .awa-bloub-sr {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
        pointer-events: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .awa-bloub-bubble { animation: none; }
        .awa-bloub-progress > span { transition: none; }
        .awa-bloub-tools { transition: none; }
      }
    `;

    function PaletteIcon() {
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': true,
          focusable: false,
        },
        h('path', {
          d: 'M12 3a9 9 0 1 0 0 18h1.4a2.1 2.1 0 0 0 1.5-3.6 2.1 2.1 0 0 1 1.5-3.6H18a3 3 0 0 0 3-3c0-4.4-4-8.1-9-8.1Z',
        }),
        h('circle', { cx: 8, cy: 10, r: 1.05, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 12, cy: 7.5, r: 1.05, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 16, cy: 10, r: 1.05, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 7.5, cy: 14.5, r: 1.05, fill: 'currentColor', stroke: 'none' }),
      );
    }

    function CloseIcon() {
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
          'aria-hidden': true,
          focusable: false,
        },
        h('path', { d: 'M6 6l12 12M18 6l-12 12' }),
      );
    }

    // ---------------------------------------------------------------------
    // Browser-local persistence
    // ---------------------------------------------------------------------

    function readStorage(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    }

    function writeStorage(key, value) {
      try {
        window.localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    }

    function removeStorage(key) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Storage can be unavailable in restricted windows; the pet still works.
      }
    }

    function readJson(key) {
      const raw = readStorage(key);
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }

    function writeJson(key, value) {
      return writeStorage(key, JSON.stringify(value));
    }

    function loadAppearance() {
      const saved = readJson(KEY_APPEARANCE);
      if (!saved || typeof saved !== 'object') return { ...DEFAULT_APPEARANCE };
      const shape = SHAPES[saved.shape] ? saved.shape : DEFAULT_APPEARANCE.shape;
      let material = MATERIAL_KEYS.includes(saved.material) ? saved.material : DEFAULT_APPEARANCE.material;
      const colorTouched = saved.colorTouched === true;
      const color = colorTouched && COLORS[saved.color]
        ? saved.color
        : SHAPES[shape].color;
      let materialTouched = saved.materialTouched === true;
      if (typeof saved.materialTouched !== 'boolean') {
        // Earlier builds persisted the old Plush default as soon as the plugin
        // loaded. Migrate only that untouched look to the new Holo sticker
        // default; legacy custom looks are preserved and treated as user-set.
        const legacyDefault =
          shape === 'cloud' && material === 'plush' && saved.color === 'blue' && !colorTouched;
        if (legacyDefault) {
          material = DEFAULT_APPEARANCE.material;
          materialTouched = false;
        } else {
          materialTouched = true;
        }
      }
      return { shape, material, color, colorTouched, materialTouched };
    }

    function loadPosition() {
      const saved = readJson(KEY_POSITION);
      if (!saved || typeof saved !== 'object') return null;
      if (Number.isFinite(saved.fx) && Number.isFinite(saved.fy)) {
        return {
          fx: clamp(saved.fx, 0, 1),
          fy: clamp(saved.fy, 0, 1),
        };
      }
      // Older builds stored raw viewport pixels. Re-anchor them against the
      // current viewport, and the mount effect persists the converted value.
      if (Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
        return positionToAnchor(clampPosition(saved.x, saved.y));
      }
      return null;
    }

    function loadTimer() {
      const now = Date.now();
      const today = todayKey();
      const saved = readJson(KEY_TIMER);
      if (!saved || typeof saved !== 'object') {
        return {
          phase: 'focus',
          running: false,
          active: false,
          endAt: null,
          remainingMs: FOCUS_MS,
          completed: 0,
          day: today,
        };
      }
      const phase = saved.phase === 'break' ? 'break' : 'focus';
      const total = phase === 'focus' ? FOCUS_MS : BREAK_MS;
      const running = saved.running === true && Number.isFinite(saved.endAt);
      const endAt = running ? Math.min(saved.endAt, now + total) : null;
      let remainingMs = Number.isFinite(saved.remainingMs)
        ? clamp(saved.remainingMs, 0, total)
        : total;
      let active;
      if (running) active = true;
      else if (typeof saved.active === 'boolean') active = saved.active;
      else active = remainingMs < total - 500;
      if (!running && remainingMs <= 0) {
        remainingMs = total;
        active = false;
      }
      let completed = Number.isFinite(saved.completed) && saved.completed > 0
        ? Math.floor(saved.completed)
        : 0;
      let day = typeof saved.day === 'string' ? saved.day : today;
      if (day !== today) {
        completed = 0;
        day = today;
      }
      return { phase, running, active, endAt, remainingMs, completed, day };
    }

    function viewportMaxX() {
      return Math.max(EDGE, window.innerWidth - SIZE - EDGE);
    }

    function viewportMaxY() {
      // A little extra room for the timer chip hanging below the Canvas.
      return Math.max(EDGE, window.innerHeight - SIZE - 10);
    }

    function viewportRange() {
      const maxX = viewportMaxX();
      const maxY = viewportMaxY();
      return {
        minX: EDGE,
        maxX,
        minY: Math.min(MIN_TOP, maxY),
        maxY,
      };
    }

    function defaultPosition() {
      const maxX = viewportMaxX();
      const maxY = viewportMaxY();
      return {
        x: Math.round(clamp(window.innerWidth - SIZE - 20, EDGE, maxX)),
        y: Math.round(clamp(window.innerHeight - SIZE - 20, Math.min(MIN_TOP, maxY), maxY)),
      };
    }

    function clampPosition(x, y) {
      const { minX, maxX, minY, maxY } = viewportRange();
      return {
        x: Math.round(clamp(x, minX, maxX)),
        y: Math.round(clamp(y, minY, maxY)),
      };
    }

    // Store a dragged pet as a fraction of the viewport's travel range, not as
    // raw pixels. Otherwise toggling fullscreen or resizing the window clamps
    // the old pixel position and the pet loses its relative spot for good.
    function positionToAnchor(position, previous) {
      const { minX, maxX, minY, maxY } = viewportRange();
      return {
        fx: maxX > minX
          ? clamp((position.x - minX) / (maxX - minX), 0, 1)
          : clamp(previous ? previous.fx : 0.5, 0, 1),
        fy: maxY > minY
          ? clamp((position.y - minY) / (maxY - minY), 0, 1)
          : clamp(previous ? previous.fy : 0.5, 0, 1),
      };
    }

    function positionFromAnchor(anchor) {
      const { minX, maxX, minY, maxY } = viewportRange();
      return clampPosition(
        minX + (maxX - minX) * anchor.fx,
        minY + (maxY - minY) * anchor.fy,
      );
    }

    function menuSpot(tab, petPosition) {
      const width = Math.min(MENU_WIDTH, Math.max(180, window.innerWidth - 16));
      const estimatedHeight = tab === 'timer' ? 300 : 396;
      const left = clamp(
        petPosition.x + SIZE / 2 - width / 2,
        8,
        Math.max(8, window.innerWidth - width - 8),
      );
      const above = petPosition.y - 10 - estimatedHeight;
      const below = petPosition.y + SIZE + 10;
      let top;
      if (above >= 8) top = above;
      else if (below + estimatedHeight <= window.innerHeight - 8) top = below;
      else top = 8;
      return { left, top, width };
    }

    // ---------------------------------------------------------------------
    // React component
    // ---------------------------------------------------------------------

    function BloubPet({ t }) {
      const [appearance, setAppearance] = useState(loadAppearance);
      const [timer, setTimer] = useState(loadTimer);
      const [menu, setMenu] = useState(null);
      const [dragging, setDragging] = useState(false);
      const [bubble, setBubble] = useState(null);
      const [now, setNow] = useState(() => Date.now());

      const initialPositionRef = useRef(null);
      if (initialPositionRef.current === null) {
        const saved = loadPosition();
        initialPositionRef.current = saved
          ? { value: positionFromAnchor(saved), anchor: saved }
          : { value: defaultPosition(), anchor: null };
      }
      const [position, setPosition] = useState(initialPositionRef.current.value);

      const canvasRef = useRef(null);
      const rootRef = useRef(null);
      const toolsRef = useRef(null);
      const menuRef = useRef(null);
      const posRef = useRef(position);
      const anchorRef = useRef(initialPositionRef.current.anchor);
      const appearanceRef = useRef(appearance);
      const timerRef = useRef(timer);
      const actionRef = useRef(null);
      const lastActionRef = useRef(null);
      const particlesRef = useRef([]);
      const pointerRef = useRef({ active: false, x: 0, y: 0 });
      const attentionRef = useRef({ x: 0, y: 0 });
      const dragRef = useRef(null);
      const bubbleTimerRef = useRef(null);
      const menuWasOpenRef = useRef(false);

      posRef.current = position;
      appearanceRef.current = appearance;
      timerRef.current = timer;

      const hideBubble = useCallback(() => {
        if (bubbleTimerRef.current) {
          clearTimeout(bubbleTimerRef.current);
          bubbleTimerRef.current = null;
        }
        setBubble(null);
      }, []);

      const showBubble = useCallback((key, duration) => {
        if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
        setBubble({ key });
        bubbleTimerRef.current = setTimeout(() => {
          bubbleTimerRef.current = null;
          setBubble(null);
        }, duration);
      }, []);

      const markWelcomeSeen = useCallback(() => {
        if (readStorage(KEY_WELCOME)) return;
        writeStorage(KEY_WELCOME, '1');
      }, []);

      const commitTimer = useCallback((next) => {
        // Keep the ref current immediately so a finish/timeout racing with a
        // click still observes the same timer state.
        timerRef.current = next;
        setTimer(next);
      }, []);

      const playAction = useCallback((name) => {
        const action = ACTIONS[name];
        if (!action) return;
        actionRef.current = {
          name,
          start: performance.now() / 1000,
          duration: action.duration,
        };
      }, []);

      const spawnHearts = useCallback((count) => {
        const born = performance.now() / 1000;
        const colors = ['#ff5c8a', '#ff8fab', '#ffc2d4', '#ffd166'];
        const list = particlesRef.current;
        for (let i = 0; i < count; i++) {
          list.push({
            x: SIZE * 0.5 + (Math.random() - 0.5) * 64,
            y: SIZE * 0.4 + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 20,
            vy: -18 - Math.random() * 24,
            life: 0.85 + Math.random() * 0.45,
            size: 4 + Math.random() * 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            rot: (Math.random() - 0.5) * 0.9,
            spin: (Math.random() - 0.5) * 1.8,
            born,
          });
        }
        if (list.length > 48) list.splice(0, list.length - 48);
      }, []);

      const completePhase = useCallback((current) => {
        if (!current || !current.running) return;
        const today = todayKey();
        const completedToday = current.day === today ? current.completed : 0;
        if (current.phase === 'focus') {
          commitTimer({
            phase: 'break',
            running: false,
            active: false,
            endAt: null,
            remainingMs: BREAK_MS,
            completed: completedToday + 1,
            day: today,
          });
          showBubble('speech.timer.focusDone', 4800);
          playAction('laugh');
          spawnHearts(10);
        } else {
          commitTimer({
            phase: 'focus',
            running: false,
            active: false,
            endAt: null,
            remainingMs: FOCUS_MS,
            completed: completedToday,
            day: today,
          });
          showBubble('speech.timer.breakDone', 4200);
          playAction('stretch');
          spawnHearts(5);
        }
      }, [commitTimer, showBubble, playAction, spawnHearts]);

      // First-run greeting.
      useEffect(() => {
        if (readStorage(KEY_WELCOME)) return;
        showBubble('speech.welcome', 6000);
      }, [showBubble]);

      useEffect(() => {
        writeJson(KEY_APPEARANCE, appearance);
      }, [appearance]);

      useEffect(() => {
        writeJson(KEY_TIMER, timer);
      }, [timer]);

      // Persist the normalized anchor once the viewport is known, which also
      // migrates positions saved by older builds as raw pixels.
      useEffect(() => {
        if (anchorRef.current) {
          writeJson(KEY_POSITION, anchorRef.current);
        }
      }, []);

      useEffect(
        () => () => {
          if (bubbleTimerRef.current) {
            clearTimeout(bubbleTimerRef.current);
            bubbleTimerRef.current = null;
          }
        },
        [],
      );

      // Display clock: only ticks while a timer is running. Stored timer state
      // changes only on user actions and phase completion, so persistence does
      // not churn every second.
      useEffect(() => {
        if (!timer.running || !timer.endAt) return undefined;
        setNow(Date.now());
        const interval = setInterval(() => setNow(Date.now()), 500);
        return () => clearInterval(interval);
      }, [timer.running, timer.endAt]);

      // Phase completion. A timestamp makes this survive reloads and throttled
      // background tabs; finishing late still advances exactly one phase.
      useEffect(() => {
        if (!timer.running || !timer.endAt) return undefined;
        const expectedEnd = timer.endAt;
        const delay = Math.max(0, expectedEnd - Date.now()) + 25;
        const timeout = setTimeout(() => {
          const current = timerRef.current;
          if (!current.running || current.endAt !== expectedEnd) return;
          completePhase(current);
        }, delay);
        return () => clearTimeout(timeout);
      }, [timer.running, timer.endAt, completePhase]);

      // Keep the pet inside the viewport, and keep it anchored to the bottom
      // right until the user actually drags or resets it.
      useEffect(() => {
        function onResize() {
          setMenu(null);
          // A drag owns the pointer position; resizing mid-drag must not move
          // the pet out from under the pointer.
          if (dragRef.current) return;
          const next = anchorRef.current
            ? positionFromAnchor(anchorRef.current)
            : defaultPosition();
          posRef.current = next;
          setPosition(next);
        }
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
      }, []);

      useEffect(() => {
        const isOpen = menu !== null;
        if (isOpen && !menuWasOpenRef.current) {
          requestAnimationFrame(() => {
            if (menuRef.current) menuRef.current.focus({ preventScroll: true });
          });
        }
        menuWasOpenRef.current = isOpen;
      }, [menu]);

      useEffect(() => {
        if (!menu) return undefined;
        function onPointerDown(event) {
          const root = rootRef.current;
          if (root && event.target && root.contains(event.target)) return;
          closeMenu(false);
        }
        function onKeyDown(event) {
          if (event.key === 'Escape') {
            event.preventDefault();
            closeMenu(true);
          }
        }
        document.addEventListener('pointerdown', onPointerDown, true);
        window.addEventListener('keydown', onKeyDown);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          window.removeEventListener('keydown', onKeyDown);
        };
      }, [menu]);

      // Cursor attention. Touch pointers are ignored so a tap does not leave
      // the eyes pinned to the last tap position.
      useEffect(() => {
        function onMove(event) {
          if (event.pointerType && event.pointerType !== 'mouse') return;
          pointerRef.current.active = true;
          pointerRef.current.x = event.clientX;
          pointerRef.current.y = event.clientY;
        }
        function onLeave() {
          pointerRef.current.active = false;
        }
        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('mouseleave', onLeave);
        window.addEventListener('blur', onLeave);
        return () => {
          window.removeEventListener('pointermove', onMove);
          document.removeEventListener('mouseleave', onLeave);
          window.removeEventListener('blur', onLeave);
        };
      }, []);

      // One animation loop; all mutable inputs are read through refs so React
      // state changes never restart the clock.
      useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const ctx = canvas.getContext('2d');
        if (!ctx) return undefined;

        let raf = 0;
        let stopped = false;
        let last = 0;
        let dpr = 1;
        const motionQuery =
          typeof window.matchMedia === 'function'
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;
        let reducedMotion = motionQuery ? motionQuery.matches : false;

        function onMotionPreference(event) {
          reducedMotion = event.matches;
        }

        if (motionQuery) {
          if (typeof motionQuery.addEventListener === 'function') {
            motionQuery.addEventListener('change', onMotionPreference);
          } else if (typeof motionQuery.addListener === 'function') {
            motionQuery.addListener(onMotionPreference);
          }
        }

        function resizeCanvas() {
          dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
          const pixels = Math.round(SIZE * dpr);
          if (canvas.width !== pixels) canvas.width = pixels;
          if (canvas.height !== pixels) canvas.height = pixels;
        }

        function frame(nowMs) {
          if (stopped) return;
          if (last === 0) last = nowMs;
          const nowSeconds = nowMs / 1000;
          const dt = Math.min(0.05, Math.max(0, (nowMs - last) / 1000));
          last = nowMs;

          let targetX = 0;
          let targetY = 0;
          const pointer = pointerRef.current;
          if (pointer.active && !reducedMotion) {
            const centerX = posRef.current.x + SIZE * 0.5;
            const centerY = posRef.current.y + SIZE * 0.5;
            targetX = clamp(
              (pointer.x - centerX) / Math.max(320, window.innerWidth * 0.35),
              -1,
              1,
            );
            targetY = clamp(
              (pointer.y - centerY) / Math.max(260, window.innerHeight * 0.35),
              -1,
              1,
            );
          }
          const attention = attentionRef.current;
          const blend = 1 - Math.exp(-10 * dt);
          attention.x += (targetX - attention.x) * blend;
          attention.y += (targetY - attention.y) * blend;

          const runningAction = actionRef.current;
          if (
            runningAction &&
            nowSeconds >= runningAction.start + runningAction.duration
          ) {
            actionRef.current = null;
          }

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, SIZE, SIZE);
          paintPet(ctx, nowSeconds, {
            appearance: appearanceRef.current,
            timer: timerRef.current,
            action: actionRef.current,
            attention,
            particles: particlesRef.current,
            reducedMotion,
          });
          raf = requestAnimationFrame(frame);
        }

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        raf = requestAnimationFrame(frame);
        return () => {
          stopped = true;
          cancelAnimationFrame(raf);
          window.removeEventListener('resize', resizeCanvas);
          if (motionQuery) {
            if (typeof motionQuery.removeEventListener === 'function') {
              motionQuery.removeEventListener('change', onMotionPreference);
            } else if (typeof motionQuery.removeListener === 'function') {
              motionQuery.removeListener(onMotionPreference);
            }
          }
        };
      }, []);

      // Derived timer readouts for the chip and the palette.
      const remaining =
        timer.running && timer.endAt ? Math.max(0, timer.endAt - now) : timer.remainingMs;
      const phaseTotal = timer.phase === 'focus' ? FOCUS_MS : BREAK_MS;
      const progress = clamp(1 - remaining / phaseTotal, 0, 1);
      const formatted = formatTime(remaining);
      const statusKey = timer.running
        ? timer.phase === 'focus'
          ? 'timer.status.focusRunning'
          : 'timer.status.breakRunning'
        : timer.active
          ? timer.phase === 'focus'
            ? 'timer.status.focusPaused'
            : 'timer.status.breakPaused'
          : timer.phase === 'focus'
            ? 'timer.status.focusReady'
            : 'timer.status.breakReady';
      const actionKey = timer.running
        ? 'timer.action.pause'
        : timer.phase === 'focus'
          ? timer.active
            ? 'timer.action.resumeFocus'
            : 'timer.action.startFocus'
          : timer.active
            ? 'timer.action.resumeBreak'
            : 'timer.action.startBreak';
      const timerActive = timer.running || timer.active || timer.phase === 'break';
      const todayCount = timer.day === todayKey() ? timer.completed : 0;

      function openMenu(tab) {
        markWelcomeSeen();
        const spot = menuSpot(tab, posRef.current);
        hideBubble();
        setMenu({ tab, ...spot });
      }

      function closeMenu(restoreFocus) {
        setMenu(null);
        if (restoreFocus) {
          requestAnimationFrame(() => {
            if (toolsRef.current) toolsRef.current.focus({ preventScroll: true });
          });
        }
      }

      function toggleMenu(tab) {
        if (menu && menu.tab === tab) {
          closeMenu(false);
          return;
        }
        openMenu(tab);
      }

      function switchMenuTab(tab) {
        if (!menu || menu.tab === tab) return;
        setMenu({ tab, ...menuSpot(tab, posRef.current) });
      }

      function startOrPauseTimer() {
        const current = timerRef.current;
        const nowMs = Date.now();
        closeMenu(false);
        if (current.running) {
          if (current.endAt && nowMs >= current.endAt) {
            // The deadline passed between the scheduler timeout and this
            // click. Settle the completed phase instead of silently dropping
            // the pomodoro count when the user resumes later.
            completePhase(current);
            return;
          }
          const nextRemaining = Math.max(0, (current.endAt || nowMs) - nowMs);
          commitTimer({
            ...current,
            running: false,
            active: true,
            endAt: null,
            remainingMs: nextRemaining,
          });
          showBubble(
            current.phase === 'focus' ? 'speech.timer.focusPause' : 'speech.timer.breakPause',
            2800,
          );
          playAction('nod');
          return;
        }
        const total = current.phase === 'focus' ? FOCUS_MS : BREAK_MS;
        const nextRemaining = current.remainingMs > 0 ? current.remainingMs : total;
        commitTimer({
          ...current,
          running: true,
          active: true,
          endAt: nowMs + nextRemaining,
          remainingMs: nextRemaining,
        });
        setNow(nowMs);
        const fresh = nextRemaining >= total - 500;
        showBubble(
          current.phase === 'focus'
            ? fresh
              ? 'speech.timer.focusStart'
              : 'speech.timer.focusResume'
            : fresh
              ? 'speech.timer.breakStart'
              : 'speech.timer.breakResume',
          3400,
        );
        playAction(current.phase === 'break' ? 'stretch' : 'nod');
      }

      function resetTimer() {
        const current = timerRef.current;
        closeMenu(false);
        commitTimer({
          ...current,
          phase: 'focus',
          running: false,
          active: false,
          endAt: null,
          remainingMs: FOCUS_MS,
        });
        showBubble('speech.timer.reset', 2500);
        playAction('nod');
      }

      function chooseShape(shape) {
        if (!SHAPES[shape]) return;
        setAppearance((previous) => ({
          ...previous,
          shape,
          color: previous.colorTouched ? previous.color : SHAPES[shape].color,
        }));
      }

      function chooseMaterial(material) {
        if (!MATERIAL_KEYS.includes(material)) return;
        setAppearance((previous) => ({ ...previous, material, materialTouched: true }));
      }

      function chooseColor(color) {
        if (!COLORS[color]) return;
        setAppearance((previous) => ({ ...previous, color, colorTouched: true }));
      }

      function resetPosition() {
        removeStorage(KEY_POSITION);
        anchorRef.current = null;
        const next = defaultPosition();
        posRef.current = next;
        setPosition(next);
        closeMenu(false);
        showBubble('speech.positionReset', 2200);
      }

      function triggerInteraction() {
        markWelcomeSeen();
        let choice = pick(CLICK_ACTIONS);
        if (choice === lastActionRef.current) {
          choice = CLICK_ACTIONS[(CLICK_ACTIONS.indexOf(choice) + 1) % CLICK_ACTIONS.length];
        }
        lastActionRef.current = choice;
        playAction(choice);
        spawnHearts(3 + Math.floor(Math.random() * 3));
        showBubble(pick(ACTIONS[choice].speech), 2800);
      }

      function savePosition() {
        const current = posRef.current;
        const anchor = positionToAnchor(current, anchorRef.current);
        anchorRef.current = anchor;
        writeJson(KEY_POSITION, anchor);
      }

      function onPointerDown(event) {
        if (event.button !== undefined && event.button !== 0) return;
        markWelcomeSeen();
        if (menu) closeMenu(false);
        hideBubble();
        const target = event.currentTarget;
        try {
          target.focus({ preventScroll: true });
        } catch {
          // Older engines may not accept focus options.
        }
        try {
          target.setPointerCapture(event.pointerId);
        } catch {
          // Pointer capture is a nicety; dragging still works inside the target.
        }
        dragRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          originX: posRef.current.x,
          originY: posRef.current.y,
          moved: false,
        };
        setDragging(true);
        event.preventDefault();
      }

      function onPointerMove(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) > 4) drag.moved = true;
        if (!drag.moved) return;
        const next = clampPosition(drag.originX + dx, drag.originY + dy);
        posRef.current = next;
        setPosition(next);
        event.preventDefault();
      }

      function onPointerUp(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        dragRef.current = null;
        try {
          event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
          // Capture may already have been released.
        }
        setDragging(false);
        if (drag.moved) {
          savePosition();
          const current = posRef.current;
          if (Math.hypot(current.x - drag.originX, current.y - drag.originY) > 14) {
            playAction(pick(['tilt', 'hop', 'nod']));
            showBubble(pick(DRAG_SPEECH), 2600);
            spawnHearts(1 + Math.floor(Math.random() * 2));
          }
        } else {
          triggerInteraction();
        }
        event.preventDefault();
      }

      function onPointerCancel(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        dragRef.current = null;
        setDragging(false);
        if (drag.moved) savePosition();
        try {
          event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
          // Capture may already have been released.
        }
      }

      function onLostPointerCapture(event) {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        dragRef.current = null;
        setDragging(false);
        if (drag.moved) savePosition();
      }

      function onKeyDown(event) {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
          if (event.repeat) return;
          event.preventDefault();
          triggerInteraction();
        }
      }

      function onContextMenu(event) {
        event.preventDefault();
        openMenu('appearance');
      }

      function renderLookPanel() {
        return h(
          React.Fragment,
          null,
          h(
            'div',
            { className: 'awa-bloub-section' },
            h('div', { className: 'awa-bloub-section-title' }, t('section.shape')),
            h(
              'div',
              { className: 'awa-bloub-grid', role: 'group', 'aria-label': t('section.shape') },
              SHAPE_KEYS.map((key) =>
                h(
                  'button',
                  {
                    key,
                    type: 'button',
                    className: 'awa-bloub-option',
                    'aria-pressed': appearance.shape === key,
                    onClick: () => chooseShape(key),
                  },
                  t(`shape.${key}`),
                ),
              ),
            ),
          ),
          h(
            'div',
            { className: 'awa-bloub-section' },
            h('div', { className: 'awa-bloub-section-title' }, t('section.material')),
            h(
              'div',
              { className: 'awa-bloub-grid', role: 'group', 'aria-label': t('section.material') },
              MATERIAL_KEYS.map((key) =>
                h(
                  'button',
                  {
                    key,
                    type: 'button',
                    className: 'awa-bloub-option',
                    'aria-pressed': appearance.material === key,
                    onClick: () => chooseMaterial(key),
                  },
                  t(`material.${key}`),
                ),
              ),
            ),
          ),
          h(
            'div',
            { className: 'awa-bloub-section' },
            h('div', { className: 'awa-bloub-section-title' }, t('section.color')),
            h(
              'div',
              { className: 'awa-bloub-swatches', role: 'group', 'aria-label': t('section.color') },
              COLOR_KEYS.map((key) =>
                h(
                  'button',
                  {
                    key,
                    type: 'button',
                    className: 'awa-bloub-swatch',
                    style: { backgroundColor: COLORS[key] },
                    'aria-label': t(`color.${key}`),
                    'aria-pressed': appearance.color === key,
                    title: t(`color.${key}`),
                    onClick: () => chooseColor(key),
                  },
                ),
              ),
            ),
          ),
          h(
            'div',
            { className: 'awa-bloub-footer' },
            h(
              'button',
              { type: 'button', className: 'awa-bloub-ghost-btn', onClick: resetPosition },
              t('button.resetPosition'),
            ),
          ),
        );
      }

      function renderTimerPanel() {
        return h(
          React.Fragment,
          null,
          h(
            'div',
            { className: 'awa-bloub-timer-meta' },
            h('span', { className: 'awa-bloub-timer-status' }, t(statusKey)),
            h(
              'span',
              { className: 'awa-bloub-timer-count' },
              `${t('timer.todayPrefix')} ${todayCount} ${t('timer.unit')}`,
            ),
          ),
          h('div', { className: 'awa-bloub-timer-time', role: 'timer' }, formatted),
          h(
            'div',
            {
              className: `awa-bloub-progress${timer.phase === 'break' ? ' is-break' : ''}`,
              role: 'progressbar',
              'aria-label': t('aria.timerProgress'),
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-valuenow': Math.round(progress * 100),
            },
            h('span', { style: { width: `${(progress * 100).toFixed(2)}%` } }),
          ),
          h(
            'div',
            { className: 'awa-bloub-timer-actions' },
            h(
              'button',
              { type: 'button', className: 'awa-bloub-primary-btn', onClick: startOrPauseTimer },
              t(actionKey),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'awa-bloub-ghost-btn',
                onClick: resetTimer,
                disabled: !timerActive,
              },
              t('timer.reset'),
            ),
          ),
          h('p', { className: 'awa-bloub-hint' }, t('timer.hint')),
        );
      }

      function renderMenu() {
        if (!menu) return null;
        const isTimer = menu.tab === 'timer';
        return h(
          'div',
          {
            id: 'awa-bloub-palette',
            className: 'awa-bloub-menu',
            ref: menuRef,
            role: 'dialog',
            'aria-label': t('menu.title'),
            tabIndex: -1,
            style: { left: menu.left, top: menu.top, width: menu.width },
          },
          h(
            'div',
            { className: 'awa-bloub-menu-head' },
            h('span', { className: 'awa-bloub-menu-title' }, t('menu.title')),
            h(
              'button',
              {
                type: 'button',
                className: 'awa-bloub-icon-btn',
                'aria-label': t('aria.close'),
                title: t('aria.close'),
                onClick: () => closeMenu(true),
              },
              h(CloseIcon),
            ),
          ),
          h(
            'div',
            { className: 'awa-bloub-tabs', role: 'group', 'aria-label': t('menu.title') },
            h(
              'button',
              {
                type: 'button',
                className: 'awa-bloub-tab',
                'aria-pressed': !isTimer,
                onClick: () => switchMenuTab('appearance'),
              },
              t('tab.appearance'),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'awa-bloub-tab',
                'aria-pressed': isTimer,
                onClick: () => switchMenuTab('timer'),
              },
              t('tab.timer'),
            ),
          ),
          isTimer ? renderTimerPanel() : renderLookPanel(),
        );
      }

      const bubbleWidth = Math.min(BUBBLE_MAX_WIDTH, Math.max(96, window.innerWidth - 16));
      const bubbleLeft = bubble
        ? clamp(
            position.x + SIZE / 2,
            8 + bubbleWidth / 2,
            Math.max(8 + bubbleWidth / 2, window.innerWidth - 8 - bubbleWidth / 2),
          )
        : 0;
      const chipClass = `awa-bloub-chip${timer.phase === 'break' ? ' is-break' : ''}${
        timer.active && !timer.running ? ' is-paused' : ''
      }`;

      return h(
        React.Fragment,
        null,
        h('style', { key: 'awa-bloub-style' }, CSS),
        h(
          'div',
          {
            className: 'awa-bloub-root',
            ref: rootRef,
            style: { left: position.x, top: position.y },
          },
          h(
            'div',
            {
              className: 'awa-bloub-hit',
              role: 'button',
              tabIndex: 0,
              'aria-label': t('aria.pet'),
              style: { cursor: dragging ? 'grabbing' : 'grab' },
              onPointerDown,
              onPointerMove,
              onPointerUp,
              onPointerCancel,
              onLostPointerCapture,
              onKeyDown,
              onContextMenu,
            },
            h('canvas', {
              ref: canvasRef,
              className: 'awa-bloub-canvas',
              width: SIZE,
              height: SIZE,
              'aria-hidden': true,
            }),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'awa-bloub-tools',
              ref: toolsRef,
              'aria-label': t('aria.tools'),
              'aria-haspopup': 'dialog',
              'aria-expanded': menu !== null,
              'aria-controls': menu ? 'awa-bloub-palette' : undefined,
              title: t('aria.tools'),
              onClick: (event) => {
                event.stopPropagation();
                toggleMenu('appearance');
              },
            },
            h(PaletteIcon),
          ),
          bubble
            ? h(
                'div',
                {
                  className: 'awa-bloub-bubble',
                  'aria-hidden': true,
                  style: { left: bubbleLeft, top: position.y - 8, maxWidth: bubbleWidth },
                },
                t(bubble.key),
              )
            : null,
          h(
            'button',
            {
              type: 'button',
              className: chipClass,
              title: `${t(statusKey)} · ${formatted}`,
              'aria-label': `${t('aria.timerChip')} · ${t(statusKey)} ${formatted}`,
              'aria-haspopup': 'dialog',
              'aria-expanded': menu !== null,
              'aria-controls': menu ? 'awa-bloub-palette' : undefined,
              onClick: (event) => {
                event.stopPropagation();
                toggleMenu('timer');
              },
            },
            h('span', { className: 'awa-bloub-chip-dot', 'aria-hidden': true }),
            h('span', { className: 'awa-bloub-chip-time' }, formatted),
          ),
          menu ? renderMenu() : null,
          h(
            'div',
            {
              className: 'awa-bloub-sr',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
            },
            bubble ? t(bubble.key) : '',
          ),
        ),
      );
    }

    // ---------------------------------------------------------------------
    // Plugin entry
    // ---------------------------------------------------------------------

    function apply(ctx) {
      let translate = (key) => key;

      ctx.effect(
        () => ctx.locale.register(NS, { en: EN, zh: ZH }),
        'dsh-awa-bloub-pet: dictionaries',
      );
      translate = ctx.locale.bind(NS);

      function BloubPetSlot() {
        const [, forceRender] = useState(0);
        useEffect(
          () => ctx.locale.subscribe(() => forceRender((value) => value + 1)),
          [],
        );
        return h(BloubPet, { t: translate });
      }

      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register(
          {
            name: 'shell.overlay',
            id: 'awa-bloub-pet',
            order: 1000,
            label: () => translate('aria.pet'),
          },
          BloubPetSlot,
        ),
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    };
  },
});
